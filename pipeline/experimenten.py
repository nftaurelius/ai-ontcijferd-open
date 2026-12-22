#!/usr/bin/env python3
"""Experimentenarchief (bouwplan B50): vastleggen en controleren.

    python3 pipeline/experimenten.py vastleggen            # alle concepten
    python3 pipeline/experimenten.py vastleggen <map> ...  # alleen deze
    python3 pipeline/experimenten.py controleer            # vingerafdrukken nakijken (doet de bouw ook)

Vastleggen schrijft per experiment een vingerafdruk (SHA-256) van de vaste velden en van elk bestand in de map naar
content/experimenten/slot.json. Daarna weigert de bouw (site/src/lib/experimenten.ts) elke wijziging, behalve aan
`verder` en `noten`. De rekenregel moet hier en in de lib gelijk blijven.
"""
import datetime as dt
import hashlib
import json
import sys

import yaml

from voorspellingen import REPO, canon

MAP = REPO / "content" / "experimenten"
SLOT = MAP / "slot.json"
VRIJ = ["verder", "noten"]


def vingerafdruk(slug):
    m = MAP / slug
    e = yaml.safe_load((m / "experiment.yaml").read_text(encoding="utf-8"))
    for v in VRIJ:
        e.pop(v, None)
    bestanden = {f.name: hashlib.sha256(f.read_bytes()).hexdigest() for f in m.iterdir() if f.name != "experiment.yaml"}
    return hashlib.sha256(canon({"velden": e, "bestanden": bestanden}).encode("utf-8")).hexdigest()


def main():
    opdracht, namen = (sys.argv[1] if len(sys.argv) > 1 else ""), sys.argv[2:]
    slot = json.loads(SLOT.read_text(encoding="utf-8")) if SLOT.exists() else {
        "uitleg": "Vingerafdrukken (SHA-256) van de vastgelegde experimenten. Gemaakt met pipeline/experimenten.py; niet met de hand aanpassen.",
        "experimenten": {}}
    alle = sorted(p.name for p in MAP.iterdir() if p.is_dir())
    if opdracht == "controleer":
        fout = [s for s, v in slot["experimenten"].items() if s not in alle or vingerafdruk(s) != v["sha256"]]
        print(f"{len(slot['experimenten'])} vastgelegd, {len(fout)} veranderd", *fout, sep="\n - " if fout else "")
        sys.exit(1 if fout else 0)
    if opdracht != "vastleggen":
        sys.exit(__doc__)
    if onbekend := [n for n in namen if n not in alle]:
        sys.exit(f"Onbekend: {', '.join(onbekend)}")
    nieuw = [s for s in (namen or alle) if s not in slot["experimenten"]]
    for s in nieuw:
        slot["experimenten"][s] = {"datum": dt.date.today().isoformat(), "sha256": vingerafdruk(s)}
    SLOT.write_text(json.dumps(slot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(nieuw)} vastgelegd:", ", ".join(nieuw) or "niets nieuws")


if __name__ == "__main__":
    main()
