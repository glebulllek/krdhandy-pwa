#!/usr/bin/env python3
"""Static PWA security / structure / build tests. No network."""
import json, re, subprocess, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, DOCS = ROOT / "src", ROOT / "docs"
FILES = ["index.html", "style.css", "app.js", "manifest.webmanifest", "sw.js", "icon.svg"]
SECRET = re.compile(r"(BOT_TOKEN|gh[pousr]_[A-Za-z0-9]{12,}|AIza[0-9A-Za-z_-]{20,}|0x[0-9a-f]{32}|\+7\d{10}|\b\d{16}\b)", re.I)
EXT = re.compile(r"https?://(?!www\.w3\.org)", re.I)

class PwaTests(unittest.TestCase):
    def test_required_files(self):
        for f in FILES:
            self.assertTrue((SRC / f).is_file(), f)
            self.assertTrue((DOCS / f).is_file(), "built " + f)

    def test_manifest(self):
        m = json.loads((SRC / "manifest.webmanifest").read_text(encoding="utf-8"))
        self.assertEqual(m["display"], "standalone")
        self.assertEqual(m["lang"], "ru")
        self.assertTrue(m["start_url"].startswith("./"))
        self.assertTrue(m["icons"])

    def test_html_a11y(self):
        h = (SRC / "index.html").read_text(encoding="utf-8")
        self.assertIn('<html lang="ru">', h)
        self.assertIn("viewport", h)
        self.assertIn('rel="manifest"', h)
        self.assertIn('aria-label', h)

    def test_reduced_motion(self):
        css = (SRC / "style.css").read_text(encoding="utf-8")
        self.assertIn("prefers-reduced-motion", css)

    def test_service_worker(self):
        sw = (SRC / "sw.js").read_text(encoding="utf-8")
        for token in ("install", "activate", "fetch", "self.location.origin"):
            self.assertIn(token, sw)

    def test_no_secrets(self):
        for f in FILES:
            text = (SRC / f).read_text(encoding="utf-8", errors="ignore")
            self.assertIsNone(SECRET.search(text), f + " contains secret-like data")

    def test_no_external_urls(self):
        for f in FILES:
            text = (SRC / f).read_text(encoding="utf-8", errors="ignore")
            self.assertIsNone(EXT.search(text), f + " contains external URL")

    def test_js_syntax(self):
        for f in ("app.js", "sw.js"):
            r = subprocess.run(["node", "--check", str(SRC / f)], capture_output=True, text=True)
            self.assertEqual(r.returncode, 0, f + ": " + r.stderr[:300])

    def test_build_manifest(self):
        v = json.loads((DOCS / "version.json").read_text(encoding="utf-8"))
        self.assertTrue(v["source_sha256"])
        self.assertFalse(v["external_network"])

if __name__ == "__main__":
    unittest.main(verbosity=2)
