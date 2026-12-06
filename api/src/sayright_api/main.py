"""SayRight API: pronunciation scoring endpoints."""

from __future__ import annotations

import os
import time
from collections import defaultdict, deque

from fastapi import FastAPI, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware

from . import align as aligner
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

_hits: dict[str, deque[float]] = defaultdict(deque)


def _rate_limit(request: Request) -> None:
    ip = request.headers.get("x-forwarded-for", "").split(",")[0].strip() or (
        request.client.host if request.client else "?"
    )
    now = time.monotonic()
    q = _hits[ip]
    while q and now - q[0] > 60:
        q.popleft()
    if len(q) >= RATE_LIMIT:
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
