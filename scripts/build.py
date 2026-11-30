#!/usr/bin/env python3
"""Build static PWA shell from src/ into docs/ (GitHub Pages source)."""
import hashlib, json, shutil
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "src", ROOT / "docs"
FILES = ["index.html", "style.css", "app.js", "manifest.webmanifest", "sw.js", "icon.svg"]

def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for f in FILES:
        shutil.copy2(SRC / f, OUT / f)
    digest = hashlib.sha256()
    for f in FILES:
        digest.update((SRC / f).read_bytes())
    meta = {
        "project": "krdhandy-pwa",
        "built_at": datetime.now(timezone.utc).isoformat(),
        "source_sha256": digest.hexdigest(),
        "mode": "static-shell",
        "external_network": False,
    }
    (OUT / "version.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    print("BUILD_OK", meta["source_sha256"][:16], "files", len(FILES))

if __name__ == "__main__":
    main()
