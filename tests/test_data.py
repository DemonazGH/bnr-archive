"""Regression tests for the public archive. No network or Git history needed."""

import copy
import json
import re
import unittest

from build.validate import DATA, check_archive, read_data, unique_keys


class ArchiveTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.archive = read_data()
        cls.events = {row["id"]: row for row in cls.archive["events"]}

    def test_editorial_data(self):
        check_archive(self.archive)

    def test_legacy_links_survive_insert_and_reorder(self):
        archive = copy.deepcopy(self.archive)
        archive["events"].reverse()
        extra = dict(archive["events"][0], id="E9999", e="Новое событие", eB="Новая падзея", mentions=[])
        archive["events"].insert(10, extra)
        check_archive(archive)
        lookup = {event["id"]: event for event in archive["events"]}
        aliases = archive["legacy"]
        # Five passport-related additions were inserted before these historical
        # offsets. Earlier URLs cannot be interpreted with the current ordering.
        for i in range(117):
            shift = sum(i >= start for start in (44, 47, 68, 71, 79))
            self.assertEqual(aliases["695d21d"][str(i)], f"E{i + 1 + shift:03}")
        for i in range(122):
            self.assertEqual(aliases["current"][str(i)], f"E{i + 1:03}")
        self.assertIn("Отставка", lookup[aliases["695d21d"]["44"]]["e"])
        self.assertIn("паспорт", lookup[aliases["current"]["44"]]["e"])
        self.assertIn("24.05", lookup[aliases["695d21d"]["66"]]["e"])

    def test_mixed_ratings(self):
        def ids(status):
            return {key for key, row in self.events.items() if status in row["ratings"]}

        self.assertTrue({"E010", "E041", "E091"} <= ids("спорно"))
        self.assertTrue({"E013", "E073"} <= ids("не установлено"))
        self.assertIn("E010", ids("подтверждено"))
        self.assertIn("E069", ids("вероятно") & ids("подтверждено"))

    def test_person_disambiguation(self):
        def links(key):
            return {m["id"] for m in self.events[key]["mentions"]}

        self.assertIn("А. Червяков", self.events["E056"]["e"])
        self.assertEqual(links("E056"), {"P006", "P008"})
        self.assertEqual(links("E051"), {"P053"})
        self.assertEqual(links("E029"), {"P004"})
        self.assertEqual(links("E060"), {
            "P006", "P031", "P013", "P008", "P027", "P017", "P012", "P007", "P010", "P014", "P072", "P055",
        })
        self.assertEqual(links("E088"), {"P016"})
        self.assertNotIn("P057", links("E084"))

    def test_essay_mentions_are_exact_and_bilingual(self):
        links = json.loads((DATA / "essay-links.json").read_text(encoding="utf-8"),
                           object_pairs_hook=unique_keys)
        people = {person["id"] for person in self.archive["persons"]}
        essays = self.archive["essays"]
        for language, suffix in (("be", "B"), ("ru", "")):
            text = essays["resume" + suffix] + "\n" + essays["disp" + suffix]
            for label, key in links[language].items():
                with self.subTest(language=language, label=label):
                    self.assertIn(key, people)
                    self.assertRegex(text, r"(?<![\w-])" + re.escape(label) + r"(?![\w-])")
        self.assertEqual(set(links["be"].values()), set(links["ru"].values()))

    def test_duplicate_keys_cannot_hide_a_reference(self):
        with self.assertRaisesRegex(ValueError, "duplicate JSON key"):
            json.loads('{"S103": {}, "S103": {}}', object_pairs_hook=unique_keys)

    def test_invalid_edits_are_rejected(self):
        for edit, message in (
            ({"id": "E002"}, "Duplicate ID"),
            ({"s": "S99999"}, "unknown source"),
            ({"ratings": []}, "ratings do not match"),
            ({"mentions": [{"id": "P000", "ru": "Минске", "be": "Мінску"}]}, "unknown person"),
            ({"mentions": [{"id": "P001", "ru": "Воронко", "be": "Варонка"}]}, "absent"),
        ):
            with self.subTest(message=message):
                archive = copy.deepcopy(self.archive)
                archive["events"][0].update(edit)
                with self.assertRaisesRegex(ValueError, message):
                    check_archive(archive)


if __name__ == "__main__":
    unittest.main()
