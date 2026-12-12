"""Check the published archive's source data using only the standard library."""

import json
from pathlib import Path
import re
import sys

DATA = Path(__file__).resolve().parents[1] / "data"
FILES = ("events", "persons", "sources", "legacy", "essays", "passport", "hymans", "relationships")
STATUSES = ("подтверждено", "вероятно", "спорно", "не установлено")
SOURCE_ID = re.compile(r"\bS[0-9]+[a-z]?\b")
RELATION_TYPES = ("defines_powers", "cites", "mentions", "dissolves", "precedes")
EVIDENCE_TYPES = ("published_text", "published_excerpt", "study", "chronology")


def require(condition, message):
    if not condition:
        raise ValueError(message)


def unique_keys(items):
    """Prevent json.load silently discarding an earlier source or alias."""
    result = {}
    for key, value in items:
        require(key not in result, f"duplicate JSON key {key!r}")
        result[key] = value
    return result


def read_data(directory=DATA):
    files = {}
    for name in FILES:
        path = Path(directory) / f"{name}.json"
        try:
            files[name] = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_keys)
        except ValueError as exc:
            raise ValueError(f"{path.name}: {exc}") from exc
    return files


def text_fields(record, fields, context):
    require(isinstance(record, dict), f"{context}: expected an object")
    for key in fields:
        value = record.get(key)
        require(isinstance(value, str) and value.strip(), f"{context}: missing {key}")


def record_ids(records, prefix):
    require(isinstance(records, list) and records, f"{prefix}: expected a nonempty array")
    ids = set()
    for index, record in enumerate(records):
        text_fields(record, ("id",), f"{prefix}[{index}]")
        key = record["id"]
        require(re.fullmatch(prefix + r"[0-9]{3,}", key), f"Invalid {prefix} ID: {key}")
        require(key not in ids, f"Duplicate ID: {key}")
        ids.add(key)
    return ids


def check_mentions(event, people):
    context = event["id"]
    require(isinstance(event.get("mentions"), list), f"{context}: expected mentions array")
    for language, field in (("be", "eB"), ("ru", "e")):
        labels = set()
        for mention in event["mentions"]:
            text_fields(mention, ("id", language), f"{context}.mentions")
            person, label = mention["id"], mention[language]
            require(person in people, f"{context}: unknown person {person}")
            require(label not in labels, f"{context}: duplicate {language} label {label!r}")
            labels.add(label)
            # Match the entire inflected name, including compound surnames.
            pattern = r"(?<![\w-])" + re.escape(label) + r"(?![\w-])"
            require(re.search(pattern, event[field]), f"{context}: {label!r} absent from {field}")


def check_links(value, sources, path):
    if isinstance(value, dict):
        for key, child in value.items():
            check_links(child, sources, f"{path}.{key}")
    elif isinstance(value, list):
        for i, child in enumerate(value):
            check_links(child, sources, f"{path}[{i}]")
    elif isinstance(value, str):
        for source in SOURCE_ID.findall(value):
            require(source in sources, f"{path}: unknown source {source}")


def check_relationships(relationships, events, sources):
    """Each editorial claim supplies the links for both event pages."""
    record_ids(relationships, "R")
    seen = set()
    for row in relationships:
        key = row["id"]
        text_fields(row, ("subject", "object", "type", "evidence"), key)
        subject, obj = row["subject"], row["object"]
        for endpoint in (subject, obj):
            require(endpoint in events, f"{key}: unknown event {endpoint}")
        require(subject != obj, f"{key}: self-link")
        require(row["type"] in RELATION_TYPES, f"{key}: invalid relationship type")
        claim = (subject, row["type"], obj)
        require(claim not in seen, f"{key}: duplicate relationship {claim}")
        seen.add(claim)
        for field in ("label", "reverse"):
            text_fields(row.get(field), ("be", "ru"), f"{key}.{field}")
        require(row["evidence"] in EVIDENCE_TYPES, f"{key}: invalid evidence")
        require(isinstance(row.get("original_checked"), bool), f"{key}: invalid original_checked")
        refs = row.get("sources")
        require(isinstance(refs, list) and refs, f"{key}: missing citations")
        for ref in refs:
            text_fields(ref, ("id",), f"{key}.sources")
            require(ref["id"] in sources, f"{key}: unknown source {ref['id']}")
            require(ref.keys() <= {"id", "page", "end_page", "points"}, f"{key}: invalid citation field")
            if "page" in ref or "end_page" in ref:
                page = ref.get("page")
                require(type(page) is int and page > 0, f"{key}: invalid page")
                if "end_page" in ref:
                    end = ref["end_page"]
                    require(type(end) is int and end > page, f"{key}: invalid page range")
            if "points" in ref:
                text_fields(ref, ("points",), f"{key}.sources")
        if row["evidence"] == "published_excerpt":
            require(any("page" in ref for ref in refs), f"{key}: excerpt needs a page")


