"""Offline editorial checks for the League of Nations correspondence."""

import json
import unittest
from urllib.parse import urlsplit

from build.validate import DATA, unique_keys


def load(name):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"),
                      object_pairs_hook=unique_keys)


class LeagueTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.records = load("league")["records"]
        cls.by_id = {row["id"]: row for row in cls.records}
        cls.people = {p["id"] for p in load("persons")}
        cls.events = {e["id"] for e in load("events")}
        cls.cities = set(load("locations")["places"]) | {"lausanne", "warsaw", "bern", "london", "hague", "lugano", "rome"}

    def text(self, value):
        self.assertIsInstance(value, str)
        self.assertTrue(value.strip())

    def bilingual(self, value):
        self.assertIsInstance(value, list)
        self.assertEqual(len(value), 2)
        for translation in value:
            self.text(translation)

    def test_records_and_translations(self):
        self.assertEqual(len(self.records), len(self.by_id), "Duplicate correspondence ID")
        for key, row in self.by_id.items():
            with self.subTest(record=key):
                self.assertRegex(key, r"^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$")
                self.assertIn(row["group"], {"bnr", "other"})
                self.assertIn(row["topic"], {"borders", "rights", "mandate", "recognition", "politics", "unknown"})
                self.assertIn(row["status"], {"draft", "copy", "sent", "received", "reply", "returned"})
                self.assertIn(row["year"], range(1919, 1947))
                for field in ("date", "title", "actor", "to", "summary", "evidence"):
                    self.bilingual(row[field])
                if "quote" in row:
                    self.text(row["quote"])
                    self.bilingual(row["translation"])

    def test_links_and_places(self):
        for key, row in self.by_id.items():
            with self.subTest(record=key):
                for field, targets in (("people", self.people), ("places", self.cities)):
                    values = row[field]
                    self.assertIsInstance(values, list)
                    self.assertEqual(len(values), len(set(values)))
                    self.assertFalse(set(values) - targets, (field, set(values) - targets))
                if "event" in row:
                    self.assertIn(row["event"], self.events)
                for other in row.get("related", []):
                    self.assertNotEqual(key, other)
                    self.assertIn(key, self.by_id[other]["related"])
                self.assertTrue(row["refs"])
                for ref in row["refs"]:
                    self.text(ref["label"])
                    self.assertNotRegex(ref["url"], r'[\s<>"\\\x00-\x1f]')
                    parsed = urlsplit(ref["url"])
                    self.assertEqual(parsed.scheme, "https")
                    self.assertTrue(parsed.hostname)
                    self.assertIsNone(parsed.username)

    def test_signatories_and_delivery(self):
        # A surviving draft or copy cannot by itself establish delivery.
        cases = {
            "lausanne": ("other", "returned", set()),
            "mediation": ("bnr", "received", {"P006", "P031"}),
            "schools": ("bnr", "draft", {"P008", "P006"}),
            "hymans-reply": ("other", "reply", {"P006", "P008"}),
            "protection": ("bnr", "sent", {"P017"}),
            "mandate": ("bnr", "received", {"P007", "P015", "P017", "P031", "P006"}),
            "vilna-mandate": ("bnr", "received", {"P008"}),
            "lastouski": ("other", "received", {"P006"}),
            "committee-1924": ("other", "received", {"P006"}),
            "zacharka-1928": ("bnr", "received", {"P010", "P007"}),
            "signature": ("bnr", "draft", {"P008"}),
            "recognition": ("bnr", "received", {"P007"}),
            "prague-1926": ("bnr", "copy", {"P007"}),
            "presidium-1932": ("bnr", "received", {"P010"}),
        }
        for key, expected in cases.items():
            with self.subTest(record=key):
                row = self.by_id[key]
                self.assertEqual((row["group"], row["status"], set(row["people"])), expected)
        protection = self.by_id["protection"]
        self.assertIn("protection", protection["quote"])
        self.assertTrue(any("428" in ref["label"] for ref in protection["refs"]))
        self.assertEqual(protection["places"], ["kaunas", "geneva"])
        self.assertEqual(self.by_id["mediation"]["event"], "E060")
        self.assertEqual(self.by_id["hymans-reply"]["event"], "E069")
        # The treaty dates from 1920. Its translation was forwarded in 1927.
        self.assertEqual((self.by_id["treaty"]["year"], self.by_id["treaty"]["event"]), (1927, "E059"))

    def test_geneva_dossier_and_distinct_registrations(self):
        labels = [r["label"] for d in self.records for r in d["refs"]]
        for n in (9659, 9682, 13247, 14310, 15124, 15304, 15752, 15987, 22126, 23337,
                  27200, 29545, 38457, 38576, 39005, 40886, 57851, 63284):
            self.assertTrue(any(label.startswith(f"R586/11/{n}/9659 · PDF ") for label in labels), n)
        for key, code in (("autonomy", "R579/11/13768/6596"), ("hague", "R1588/40/13669/13669"),
                          ("committee-1924", "R1619/41/39058/1153"), ("lastouski", "R1619/41/39058/1153")):
            self.assertTrue(any(r["label"].startswith(code) for r in self.by_id[key]["refs"]), key)
        for key, number in (("mandate", 38457), ("vilna-mandate", 38576), ("lastouski", 39005)):
            self.assertIn(str(number), self.by_id[key]["refs"][0]["label"])
            self.assertEqual(self.by_id[key]["date"][1], "1 сентября 1924")
        self.assertIn("committee-1924", self.by_id["lastouski"]["related"])
        self.assertEqual(self.by_id["london-plan"]["status"], "draft")
        self.assertEqual(self.by_id["london-telegram"]["status"], "received")

    def test_minority_dossier_and_distinct_correspondents(self):
        ids = {
            "commission-1923": (31544, "bnr"),
            "bialystok-1924": (38129, "other"),
            "petition-184": (38829, "bnr"),
            "schools-poland": (40089, "other"),
            "recognition": (42844, "bnr"),
            "committee-1925": (46695, "other"),
        }
        files = [r for r in self.records if r["refs"][0]["label"].startswith("R1692/")]
        self.assertEqual([r["id"] for r in files], list(ids))
        for r in files:
            number, group = ids[r["id"]]
            self.assertEqual(r["group"], group)
            self.assertTrue(r["refs"][0]["label"].startswith(f"R1692/41/{number}/31544 · PDF "))
            self.assertEqual(urlsplit(r["refs"][0]["url"]).hostname, "archives.ungeneva.org")
        for key, letter in (("prisoners", "bialystok-1924"), ("government-statement", "commission-1923")):
            self.assertEqual(self.by_id[key]["status"], "copy")
            self.assertIn(letter, self.by_id[key]["related"])
            self.assertEqual(self.by_id[letter]["status"], "received")
        self.assertEqual(self.by_id["petition-184"]["status"], "reply")
        self.assertIn("schools-poland", self.by_id["recognition"]["related"])
        self.assertEqual(self.by_id["recognition"]["date"][1], "7 марта 1925")

    def test_parliamentary_petition_in_polish_files(self):
        row = self.by_id["deputies"]
        self.assertEqual(row["group"], "other")
        self.assertEqual(row["places"], ["vilnius", "geneva"])
        for summary in row["summary"]:
            self.assertIn("4/14354/14354", summary)
        scans = [r for r in row["refs"] if urlsplit(r["url"]).hostname == "www.szukajwarchiwach.gov.pl"]
        for label in ("2271 · 14–27", "2271 · 12 · 4/14354/14354", "2271 · 93", "2270 · 10–12"):
            self.assertTrue(any(label in scan["label"] for scan in scans), label)

    def test_parliamentary_review_and_prague_files(self):
        registration = {
            "deputies": ["R2169/4/14354/14354", "R2169/4/16128/14354", "R2170/4/16987/14354"],
            "deputies-review": ["R2170/4/16987/14354"],
            "prague-petition": ["R2170/4/28052/14354"],
            "prague-followup": ["R2170/4/30626/14354", "R2170/4/32885/14354"],
            "examination": ["R2170/4/33421/14354"],
        }
        for key, codes in registration.items():
            row = self.by_id[key]
            geneva = [r["label"].split()[0] for r in row["refs"]
                      if urlsplit(r["url"]).hostname == "archives.ungeneva.org"]
            self.assertCountEqual(geneva, codes, key)
        review = self.by_id["deputies-review"]
        self.assertIn("deputies-review", self.by_id["deputies"]["related"])
        self.assertIn("prague-followup", review["related"])
        self.assertEqual(review["date"], ["20 студзеня 1931", "20 января 1931"])
        self.assertIn("sans la signaler à l'attention du Conseil", review["quote"])
        for evidence in review["evidence"]:
            self.assertIn("C.221.1931.I", evidence)
            self.assertIn("2704/31", evidence)
        for pages in ("19–23", "24–28", "7–10"):
            self.assertIn(pages, review["refs"][0]["label"])
        self.assertTrue(any("Mironowicz" in r["label"] for r in review["refs"]))
        self.assertNotIn("C.315.1932.I", str(review["refs"]))

    def test_prague_story_sources_and_translations(self):
        story = load("prague")
        for field in ("title", "subtitle", "lead"):
            self.bilingual(story[field])
        self.assertEqual([c["part"] for c in story["chapters"]], ["may", "august", "reply", "outcome"])
        for chapter in story["chapters"]:
            with self.subTest(part=chapter["part"]):
                record = self.by_id[chapter["record"]]
                prefix = f'R2170/4/{chapter["file"]}/14354 '
                refs = [ref for ref in record["refs"] if ref["label"].startswith(prefix)]
                self.assertEqual(len(refs), 1)
                self.assertEqual(urlsplit(refs[0]["url"]).hostname, "archives.ungeneva.org")
                for field in ("date", "step", "heading", "result", "check", "note"):
                    self.bilingual(chapter[field])
                if "excerpt" in chapter:
                    self.bilingual(chapter["excerpt"])
                    self.bilingual(chapter["caption"])
                self.assertTrue(chapter["body"])
                for paragraph in chapter["body"]:
                    self.bilingual(paragraph)
                self.assertTrue(chapter["leaves"])
                for pages, *labels in chapter["leaves"]:
                    self.text(pages)
                    self.bilingual(labels)

    def test_prague_originals_and_polish_reply(self):
        may = self.by_id["prague-petition"]
        august = self.by_id["prague-followup"]
        self.assertEqual(may["actor"], august["actor"])
        self.assertEqual(august["date"], ["21 жніўня 1931", "21 августа 1931"])
        for row in (may, august):
            self.assertIn("Васіль Русак", row["summary"][0])
            self.assertIn("Мікалай Вяршынін", row["summary"][0])
            self.assertIn("Василий Русак", row["summary"][1])
            self.assertIn("Николай Вершинин", row["summary"][1])
        # The August petition misquotes the number on the Secretariat's May letter.
        self.assertIn("R2170/4/28052/14354 · PDF 3–5", may["refs"][0]["label"])
        for evidence, error in zip(may["evidence"], ("памылкова", "ошибочно")):
            self.assertIn("7 мая", evidence)
            self.assertRegex(evidence, rf"№ 4/28052/14354.*{error}.*4/28052/15354.*30626, с\. 42")
        for ref, number, pages in zip(august["refs"], (30626, 32885), ("50–54", "29–32")):
            self.assertTrue(ref["label"].startswith(f"R2170/4/{number}/14354 · PDF "))
            self.assertIn(pages, ref["label"])
        for evidence, november, december in zip(august["evidence"], ("лістапада", "ноября"),
                                               ("снежня", "декабря")):
            self.assertRegex(evidence, rf"4/30626/14354.*3192/31.*28 {november}.*4405/31")
            self.assertRegex(evidence, rf"C\.905\.1931\.I.*8 {december}.*9 {december}")

    def test_prague_examination_and_publication(self):
        row = self.by_id["examination"]
        self.assertEqual(row["date"], ["12 лютага 1932", "12 февраля 1932"])
        self.assertEqual(row["places"], ["geneva"])
        self.assertIn("clore l'examen de la pétition sans la signaler à l'attention du Conseil", row["quote"])
        label = row["refs"][0]["label"]
        self.assertTrue(label.startswith("R2170/4/33421/14354 · PDF "))
        for pages in ("7–8", "16–18", "23", "25–27"):
            self.assertIn(pages, label)
        # Council members received the letter before Poland declined publication.
        for evidence, february, march in zip(row["evidence"], ("лютага", "февраля"), ("сакавіка", "марта")):
            self.assertIn(f"19 {february}", evidence)
            for name in ("Massigli", "Fotitch", "Andvord", "Gwiazdowski"):
                self.assertIn(name, evidence)
            self.assertRegex(evidence, rf"C\.315\.1932\.I.*5 {march}.*7 {march}.*17 {march}")
            self.assertIn("Journal officiel", evidence)
            self.assertIn("1151/32", evidence)

    def test_lugano_letter_and_registry(self):
        row = self.by_id["zacharka-1928"]
        self.assertEqual(row["places"], ["prague", "lugano"])
        ref = row["refs"][0]
        self.assertIn("R1829/1A/781/173 · PDF 61–63, 129 · № 35", ref["label"])
        self.assertIn("krechevsky-1927", row["related"])
        event = next(e for e in load("events") if e["id"] == row["event"])
        self.assertEqual((event["id"], event["y"], event["s"]), ("E128", 1928, "S140"))
        self.assertEqual([m["id"] for m in event["mentions"]], row["people"])
        self.assertIn(ref["url"], load("sources")[event["s"]]["t"])

    def test_zacharka_registry_and_archive_links(self):
        row = self.by_id["presidium-1932"]
        self.assertEqual(row["topic"], "politics")
        self.assertEqual(row["places"], ["prague", "geneva"])
        for actor in row["actor"]:
            self.assertIn("Захарка", actor)
        catalogue = row["refs"][0]
        self.assertIn("R1876/1A/39922/39922", catalogue["label"])
        self.assertEqual(catalogue["url"], "https://archives.ungeneva.org/petitions-for-the-independence-of-bielorussia")
        event = {e["id"]: e for e in load("events")}[row["event"]]
        self.assertEqual((event["id"], event["y"], event["s"]), ("E127", 1932, "S139"))
        self.assertEqual([m["id"] for m in event["mentions"]], row["people"])
        self.assertIn(catalogue["url"], load("sources")[event["s"]]["t"])
        episodes = {e["event"]: e for p in load("atlas")["periods"] for e in p["episodes"]}
        episode = episodes[event["id"]]
        self.assertEqual((episode["start"], episode["end"]), ("1932-11-20", "1932-11-23"))
        self.assertIn("P010", episode["roles"])

    def test_vilna_protest_and_internal_note(self):
        row = self.by_id["vilna-1934"]
        self.assertEqual(row["date"], ["24 верасня 1934", "24 сентября 1934"])
        self.assertEqual(row["topic"], "mandate")
        self.assertEqual(row["places"], ["vilnius", "geneva"])
        # The 1934 committee explicitly referred to the 1918 declaration.
        self.assertEqual(row["event"], "E010")
        for summary in row["summary"]:
            self.assertIn("Рада БНР", summary)
            self.assertIn("1918", summary)
        for evidence, month in zip(row["evidence"], ("кастрычніка", "октября")):
            self.assertIn(f"8 {month} 1934", evidence)
            self.assertIn(f"11 {month}", evidence)
        ref = row["refs"][0]
        self.assertTrue(ref["label"].startswith("R3637/1/10502/10502/Jacket1 · XXVI"))
        self.assertIn("30–34", ref["label"])
        self.assertIn("425", ref["label"])
        self.assertEqual(urlsplit(ref["url"]).hostname, "archives.ungeneva.org")
        self.assertTrue(ref["url"].endswith("-associations-and-individuals"))

    def test_prometheus_speaker_is_separate_from_the_committee_letters(self):
        row = self.by_id["prometheus-1936"]
        self.assertEqual((row["year"], row["topic"], row["status"]), (1936, "rights", "received"))
        self.assertEqual(row["group"], "other")
        self.assertEqual(row["places"], ["warsaw", "geneva"])
        self.assertEqual(row["people"], [])  # P052 is identified in the press only.
        self.assertEqual(row["links"][0]["href"], "#prometheus-1936")
        self.assertIn("R3630/1/5028/2692/Jacket1", row["refs"][0]["label"])
        self.assertEqual(urlsplit(row["refs"][0]["url"]).hostname, "archives.ungeneva.org")
        story = load("prometheus")
        for field in ("title", "route", "lead", "opening", "identity", "mandate", "resolution", "end", "search"):
            self.bilingual(story[field])
        for item in story["press"] + story["documents"]:
            self.bilingual(item["note"])
        self.assertEqual([x["language"] for x in story["press"]], ["pl", "uk"])
        self.assertEqual([(x["language"], x["pages"]) for x in story["documents"]],
                         [("en", "7–8, 13–14"), ("fr", "9–10, 15–16")])
        self.assertEqual([x["date"] for x in story["timeline"]], ["1936-10-02", "1936-10-03", "1936-10-06"])
        for item in story["timeline"]:
            self.bilingual(item["heading"])
            self.bilingual(item["text"])
        for url in [*story["sources"].values(), *(x["url"] for x in story["press"])]:
            self.assertEqual(urlsplit(url).scheme, "https")
        person = next(p for p in load("persons") if p["id"] == "P052")
        self.assertEqual(person["достоверность"], "подтверждено")
        for key in ("bio", "bioB"):
            self.assertIn("1918", person[key]["b"])
        for code, key in [("S152", "rada"), ("S153", "ipsb")]:
            self.assertIn(code, person["ключевые_источники"].split("|"))
            self.assertIn(story["sources"][key], load("sources")[code]["t"])

    def test_petitions_are_distinct_from_the_rada_memorandum(self):
        # The parliamentary group and both committees acted in their own names.
        for key, year, status in (
            ("arrests", 1922, "reply"),
            ("deputies", 1929, "received"),
            ("deputies-review", 1931, "reply"),
            ("prague-petition", 1931, "reply"),
            ("prague-followup", 1931, "received"),
            ("examination", 1932, "reply"),
            ("vilna-1934", 1934, "received"),
        ):
            with self.subTest(record=key):
                row = self.by_id[key]
                self.assertEqual((row["year"], row["group"], row["status"]), (year, "other", status))
                for actor in row["actor"]:
                    self.assertNotIn("БНР", actor)
        presidium = self.by_id["presidium-1932"]
        self.assertEqual(presidium["year"], 1932)
        for actor in presidium["actor"]:
            self.assertIn("Рады БНР", actor)
        self.assertIn("https://www.belhistory.eu/archives/6471", {r["url"] for r in presidium["refs"]})
