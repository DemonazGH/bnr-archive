"""Verify geospatial and editorial links without network access."""

import json
import re
import unittest
from pathlib import Path


def load(name):
    return json.loads((Path(__file__).resolve().parents[1] / "data" / f"{name}.json").read_text(encoding="utf-8"))


class MapTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        data = load("locations")
        cls.periods = data["periods"]
        cls.places = data["places"]
        cls.topics = data["topics"]
        cls.episodes = data["episodes"]
        cls.events = {row["id"]: row for row in load("events")}

    def test_map_links(self):
        profiles = {row["id"] for row in load("persons")}
        sources = set(load("sources"))
        mapped = set()
        for item in self.episodes:
            city, code = item["city"], item["event"]
            self.assertIn(city, self.places)
            self.assertNotIn((city, code), mapped)
            mapped.add((city, code))
            event = self.events[code]
            self.assertEqual(sum(p["from"] <= event["y"] <= p["to"] for p in self.periods), 1)
            self.assertTrue(item["be"] and item["ru"])
            codes = set(re.findall(r"\bS\d+[a-z]?\b", event["s"]))
            self.assertTrue(codes and codes <= sources, item)
            mentions = {m["id"] for m in event["mentions"]}
            self.assertLessEqual(set(item.get("people", [])), mentions & profiles, item)
        self.assertEqual(set(self.places), {city for city, code in mapped})

    def test_map_topics_describe_local_episodes(self):
        used = set()
        for key, name in self.topics.items():
            self.assertRegex(key, r"^[a-z-]+$")
            self.assertTrue(name["be"].strip() and name["ru"].strip())
        tags = {}
        for item in self.episodes:
            values = item["topics"]
            self.assertTrue(values)
            self.assertEqual(len(values), len(set(values)))
            used.update(values)
            tags[item["city"], item["event"]] = values
        self.assertEqual(used, set(self.topics))
        # A report covers different offices. Narva dealt with refugees.
        self.assertIn("passports", tags["liepaja", "E040"])
        self.assertNotIn("passports", tags["narva", "E040"])
        self.assertNotIn("passports", tags["odesa", "E131"])
        self.assertIn("international", tags["paris", "E066"])
        self.assertNotIn("international", tags["riga", "E066"])
        self.assertIn("journeys", tags["riga", "E066"])
        self.assertNotIn("journeys", tags["lugano", "E128"])

    def test_warsaw_correspondence_and_prague_instructions(self):
        data = load("mail-1920")
        people = {row["id"] for row in load("persons")}
        self.assertEqual(data["date"], "1920-02-05")
        self.assertEqual(len(data["legs"]), 6)
        expected = {
            ("warsaw", "prague"): ("letter", 1824, "vershinin"),
            ("warsaw", "berlin"): ("telegram", 1826, "P024"),
            ("warsaw", "paris"): ("telegram", 1831, "P031"),
            ("prague", "berlin"): ("order", 1824, "representative"),
            ("prague", "riga"): ("order", 1824, "P016"),
            ("prague", "paris"): ("order", 1824, "P031"),
        }
        for leg in data["legs"]:
            pair = leg["from"], leg["to"]
            self.assertTrue(set(pair) <= set(self.places))
            self.assertEqual((leg["kind"], leg["refs"][0]["doc"], leg["recipient"]), expected.pop(pair))
            self.assertEqual(leg["sender"], "vershinin" if leg["kind"] == "order" else "P004")
            for person in (leg["sender"], leg["recipient"]):
                self.assertIn(person, people | {"vershinin", "representative"})
            for field in ("title", "text", "note", "translation"):
                if field in ("note", "translation") and field not in leg:
                    continue
                self.assertEqual(len(leg[field]), 2)
                self.assertTrue(all(s.strip() for s in leg[field]))
            for ref in leg["refs"]:
                self.assertIn(ref["page"], (682, 683, 684))
                self.assertTrue(ref["shelf"])
        self.assertFalse(expected)

    def test_riga_correspondence(self):
        rows = load("mail-riga")["records"]
        dates = {row["date"]: row for row in rows}
        self.assertEqual(list(dates), sorted(row["date"] for row in rows))
        self.assertEqual(len(dates), 14)
        profiles = {row["id"] for row in load("persons")}
        partners = {"P004": "warsaw", "P006": "kaunas", "P041": "kaunas",
                    "denmark": "copenhagen", "P069": "copenhagen"}
        self.assertEqual({row["person"] for row in rows}, set(partners))
        self.assertTrue((set(partners) - {"denmark"}) | {"P016"} <= profiles)
        self.assertEqual({r["date"] for r in rows if r.get("uncertainFrom")}, {"1920-01-20"})
        self.assertEqual({r["date"] for r in rows if r["kind"] == "indirect"}, {"1920-01-20", "1921-07-10"})
        self.assertEqual(len({r["doc"] for r in rows}), 12)
        for row in rows:
            self.assertEqual({row["from"], row["to"]}, {"riga", partners[row["person"]]})
            self.assertTrue({row["from"], row["to"]} <= self.places.keys())
            self.assertEqual(row["book"], 1 if row["doc"] <= 2273 else 2)
            self.assertTrue(row["page"] > 0 and row["shelf"])
            for field in ("title", "text"):
                self.assertEqual(len(row[field]), 2)
                self.assertTrue(all(s.strip() for s in row[field]))
            if row["kind"] == "indirect":
                reply = dates[row["pair"]]
                self.assertEqual(reply["pair"], row["date"])
                self.assertLess(row["date"], reply["date"])
                self.assertEqual((row["from"], row["to"]), (reply["to"], reply["from"]))
                for field in ("person", "doc", "book", "page", "shelf"):
                    self.assertEqual(row[field], reply[field])

    def test_kaunas_correspondence(self):
        rows = load("mail-kaunas")["records"]
        docs = {r["doc"]: r for r in rows}
        self.assertEqual(len(docs), len(rows))
        self.assertEqual(len(rows), 15)
        self.assertFalse(docs.keys() & {r["doc"] for r in load("mail-riga")["records"]})
        self.assertEqual([r["doc"] for r in rows if r["kind"] == "draft"], [2992, 3121])
        self.assertEqual(docs[3121]["date"], "1922-02")
        self.assertEqual(docs[3121]["shares"], [15000, 5000])
        self.assertEqual(docs[2988]["related"], 2992)
        self.assertEqual(docs[2992]["related"], 2997)
        self.assertEqual(docs[3103]["also"], "P008")
        self.assertEqual([r["doc"] for r in rows if r["from"] == "kaunas"], [2882, 2992, 3121])
        partners = {"P008": "berlin", "P007": "prague", "vershinin": "prague", "P016": "riga"}
        profiles = {p["id"] for p in load("persons")}
        self.assertTrue({"P006", "P007", "P008", "P016"} <= profiles)
        for row in rows:
            self.assertEqual({row["from"], row["to"]}, {"kaunas", partners[row["person"]]})
            self.assertTrue({row["from"], row["to"]} <= self.places.keys())
            self.assertTrue(row["page"] > 0 and row["shelf"])
            if "related" in row:
                self.assertIn(row["related"], docs)
            for field in ("title", "text", "note"):
                if field != "note" or field in row:
                    self.assertEqual(len(row[field]), 2)
                    self.assertTrue(all(s.strip() for s in row[field]))

    def test_periods_and_documented_routes(self):
        for p in self.periods:
            points = {(item["city"], item["event"]) for item in self.episodes
                      if p["from"] <= self.events[item["event"]]["y"] <= p["to"]}
            self.assertIn(p["city"], {city for city, code in points})
            if "route" in p:
                for city in p["route"]["cities"]:
                    self.assertIn((city, p["route"]["event"]), points)
        for key, place in self.places.items():
            self.assertRegex(key, r"^[a-z-]+$")
            self.assertTrue(place["be"] and place["ru"])
            lon, lat = place["point"]
            self.assertTrue(-28 < lon < 74 and 25 < lat < 78)

    def test_offline_geometry(self):
        layers = load("europe")
        for key in ("land", "lakes"):
            self.assertEqual(layers[key]["type"], "MultiPolygon")
            for polygon in layers[key]["coordinates"]:
                outer = polygon[0]
                self.assertEqual(outer[0], outer[-1])
                signed_area = sum(x * v - y * u for (x, y), (u, v) in zip(outer, outer[1:]))
                self.assertLess(signed_area, 0)
        self.assertEqual(layers["rivers"]["type"], "MultiLineString")
        for line in layers["rivers"]["coordinates"]:
            self.assertGreater(len({tuple(pt) for pt in line}), 1)
