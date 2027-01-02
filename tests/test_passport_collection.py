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
                self.assertIn(record["kind"], {"civil", "diplomatic", "unknown"})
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
            ("lastouski", "P006", "101", "1919-12-15", "S142"),
            ("vasilkouski", "P053", "302", "1920-06-25", "S143"),
        ):
            with self.subTest(record=key):
                record = self.by_id[key]
                self.assertEqual(record["kind"], "diplomatic")
                self.assertEqual(record["person"], person)
                self.assertEqual(record["number"], number)
                self.assertEqual(record["issued"], issued)
                self.assertIn(record["source"], registry[source]["t"])
                if record["pages"]:
                    self.assertNotIn("notice", record)
                    self.assertIn(record["more"], registry[source]["t"])
                else:
                    self.bilingual(record["noticeTitle"])

        # The circular was written in Riga. It does not specify the place of issue.
        record = self.by_id["vasilkouski"]
        self.assertNotIn("issue", [p["role"] for p in record["places"]])
        self.assertEqual(record["noticeSource"], "more")
        self.assertIn("2608", record["moreName"][0])
        self.https(record["more"])

    def test_lastouskaja_separate_diplomatic_passport(self):
        record = self.by_id["lastouskaja"]
        self.assertEqual(record["kind"], "diplomatic")
        self.assertEqual(record["person"], "P064")
        self.assertEqual(record["relative"], "lastouski")
        self.assertEqual(self.by_id["lastouski"]["relative"], record["id"])
        # A registry entry, the return request and the husband's booklet all have
        # numbers of their own. None identifies Stanislava's passport.
        self.assertEqual(record["number"], "")
        self.assertIsNone(record["issued"])
        self.assertEqual(record["pages"], [])
        self.assertNotIn(record["id"], self.commons)
        self.assertEqual(record["places"], [])
        for source in record["sourceName"]:
            self.assertIn("3500", source)
        for source in record["moreName"]:
            self.assertIn("3306", source)
        owner = self.people[record["person"]]
        self.assertFalse(owner["год_рождения"])
        for key in ("bio", "bioB"):
            self.assertIn("Рады БНР", owner[key]["b"])

    def test_riga_statements_distinguish_incident_and_issue(self):
        source = load("sources")["S240"]["t"]
        for key, leaf, number, other in (("tankel", 81, "220", "bogorad"),
                                         ("bogorad", 80, "", "tankel")):
            with self.subTest(key=key):
                record = self.by_id[key]
                self.assertEqual(record["kind"], "unknown")
                self.assertIsNone(record["issued"])
                self.assertEqual(record["number"], number)
                self.assertEqual(record["relative"], other)
                self.assertIn(f"арк. {leaf}", source)
                for lang in (0, 1):
                    self.assertIn("1920-06-01", record["date"][lang])
                    self.assertIn("522а", record["holding"][lang])
                self.assertEqual([p["role"] for p in record["places"]], ["record"])
                page, = record["pages"]
                self.assertEqual(page["image"], f"photos/{key}/lvva-2574-2-3-{leaf}.jpg")
                self.assertEqual(page["credit"], f"LNA LVVA, 2574. f., 2. apr., 3. l., {leaf}. lp.")
        self.assertIn("№ 220 отъ 10.февраля", self.by_id["tankel"]["pages"][0]["transcript"])
        self.assertIn("1892", self.by_id["bogorad"]["pages"][0]["transcript"])

    def test_mamonka_report_distinguishes_the_two_passports(self):
        record = self.by_id["mamonka"]
        self.assertEqual((record["person"], record["number"]), ("P055", "102"))
        self.assertEqual(record["kind"], "diplomatic")
        self.assertIsNone(record["issued"])
        self.assertEqual([p["role"] for p in record["places"]], ["visa", "record"])
        self.assertIn(record["source"], load("sources")["S166"]["t"])
        statement, border, ministry, front, back = record["pages"]
        self.assertIn("дипломатическій паспортъ № 102", statement["transcript"])
        for page, leaf in [(statement, 65), (border, 69), (ministry, 68)]:
            self.assertEqual(page["credit"], f"LNA LVVA, 2574. f., 2. apr., 3. l., {leaf}. lp.")
            self.assertIn(page["source"], load("sources")["S241"]["t"])
        self.assertTrue(ministry["image"].endswith("lvva-68-detail.jpg"))
        for page, frame in [(front, "00373"), (back, "00374")]:
            self.assertIn(frame, page["credit"])
            self.assertEqual(page["source"], record["source"])
        self.assertIn("№ 102", front["transcript"])
        variants = [page["variant"] for page in record["pages"] if "variant" in page]
        self.assertEqual([(v["date"], v["name"], v["number"]) for v in variants], [
            ("1920-06-29", "Wolkowitz", "292"), ("1920-07-06", "Volkovitz", "292"),
            ("1920-07-13", "Вальковіча", "212")])
        self.assertEqual(record["relative"], "mamonka-aleksandra")
        self.assertFalse({"292", "212"} & {r["number"] for r in self.records})
        for lang in (0, 1):
            self.assertIn("1920-06-08", record["date"][lang])
            self.assertIn("№ 102", record["summary"][lang])
            self.assertIn("№ 292", record["notice"][lang])
            self.assertIn("212", record["notice"][lang])
            self.assertIn("№ 725", record["comparisonNote"][lang])
            self.assertIn("00373", record["holding"][lang])
            self.assertIn("00374", record["holding"][lang])

    def test_mamonka_prague_visas_are_not_passport_numbers_or_issue_dates(self):
        source = load("sources")["S246"]["t"]
        for key, spouse, row, reading, visa in (
            ("mamonka", "mamonka-aleksandra", 5, "102.", "261"),
            ("mamonka-aleksandra", "mamonka", 6, "10./168.", "262"),
        ):
            record = self.by_id[key]
            self.assertEqual(record["relative"], spouse)
            self.assertIsNone(record["issued"])
            self.assertEqual(record["kind"], "diplomatic")
            entry = record["pragueVisa"]
            self.assertEqual((entry["row"], entry["reading"], entry["visa"]), (row, reading, visa))
            self.assertEqual(reading.replace(".", ""), record["number"] or record["probableNumber"])
            place, = (p for p in record["places"] if p["role"] == "visa")
            self.assertEqual(place["label"], ["Прага", "Прага"])
            self.assertIn(place["url"], source)
            for text in place["detail"]:
                for value in (visa, "1922-12-11", "1923-01-11"):
                    self.assertIn(value, text)
        wife = self.by_id["mamonka-aleksandra"]
        self.assertEqual((wife["number"], wife["probableNumber"]), ("", "10/168"))
        self.assertIsNone(wife["person"])
        self.assertFalse(wife["pages"])
        self.assertIn(wife["source"], source)
        for text in wife["summary"]:
            self.assertIn("10./168.", text)

    def test_valkovich_register_numbers_are_probable(self):
        for key, spouse, number, person in (
            ("valkovich", "valkovich-aleksandra", "725", "P057"),
            ("valkovich-aleksandra", "valkovich", "726", None),
        ):
            record = self.by_id[key]
            self.assertEqual((record["number"], record["probableNumber"]), ("", number))
            self.assertEqual((record["relative"], record["person"]), (spouse, person))
            self.assertEqual((record["kind"], record["issued"]), ("unknown", "1923-01-13"))
            self.assertEqual(record["places"][0]["role"], "issue")
            self.assertFalse(record["pages"])
            self.assertIn(record["source"], load("sources")["S167"]["t"])
            for lang in (0, 1):
                self.assertIn("00092", record["holding"][lang])
                self.assertIn("№ " + number, record["notice"][lang])
                self.assertIn("12", record["moreName"][lang])

    def test_halavinskaja_passport_508_from_the_consular_register(self):
        record = self.by_id["halavinskaja"]
        self.assertEqual(record["kind"], "unknown")
        self.assertEqual(record["number"], "508")
        self.assertEqual(record["name"], ["Ганна Галавінская", "Анна Головинская"])
        # Entry 844 records a renewal. It supplies neither an issue date nor an office.
        self.assertIsNone(record["issued"])
        self.assertEqual(record["places"], [])
        self.assertEqual(record["pages"], [])
        self.assertNotIn(record["id"], self.commons)
        # The family list names a woman with the same name but supplies no passport number.
        self.assertIsNone(record["person"])
        self.assertNotIn("relative", record)
        self.assertNotEqual(self.by_id["halavinski"].get("relative"), record["id"])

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

    def test_lastouski_passport_101_and_route(self):
        record = self.by_id["lastouski"]
        eais = "https://eais.archyvai.lt/repo-ext/view/313419638"
        book = "https://knihi-online.com/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-1.html?page=120"
        self.assertEqual((record["number"], record["signer"], record["source"], record["more"]),
                         ("101", "P007", eais, book))
        self.assertIn("1568", record["moreName"][0])
        self.assertIn("582.1.45:146&r–146a&r–146f", record["holding"][0])
        self.assertNotIn("notice", record)
        self.assertNotIn("не пазначаны", record["summary"][0])

        # The portrait opens the gallery. Gallery order, archive leaf and EAIS label stay distinct.
        leaves = [("00437", "146v"), ("00436", "146"), ("00438", "146a"), ("00439", "146av"),
                  ("00440", "146b"), ("00441", "146bv"), ("00442", "146c"), ("00443", "146cv"),
                  ("00444", "146d"), ("00445", "146dv"), ("00446", "146e"), ("00447", "146ev"),
                  ("00450", "146f")]
        pages = record["pages"]
        self.assertEqual(len(pages), 13)
        for page, (label, leaf) in zip(pages, leaves):
            with self.subTest(label=label):
                self.assertEqual(page["image"], f"photos/lastouski/eais-{label}.jpg")
                self.assertEqual(page["source"], eais)
                self.assertIn(f"F. 582, ap. 1, b. 45, l. {leaf} · EAIS {label}", page["credit"])
                self.bilingual(page["shortTitle"])
                self.bilingual(page["sourceName"])
                for rights in page["rights"]:
                    self.assertIn("Viešoji sritis", rights)
                    self.assertIn("2026-12-19", rights)
        # Both labels of a repeated frame stay in the credit. The skipped frames are not published.
        self.assertTrue(pages[11]["credit"].endswith("EAIS 00447 = 00448"))
        self.assertTrue(pages[12]["credit"].endswith("EAIS 00450, 00449"))
        files = {p.name for p in (DATA.parent / "public" / "photos" / "lastouski").iterdir()}
        self.assertEqual(files, {f"eais-{label}.jpg" for label, _ in leaves})
        self.assertIn("№ 101", pages[0]["transcript"])
        self.assertIn("Менску 15 сьнежня 1919", pages[0]["transcript"])
        self.assertIn("No. 101", pages[2]["transcript"])
        self.assertIn("Nr. 101", pages[3]["transcript"])
        self.assertIn("да 15 чэрвеня 1921", pages[4]["transcript"])
        self.assertIn("15 juin 1921", pages[5]["transcript"])
        self.assertIn("Romanshorn (Einreise) · 8. DEZ. 1920", pages[6]["transcript"])
        self.assertIn("11 Déc. 1920", pages[7]["transcript"])
        self.assertIn("№ 15708", pages[10]["transcript"])
        self.assertIn("Kontroles postenis № 3", pages[12]["transcript"])

        # Issue, visa destinations and unproven legs stay off the dotted path.
        route = [
            ("1919-12-15", "Минск", "issue", False, 1),
            ("1920-04-19", "Ковно", "visa", False, 3),
            ("1920-04-21", "Мажейки", "record", True, 3),
            ("1920-04-24", "Рига", "record", True, 4),
            ("1920-06-15", "Рига", "record", True, 4),
            ("1920-10-06", "Рига", "record", True, 9),
            ("1920-10-28", "Прага", "destination", False, 10),
            ("1920-10-29", "Мажейки", "record", True, 10),
            ("1920-10-31", "Ковно", "record", True, 10),
            ("1920-11-24", "Ковно", "visa", False, 11),
            ("1920-11-26", "Эйдткунен — Вирбалис", "record", True, 11),
            ("1920-12-07", "Мюнхен", "visa", False, 11),
            ("1920-12-08", "Линдау — Романсхорн", "record", True, 7),
            ("1920-12-11", "Женева", "record", True, 8),
            ("1920-12-19", "Линдау — Романсхорн", "record", True, 7),
            ("1920-12-24", "Пиллау", "record", True, 11),
            ("1920-12-25", "Эйдткунен — Вирбалис", "record", True, 9),
            ("1920-12-27", "Ковно", "record", True, 9),
            ("1921-02-25", "Ковно", "visa", False, 12),
            ("1921-02-28", "Рига", "visa", False, 13),
            ("1921-03-03", "Мажейки", "record", True, 12),
            ("1921-03-08", "Ковно", "record", True, 12),
        ]
        places = record["places"]
        self.assertEqual(len(places), len(route))
        days = [p["stop"]["date"] for p in places]
        self.assertEqual(days, sorted(days))
        self.assertEqual(len(days), len(set(days)), "Do not invent an order for stops on one day")
        points = {}
        for place, (day, city, role, trace, page) in zip(places, route):
            with self.subTest(day=day, city=city):
                stop = place["stop"]
                self.assertEqual((stop["date"], place["label"][1], place["role"], stop["trace"], place["page"]),
                                 (day, city, role, trace, page))
                self.assertEqual(place["url"], eais)
                self.bilingual(stop["evidence"])
                self.assertTrue(stop["refs"])
                for ref in stop["refs"]:
                    self.https(ref["url"])
                    self.bilingual(ref["label"])
                # One marker per city: repeated visits reuse the same point.
                self.assertEqual(points.setdefault(place["label"][0], place["point"]), place["point"])
        self.assertEqual(len(points), 10)
        geneva = places[13]
        self.assertIn("не пацвярджаюць", geneva["detail"][0])
        self.assertIn("не подтверждают", geneva["detail"][1])
        self.assertIn("archives.ungeneva.org", geneva["stop"]["refs"][1]["url"])
        self.assertIn("не паказвае", places[6]["detail"][0])

    def test_jakubiecki_receipts_are_reference_leaves_only(self):
        record = self.by_id["jakubiecki"]
        self.assertEqual(record["pages"], [])
        viewer = record["viewer"]
        self.assertEqual(self.https(viewer["rights"]), "lnb.lt")
        for key in ("title", "intro", "rightsLabel", "label", "context", "note"):
            self.bilingual(viewer[key])
        self.assertIn("LCVA 582/2/46", viewer["credit"])
        film = viewer["microfilm"]
        self.bilingual(film["label"])
        self.assertIn("LCVA 582/2/40", film["credit"])
        self.assertEqual(film["catalogue"], "https://eais.archyvai.lt/repo-ext/view/313460552")
        self.assertEqual(self.https(film["url"]), "eais.archyvai.lt")
        self.assertIn("/313460552/340865360/", film["url"])
        self.assertTrue(viewer["postcard"].endswith("?page=97"))
        self.assertTrue(viewer["report"].endswith("?page=136"))
        for text in viewer["note"]:
            self.assertIn("00193", text)
            self.assertIn("2014-02-11", text)
        images = DATA.parent / "public" / "photos" / "lcva-582-2-46"
        self.assertEqual({f.name for f in images.iterdir()}, {"eais-00085.png", "eais-00086.png", "eais-00087.png"})
        self.assertEqual({f.name for f in (images.parent / "lcva-582-2-40").iterdir()}, {"eais-00181.png", "eais-00182.png"})
        self.assertEqual(set(film["frames"]), {"00181", "00182"})
        self.assertEqual([s["number"] for s in viewer["leaves"]], [15, 16, 17])
        for scan, leaf, frame, pair, half in zip(viewer["leaves"], (56, 57, 58), ("00085", "00086", "00087"),
                                                 ("00181", "00182", "00182"), (None, "top", "bottom")):
            self.bilingual(scan["detail"])
            self.assertEqual(scan["pair"]["frame"], pair)
            self.assertEqual(scan["pair"]["folio"], leaf + 70)
            self.assertEqual(scan["pair"].get("half"), half)
            for label in scan["label"]:
                self.assertIn(f"№ {scan['number']}", label)
                self.assertIn(f"{leaf} · EAIS {frame}", label)
            self.assertEqual(scan["image"], f"photos/lcva-582-2-46/eais-{frame}.png")
        for frame, scan in film["frames"].items():
            self.assertEqual(scan["image"], f"photos/lcva-582-2-40/eais-{frame}.png")
        for scan in [*viewer["leaves"], *film["frames"].values()]:
            self.bilingual(scan["label"])
            self.bilingual(scan["caption"])
            with (DATA.parent / "public" / scan["image"]).open("rb") as image:
                header = image.read(24)
            self.assertEqual(header[:8], b"\x89PNG\r\n\x1a\n")
            self.assertEqual(int.from_bytes(header[16:20], "big"), scan["width"])
            self.assertEqual(int.from_bytes(header[20:24], "big"), scan["height"])

    def test_jakubiecki_passport_52_and_route(self):
        record = self.by_id["jakubiecki"]
        book = "https://knihi-online.com/archivy-bielaruskaj-narodnaj-respubliki-tom-1-kniha-1.html?page="
        eais = "https://eais.archyvai.lt/repo-ext/view/313460606"
        self.assertEqual((record["number"], record["source"], record["more"]), ("52", book + "92", eais))
        self.assertEqual(self.https(record["viewer"]["url"]), "eais.archyvai.lt")
        self.assertIn("/313460606/340865361/", record["viewer"]["url"])
        for i, attribution in enumerate(("шыфр у выданні С. Шупы", "шифр в издании С. Шупы")):
            self.assertIn(f"582.2.46:057–058 — {attribution} (№ 1313", record["holding"][i])
            self.assertIn("582.2.46:057&r–058&r", record["holding"][i])
            for frame in ("00086", "00087"):
                self.assertIn(frame, record["viewer"]["label"][i])
        # The passport is known from the edition only. The current digitisation shows receipts
        # on leaves 57-58, so no scan may stand in for it, and the card must say which is which.
        self.assertEqual(record["pages"], [])
        for text in record["notice"] + record["holding"]:
            self.assertIn("№ 16", text)
            self.assertIn("1919-12-17", text)
        self.assertIn("апісання", record["notice"][0])
        self.assertIn("описания", record["notice"][1])
        self.assertIn("00086", record["holding"][0])
        self.assertIn("паказальніка", record["summary"][0])
        self.assertIn("указателю", record["summary"][1])

        # Passport marks, permitted routes and presence in the minutes stay apart.
        route = [
            ("1919-08-20", "Вильня", "issue", False, ["92"]),
            ("1919-08-29", "Берлин", "record", True, ["93"]),
            ("1919-08-31", "Берлин", "record", True, ["93"]),
            ("1919-09-01", "Берлин", "record", True, ["94", "96"]),
            ("1919-09-09", "Ковно", "visa", False, ["92"]),
            ("1919-09-10", "Троки", "visa", False, ["92"]),
            ("1919-09-13", "Варшава", "record", True, ["92"]),
        ]
        places = record["places"]
        self.assertEqual(len(places), len(route))
        days = [p["stop"]["date"] for p in places]
        self.assertEqual(days, sorted(days))
        self.assertEqual(len(days), len(set(days)), "Do not invent an order for stops on one day")
        points = {}
        for place, (day, city, role, trace, pages) in zip(places, route):
            with self.subTest(day=day, city=city):
                stop = place["stop"]
                self.assertEqual((stop["date"], place["label"][1], place["role"], stop["trace"]),
                                 (day, city, role, trace))
                self.assertNotIn("page", place)
                self.assertEqual([r["url"] for r in stop["refs"]], [book + n for n in pages])
                self.bilingual(stop["evidence"])
                for ref in stop["refs"]:
                    self.bilingual(ref["label"])
                for link in stop.get("links", []):
                    self.assertRegex(link["href"], r"^#p-P\d{3}$")
                    self.bilingual(link["label"])
                self.assertEqual(points.setdefault(place["label"][0], place["point"]), place["point"])
                kind = stop["evidence"][0].split(" · ")[0]
                self.assertEqual(kind, "Пратакол" if city == "Берлин" else ("Выдача" if role == "issue" else "Апісанне"))
        self.assertEqual(len(points), 5)
        for place in places[1:4]:
            self.assertIn("№ 13", place["stop"]["refs"][0]["label"][0])
            self.assertEqual([l["href"] for l in place["stop"]["links"]], ["#p-P010", "#p-P054", "#p-P012", "#p-P007"])
        for place in places[4:6]:
            self.assertIn("не паказвае", place["detail"][0])
        self.assertIn("невядома", places[6]["detail"][0])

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
                    "kreceuskaja": "kaunas", "mamonka-aleksandra": "kaunas", "duseuski-474": "riga",
                    "jakubiecki": "vilnius", "lastouski": "minsk", "luckevic": "hrodna"}
        for key, city in expected.items():
            with self.subTest(record=key, city=city):
                issues = [p["point"] for p in self.by_id[key]["places"] if p["role"] == "issue"]
                self.assertEqual(len(issues), 1)
                for actual, target in zip(issues[0], cities[city]["point"]):
                    self.assertAlmostEqual(actual, target, delta=0.25)
