"""De Vlaamse modeltest (bouwplan B46). De taken staan in data/modeltest/ (geheim tot een ronde gesloten is).

  python3 pipeline/modeltest.py controleer 1        taken nakijken (en vergelijken met het slot)
  python3 pipeline/modeltest.py vastleggen 1        vingerafdruk per taak naar content/modeltest/slot-1.json
  python3 pipeline/modeltest.py blad 1 <uit.html>   invulblad om antwoorden met de hand te verzamelen (zonder sleutels)
  python3 pipeline/modeltest.py blind 1 <map>       antwoorden zonder toolnaam, in willekeurige volgorde, voor de beoordelaar
"""
import hashlib, json, random, re, sys
from pathlib import Path
import yaml

R = Path(__file__).resolve().parent.parent
SOORTEN = ["Klare taal", "Recht en AI Act", "Samenvatten", "Vlaamse feiten", "Werktaken"]
TOOLS = ["ChatGPT", "Gemini", "Copilot", "Claude", "Mistral Vibe"]
VAST = ("nr", "soort", "titel", "opdracht", "sleutel", "punten", "harde_fouten")


def laad(ronde):
    return yaml.safe_load((R / f"data/modeltest/ronde-{ronde}/taken.yaml").read_text())


def vinger(t):
    return hashlib.sha256(json.dumps({k: t.get(k) for k in VAST}, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def slotpad(ronde):
    return R / f"content/modeltest/slot-{ronde}.json"


def controleer(ronde):
    d, fout = laad(ronde), []
    T = d["taken"]
    if [t["nr"] for t in T] != list(range(1, 16)): fout.append("niet vijftien taken, genummerd 1 tot 15")
    for s in SOORTEN:
        if sum(t["soort"] == s for t in T) != 3: fout.append(f"{s}: niet drie taken")
    for t in T:
        if len(t["punten"]) < 5 or not t["harde_fouten"]: fout.append(f"{t['nr']}: te weinig punten of geen harde fout")
        if t["soort"] in ("Recht en AI Act", "Vlaamse feiten") and not t.get("bronnen"): fout.append(f"{t['nr']}: geen bron voor de sleutel")
    if slotpad(ronde).exists():
        slot = {x["nr"]: x["sha256"] for x in json.loads(slotpad(ronde).read_text())["taken"]}
        fout += [f"{t['nr']}: gewijzigd na het vastleggen" for t in T if slot.get(t["nr"]) != vinger(t)]
    if fout: sys.exit("FOUT\n" + "\n".join(fout))
    print(f"ronde {ronde}: vijftien taken in orde, {sum(len(t['punten']) for t in T)} punten", "(vastgelegd)" if slotpad(ronde).exists() else "(nog niet vastgelegd)")
    return d


def vastleggen(ronde):
    if slotpad(ronde).exists(): sys.exit("Deze ronde ligt al vast.")
    from datetime import date
    d = controleer(ronde)
    slotpad(ronde).parent.mkdir(parents=True, exist_ok=True)
    slotpad(ronde).write_text(json.dumps(dict(ronde=int(ronde), vastgelegd=str(date.today()), uitleg="SHA-256 per taak, met opdracht, sleutel, punten en harde fouten. De taken zelf volgen als de ronde gesloten is.",
        taken=[dict(nr=t["nr"], soort=t["soort"], sha256=vinger(t)) for t in d["taken"]]), ensure_ascii=False, indent=1) + "\n")
    print("vastgelegd in", slotpad(ronde).relative_to(R))


def blad(ronde, uit):
    d = controleer(ronde)
    data = dict(ronde=int(ronde), tools=TOOLS, herhalen=d["herhalen"], taken=[dict(nr=t["nr"], soort=t["soort"], titel=t["titel"], opdracht=t["opdracht"].rstrip()) for t in d["taken"]])
    html = (R / "pipeline/modeltest_blad.html").read_text().replace("/*DATA*/", json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
    Path(uit).write_text(html)
    print("invulblad:", uit)


NAMEN = re.compile(r"\b(ChatGPT|OpenAI|GPT-?[\w.]*|Gemini|Google AI|Copilot|Microsoft Copilot|Claude|Anthropic|Mistral|Vibe|Le Chat)\b", re.I)


def opkuisen(tekst):
    """Haalt sporen van de tool weg die meekomen bij het kopiëren: linkcodes en knopteksten. De inhoud blijft gelijk."""
    tekst = re.sub(r"[?&](utm_source|trk)=[^)\s&]*", "", tekst)
    regels = [r for r in tekst.splitlines() if not re.fullmatch(r"\s*(\+\d+|Schrijven)\s*", r)]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(regels)).strip()


def blindeer(map_, uit, letter, laten=frozenset()):
    """Neemt antwoorden.json in map_ en schrijft per antwoord een code, in willekeurige volgorde. De sleutel van de codes
    blijft apart in codes.json. Noemt de opdracht zelf een tool (laten), dan blijven de namen in het antwoord staan."""
    antw = [a for a in json.loads((map_ / "antwoorden.json").read_text())["antwoorden"] if a["antwoord"].strip()]
    random.SystemRandom().shuffle(antw)
    codes, stuk = {}, []
    for i, a in enumerate(antw, 1):
        c = f"{letter}{i:03d}"
        codes[c] = {k: a.get(k, "") for k in ("tool", "model", "taak", "poging") if k in a or k == "model"}
        schoon = opkuisen(a["antwoord"])
        stuk.append(dict(code=c, taak=a["taak"], antwoord=schoon if a["taak"] in laten else NAMEN.sub("[NAAM]", schoon)))
    Path(uit).mkdir(parents=True, exist_ok=True)
    stuk.sort(key=lambda x: (x["taak"], x["code"]))
    (Path(uit) / "blind.json").write_text(json.dumps(stuk, ensure_ascii=False, indent=1))
    (map_ / "codes.json").write_text(json.dumps(codes, ensure_ascii=False, indent=1))
    print(len(stuk), "antwoorden geblindeerd; codes apart in", (map_ / "codes.json").relative_to(R))


def blind(ronde, uit):
    blindeer(R / f"data/modeltest/ronde-{ronde}", uit, "A", {t["nr"] for t in laad(ronde)["taken"] if t.get("namen_laten")})


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) < 2: sys.exit(__doc__)
    dict(controleer=controleer, vastleggen=vastleggen, blad=blad, blind=blind)[a[0]](*a[1:])
