"""Reproduce the original JSON import from the two published pages.

Development aid only. Normal builds read the editable data directory and
require neither Git history nor access to the original research volumes.
"""

import argparse
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
CURRENT = "a38730308553b5af79a04555e98dadcdc271bd83"
EARLIER = "695d21d5f34682c2a03089a2b974901760ac9203"
STATUSES = re.compile(r"\[(подтверждено|вероятно|спорно|не установлено)\]")

# Hand-checked occurrence labels in the original Russian and Belarusian texts.
# A mention identifies a person in a passage, without implying participation.
MENTIONS = {
    5: [(1, "Воронко", "Варонка")],
    8: [(2, "Середа", "Серада")],
    13: [(3, "Лёсик", "Лёсік")],
    14: [
        (1, "Воронко", "Варонка"),
        (5, "Скирмунт", "Скірмунт"),
        (2, "Середа", "Серада"),
        (4, "Луцкевич", "Луцкевіч"),
    ],
    19: [(4, "Луцкевича", "Луцкевіча")],
    20: [(7, "Кречевский", "Крачэўскі")],
    21: [(4, "Луцкевич", "Луцкевіч")],
    25: [(54, "Терещенко", "Цярэшчанка"), (1, "Воронко", "Варонкі")],
    26: [(4, "Луцкевичем", "Луцкевічам"), (31, "Ладнов", "Ладноў")],
    27: [(4, "Луцкевича", "Луцкевіча"), (12, "Зайца", "Зайца")],
    28: [(4, "Antoine de Loutckevitch", "Antoine de Loutckevitch")],
    29: [(4, "Луцкевич", "Луцкевіч")],
    31: [(28, "Шимкович", "Шымковіч")],
    32: [(16, "Езовитов", "Езавітаў"), (28, "Шимкович", "Шымковіч")],
    33: [(16, "Езовитова", "Езавітава")],
    35: [(16, "Езовитов", "Езавітаў")],
    36: [(17, "Дуж-Душевский", "Дуж-Душэўскі"), (16, "Езовитов", "Езавітаў")],
    37: [(21, "Булак-Балаховича", "Булак-Балаховіча")],
    39: [(58, "Мингрельский", "Мінгрэльскі")],
    40: [
        (4, "Луцкевич", "Луцкевіч"),
        (6, "Ластовский", "Ластоўскі"),
        (7, "Кречевский", "Крачэўскі"),
    ],
    43: [(4, "Луцкевичу", "Луцкевічу")],
    44: [(16, "Езовитов", "Езавітаў")],
    45: [(4, "Луцкевича", "Луцкевіча")],
    47: [(6, "Ластовскому", "Ластоўскаму")],
    49: [(10, "Захарко", "Захарка")],
    50: [(53, "Корчак-Крыницу-Васильковского", "Карчака-Крыніцу-Васількоўскага")],
    54: [(6, "Ластовского", "Ластоўскага"), (16, "Езовитовым", "Езавітавым")],
    # The Soviet delegate in Riga was A. Chervyakov, not Nikolai (P061).
    55: [(6, "Ластовский", "Ластоўскі"), (8, "Цвикевич", "Цвікевіч")],
    57: [(53, "Корчак-Крыница-Васильковский", "Карчак-Крыніца-Васількоўскі")],
    58: [(6, "Ластовского", "Ластоўскага")],
    59: [
        (6, "Ластовский", "Ластоўскі"),
        (31, "Ладнов", "Ладноў"),
        (27, "Белевич", "Белевіч"),
        (17, "Дуж-Душевский", "Дуж-Душэўскі"),
        (12, "Заяц", "Заяц"),
        (7, "Кречевский", "Крэчэўскі"),
        (10, "Захарко", "Захарка"),
        (14, "Бадунова", "Бадунова"),
        (55, "Мамонько", "Мамонька"),
    ],
    60: [(21, "Булак-Балаховича", "Булак-Балаховіча")],
    64: [(21, "Булак-Балаховича", "Булак-Балаховіча")],
    65: [
        (31, "Ладнов", "Ладноў"),
        (8, "Цвикевич", "Цвікевіч"),
        (6, "Ластовский", "Ластоўскі"),
    ],
    68: [(8, "Цвикевича", "Цвікевіча")],
    70: [(23, "Ермаченко", "Ермачэнка")],
    72: [(6, "Ластовский", "Ластоўскі")],
    # Only the second surname refers to the general, not his brother.
    75: [(21, "Булак-Балаховича", "Булак-Балаховіча")],
    77: [(8, "Цвикевичем", "Цвікевічам")],
    78: [
        (7, "Кречевский", "Крачэўскі"),
        (10, "Захарко", "Захарка"),
        (12, "Заяц", "Заяц"),
        (15, "Прокулевич", "Пракулевіч"),
    ],
    79: [(50, "Тарашкевич", "Тарашкевіч")],
    82: [
        (6, "Ластовский", "Ластоўскі"),
        (17, "Дуж-Душевский", "Дуж-Душэўскі"),
        (8, "Цвикевича", "Цвікевіча"),
    ],
    # No given name in item 83. The evidence for P057 does not establish
    # that the prosecutor's case concerned this particular person.
    86: [
        (8, "Цвикевич", "Цвікевіч"),
        (7, "Кречевский", "Крачэўскі"),
        (50, "Тарашкевич", "Тарашкевіч"),
        (9, "Смолич", "Смоліч"),
    ],
    87: [(16, "Езовитовым", "Езавітавым"), (16, "Езовитов", "Езавітаў")],
    89: [
        (8, "Цвикевич", "Цвікевіч"),
        (12, "Зайца", "Зайца"),
        (10, "Захарко", "Захаркі"),
        (15, "Прокулевича", "Пракулевіча"),
    ],
    93: [(6, "Ластовский", "Ластоўскі")],
    94: [(50, "Тарашкевич", "Тарашкевіч"), (40, "Рак-Михайловский", "Рак-Міхайлоўскі")],
    95: [(7, "Кречевского", "Крачэўскага"), (10, "Захарко", "Захарка")],
    96: [
        (6, "Ластовский", "Ластоўскі"),
        (8, "Цвикевич", "Цвікевіч"),
        (9, "Смолич", "Смоліч"),
        (3, "Лёсик", "Лёсік"),
    ],
    98: [(11, "Абрамчик", "Абрамчык")],
    99: [(16, "Езовитова", "Езавітава")],
    100: [(8, "Цвикевича", "Цвікевіча")],
    101: [(6, "Ластовского", "Ластоўскага")],
    102: [(10, "Захарко", "Захаркі"), (23, "Ермаченко", "Ермачэнкі")],
    103: [(10, "Захарко", "Захаркі")],
    104: [(4, "Луцкевича", "Луцкевіча")],
    105: [(3, "Лёсика", "Лёсіка")],
    106: [(4, "Луцкевич", "Луцкевіч")],
    107: [(10, "Захарко", "Захаркі")],
    108: [(4, "Луцкевича", "Луцкевіча")],
    109: [(11, "Абрамчика", "Абрамчыка")],
    110: [(10, "Захарко", "Захарка"), (11, "Абрамчику", "Абрамчыку")],
    111: [(10, "Захарко", "Захаркі")],
    112: [(49, "Островский", "Астроўскі")],
    117: [(11, "Абрамчик", "Абрамчык")],
    120: [(11, "Абрамчик", "Абрамчык")],
    121: [(11, "Абрамчика", "Абрамчыка")],
}


