"""Check document links and requests against the local archive."""

import json
import unittest
from urllib.parse import urlsplit

from build.validate import DATA, unique_keys


def load(name):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"),
                      object_pairs_hook=unique_keys)


class DocumentsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        data = load("documents")
        cls.records = data["records"]
        cls.wanted = data["wanted"]
        cls.paths = data["paths"]
        cls.league = {r["id"] for r in load("league")["records"]}
        cls.passports = {"passport-" + p["id"] for p in load("passport-collection")["records"]}

    def check_entries(self, rows, fields):
        self.assertIsInstance(rows, list)
        self.assertTrue(rows)
        self.assertEqual(len(rows), len({row["id"] for row in rows}), "Duplicate ID")
        for row in rows:
            with self.subTest(id=row["id"]):
                self.assertRegex(row["id"], r"^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")
                for field in fields:
                    pair = row[field]
                    self.assertIsInstance(pair, list)
                    self.assertEqual(len(pair), 2, field)
                    self.assertTrue(all(isinstance(s, str) and s.strip() for s in pair), field)

    def test_records(self):
        self.check_entries(self.records, ("date", "title", "actor", "to", "summary", "evidence"))
        targets = {
            "people": {p["id"] for p in load("persons")},
            "events": {e["id"] for e in load("events")},
        }
        for row in self.records:
            with self.subTest(id=row["id"]):
                self.assertIs(type(row["year"]), int)
                self.assertIn(row["year"], range(1000, 10000))
                self.assertIn(row["format"], {"scan", "text", "reference", "press"})
                for field, allowed in targets.items():
                    ids = row[field]
                    self.assertIsInstance(ids, list)
                    self.assertEqual(len(ids), len(set(ids)))
                    self.assertTrue(set(ids) <= allowed, set(ids) - allowed)
                self.assertTrue(row["refs"])
                for ref in row["refs"]:
                    self.assertTrue(ref["label"].strip())
                    if "note" in ref:
                        self.assertEqual(len(ref["note"]), 2)
                        self.assertTrue(all(s.strip() for s in ref["note"]))
                    if "quoteBe" in ref:
                        self.assertTrue(ref["quoteBe"].strip())
                        self.assertIn("note", ref)
                    self.assertNotRegex(ref["url"], r'[\s<>"\\\x00-\x1f]')
                    url = urlsplit(ref["url"])
                    self.assertEqual(url.scheme, "https")
                    self.assertTrue(url.hostname)
                    self.assertIsNone(url.username)

    def test_hramada_press(self):
        trial = next(row for row in self.records if row["id"] == "hramada-1928")
        self.assertEqual(trial["format"], "press")
        self.assertEqual(trial["events"], ["E095"])
        self.assertEqual(trial["year"], 1928)
        scans = {urlsplit(ref["url"]).hostname: ref for ref in trial["refs"]}
        self.assertTrue(scans["files.knihi.com"]["url"].endswith("224945-1928-5.pdf#page=1"))
        self.assertIn("часьць грошы", scans["files.knihi.com"]["quoteBe"])
        self.assertTrue(scans["jbc.bj.uj.edu.pl"]["url"].endswith("70409527.pdf#page=3"))
        self.assertNotIn("quoteBe", scans["jbc.bj.uj.edu.pl"])

    def test_wanted_targets(self):
        self.check_entries(self.wanted, ("title", "need", "where"))
        documents = {row["id"] for row in self.records}
        self.assertFalse(documents & (self.league | self.passports), "Ambiguous document ID")
        for row in self.wanted:
            with self.subTest(id=row["id"]):
                self.assertIn(row["document"], documents | self.league | self.passports)
        requests = {row["id"]: row["document"] for row in self.wanted}
        self.assertEqual(requests["memorial-1932"], "presidium-1932")
        memorial = next(row for row in self.wanted if row["id"] == "memorial-1932")
        for where in memorial["where"]:
            self.assertIn("LVVA", where)
            self.assertIn("Form. A Sent.", where)
            self.assertIn("R1876/1A/39922/39922", where)

    def test_kaunas_treaty(self):
        treaty = {row["id"]: row for row in self.records}["kaunas-1920"]
        self.assertEqual(treaty["year"], 1920)
        self.assertTrue({"P001", "P006"} <= set(treaty["people"]))
        self.assertIn("E059", treaty["events"])
        self.assertTrue(any(urlsplit(r["url"]).hostname == "skaryna.org" for r in treaty["refs"]))
        self.assertIn("treaty", self.league)

    def test_connections_and_scans(self):
        ids = {row["id"] for row in self.records} | self.league | self.passports
        covered = set()
        for path in self.paths:
            self.assertEqual(len(path["title"]), 2)
            self.assertGreaterEqual(len(path["ids"]), 2)
            self.assertEqual(len(set(path["ids"])), len(path["ids"]))
            self.assertLessEqual(set(path["ids"]), ids)
            self.assertFalse(covered.intersection(path["ids"]))
            covered.update(path["ids"])
        for row in self.records:
            self.assertEqual(bool(row.get("pages")), row["format"] == "scan")
            for url in row.get("pages", []):
                self.assertEqual(urlsplit(url).scheme, "https")
                self.assertTrue(urlsplit(url).hostname)
        catalogue = {row["id"]: row for row in self.records}
        self.assertEqual(len(catalogue["baltic-1920"]["pages"]), 15)
        self.assertIn("E123", catalogue["baltic-1920"]["events"])
        self.assertIn("E124", catalogue["estonia-cover"]["events"])
