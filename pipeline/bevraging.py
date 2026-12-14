"""Bevragingen verwerken (bouwplan B11). Zonder model, zonder netwerk.

Antwoorden komen als mail binnen (de pagina /bevraging/<slug> zet ze klaar). Dit script neemt alleen de antwoorden
over, nooit het adres, de naam of de datum van de mail.

  python3 pipeline/bevraging.py inlezen MAP_OF_BESTANDEN... [--bron site]
      Leest .eml- of .txt-bestanden (opgeslagen mails of geplakte tekst) en .csv-antwoordbladen van koepels
      (gebruik dan --bron "<naam koepel>"). Voegt de antwoorden toe aan data/bevragingen/<slug>/antwoorden.csv.
      Mails in testmodus (TEST in de eerste regel) worden overgeslagen. Open antwoorden worden getoond: lees ze na
      en haal namen of herkenbare details weg voor je de tabel commit.
  python3 pipeline/bevraging.py telling <slug>
      Telt per vraag hoe vaak elk antwoord gekozen werd (Markdown), voor de resultatenpagina.

Uitleg: content/bevragingen/README.md.
"""

from __future__ import annotations

import argparse
import csv
import email
import re
import sys
from email import policy
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
MAP = ROOT / "content" / "bevragingen"
DATA = ROOT / "data" / "bevragingen"
LETTERS = "abcdefghijklmnopqrstuvwxyz"
KOP = re.compile(r"AI Ontcijferd, bevraging (B11-[A-Z]+), versie ([0-9.]+)(.*)")
MAX_OPEN = 300


def bevragingen() -> dict[str, dict]:
    """Per code (B11-VER ...) de vragenlijst met haar vragen, zoals de site ze opbouwt."""
    kern = yaml.safe_load((MAP / "_kern.yaml").read_text(encoding="utf-8"))
    uit = {}
    for f in sorted(MAP.glob("*.yaml")):
        if f.name.startswith("_"):
            continue
        d = yaml.safe_load(f.read_text(encoding="utf-8"))
        vragen = []
        for v in d["vragen"]:
            m = {**(kern[v["kern"]] if "kern" in v else {}), **v}
            vragen.append({
                "id": v.get("kern") or v["id"],
                "soort": m["soort"],
                "tekst": m["tekst"].replace("{bij}", d["bij"]).replace("{wie}", d["wie"]),
                "opties": [str(o) for o in m.get("opties", [])],
            })
        uit[d["code"]] = {"slug": f.stem, "versie": str(d["versie"]), "vragen": vragen}
    return uit


def controleer(vraag: dict, waarde: str) -> str:
    """Geeft de opgekuiste waarde terug, of gooit ValueError als ze niet past bij de vraag."""
    waarde = waarde.strip()
    if waarde in ("", "-"):
        return ""
    if vraag["soort"] == "open":
        return re.sub(r"\s+", " ", waarde)[:MAX_OPEN]
    geldig = LETTERS[: len(vraag["opties"])]
    codes = [c.strip().lower() for c in waarde.split(",") if c.strip()]
    if any(c not in geldig for c in codes):
        raise ValueError(f"{vraag['id']}: onbekende code in '{waarde}'")
    if vraag["soort"] == "keuze" and len(codes) > 1:
        raise ValueError(f"{vraag['id']}: één antwoord verwacht, kreeg '{waarde}'")
    if vraag["soort"] == "max2" and len(codes) > 2:
        raise ValueError(f"{vraag['id']}: hoogstens twee antwoorden, kreeg '{waarde}'")
    return ",".join(sorted(set(codes)))


def tekst_uit(pad: Path) -> str:
    if pad.suffix.lower() == ".eml":
        bericht = email.message_from_bytes(pad.read_bytes(), policy=policy.default)
        deel = bericht.get_body(preferencelist=("plain",))
        return deel.get_content() if deel else ""
    return pad.read_text(encoding="utf-8", errors="replace")


def uit_mail(tekst: str, alle: dict) -> tuple[str, str, dict] | None:
    """Zoekt het antwoordblok in een mail. None als het een testmail is of er geen blok in staat."""
    regels = [r.strip().lstrip(">").strip() for r in tekst.splitlines()]
    for i, r in enumerate(regels):
        m = KOP.search(r)
        if not m:
            continue
        code, versie, rest = m.groups()
        if "TEST" in rest:
            return None
        if code not in alle:
            raise ValueError(f"onbekende bevraging {code}")
        ids = {v["id"]: v for v in alle[code]["vragen"]}
        antwoorden = {}
        for r2 in regels[i + 1:]:
            if ":" not in r2:
                if antwoorden and not r2:
                    continue
                if antwoorden:
                    break
                continue
            sleutel, _, waarde = r2.partition(":")
            if sleutel.strip() in ids:
                antwoorden[sleutel.strip()] = controleer(ids[sleutel.strip()], waarde)
            elif antwoorden:
                break
        return code, versie, antwoorden
    return None


