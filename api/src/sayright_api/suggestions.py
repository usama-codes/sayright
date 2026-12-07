"""Visitor word suggestions: words people want added to the dictionary.

On Modal (SAYRIGHT_STORE=modal) they live in a persistent modal.Dict; anywhere
else in a local JSON file, so the API still runs without Modal.
"""

from __future__ import annotations

import json
import os
import re
import threading
import time
import unicodedata
from pathlib import Path

DICT_NAME = "sayright-suggestions"
CATEGORIES = {"names", "places", "brands", "food", "medical", "tricky", "other"}
MAX_NOTES = 5

_lock = threading.Lock()


def clean_word(raw: str) -> str:
    """Collapse whitespace and strip characters that never belong in a headword."""
    text = unicodedata.normalize("NFC", raw).strip()
    text = re.sub(r"\s+", " ", text)
    return re.sub(r"[^\w\s'’.\-&]", "", text).strip()


def key_for(word: str) -> str:
    return word.casefold()


class _Store:
    def get(self, key: str) -> dict | None: ...
    def put(self, key: str, value: dict) -> None: ...
    def items(self) -> list[dict]: ...


class _FileStore(_Store):
    def __init__(self, path: Path) -> None:
        self.path = path

    def _load(self) -> dict:
        try:
            return json.loads(self.path.read_text())
        except (FileNotFoundError, json.JSONDecodeError):
            return {}

    def get(self, key: str) -> dict | None:
        return self._load().get(key)

    def put(self, key: str, value: dict) -> None:
        data = self._load()
        data[key] = value
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps(data, ensure_ascii=False, indent=1))

    def items(self) -> list[dict]:
        return list(self._load().values())


class _ModalStore(_Store):
    def __init__(self) -> None:
        import modal

        self.d = modal.Dict.from_name(DICT_NAME, create_if_missing=True)

    def get(self, key: str) -> dict | None:
        return self.d.get(key)

    def put(self, key: str, value: dict) -> None:
        self.d[key] = value

    def items(self) -> list[dict]:
        return [v for _, v in self.d.items()]


_store: _Store | None = None


def store() -> _Store:
    global _store
    if _store is None:
        if os.environ.get("SAYRIGHT_STORE") == "modal":
            _store = _ModalStore()
        else:
            path = os.environ.get("SAYRIGHT_SUGGESTIONS_FILE", "suggestions.json")
            _store = _FileStore(Path(path))
    return _store


def add(word: str, category: str | None, note: str | None) -> dict:
    """Record one suggestion; repeated suggestions of the same word bump its count."""
    key = key_for(word)
    now = int(time.time())
    with _lock:
        entry = store().get(key) or {
            "word": word,
            "count": 0,
            "categories": {},
            "notes": [],
            "first": now,
        }
        entry["count"] += 1
        entry["last"] = now
        if category:
            entry["categories"][category] = entry["categories"].get(category, 0) + 1
        if note and len(entry["notes"]) < MAX_NOTES and note not in entry["notes"]:
            entry["notes"].append(note)
        store().put(key, entry)
    return entry


def all_items() -> list[dict]:
    return sorted(store().items(), key=lambda e: (-e["count"], e["first"]))


def stats() -> dict:
    items = store().items()
    return {"words": len(items), "suggestions": sum(e["count"] for e in items)}
