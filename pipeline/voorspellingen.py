#!/usr/bin/env python3
"""Voorspellingsregister (bouwplan B44): vastleggen en controleren.

    python3 pipeline/voorspellingen.py nakijken 2027     # concepten nakijken, niets wijzigen
    python3 pipeline/voorspellingen.py vastleggen 2027   # alle concepten vastleggen op de datum van vandaag
    python3 pipeline/voorspellingen.py controleer 2027   # vingerafdrukken nakijken (doet de bouw ook)

Vastleggen zet `vastgelegd: <vandaag>` bij elke voorspelling die nog een concept is, berekent per voorspelling een
vingerafdruk (SHA-256) van alle vaste velden en schrijft die in content/voorspellingen/<jaar>.slot.json, samen met
de vingerafdruk van het hele bestand op dat moment. Daarna weigert de bouw (site/src/lib/voorspellingen.ts) elke
wijziging aan een vast veld. Commit het resultaat meteen, met de datum in de boodschap.

De rekenregel voor de vingerafdruk staat hier en in de lib; houd ze gelijk. De zelftest op /voorspellingen bevat
een testvector die door deze code berekend is.
"""
import datetime as dt
import hashlib
import json
import re
import sys
from pathlib import Path

import yaml

REPO = Path(__file__).resolve().parent.parent
MAP = REPO / "content" / "voorspellingen"

# Alles behalve status en oordeel ligt vast na vastlegging.
VAST = ["id", "thema", "herkomst", "uitspraak", "criterium", "bron", "beslisdatum", "stand", "stand_bronnen", "kansen", "toelichtingen", "vastgelegd"]
VAGE_WOORDEN = ["waarschijnlijk", "aanzienlijk", "binnenkort", "ongeveer", "mogelijk", "grotendeels", "veel", "snel", "flink", "sterk"]
KANS_MIN, KANS_MAX = 5, 95


def iso(w):
    return w.isoformat() if isinstance(w, (dt.date, dt.datetime)) else w


def canon(w):
    """Canonieke JSON: sleutels gesorteerd, geen spaties, geen ASCII-escapes, datums als JJJJ-MM-DD."""
    def norm(x):
        if isinstance(x, dict):
            return {k: norm(v) for k, v in x.items()}
        if isinstance(x, list):
            return [norm(v) for v in x]
        return iso(x)
    return json.dumps(norm(w), sort_keys=True, ensure_ascii=False, separators=(",", ":"))


def vingerafdruk(v):
    return hashlib.sha256(canon({k: v.get(k) for k in VAST}).encode("utf-8")).hexdigest()


def vage_woorden(tekst):
    t = tekst.lower()
    return [w for w in VAGE_WOORDEN if re.search(rf"\b{w}\b", t)]


def fouten_in(v, deelnemers, themas):
    f = []
    for veld in ["id", "thema", "uitspraak", "criterium", "bron", "beslisdatum", "kansen"]:
        if not v.get(veld):
            f.append(f"{v.get('id')}: veld {veld} ontbreekt")
    if v.get("thema") not in themas:
        f.append(f"{v.get('id')}: onbekend thema {v.get('thema')}")
    for d in deelnemers:
        k = (v.get("kansen") or {}).get(d)
        if k is None:
            f.append(f"{v['id']}: geen kans van {d}")
        elif not isinstance(k, int) or not (KANS_MIN <= k <= KANS_MAX):
            f.append(f"{v['id']}: kans van {d} is {k}, moet een geheel getal van {KANS_MIN} tot {KANS_MAX} zijn")
    for veld in ["uitspraak", "criterium"]:
        vaag = vage_woorden(v.get(veld) or "")
        if vaag:
            f.append(f"{v['id']}: vage woorden in {veld}: {', '.join(vaag)}")
    if len(v.get("criterium") or "") < 60:
        f.append(f"{v['id']}: criterium te kort om los van elkaar te beslissen")
    if not v.get("stand_bronnen"):
        f.append(f"{v['id']}: stand zonder bron")
    return f


def laad(jaar):
    pad = MAP / f"{jaar}.yaml"
    tekst = pad.read_text(encoding="utf-8")
    return pad, tekst, yaml.safe_load(tekst)


def laad_slot(jaar):
    pad = MAP / f"{jaar}.slot.json"
    if pad.exists():
        return pad, json.loads(pad.read_text(encoding="utf-8"))
    return pad, {"jaar": jaar, "uitleg": "Vingerafdrukken (SHA-256) van de vastgelegde voorspellingen. Gemaakt met pipeline/voorspellingen.py; niet met de hand aanpassen.", "vastleggingen": [], "voorspellingen": {}}