def uit_csv(pad: Path, alle: dict) -> list[tuple[str, str, dict]]:
    uit = []
    with pad.open(encoding="utf-8-sig", newline="") as f:
        for rij in csv.DictReader(f, delimiter=";"):
            code = (rij.get("bevraging") or "").strip()
            if code not in alle:
                raise ValueError(f"{pad.name}: onbekende bevraging '{code}'")
            vragen = {v["id"]: v for v in alle[code]["vragen"]}
            uit.append((code, (rij.get("versie") or "").strip(),
                        {k: controleer(vragen[k], rij.get(k) or "") for k in vragen}))
    return uit


def inlezen(paden: list[str], bron: str) -> int:
    alle = bevragingen()
    bestanden = []
    for p in map(Path, paden):
        bestanden += sorted(x for x in p.rglob("*") if x.is_file()) if p.is_dir() else [p]
    gevonden: list[tuple[str, str, dict]] = []
    for f in bestanden:
        try:
            if f.suffix.lower() == ".csv":
                gevonden += uit_csv(f, alle)
            else:
                r = uit_mail(tekst_uit(f), alle)
                if r:
                    gevonden.append(r)
                else:
                    print(f"overgeslagen (test of geen antwoorden): {f.name}", file=sys.stderr)
        except ValueError as e:
            print(f"NIET OPGENOMEN, {f.name}: {e}", file=sys.stderr)
    per_code: dict[str, list] = {}
    for code, versie, antw in gevonden:
        per_code.setdefault(code, []).append((versie, antw))
    for code, rijen in per_code.items():
        b = alle[code]
        ids = [v["id"] for v in b["vragen"]]
        doel = DATA / b["slug"] / "antwoorden.csv"
        doel.parent.mkdir(parents=True, exist_ok=True)
        nieuw = not doel.exists()
        start = 0 if nieuw else sum(1 for _ in doel.open(encoding="utf-8")) - 1
        with doel.open("a", encoding="utf-8", newline="") as f:
            w = csv.writer(f, delimiter=";")
            if nieuw:
                w.writerow(["nr", "bron", "versie", *ids])
            for n, (versie, antw) in enumerate(rijen, start=start + 1):
                w.writerow([n, bron, versie, *(antw.get(i, "") for i in ids)])
                open_antw = [antw[v["id"]] for v in b["vragen"] if v["soort"] == "open" and antw.get(v["id"])]
                for t in open_antw:
                    print(f"[{code} nr {n}] open antwoord, nalezen: {t}")
        print(f"{code}: {len(rijen)} antwoorden toegevoegd aan {doel.relative_to(ROOT)}")
    return 0


def telling(slug: str) -> int:
    alle = bevragingen()
    b = next((x for x in alle.values() if x["slug"] == slug), None)
    if not b:
        print(f"onbekende bevraging {slug}", file=sys.stderr)
        return 1
    pad = DATA / slug / "antwoorden.csv"
    rijen = list(csv.DictReader(pad.open(encoding="utf-8"), delimiter=";")) if pad.exists() else []
    print(f"# Telling {slug}: {len(rijen)} invullers\n")
    for nr, v in enumerate(b["vragen"], start=1):
        print(f"## {nr}. {v['tekst']}\n")
        beantwoord = [r[v["id"]] for r in rijen if r.get(v["id"])]
        print(f"Beantwoord door {len(beantwoord)} van {len(rijen)}.\n")
        if v["soort"] == "open":
            for t in beantwoord:
                print(f"- {t}")
        else:
            print("| Antwoord | Aantal | Aandeel van wie antwoordde |\n| --- | ---: | ---: |")
            for i, o in enumerate(v["opties"]):
                k = sum(LETTERS[i] in a.split(",") for a in beantwoord)
                deel = f"{100 * k / len(beantwoord):.0f}%" if beantwoord else "-"
                print(f"| {o} | {k} | {deel} |")
        print()
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("inlezen")
    a.add_argument("paden", nargs="+")
    a.add_argument("--bron", default="site")
    t = sub.add_parser("telling")
    t.add_argument("slug")
    args = ap.parse_args()
    return inlezen(args.paden, args.bron) if args.cmd == "inlezen" else telling(args.slug)


if __name__ == "__main__":
    sys.exit(main())
