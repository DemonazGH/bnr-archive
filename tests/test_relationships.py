"""Event links must retain their direction and provenance in both languages."""

import json
import unittest

from build.validate import DATA, check_relationships, read_data


class EventRelationshipsTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        data = read_data()
        cls.events = {row["id"] for row in data["events"]}
        cls.sources = data["sources"]
        cls.links = {row["id"]: row for row in data["relationships"]}

    def test_connections_and_reverse_labels(self):
        claims = {
            (r["subject"], r["type"], r["object"]) for r in self.links.values()
        }
        self.assertTrue({
            ("E008", "defines_powers", "E006"),
            ("E010", "cites", "E008"),
            ("E012", "mentions", "E010"),
            ("E078", "cites", "E041"),
            ("E090", "dissolves", "E078"),
            ("E090", "precedes", "E091"),
        } <= claims)
        for r in self.links.values():
            for language in ("be", "ru"):
                with self.subTest(id=r["id"], language=language):
                    self.assertNotEqual(r["label"][language], r["reverse"][language])

    def test_1923_citation_matches_atlas_and_is_not_an_original(self):
        row = self.links["R004"]
        self.assertEqual(row["evidence"], "published_excerpt")
        self.assertIs(row["original_checked"], False)
        self.assertIn({"id": "S08", "page": 16}, row["sources"])
        atlas = json.loads((DATA / "atlas.json").read_text(encoding="utf-8"))
        for link in atlas["connections"]:
            matches = [r for r in self.links.values()
                       if (r["subject"], r["type"], r["object"]) ==
                       (link["from"], link["relation"], link["to"])]
            self.assertEqual(len(matches), 1)
            self.assertIn({"id": link["source"], "page": link["page"]}, matches[0]["sources"])

    def test_invalid_claims_are_rejected(self):
        row = self.links["R004"]
        for patch, error in (
            ({"subject": "P001"}, "unknown event"),
            ({"object": "E99999"}, "unknown event"),
            ({"subject": row["object"]}, "self-link"),
            ({"type": "causes"}, "invalid relationship type"),
            ({"reverse": {"ru": "Ссылка"}}, "missing be"),
            ({"label": {"be": "Спасылка"}}, "missing ru"),
            ({"original_checked": "false"}, "invalid original_checked"),
            ({"evidence": "unknown"}, "invalid evidence"),
            ({"sources": []}, "missing citations"),
            ({"sources": [{"id": "S99999"}]}, "unknown source"),
            ({"sources": [{"id": "S08"}]}, "excerpt needs a page"),
            ({"sources": [{"id": "S08", "page": True}]}, "invalid page"),
            ({"sources": [{"id": "S08", "page": 27, "end_page": 16}]}, "invalid page range"),
        ):
            with self.subTest(patch=patch), self.assertRaisesRegex(ValueError, error):
                check_relationships([dict(row, **patch)], self.events, self.sources)
        with self.assertRaisesRegex(ValueError, "duplicate relationship"):
            check_relationships([row, dict(row, id="R999")], self.events, self.sources)