def nakijken(jaar, toon=True):
    _, _, data = laad(jaar)
    deelnemers = [d["id"] for d in data["deelnemers"]]
    concepten = [v for v in data["voorspellingen"] if not v.get("vastgelegd")]
    fouten = [f for v in concepten for f in fouten_in(v, deelnemers, data["themas"])]
    ids = [v["id"] for v in data["voorspellingen"]]
    dubbel = {i for i in ids if ids.count(i) > 1}
    fouten += [f"id {i} komt meer dan eens voor" for i in dubbel]
    if toon:
        print(f"{len(concepten)} concepten, {len(fouten)} problemen")
        for f in fouten:
            print(" -", f)
    return fouten


def vastleggen(jaar):
    fouten = nakijken(jaar)
    if fouten:
        sys.exit("Niet vastgelegd: los eerst de problemen hierboven op.")
    pad, tekst, data = laad(jaar)
    vandaag = dt.date.today().isoformat()
    concept_ids = [v["id"] for v in data["voorspellingen"] if not v.get("vastgelegd")]
    if not concept_ids:
        sys.exit("Geen concepten om vast te leggen.")
    # Zet de datum in de tekst zelf, zodat opmaak en commentaar blijven staan.
    delen = re.split(r'(?m)^(?=  - id: ")', tekst)
    for i, deel in enumerate(delen):
        m = re.match(r'  - id: "([^"]+)"', deel)
        if m and m.group(1) in concept_ids:
            nieuw, n = re.subn(r"(?m)^    vastgelegd: null$", f"    vastgelegd: {vandaag}", deel, count=1)
            if n != 1:
                sys.exit(f"{m.group(1)}: regel 'vastgelegd: null' niet gevonden")
            delen[i] = nieuw
    tekst = "".join(delen)
    pad.write_text(tekst, encoding="utf-8")
    data = yaml.safe_load(tekst)
    slot_pad, slot = laad_slot(jaar)
    for v in data["voorspellingen"]:
        if v["id"] in concept_ids:
            if v["id"] in slot["voorspellingen"]:
                sys.exit(f"{v['id']} staat al in het slot")
            slot["voorspellingen"][v["id"]] = vingerafdruk(v)
    slot["vastleggingen"].append({
        "datum": vandaag,
        "ids": concept_ids,
        "sha256_bestand": hashlib.sha256(tekst.encode("utf-8")).hexdigest(),
        "archief": None,
    })
    slot_pad.write_text(json.dumps(slot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(concept_ids)} voorspellingen vastgelegd op {vandaag}. Commit nu, met de datum in de boodschap:")
    print(f'  git add content/voorspellingen && git commit -m "Voorspellingen {jaar} vastgelegd op {vandaag}"')


def controleer(jaar):
    _, _, data = laad(jaar)
    _, slot = laad_slot(jaar)
    fouten = []
    gezien = set()
    for v in data["voorspellingen"]:
        if v.get("vastgelegd"):
            gezien.add(v["id"])
            verwacht = slot["voorspellingen"].get(v["id"])
            if not verwacht:
                fouten.append(f"{v['id']}: vastgelegd maar niet in het slot")
            elif verwacht != vingerafdruk(v):
                fouten.append(f"{v['id']}: een vast veld is gewijzigd na vastlegging")
    for i in slot["voorspellingen"]:
        if i not in gezien:
            fouten.append(f"{i}: staat in het slot maar is verdwenen of weer concept")
    print("Alles klopt." if not fouten else "\n".join(fouten))
    return fouten


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in {"nakijken", "vastleggen", "controleer", "testvector"}:
        sys.exit(__doc__)
    opdracht, jaar = sys.argv[1], int(sys.argv[2])
    if opdracht == "nakijken":
        sys.exit(1 if nakijken(jaar) else 0)
    if opdracht == "vastleggen":
        vastleggen(jaar)
    if opdracht == "controleer":
        sys.exit(1 if controleer(jaar) else 0)
    if opdracht == "testvector":
        v = {"id": "T-1", "uitspraak": "Één test", "beslisdatum": dt.date(2027, 12, 31), "kansen": {"redactie": 40, "duncan": None}}
        print(canon({k: v.get(k) for k in VAST}))
        print(vingerafdruk(v))
