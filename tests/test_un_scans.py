"""Only selected UN Geneva reproductions belong in the static site."""

import json
import re
import unittest
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
IMAGES = ROOT / "public" / "images" / "un-geneva"
FILES = json.loads((ROOT / "data/un-scans.json").read_text(encoding="utf-8"))
PRIORITY = {
    "R2170/4/28052/14354": [25, 26],
    "R2170/4/30626/14354": [50, 51, 52, 53],
    "R2170/4/32885/14354": [29, 30, 31, 32],
    "R2170/4/33421/14354": [25, 26, 27],
    "R1876/1A/39922/39922": [3, 4, 34],
    "R1458/29/16250/16250": [10, 15],
}
OTHER = {
    "R579/11/13768/6596", "R1588/40/13669/13669", "R1619/41/39058/1153",
    "R1829/1A/781/173", "R2169/4/14354/14354", "R2169/4/16128/14354",
    "R2170/4/16987/14354",
    *(f"R586/11/{n}/9659" for n in (
        9659, 9682, 13247, 14310, 15124, 15304, 15752, 15987, 22126,
        23337, 27200, 29545, 38457, 38576, 39005, 40886, 57851, 63284,
    )),
    *(f"R1692/41/{n}/31544" for n in (31544, 38129, 38829, 40089, 42844, 46695)),
}


def dimensions(path):
    # All published pages are lossy single-frame WebP. No extra image package in CI.
    with path.open("rb") as stream:
        header = stream.read(30)
    if header[:4] != b"RIFF" or header[8:16] != b"WEBPVP8 ":
        raise ValueError(f"Unexpected image format: {path}")
    return tuple(int.from_bytes(header[n:n+2], "little") & 0x3fff for n in (26, 28))


class TestUNScans(unittest.TestCase):
    def test_selected_files_and_original_links(self):
        league = json.loads((ROOT / "data/league.json").read_text(encoding="utf-8"))
        marks = {match[0] for row in league["records"] for ref in row["refs"]
                 if (match := re.search(r"\bR\d+/\w+/\d+/\d+\b", ref["label"]))}
        by_ref = {f["ref"]: f for f in FILES}
        self.assertEqual(len(by_ref), len(FILES))
        self.assertEqual(len({f["url"] for f in FILES}), len(FILES))
        self.assertEqual(set(by_ref), set(PRIORITY) | OTHER)
        self.assertLessEqual(set(by_ref), marks | {"R1458/29/16250/16250"})
        for ref, numbers in PRIORITY.items():
            self.assertEqual([p["page"] for p in by_ref[ref]["pages"]], numbers)
        for f in FILES:
            url = urlsplit(f["url"])
            self.assertEqual((url.scheme, url.netloc, url.query, url.fragment),
                             ("https", "archives.ungeneva.org", "", ""))
            self.assertRegex(url.path, r"^/[a-z0-9-]+$")
            numbers = [p["page"] for p in f["pages"]]
            self.assertTrue(numbers and min(numbers) >= 1)
            self.assertEqual(numbers, sorted(set(numbers)))

    def test_public_files_match_the_manifest(self):
        expected = set()
        for f in FILES:
            for p in f["pages"]:
                stem = f["ref"].lower().replace("/", "-") + "-p" + str(p["page"])
                with self.subTest(page=stem):
                    self.assertGreater(min(len(p[k].strip()) for k in ("be", "ru")), 20)
                    self.assertNotEqual(p["be"], p["ru"])
                    large, small = stem + ".webp", stem + "-sm.webp"
                    expected.update((large, small))
                    w, h = dimensions(IMAGES / large)
                    self.assertEqual((w, h), (p["width"], p["height"]))
                    tw, th = dimensions(IMAGES / small)
                    self.assertLessEqual(max(tw, th), 380)
                    self.assertAlmostEqual(w / h, tw / th, delta=0.012)
        self.assertEqual({p.name for p in IMAGES.iterdir()}, expected)
