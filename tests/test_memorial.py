import json
from pathlib import Path
import unittest

from test_un_scans import dimensions

ROOT = Path(__file__).resolve().parents[1]
STORY = json.loads((ROOT / "data/memorial.json").read_text(encoding="utf-8"))
PRINT = ROOT / "public/images/memorial-1929"


class TestMemorial(unittest.TestCase):
    def test_complete_polona_copy(self):
        self.assertEqual([p["page"] for p in STORY["pages"]], list(range(1, 9)))
        self.assertEqual(len(STORY["names"]), 6)
        self.assertIn("Пасольскаго Клюбу", STORY["originalTitle"])
        self.assertIn("25-III-1918", STORY["quote"])
        expected = set()
        for p in STORY["pages"]:
            large = PRINT / (str(p["page"]) + ".webp")
            small = PRINT / (str(p["page"]) + "-sm.webp")
            expected.update([large, small])
            w, h = dimensions(large)
            self.assertEqual((w, h), (p["width"], p["height"]))
            tw, th = dimensions(small)
            self.assertLessEqual(tw, 600)
            self.assertAlmostEqual(w / h, tw / th, delta=0.005)
        self.assertEqual(set(PRINT.iterdir()), expected)

    def test_sources_and_languages(self):
        league = json.loads((ROOT / "data/league.json").read_text(encoding="utf-8"))
        record = next(row for row in league["records"] if row["id"] == "deputies")
        self.assertEqual(record["links"][0]["href"], "#memorial-1929")
        for prefix in ["LCVA · 131/8 ·", "Biblioteka Narodowa", "Dziennik Wileński",
                       "Urzędowy", "«Мэморыял»", "R2169/4/14354",
                       *(row["ref"] for row in STORY["chronology"])]:
            self.assertEqual(len([s for s in record["refs"] if s["label"].startswith(prefix)]), 1, prefix)
        pairs = [STORY[k] for k in ("title", "lead", "context", "request", "imprint",
                                    "press", "register", "uncertainty", "case")]
        pairs.extend(p["caption"] for p in STORY["pages"])
        pairs.extend(person["role"] for person in STORY["names"])
        pairs.extend(row[k] for row in STORY["chronology"] for k in ("date", "text", "place"))
        for pair in pairs:
            self.assertEqual(len(pair), 2)
            self.assertTrue(all(s.strip() for s in pair))
