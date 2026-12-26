"""HTTP tests for the scoring endpoints.

Real espeak-ng and ffmpeg run; only the 1.2 GB recognition model is replaced by a stub.
"""

import importlib
import io
import math
import struct
import wave

import pytest
from fastapi.testclient import TestClient

from sayright_api.recognizer import Recognizer

# The package exports a main() function, which shadows the submodule of the same name.
main = importlib.import_module("sayright_api.main")


def make_wav(seconds: float = 0.6, amplitude: float = 0.5, rate: int = 16_000) -> bytes:
    samples = [int(amplitude * 32767 * math.sin(2 * math.pi * 220 * i / rate)) for i in range(int(seconds * rate))]
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(struct.pack(f"<{len(samples)}h", *samples))
    return buf.getvalue()


class StubRecognizer:
    def __init__(self, phones):
        self.phones = phones

    def recognize(self, wav):
        return [{"ph": p} for p in self.phones]


@pytest.fixture
def client():
    main._hits.clear()
    # No "with" block, so the startup hook never loads the real model.
    return TestClient(main.app)


@pytest.fixture
def heard(monkeypatch):
    def set_phones(phones):
        monkeypatch.setattr(Recognizer, "get", classmethod(lambda cls: StubRecognizer(phones)))

    return set_phones


def score(client, text="think", audio=None):
    return client.post(
        "/api/score",
        files={"audio": ("a.wav", make_wav() if audio is None else audio, "audio/wav")},
        data={"text": text},
    )


def expected_phones(client, text="think"):
    return client.get("/api/phonemes", params={"text": text}).json()["phonemes"]


def test_health(client):
    assert client.get("/api/health").json()["ok"] is True


def test_phonemes(client):
    assert expected_phones(client)[0] == "θ"


def test_exact_pronunciation_scores_100(client, heard):
    heard(expected_phones(client))
    body = score(client).json()
    assert body["score"] == 100
    assert {s["status"] for s in body["alignment"]} == {"correct"}


def test_substituted_sound_is_flagged_with_a_tip(client, heard):
    phones = expected_phones(client)
    heard(["t", *phones[1:]])
    body = score(client).json()
    assert body["score"] < 100
    first = body["alignment"][0]
    assert (first["expected"], first["heard"]) == ("θ", "t")
    assert first["status"] != "correct" and first["tip"]


def test_no_phonemes_heard_scores_zero(client, heard):
    heard([])
    body = score(client).json()
    assert body["score"] == 0
    assert "couldn't hear" in body["verdict"]


@pytest.mark.parametrize(
    "audio",
    [b"not audio", make_wav(seconds=0.05), make_wav(amplitude=0.0)],
    ids=["garbage", "too-short", "silent"],
)
def test_bad_audio_is_rejected(client, heard, audio):
    heard(["t"])
    assert score(client, audio=audio).status_code == 400


def test_oversized_upload_is_rejected(client):
    assert score(client, audio=b"0" * (main.MAX_UPLOAD_BYTES + 1)).status_code == 413


def test_blank_text_is_rejected(client):
    assert score(client, text="   ").status_code == 400


def test_rate_limit(client, heard):
    heard(["t"])
    codes = [score(client).status_code for _ in range(main.RATE_LIMIT + 1)]
    assert codes[-2:] == [200, 429]
