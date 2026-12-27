"""Editorial checks for the story of the Geneva trip, December 1920."""

import json
import re
import unittest
from urllib.parse import parse_qs, urlsplit

from build.validate import DATA, unique_keys


def load(name):
    return json.loads((DATA / f"{name}.json").read_text(encoding="utf-8"),
                      object_pairs_hook=unique_keys)


class Geneva1920Test(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.story = load("geneva-1920")
        cls.league = {row["id"]: row for row in load("league")["records"]}
        cls.events = {row["id"]: row for row in load("events")}
        cls.lastouski = next(r for r in load("passport-collection")["records"] if r["id"] == "lastouski")

    def bilingual(self, value):
        self.assertIsInstance(value, list)
        self.assertEqual(len(value), 2)
        for text in value:
            self.assertIsInstance(text, str)
            self.assertTrue(text.strip())

    def https(self, url):
        parts = urlsplit(url)
        self.assertEqual(parts.scheme, "https")
        self.assertTrue(parts.hostname)

    def internal(self, href):
        """An internal link must lead to a page that exists."""
        self.assertTrue(href.startswith("#"), href)
        key, _, query = href[1:].partition("?")
        params = {k: v[0] for k, v in parse_qs(query).items()}
        if key == "geneva-1920":
            self.assertIn(int(params["step"]), range(1, len(self.story["steps"]) + 1))
        elif key in ("prometheus-1936", "memorial-1929"):
            self.assertFalse(query)
            self.bilingual(load(key.split("-")[0])["title"])
        elif key == "ladnov-1920":
            self.assertFalse(query)
            self.bilingual(load(key)["title"])
        elif key == "league":
            self.assertIn(params["id"], self.league)
        elif key.startswith("event-"):
            self.assertIn(key[6:], self.events)
        elif key == "passports":
            self.assertEqual(params["id"], "lastouski")
            if "stop" in params:
                self.assertIn(int(params["stop"]), range(1, len(self.lastouski["places"]) + 1))
        else:
            self.fail("unexpected internal link " + href)

    def test_days_from_8_to_30_december(self):
        steps = self.story["steps"]
        days = [s["date"] for s in steps]
        self.assertEqual(days[0], "1920-12-08")
        self.assertEqual(days[-1], "1920-12-30")
        self.assertEqual(days, sorted(days))
        self.assertEqual(len(days), len(set(days)))
        # The person's way ends with the exit stamp; then only papers move.
        phases = [s["phase"] for s in steps]
        last_person = max(i for i, p in enumerate(phases) if p == "person")
        self.assertEqual(steps[last_person]["date"], "1920-12-19")
        self.assertTrue(all(p == "paper" for p in phases[last_person + 1:]))
        for step in steps:
            with self.subTest(day=step["date"]):
                self.assertIn(step["kind"], self.story["kinds"])
                for field in ("label", "place", "people", "text", "basis"):
                    self.bilingual(step[field])
                self.assertTrue(step["refs"])
                for ref in step["refs"]:
                    self.https(ref["url"])
                for link in step["links"]:
                    self.bilingual(link["label"])
                    self.internal(link["href"])

    def test_lists_are_not_presented_as_meetings(self):
        by_day = {s["date"]: s for s in self.story["steps"]}
        dinner = by_day["1920-12-14"]
        self.assertEqual(dinner["kind"], "press")
        self.assertIn("Ладнов", dinner["people"][1])
        self.assertIn("№ 2543", dinner["basis"][1])
        self.assertIn(load("ladnov-1920")["sources"][0]["url"], [r["url"] for r in dinner["refs"]])
        self.assertEqual(by_day["1920-12-15"]["kind"], "list")
        self.assertIn("не пратакол", by_day["1920-12-15"]["basis"][0])
        self.assertIn("не протокол", by_day["1920-12-15"]["basis"][1])
        self.assertEqual(by_day["1920-12-16"]["kind"], "both")
        self.assertEqual(by_day["1920-12-11"]["kind"], "diary")
        # 10 December rests on the notes and on Dicker's letter, not on the notes alone.
        self.assertEqual(by_day["1920-12-10"]["kind"], "letter")
        self.assertIn("№ 2540", by_day["1920-12-10"]["basis"][1])
        self.assertIn("подтверждения, что эти деньги заплатили, нет", by_day["1920-12-10"]["text"][1])

    def test_stamps_date_only_lastouski(self):
        by_day = {s["date"]: s for s in self.story["steps"]}
        exit_ = by_day["1920-12-19"]
        self.assertIn("не ўсёй дэлегацыі", exit_["text"][0])
        self.assertIn("не всей делегации", exit_["text"][1])
        text = json.dumps(self.story, ensure_ascii=False)
        # Nothing in the files shows whether the reply of 24 December reached anyone.
        self.assertNotRegex(text, r"не дайшоў|не дошёл|не был получен|не атрымаў|адрасата там ужо не было|адресата там уже не было")
        self.assertIn("невядома", by_day["1920-12-18"]["basis"][0])
        self.assertIn("неизвестно", by_day["1920-12-18"]["basis"][1])

    def test_meeting_compares_both_records(self):
        meeting = self.story["meeting"]
        self.assertEqual([s["id"] for s in meeting["sources"]], ["diary", "secretariat"])
        diary, office = meeting["sources"]
        self.assertIn("Дэні", diary["quotes"][0]["original"])
        self.assertIn("582.1.45:087e", diary["code"])
        self.assertIn("R586/11/9659/9659 · PDF 28–29", office["code"])
        self.assertIn("enverraient une note", office["quotes"][-1]["original"])
        for quote in office["quotes"]:
            self.bilingual(quote["translation"])
        self.assertEqual(diary["quotes"][0]["translation"][0], "")
        self.assertTrue(diary["quotes"][0]["translation"][1])
        # The request is in both records; the promise to answer only in the Secretariat's (PDF 29).
        both = " ".join(item[1] for item in meeting["both"])
        self.assertIn("попросил", both)
        self.assertNotIn("обещ", both)
        self.assertTrue(any("пообещала" in item[1] and "PDF 29" in item[1] for item in meeting["secretariatOnly"]))
        self.assertNotIn("обещ", " ".join(item[1] for item in meeting["diaryOnly"]))
        day = self.story["steps"][5]
        self.assertIn("По записи Секретариата, гости обещают", day["text"][1])
        self.assertIn("обещание прислать записку есть только в служебной записи", day["basis"][1])
        for field in ("both", "diaryOnly", "secretariatOnly"):
            self.assertTrue(meeting[field])
            for item in meeting[field]:
                self.bilingual(item)
        # The officer's words in the conversation are not a formal refusal.
        self.assertIn("не афіцыйная адмова", meeting["secretariatOnly"][-1][0])
        self.assertIn("не официальный отказ", meeting["secretariatOnly"][-1][1])
        # Neither Denis nor Mantoux is named as the author of the unsigned note.
        self.assertIn("не вынікае", meeting["who"][0])
        self.assertIn("не следует", meeting["who"][1])

    def test_two_ballots_and_mantoux_formula(self):
        ballot = self.story["ballot"]
        delegation, office = ballot["delegation"], ballot["secretariat"]
        self.assertEqual(len(delegation["options"]), 2)
        self.assertIn("Літву і Беларусь разам", delegation["options"][1][0])
        self.assertIn("2 exemplaires", delegation["original"])
        self.assertIn("чатырох мовах", delegation["details"][0][0])
        self.assertEqual(len(delegation["reservations"]), 4)
        self.assertIn("Керзана", delegation["reservations"][1][0])
        self.assertEqual(len(office["options"]), 3)
        self.assertIn("autonomie", office["original"])
        self.assertIn("PDF 2", office["code"])
        self.assertIn("абмеркавання", office["details"][0][0])
        self.assertIn("не зацверджаныя", ballot["result"][0])

    def test_paper_trail_and_distribution(self):
        trail = self.story["trail"]
        days = [r["date"] for r in trail["rows"]]
        self.assertEqual(days, sorted(days))
        self.assertEqual((days[0], days[-1]), ("1920-12-16", "1920-12-30"))
        self.assertIn("Усім членам Лігі", trail["asked"][0])
        self.assertEqual(trail["promised"], ["Членам Савета", "Членам Совета"])
        # The communication went to the Council; it only says that copies had gone to the commissioners.
        self.assertEqual(trail["sent"], ["Членам Савета для ведама", "Членам Совета для сведения"])
        self.assertIn("уже посланы", trail["copies"][1])
        self.assertEqual(trail["rows"][-1]["to"], ["Члены Савета", "Члены Совета"])
        reply = next(r for r in trail["rows"] if r["date"] == "1920-12-24")
        self.assertEqual(reply["to"][0], "Старшыня беларускай дэлегацыі")
        self.assertIn("Сакратарыят", reply["from"][0])
        self.assertEqual(self.story["steps"][10]["label"], ["Адказ Сакратарыята", "Ответ Секретариата"])
        self.assertIn("Когда их послали, из этой фразы не следует", self.story["steps"][-1]["text"][1])
        for text in self.story["conclusion"]:
            self.assertNotRegex(text, r"не адмовіла|не отказала")
        self.assertIn("в двух изученных делах", self.story["conclusion"][1])
        # PDF 3 says the copies "ont été envoyées": sent, not received.
        self.assertIn("копии уже направили комиссарам по плебисциту", self.story["conclusion"][1])
        self.assertIn("копіі ўжо накіравалі камісарам па плебісцыце", self.story["conclusion"][0])
        for text in self.story["conclusion"]:
            self.assertNotRegex(text, r"атрымалі камісары|получили комиссары|ужо атрымалі|уже получили")
        self.assertEqual(reply["ref"], "R586/11/9682/9659 · PDF 27")
        last = self.story["steps"][-1]
        self.assertIn("перадапошнім абзацы", last["text"][0])
        self.assertIn("Рашэння па сутнасці", last["basis"][0])

    def test_sources_and_shelfmarks(self):
        for source in self.story["sources"]:
            self.bilingual(source["label"])
            self.https(source["url"])
        labels = " ".join(r["label"] for s in self.story["steps"] for r in s["refs"])
        for code in ("R586/11/9659/9659", "R586/11/9682/9659", "[C].20/4/474.[VII]", "582.1.45:146c"):
            self.assertIn(code, labels)
        urls = {s["url"] for s in self.story["sources"]}
        self.assertIn("https://www.lonsea.de/pub/person/5432", urls)
        self.assertIn("https://history.state.gov/historicaldocuments/frus1920v01/d39", urls)
        # Scans of the UN files and local paths stay outside the repository.
        text = json.dumps(self.story, ensure_ascii=False)
        self.assertNotRegex(text, r"(?i)downloads|[a-z]:\\\\|\.pdf\"")
        self.assertTrue(self.story["figure"]["image"].startswith("photos/lastouski/"))

    def test_belarusian_wording(self):
        text = json.dumps(self.story, ensure_ascii=False)
        self.assertNotRegex(text, r"дзве запісі|абедзве запісі|выдержкі|Выдержкі|ніколі не ляжалі|никогда не лежали|как таковой|як такі")
        self.assertIn("два запісы", self.story["meeting"]["title"][0])
        self.assertTrue(self.story["ballot"]["delegation"]["reservations"][0][1].startswith("Раздел III"))
        self.assertTrue(self.story["ballot"]["delegation"]["reservations"][1][1].startswith("Раздел IV, условия"))

    def test_person_atlas_and_event_agree_on_who_delivered_what(self):
        persons = {row["id"]: row for row in load("persons")}
        bio = persons["P006"]
        self.assertIn("16.12.1920 вместе с Ладновым лично передал первый меморандум", bio["bio"]["b"])
        self.assertIn("18.12.1920 подписал дополнение (как его передали, неизвестно)", bio["bio"]["b"])
        self.assertIn("16.12.1920 разам з Ладновым асабіста перадаў першы мемарандум", bio["bioB"]["b"])
        self.assertIn("18.12.1920 падпісаў дадатак (як яго перадалі, невядома)", bio["bioB"]["b"])
        for field in ("bio", "bioB"):
            self.assertNotRegex(bio[field]["b"], r"передал меморандумы|перадаў мемарандумы")
        atlas = load("atlas")
        geneva = [item for period in atlas["periods"] for item in period["episodes"] if item.get("id") == "geneva"]
        self.assertEqual(len(geneva), 1)
        item = geneva[0]
        self.assertEqual(item["event"], "E060")
        self.assertIn("подписывает дополнение", item["roles"]["P006"][1])
        self.assertNotIn("дополнение", item["roles"]["P031"][1])
        self.assertIn("первый меморандум", item["roles"]["P031"][1])
        self.assertIn("Как его передали, неизвестно", item["note"][1])
        self.assertIn("Як яго перадалі, невядома", item["note"][0])
        self.assertIn("как его передали, неизвестно", self.events["E060"]["e"])
        ballot = self.league["ballot"]["summary"]
        self.assertIn("По содержанию это, вероятно, и есть обещанная записка", ballot[1])
        self.assertIn("Паводле зместу, гэта, відаць, і ёсць абяцаная запіска", ballot[0])

    def test_e060_separates_visit_supplement_and_distribution(self):
        event = self.events["E060"]
        for field, visit, unknown, list_note in (
            ("e", "16 декабря Ластовский и Ладнов лично", "как его передали, неизвестно", "это не список участников встречи"),
            ("eB", "16 снежня Ластоўскі і Ладноў асабіста", "як яго перадалі, невядома", "гэта не спіс удзельнікаў сустрэчы"),
        ):
            with self.subTest(field=field):
                self.assertIn(visit, event[field])
                self.assertIn(unknown, event[field])
                self.assertIn(list_note, event[field])
                self.assertIn("30 ", event[field])
        government = re.search(r"\(([^)]*)\)", event["e"]).group(1).split(", ")
        self.assertEqual(government, ["Ластовский", "Гриб", "Ладнов", "Цвикевич", "Белевич", "Дуж-Душевский", "Заяц"])

    def test_links_between_passport_league_and_story(self):
        geneva = self.lastouski["places"][13]
        self.assertEqual(geneva["label"][1], "Женева")
        hrefs = [link["href"] for link in geneva["stop"]["links"]]
        self.assertEqual(hrefs, ["#geneva-1920?step=6", "#league?id=mediation", "#league?id=ballot", "#event-E060"])
        for place in self.lastouski["places"]:
            for link in place.get("stop", {}).get("links", []):
                self.bilingual(link["label"])
                self.internal(link["href"])
            for ref in place.get("stop", {}).get("refs", []):
                self.https(ref["url"])
        for key, step in (("mediation", 6), ("ballot", 7)):
            with self.subTest(record=key):
                row = self.league[key]
                self.assertEqual(row["event"], "E060")
                hrefs = [link["href"] for link in row["links"]]
                self.assertEqual(hrefs[0], f"#geneva-1920?step={step}")
                for link in row["links"]:
                    self.bilingual(link["label"])
                    self.internal(link["href"])
        self.assertIn("#passports?id=lastouski&stop=14", [l["href"] for l in self.league["mediation"]["links"]])
        self.assertIn("Манту", self.league["ballot"]["summary"][0])
        self.assertIn("дзве асобныя карткі", self.league["ballot"]["summary"][0])
        for row in self.league.values():
            for link in row.get("links", []):
                self.internal(link["href"])


if __name__ == "__main__":
    unittest.main()
