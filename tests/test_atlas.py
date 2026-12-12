"""Editorial links used by the two atlas views must survive archive updates."""
import datetime
import json
from pathlib import Path
import unittest


def dataset(name):
    path = Path(__file__).resolve().parents[1] / "data" / f"{name}.json"
    return json.loads(path.read_text(encoding="utf-8"))


class AtlasTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.atlas = dataset("atlas")
        cls.people = {p["id"] for p in dataset("persons")}
        cls.events = {e["id"]: e for e in dataset("events")}
        cls.registry = dataset("sources")

    def bilingual(self, label):
        self.assertEqual(len(label), 2)
        self.assertTrue(all(isinstance(value, str) and value.strip() for value in label))

    def test_graph(self):
        names = self.atlas["names"]
        self.assertTrue(names.keys() <= self.people)
        for label in names.values():
            self.bilingual(label)
        ids = set()
        eras = set()
        for period in self.atlas["periods"]:
            self.assertNotIn(period["id"], eras)
            eras.add(period["id"])
            self.bilingual(period["title"])
            used = set()
            local_ids = set()
            for item in period["episodes"]:
                with self.subTest(episode=item["id"]):
                    self.assertRegex(item["id"], r"^[a-z][a-z-]+$")
                    self.assertNotIn(item["id"], ids)
                    ids.add(item["id"])
                    local_ids.add(item["id"])
                    for key in ("date", "title", "note"):
                        self.bilingual(item[key])
                    for point in ("start", "end"):
                        if point in item:
                            date = item[point]
                            datetime.date.fromisoformat(date + ("-01" if len(date) == 7 else ""))
                    self.assertLessEqual(item["start"], item.get("end", item["start"]))
                    if item["event"]:
                        record = self.events[item["event"]]
                        self.assertEqual(int(item["start"][:4]), record["y"])
                    self.assertTrue(item["roles"])
                    for role in item["roles"].values():
                        self.bilingual(role)
                    used.update(item["roles"])
                    self.assertTrue(item["refs"])
                    self.assertTrue(set(item["refs"]) <= self.atlas["references"].keys())
            self.assertEqual(len(period["people"]), len(used))
            self.assertEqual(set(period["people"]), used)
            self.assertTrue(used <= names.keys())
            self.assertIn(period["initial"], used | local_ids)

    def test_sources(self):
        for ref in self.atlas["references"].values():
            self.bilingual(ref["description"])
            self.assertTrue(ref["links"])
            for link in ref["links"]:
                if link.startswith("https://"):
                    self.assertRegex(link, r'^https://[^"<>\\\s]+$')
                else:
                    self.assertIn(link, self.registry)
        for connection in self.atlas["connections"]:
            self.assertIn(connection["from"], self.events)
            self.assertIn(connection["to"], self.events)
            self.assertIn(connection["source"], self.registry)
            self.bilingual(connection["text"])

    def test_offices(self):
        for row in self.atlas["leadership"]:
            self.assertIn(row["event"], self.events)
            self.assertTrue(set(row["rada"] + row["cabinet"]) <= self.atlas["names"].keys())
            self.bilingual(row["date"])
            self.bilingual(row["info"])
        # Both December 1919 branches were simultaneous. They share a single
        # event and must not overwrite one another in an index keyed by date.
        split = [r for r in self.atlas["leadership"] if r["event"] == "E041"]
        self.assertEqual(len({r["branch"][0] for r in split}), 2)
        formation = next(r for r in self.atlas["leadership"] if r["event"] == "E078")
        self.assertEqual(formation["rada"], ["P007"])
        self.assertEqual(formation["cabinet"], ["P008"])
