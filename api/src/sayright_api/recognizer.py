"""wav2vec2 CTC phoneme recognizer + audio decoding."""

from __future__ import annotations

import os
import shutil
import subprocess
import threading

import numpy as np

from .phonemes import DEFAULT_INVENTORY, SPLIT

SAMPLE_RATE = 16_000
MODEL_ID = os.environ.get("SAYRIGHT_MODEL", "facebook/wav2vec2-lv-60-espeak-cv-ft")
MAX_SECONDS = 8.0


class AudioError(ValueError):
    pass


def decode_audio(data: bytes) -> np.ndarray:
    """Decode any browser audio (webm/ogg/mp4/wav) to 16 kHz mono float32 via ffmpeg."""
    exe = shutil.which("ffmpeg")
    if exe is None:
        raise AudioError("ffmpeg is not installed on the server")
    res = subprocess.run(
        [exe, "-nostdin", "-hide_banner", "-loglevel", "error", "-i", "pipe:0",
         "-t", str(MAX_SECONDS), "-ac", "1", "-ar", str(SAMPLE_RATE), "-f", "f32le", "pipe:1"],
        input=data,
        capture_output=True,
        timeout=20,
        check=False,
    )
    if res.returncode != 0 or not res.stdout:
        raise AudioError("Could not decode audio")
    audio = np.frombuffer(res.stdout, dtype=np.float32).copy()
    if audio.size < SAMPLE_RATE * 0.2:
        raise AudioError("Recording is too short")
    return audio


def trim_silence(audio: np.ndarray, frame: int = 320, rel_threshold: float = 0.05) -> np.ndarray:
    """Cheap energy-based trim of leading/trailing silence (keeps 0.15 s padding)."""
    n = audio.size // frame
    if n == 0:
        return audio
    rms = np.sqrt(np.mean(audio[: n * frame].reshape(n, frame) ** 2, axis=1))
    peak = rms.max()
    if peak < 1e-4:
        raise AudioError("No speech detected — check your microphone")
    voiced = np.where(rms > peak * rel_threshold)[0]
    pad = int(0.15 * SAMPLE_RATE)
    start = max(0, voiced[0] * frame - pad)
    end = min(audio.size, (voiced[-1] + 1) * frame + pad)
    return audio[start:end]


class Recognizer:
    _instance: Recognizer | None = None
    _lock = threading.Lock()

    def __init__(self) -> None:
        import torch
        from transformers import AutoModelForCTC, AutoProcessor

        torch.set_num_threads(int(os.environ.get("SAYRIGHT_THREADS", "4")))
        self.torch = torch
        self.processor = AutoProcessor.from_pretrained(MODEL_ID)
        model = AutoModelForCTC.from_pretrained(MODEL_ID).eval()
        if os.environ.get("SAYRIGHT_QUANTIZE", "1") == "1":
            model = torch.ao.quantization.quantize_dynamic(model, {torch.nn.Linear}, dtype=torch.qint8)
        self.model = model
        tok = self.processor.tokenizer
        self.id_to_token = {i: t for t, i in tok.get_vocab().items()}
        self.skip = {tok.pad_token_id, tok.unk_token_id, tok.bos_token_id, tok.eos_token_id}
        self.skip.discard(None)
        # The checkpoint is multilingual (it can emit Mandarin tones etc.).
        # Constrain decoding to English phonemes (+ blank) via a logit mask.
        english = set(DEFAULT_INVENTORY) | set(SPLIT)
        allowed = [i for t, i in tok.get_vocab().items() if t in english]
        allowed.append(tok.pad_token_id)  # CTC blank
        self.mask = torch.full((len(tok.get_vocab()),), float("-inf"))
        self.mask[allowed] = 0.0

    @classmethod
    def get(cls) -> Recognizer:
        with cls._lock:
            if cls._instance is None:
                cls._instance = cls()
            return cls._instance

    def recognize(self, audio: np.ndarray) -> list[dict]:
        """Return recognized phonemes with confidence: [{"ph": "θ", "conf": 0.93}, ...]."""
        torch = self.torch
        inputs = self.processor(audio, sampling_rate=SAMPLE_RATE, return_tensors="pt")
        with torch.inference_mode():
            logits = self.model(inputs.input_values).logits[0]
        probs = (logits + self.mask[: logits.shape[-1]]).softmax(-1)
        conf, ids = probs.max(-1)
        out: list[dict] = []
        prev = None
        span: list[float] = []
        for i, c in zip(ids.tolist(), conf.tolist()):
            if i != prev:
                if span and out:
                    out[-1]["conf"] = round(float(np.mean(span)), 3)
                span = []
                if i not in self.skip:
                    tok = self.id_to_token[i]
                    if tok.strip() and tok != "|":
                        out.append({"ph": tok, "conf": 0.0})
                        span = [c]
            elif span:
                span.append(c)
            prev = i
        if span and out:
            out[-1]["conf"] = round(float(np.mean(span)), 3)
        # split compound vocab tokens (e.g. "ɑːɹ") into canonical units
        return [{"ph": p, "conf": h["conf"]} for h in out for p in SPLIT.get(h["ph"], (h["ph"],))]
