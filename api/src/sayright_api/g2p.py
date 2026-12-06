"""Grapheme-to-phoneme via espeak-ng (rule-based; curated IPA overrides win)."""

from __future__ import annotations

import functools
import shutil
import subprocess

VOICES = {"us": "en-us", "uk": "en-gb"}


class G2PError(RuntimeError):
    pass


@functools.lru_cache(maxsize=4096)
def to_ipa(text: str, accent: str = "us") -> str:
    """Return espeak-ng IPA (with stress marks) for `text`."""
    exe = shutil.which("espeak-ng")
    if exe is None:
        raise G2PError("espeak-ng is not installed")
    voice = VOICES.get(accent, "en-us")
    res = subprocess.run(
        [exe, "-q", "--ipa", "-v", voice, "--", text],
        capture_output=True,
        text=True,
        timeout=5,
        check=False,
    )
    if res.returncode != 0:
        raise G2PError(res.stderr.strip() or "espeak-ng failed")
    return " ".join(res.stdout.split())
