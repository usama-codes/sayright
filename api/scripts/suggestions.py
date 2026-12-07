"""List the words visitors have suggested, most-requested first.

    python scripts/suggestions.py            # table
    python scripts/suggestions.py --csv      # CSV (word,count,category,notes)

Reads the admin key from $SAYRIGHT_ADMIN_KEY or ~/.config/sayright/admin_key.
"""

from __future__ import annotations

import argparse
import csv
import json
import os
import sys
import urllib.request
from pathlib import Path

API = os.environ.get("SAYRIGHT_API", "https://usama-codes--sayright-api-api-web.us-east.modal.run")


def admin_key() -> str:
    key = os.environ.get("SAYRIGHT_ADMIN_KEY")
    if key:
        return key.strip()
    return (Path.home() / ".config/sayright/admin_key").read_text().strip()


def fetch() -> dict:
    req = urllib.request.Request(
        f"{API}/api/suggestions",
        headers={"x-admin-key": admin_key(), "User-Agent": "sayright-admin"},
    )
    with urllib.request.urlopen(req, timeout=120) as r:
        return json.load(r)


def top_category(cats: dict) -> str:
    return max(cats, key=cats.get) if cats else ""


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--csv", action="store_true")
    args = ap.parse_args()
    data = fetch()
    items = data["items"]
    if args.csv:
        w = csv.writer(sys.stdout)
        w.writerow(["word", "count", "category", "notes"])
        for e in items:
            w.writerow([e["word"], e["count"], top_category(e["categories"]), " | ".join(e["notes"])])
        return
    print(f"{data['words']} words, {data['suggestions']} suggestions\n")
    for e in items:
        notes = f"  ({'; '.join(e['notes'])})" if e["notes"] else ""
        print(f"{e['count']:>4}  {e['word']:<30} {top_category(e['categories']):<9}{notes}")


if __name__ == "__main__":
    main()