def published(revision):
    page = subprocess.check_output(
        ["git", "show", f"{revision}:index.html"], cwd=ROOT
    ).decode("utf-8")
    raw = re.search(
        r'<script type="application/json" id="data">(.*?)</script>', page, re.S
    )
    if not raw:
        raise ValueError(f"{revision}: missing embedded archive data")
    return json.loads(raw[1])


def migrate():
    source = published(CURRENT)
    events = source["chron"]
    # Allocate these IDs once, then store them permanently in the data files.
    for i, event in enumerate(events):
        event["id"] = f"E{i + 1:03}"
        event["ratings"] = list(dict.fromkeys(STATUSES.findall(event["r"])))
        event["mentions"] = [
            {"id": f"P{person:03}", "ru": ru, "be": be}
            for person, ru, be in MENTIONS.get(i, [])
        ]
    current = {str(i): event["id"] for i, event in enumerate(events)}
    earlier = {}
    for i, old in enumerate(published(EARLIER)["chron"]):
        # PR 6 expanded the April–September 1921 entry after the five
        # insertions. Match its two snapshots explicitly, using date too.
        candidates = [
            event["id"] for event in events
            if old["y"] == event["y"] and old["d"] == event["d"]
            and (old["e"] == event["e"] or (i == 66 and event["id"] == "E069"))
        ]
        if len(candidates) != 1:
            raise ValueError(f"Cannot uniquely match old event {i} ({old['d']})")
        earlier[str(i)] = candidates[0]
    return {
        "events": events,
        "persons": source["persons"],
        "sources": source["src"],
        "essays": {k: source[k] for k in ("resume", "resumeB", "disp", "dispB")},
        "passport": source["passport"],
        "hymans": source["hymans"],
        "legacy": {"current": current, "695d21d": earlier},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path, help="directory for the extracted snapshot")
    destination = parser.parse_args().destination
    files = migrate()
    destination.mkdir(parents=True, exist_ok=True)
    if any((destination / f"{stem}.json").exists() for stem in files):
        parser.error("Choose a fresh destination to avoid overwriting editorial changes.")
    for stem, data in files.items():
        with (destination / f"{stem}.json").open("x", encoding="utf-8", newline="\n") as out:
            json.dump(data, out, ensure_ascii=False, indent=2)
            out.write("\n")


if __name__ == "__main__":
    main()
