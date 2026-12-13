#!/usr/bin/env python3
"""Build js/data.js from the catalogue data folder.

The data folder (catalogue.csv, sanchaya.json, places.json, map.json) is kept
outside this repository. Usage:

    python3 tools/build_data.py /path/to/data js/data.js
"""
import csv
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from i18n_kn import date_kn, genre_kn  # noqa: E402


def main(src, out):
    src = Path(src)
    with open(src / "catalogue.csv", encoding="utf-8-sig", newline="") as f:
        rows = [
            {k.strip(): (v or "").strip() for k, v in r.items() if k}
            for r in csv.DictReader(f)
            if any((v or "").strip() for v in r.values())
        ]
    cfg = json.loads((src / "sanchaya.json").read_text(encoding="utf-8"))
    tr = src / "i18n.json"
    if tr.exists():
        t = json.loads(tr.read_text(encoding="utf-8"))
        for r in rows:
            a = r.get("author_or_attribution", "")
            r["author_kn"] = t["authors"].get(a, "")
            r["genre_kn"] = genre_kn(r.get("genre", ""), t["genre_words"])
            r["status_kn"] = t["status"].get(r.get("survival_status", ""), "")
            r["language_kn"] = t["languages"].get(r.get("language", ""), "")
            r["date_kn"] = date_kn(r.get("composition_date", ""))
        cfg["i18n"] = {k: t[k] for k in ("periods", "types", "featured_en", "kinds_en")}
    data = {
        "cfg": cfg,
        "rows": rows,
        "places": json.loads((src / "places.json").read_text(encoding="utf-8")),
        "map": json.loads((src / "map.json").read_text(encoding="utf-8")),
    }
    body = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    Path(out).write_text("window.PORTAL_DATA=" + body + ";\n", encoding="utf-8")
    print(f"{len(rows)} records written to {out}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
