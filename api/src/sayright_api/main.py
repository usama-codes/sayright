"""SayRight API: pronunciation scoring endpoints."""

from __future__ import annotations

import os
import time
from collections import defaultdict, deque

import hmac

from fastapi import FastAPI, File, Form, Header, HTTPException, Query, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from . import align as aligner
from . import suggestions
from .g2p import G2PError, to_ipa
from .phonemes import DEFAULT_INVENTORY, tokenize
from .recognizer import AudioError, Recognizer, decode_audio, trim_silence

MAX_UPLOAD_BYTES = 2 * 1024 * 1024
MAX_TEXT_LEN = 60
RATE_LIMIT = int(os.environ.get("SAYRIGHT_RATE_LIMIT", "30"))  # requests / minute / IP

app = FastAPI(title="SayRight API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("SAYRIGHT_CORS", "http://localhost:3000").split(","),
    # e.g. https://sayright(-[a-z0-9-]+)?\.vercel\.app to allow Vercel preview deployments
    allow_origin_regex=os.environ.get("SAYRIGHT_CORS_REGEX") or None,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# How many reverse proxies you run in front of the API that each append the caller's address
# to X-Forwarded-For (e.g. 1 for a single nginx or Azure Container Apps). Leave at 0 on Modal: it puts the real
# client address in request.client and strips any X-Forwarded-For the client sends. Never
# read the *leftmost* entry: the client writes that one itself, so it can be anything.
TRUSTED_PROXIES = int(os.environ.get("SAYRIGHT_TRUSTED_PROXIES", "0"))
_SWEEP_AT = 10_000  # tracked IPs before idle ones are dropped, so memory stays bounded

_hits: dict[str, deque[float]] = defaultdict(deque)
_suggest_hits: dict[str, deque[float]] = defaultdict(deque)


def client_ip(request: Request) -> str:
    if TRUSTED_PROXIES > 0:
        chain = [p.strip() for p in request.headers.get("x-forwarded-for", "").split(",") if p.strip()]
        if len(chain) >= TRUSTED_PROXIES:
            return chain[-TRUSTED_PROXIES]
    return request.client.host if request.client else "?"


def _rate_limit(request: Request, limit: int = RATE_LIMIT, hits: dict | None = None) -> None:
    hits = _hits if hits is None else hits
    now = time.monotonic()
    if len(hits) > _SWEEP_AT:
        for k in [k for k, q in hits.items() if not q or now - q[-1] > 60]:
            del hits[k]
    q = hits[client_ip(request)]
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(429, "Too many attempts — take a breath and try again in a minute.")
    q.append(now)


def _expected(text: str, accent: str, ipa: str | None) -> tuple[str, list[str]]:
    text = text.strip()
    if not text or len(text) > MAX_TEXT_LEN:
        raise HTTPException(400, f"Text must be 1–{MAX_TEXT_LEN} characters")
    try:
        ipa = ipa.strip() if ipa else to_ipa(text, accent)
    except G2PError as e:
        raise HTTPException(500, str(e)) from e
    phones = tokenize(ipa, DEFAULT_INVENTORY)
    if not phones:
        raise HTTPException(400, "Could not derive pronunciation for this text")
    return ipa, phones


@app.on_event("startup")
def _warm() -> None:
    if os.environ.get("SAYRIGHT_PRELOAD", "1") == "1":
        Recognizer.get()


@app.get("/api/health")
def health() -> dict:
    return {"ok": True, "model_loaded": Recognizer._instance is not None}


@app.get("/api/phonemes")
def phonemes(text: str = Query(..., max_length=MAX_TEXT_LEN), accent: str = "us") -> dict:
    ipa, phones = _expected(text, accent, None)
    return {"text": text, "accent": accent, "ipa": ipa, "phonemes": phones}


@app.post("/api/score")
async def score(
    request: Request,
    audio: UploadFile = File(...),
    text: str = Form(...),
    accent: str = Form("us"),
    ipa: str | None = Form(None),
) -> dict:
    _rate_limit(request)
    data = await audio.read(MAX_UPLOAD_BYTES + 1)
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Recording too large (max 8 seconds)")
    ipa_str, expected = _expected(text, accent, ipa)
    try:
        wav = trim_silence(await run_in_threadpool(decode_audio, data))
    except AudioError as e:
        raise HTTPException(400, str(e)) from e

    rec = Recognizer.get()
    heard_raw = await run_in_threadpool(rec.recognize, wav)
    heard = [h["ph"] for h in heard_raw]
    steps = aligner.align(expected, heard)
    total = aligner.overall_score(steps) if heard else 0

    return {
        "text": text,
        "accent": accent,
        "ipa": ipa_str,
        "expected": expected,
        "heard": heard_raw,
        "score": total,
        "verdict": _verdict(total, bool(heard), steps),
        "alignment": aligner.as_dicts(steps),
    }


class Suggestion(BaseModel):
    word: str = Field(..., min_length=1, max_length=MAX_TEXT_LEN)
    category: str | None = Field(None, max_length=20)
    note: str | None = Field(None, max_length=200)
    website: str | None = None  # honeypot: real visitors never see or fill this


@app.post("/api/suggest")
def suggest(body: Suggestion, request: Request) -> dict:
    _rate_limit(request, limit=10, hits=_suggest_hits)
    if body.website:  # a bot filled the hidden field: pretend it worked
        return {"ok": True}
    word = suggestions.clean_word(body.word)
    if not word or not any(c.isalpha() for c in word):
        raise HTTPException(400, "Please enter a word or name.")
    category = body.category if body.category in suggestions.CATEGORIES else None
    note = " ".join((body.note or "").split())[:200] or None
    entry = suggestions.add(word, category, note)
    return {"ok": True, "word": entry["word"], "count": entry["count"]}


@app.get("/api/suggestions/stats")
def suggestion_stats() -> dict:
    """Public totals only (no words): lets a reminder check progress without a key."""
    return suggestions.stats()


@app.get("/api/suggestions")
def suggestion_list(x_admin_key: str = Header("")) -> dict:
    expected = os.environ.get("SAYRIGHT_ADMIN_KEY", "")
    if not expected or not hmac.compare_digest(x_admin_key, expected):
        raise HTTPException(401, "Admin key required")
    return {**suggestions.stats(), "items": suggestions.all_items()}


def _verdict(score: int, heard_anything: bool, steps: list[aligner.Step]) -> str:
    if not heard_anything:
        return "We couldn't hear any speech. Try again a bit closer to the mic."
    errors = [s.expected for s in steps if s.status in ("wrong", "missing") and s.expected]
    if score >= 90 and not errors:
        return "Excellent — that sounds native-like."
    if len(errors) == 1:
        return f"Almost! Just fix the /{errors[0]}/ sound."
    if score >= 75:
        return "Good! A couple of sounds to polish."
    if score >= 50:
        return "Getting there. Focus on the highlighted sounds."
    return "Let's work on it — listen again and try the sounds one by one."
