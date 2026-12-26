import json
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CARDS = json.loads((ROOT / "data/visiting-cards.json").read_text(encoding="utf-8"))


class VisitingCards(unittest.TestCase):
    def test_inventory(self):
        groups = CARDS["groups"]
        leaves = [leaf for g in groups for leaf in g["leaves"]]
        self.assertEqual(sorted(leaves), list(range(1, 53)))
        self.assertEqual([b["leaf"] for b in CARDS["backs"]], [17, 19, 20, 30, 52])
        self.assertTrue(set(CARDS["marked"]) <= set(leaves))
        for entry in groups + CARDS["backs"]:
            for key in ("label", "be", "ru", "lang"):
                self.assertTrue(entry[key].strip())
        files = ROOT / "public/photos/visiting-cards"
        self.assertEqual(sorted(p.name for p in files.glob("*.webp")),
                         [f"{i:05d}.webp" for i in range(2, 59)])

    def test_people(self):
        owners = CARDS["people"]
        ids = {p["id"] for p in owners}
        self.assertEqual(len(ids), 26)
        self.assertEqual(len(owners), len(ids))
        self.assertEqual({g["owner"] for g in CARDS["groups"]}, ids)
        bios = json.loads((ROOT / "data/persons.json").read_text(encoding="utf-8"))
        links = [p["profile"] for p in owners if p["profile"]]
        self.assertEqual(len(links), 10)
        self.assertEqual(next(p["profile"] for p in owners if p["id"] == "trah"), "P071")
        self.assertEqual(len(set(links)), len(links))
        self.assertTrue(set(links) <= {p["id"] for p in bios})
