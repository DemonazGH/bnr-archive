"""Offline checks for passport records, their provenance and map markers."""

from datetime import date
import json
import unittest
from urllib.parse import urlsplit

from build.validate import DATA, unique_keys


def load(name):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"),
                      object_pairs_hook=unique_keys)


class PassportCollectionTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.records = load("passport-collection")["records"]
        cls.by_id = {record["id"]: record for record in cls.records}
        cls.commons = load("passport-commons")
        cls.people = {person["id"]: person for person in load("persons")}

    def bilingual(self, value):
        self.assertIsInstance(value, list)
        self.assertEqual(len(value), 2)
        for text in value:
            self.assertIsInstance(text, str)
            self.assertTrue(text.strip())

    def https(self, url):
        self.assertIsInstance(url, str)
        self.assertNotRegex(url, r'[\s<>"\\\x00-\x1f]')
        parsed = urlsplit(url)
        self.assertEqual(parsed.scheme, "https", url)
        self.assertTrue(parsed.hostname, url)
        self.assertIsNone(parsed.username, url)
        return parsed.hostname

    def test_issuance_records(self):
        steps = load("passport-issuance")["steps"]
        by_id = {s["id"]: s for s in steps}
        self.assertEqual(len(by_id), len(steps))
        dates = [date.fromisoformat(s["date"]) for s in steps]
        self.assertEqual(dates, sorted(dates))
        for s in steps:
            with self.subTest(step=s["id"]):
                self.assertRegex(s["id"], r"^[a-z][a-z0-9-]*$")
                self.bilingual(s["title"])
                self.bilingual(s["body"])
                self.assertRegex(s["source"], r"^№ \d+ · Т. I, кн. [12], с. \d+")
                self.assertEqual(self.https(s["url"]), "knihi-online.com")
                self.assertFalse(set(s["people"]) - self.people.keys())
                if "passport" in s:
                    self.assertIn(s["passport"], self.by_id)
        fees = by_id["fees"]
        self.assertIn("1365", fees["source"])
        self.assertEqual([r["marks"] for r in fees["rates"]], [50, 25, 5])
        for rate in fees["rates"]:
            self.bilingual(rate["label"])
        self.assertEqual(by_id["renewal"]["passport"], "lastouski")

    def test_records_and_people(self):
        self.assertEqual(len(self.by_id), len(self.records), "Duplicate passport ID")
        # A profile can identify the issuing official rather than the holder.
        expected = {"libin": "P025", "anton": None, "klara": None, "leonard": "P012",
                    "bialik": "P023", "janka": "P030", "halavinski": None}
        for key, person in expected.items():
            with self.subTest(record=key):
                self.assertEqual(self.by_id[key]["person"], person)
        self.assertIn("Янка", self.people["P030"]["имя_рус"])
        self.assertIn("Янк", self.by_id["janka"]["name"][0])
        self.assertIn("Антон", self.by_id["anton"]["name"][0])
        for record in self.records:
            with self.subTest(record=record["id"]):
                self.assertRegex(record["id"], r"^[a-z][a-z0-9-]*$")
                for field in ("name", "date", "office", "summary", "holding", "sourceName", "role"):
                    self.bilingual(record[field])
                self.assertIsInstance(record["number"], str)
                self.https(record["source"])
                if record["person"] is not None:
                    self.assertIn(record["person"], self.people)

    def test_catalogue_issue_dates_and_kinds(self):
        for record in self.records:
            with self.subTest(record=record["id"]):
                self.assertIn(record["kind"], {"civil", "diplomatic"})
                places = [p for p in record["places"] if p["role"] == "issue"]
                self.assertLessEqual(len(places), 1)
                issued = record["issued"]
                if issued is not None:
                    self.assertRegex(issued, r"^19\d{2}(-\d{2}-\d{2})?$")
                    self.assertIn(issued[:4], record["year"][0])
                    if len(issued) == 10:
                        self.assertEqual(record["date"], [date.fromisoformat(issued).isoformat()] * 2)
                if not record["pages"] and record["id"] not in self.commons:
                    self.bilingual(record["notice"])
                if "relative" in record:
                    self.assertIn(record["relative"], self.by_id)
                    self.bilingual(record["relation"])

        # A signature, a licence, or a later extension must not become an issue date.
        self.assertIsNone(self.by_id["duseuski-19"]["issued"])
        self.assertFalse(self.by_id["duseuski-19"]["places"])
        self.assertEqual(self.by_id["duseuski-19"]["date"], ["Падпісаны 1919-11-05", "Подписан 1919-11-05"])
        self.assertEqual(self.by_id["achramovic"]["number"], "126")
        self.assertEqual(self.by_id["achramovic"]["issued"], "1920")
        self.assertEqual(self.by_id["duseuski-474"]["issued"], "1920-10-25")
        self.assertEqual(self.by_id["halavinski"]["issued"], "1919-04-19")
        self.assertEqual(self.by_id["klara"]["issued"], "1920-11-04")
        self.assertEqual(self.by_id["janka"]["issued"], "1922")
        self.assertIn("1920", self.by_id["janka"]["notice"][0])

    def test_archivy_diplomatic_passports(self):
        registry = load("sources")
        for key, person, number, issued, source in (
            ("jakubiecki", "P037", "52", "1919-08-20", "S141"),
            ("lastouski", "P006", "", "1919-12-15", "S142"),
            ("vasilkouski", "P053", "302", "1920-06-25", "S143"),
        ):
            with self.subTest(record=key):
                record = self.by_id[key]
                self.assertEqual(record["kind"], "diplomatic")
                self.assertEqual(record["person"], person)
                self.assertEqual(record["number"], number)
                self.assertEqual(record["issued"], issued)
                self.assertIn(record["source"], registry[source]["t"])
                self.bilingual(record["noticeTitle"])

        # The circular was written in Riga. It does not specify the place of issue.
        record = self.by_id["vasilkouski"]
        self.assertNotIn("issue", [p["role"] for p in record["places"]])
        self.assertEqual(record["noticeSource"], "more")
        self.assertIn("2608", record["moreName"][0])
        self.https(record["more"])

    def test_page_sources_and_credits(self):
        for key in ("libin", "anton"):
            self.assertEqual(len(self.by_id[key]["pages"]), 4, key)
        for key in ("klara", "leonard"):
            self.assertEqual(self.by_id[key]["pages"], [])
            self.assertTrue(self.commons[key])
        self.assertTrue(self.commons.keys() <= self.by_id.keys())
        for record in self.records:
            key = record["id"]
            self.assertIsInstance(record["pages"], list)
            for index, page in enumerate(record["pages"] + self.commons.get(key, [])):
                with self.subTest(record=key, page=index):
                    for field in ("title", "description", "rights"):
                        self.bilingual(page[field])
                    self.assertIsInstance(page["transcript"], str)
                    self.assertIsInstance(page["credit"], str)
                    self.assertTrue(page["credit"].strip())
                    self.https(page["source"])
                    if page["image"].startswith("photos/"):
                        self.assertRegex(page["image"], rf"^photos/{key}/[a-z0-9-]+\.(jpg|png)$")
                        self.assertTrue((DATA.parent / "public" / page["image"]).is_file())
                    elif page["image"]:
                        self.https(page["image"])
                    if "remote" in page:
                        self.https(page["remote"])
                    if key in self.commons:
                        self.assertEqual(urlsplit(page["source"]).hostname, "commons.wikimedia.org")
                        self.assertEqual(self.https(page["remote"]), "upload.wikimedia.org")

    def test_bialik_facsimiles_keep_the_published_figure_order(self):
        record = self.by_id["bialik"]
        pages = record["pages"]
        files = ["cover-1.jpg", "page-5.png", "page-6.jpg", "page-4.png", "page-7.png", "page-2.png"]
        self.assertEqual([p["image"] for p in pages], ["photos/bialik/" + f for f in files])
        journal = record["source"].split("#")[0]
        for i, page in enumerate(pages, 1):
            with self.subTest(figure=i):
                self.bilingual(page["shortTitle"])
                self.assertIn("НАРБ", page["credit"])
                self.assertIn(f"Ил. {i} ·", page["title"][1])
                if i in (1, 3):
                    self.assertEqual(page["source"], record["more"] + ("#page=2" if i == 1 else "#page=1"))
                else:
                    self.assertEqual(page["source"], journal + ("#page=3" if i == 2 else "#page=4"))

    def test_luckevic_passport_and_route(self):
        record = self.by_id["luckevic"]
        self.assertEqual(record["kind"], "diplomatic")
        self.assertEqual(record["person"], "P004")
        self.assertEqual(record["signer"], "P009")
        self.assertEqual(record["number"], "43")
        self.assertEqual(record["issued"], "1919-04-10")
        self.assertEqual(record["source"], "https://eais.archyvai.lt/repo-ext/view/313527749")

        pages = record["pages"]
        self.assertEqual(len(pages), 4)
        for i, leaf in enumerate(("12", "12v", "13", "13v"), 1):
            with self.subTest(leaf=leaf):
                page = pages[i - 1]
                self.assertEqual(page["image"], f"photos/luckevic/leaf-{i}.jpg")
                self.assertEqual(page["source"], record["source"])
                self.assertIn(f"F. 582, ap. 2, b. 87, l. {leaf} · EAIS {12 + i:05d}", page["credit"])
                self.bilingual(page["shortTitle"])
                for rights in page["rights"]:
                    self.assertIn("Viešoji sritis", rights)
                    self.assertIn("2026-12-19", rights)
        self.assertIn("№ 43", pages[0]["transcript"])
        self.assertIn("six mois", pages[1]["transcript"])
        self.assertIn("sechs Monate", pages[2]["transcript"])

        # Grodno is the place of issue. The two Berlin permits concern different trips.
        supa = "https://docs.rferl.org/be-BY/2018/03/23/f485be28-9988-40ec-9f9a-9416f8a09a84.pdf#page=183"
        letter = "https://sd.usd.cas.cz/pdfs/sod/2007/01/03.pdf#page=6"
        warsaw = "https://knihi-online.com/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-1.html?page=103"
        route = [
            ("1919-04-10", "Гродно", "issue", 1, []),
            ("1919-04-24", "Берлин", "visa", 4, [supa]),
            ("1919-04-26", "Шандау", "record", 4, []),
            ("1919-04-29", "Прага", "record", None, [supa, letter]),
            ("1919-05-03", "Шандау", "record", 4, []),
            ("1919-05-17", "Берлин", "visa", 4, []),
            ("1919-08-18", "Париж", "visa", 4, []),
            ("1919-08-29", "Делль", "record", 2, []),
            ("1919-09-01", "Варшава", "record", None, [warsaw]),
            ("1919-10-03", "Вильно", "record", 3, []),
        ]
        self.assertEqual(len(record["places"]), len(route))
        for place, (day, city, role, page, refs) in zip(record["places"], route):
            with self.subTest(day=day, city=city):
                stop = place["stop"]
                self.assertEqual(stop["date"], day)
                self.assertEqual(place["label"][1], city)
                self.assertEqual(place["role"], role)
                self.assertEqual(place.get("page"), page)
                self.assertEqual(place["url"], record["source"] if page else refs[0])
                self.assertIs(stop["trace"], role != "issue")
                self.bilingual(stop["evidence"])
                self.assertEqual([ref["url"] for ref in stop["refs"]], refs)
                for ref in stop["refs"]:
                    self.bilingual(ref["label"])

    def test_places(self):
        for record in self.records:
            self.assertIsInstance(record["places"], list)
            for index, place in enumerate(record["places"]):
                with self.subTest(record=record["id"], place=index):
                    self.bilingual(place["label"])
                    self.bilingual(place["detail"])
                    self.https(place["url"])
                    if "page" in place:
                        pages = self.commons.get(record["id"], record["pages"])
                        self.assertTrue(1 <= place["page"] <= len(pages))
                        leaf = pages[place["page"] - 1]
                        self.assertIn(place["url"], (leaf["source"], leaf["image"]))
                    self.assertIn(place["role"], {"issue", "visa", "destination", "record", "residence"})
                    lon, lat = place["point"]
                    self.assertIn(type(lon), (int, float))
                    self.assertIn(type(lat), (int, float))
                    self.assertTrue(-180 <= lon <= 180 and -90 <= lat <= 90)

    def test_issue_locations_are_not_destinations(self):
        # Compare with the atlas to catch reversed axes as well as wrong cities.
        cities = load("locations")["places"]
        expected = {"libin": "berlin", "anton": "tallinn", "klara": "berlin",
                    "leonard": "minsk", "bialik": "istanbul", "halavinski": "hrodna",
                    "bernstein": "berlin", "achramovic": "berlin", "janka": "kaunas",
                    "kreceuskaja": "kaunas", "duseuski-474": "riga",
                    "jakubiecki": "vilnius", "lastouski": "minsk", "luckevic": "hrodna"}
        for key, city in expected.items():
            with self.subTest(record=key, city=city):
                issues = [p["point"] for p in self.by_id[key]["places"] if p["role"] == "issue"]
                self.assertEqual(len(issues), 1)
                for actual, target in zip(issues[0], cities[city]["point"]):
                    self.assertAlmostEqual(actual, target, delta=0.25)