def check_archive(data):
    """Check all relationships before publishing. Return uncited event IDs."""
    people = record_ids(data["persons"], "P")
    events = record_ids(data["events"], "E")
    sources = data["sources"]
    require(isinstance(sources, dict) and sources, "Missing source catalogue")
    for key, source in sources.items():
        require(SOURCE_ID.fullmatch(key), f"Invalid source ID: {key}")
        text_fields(source, ("t", "l"), key)

    for person in data["persons"]:
        key = person["id"]
        text_fields(person, ("фамилия_рус", "роли_в_БНР", "ключевые_источники"), key)
        require(person.get("достоверность") in STATUSES, f"{key}: invalid rating")
        for code in person["ключевые_источники"].split("|"):
            require(code in sources, f"{key}: unknown source {code}")
        for name in ("bio", "bioB"):
            if name in person:
                text_fields(person[name], ("h", "b"), f"{key}.{name}")
        for name in ("card", "cardB"):
            if name in person:
                card = person[name]
                require(isinstance(card, list) and len(card) == 5, f"{key}: invalid {name}")
        check_links(person, sources, key)

    uncited = []
    for event in data["events"]:
        key = event["id"]
        text_fields(event, ("d", "dB", "e", "eB", "p", "r", "s"), key)
        year = event.get("y")
        require(isinstance(year, int) and 1000 <= year <= 9999, f"{key}: invalid year")
        require(event.get("c") in ("pol", "dip", "emi", "war", "rep"), f"{key}: invalid topic")
        # Metadata labels determine filter membership. Additional qualifications
        # in the narrative and translated annotations remain visible in context.
        ratings = list(dict.fromkeys(re.findall(r"\[([^\]]+)\]", event["r"])))
        require(ratings and all(x in STATUSES for x in ratings), f"{key}: unknown status")
        require(ratings == event.get("ratings"), f"{key}: ratings do not match r")
        check_mentions(event, people)
        check_links(event, sources, key)
        if not SOURCE_ID.search(event["s"]):
            uncited.append(key)

    check_relationships(data["relationships"], events, sources)
    legacy = data["legacy"]
    for version, count in (("current", 122), ("695d21d", 117)):
        aliases = legacy.get(version)
        require(isinstance(aliases, dict), f"Missing legacy map {version}")
        require(set(aliases) == set(map(str, range(count))), f"{version}: incomplete old URLs")
        require(len(set(aliases.values())) == count, f"{version}: duplicate target")
        for old, new in aliases.items():
            require(new in events, f"{version}: #e-{old} refers to missing {new}")

    text_fields(data["essays"], ("resume", "resumeB", "disp", "dispB"), "essays")
    for section in ("passport", "hymans"):
        page = data[section]
        for lang in ("be", "ru"):
            text_fields(page.get(lang), ("h1", "lede", "srcNote"), f"{section}.{lang}")
        require(page["be"].keys() == page["ru"].keys(), f"{section}: translation fields differ")
        for field, value in page["be"].items():
            other = page["ru"][field]
            require(type(value) is type(other), f"{section}.{field}: incompatible field types")
            if isinstance(value, list):
                require(len(value) == len(other), f"{section}.{field}: unequal row counts")
    for section in ("essays", "passport", "hymans"):
        check_links(data[section], sources, section)
    return uncited


def validate(directory=DATA):
    data = read_data(directory)
    uncited = check_archive(data)
    print(f"Checked {len(data['events'])} events, {len(data['persons'])} people, "
          f"{len(data['sources'])} sources, {len(data['relationships'])} event relationships "
          "and both sets of legacy links.")
    if uncited:
        print("Editorial review: no source code in " + ", ".join(uncited))


if __name__ == "__main__":
    try:
        validate()
    except (OSError, ValueError) as error:
        sys.exit(f"Invalid archive data: {error}")
