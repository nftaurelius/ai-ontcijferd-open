"""Zet de gegevens van "Wat doet AI met mijn job?" (B28) in de tool.

Leest content/mijn-job/ (jobs.yaml, soorten.yaml, proeven.yaml, ilo.csv), controleert de regels van de methode
(data/zoeker-per-job.md) en schrijft het blok ao-config in site/public/mijn-job/app/index.html.

  python3 pipeline/mijn_job.py            # controleren en schrijven
  python3 pipeline/mijn_job.py controleer # alleen controleren (ook of de tool gelijk loopt)
"""
import csv, json, re, sys
from pathlib import Path
import yaml

R = Path(__file__).resolve().parent.parent
MAP, APP = R / "content/mijn-job", R / "site/public/mijn-job/app/index.html"
ZONES = [
    dict(id="nu", k="n", naam="Nu al", uitleg="AI doet het, jij kijkt na."),
    dict(id="samen", k="s", naam="Samen", uitleg="AI bereidt voor, jij werkt af."),
    dict(id="erbij", k="e", naam="Met iets erbij", uitleg="Kan pas met een koppeling, een ander programma of een toestel."),
    dict(id="nog", k="o", naam="Nog niet", uitleg="Probeer het over een halfjaar opnieuw."),
    dict(id="ons", k="b", naam="Blijft van ons", uitleg="Mensenwerk, uit keuze of omdat het moet."),
]
BEWIJS = dict(getest="Zelf getest", gelijk="Vergelijkbare taak getest", onderzoek="Uit onderzoek of wet", inschatting="Onze inschatting")
GROEP = {
    "Exposed: Gradient 4": ("hoog", "Dit beroep zit in de hoogste van vier groepen: AI kan er in theorie bij de meeste taken iets doen."),
    "Exposed: Gradient 3": ("hoog", "Dit beroep zit in de op een na hoogste van vier groepen: AI kan er in theorie veel taken raken, maar niet allemaal evenveel."),
    "Exposed: Gradient 2": ("midden", "Dit beroep zit in de op een na laagste van vier groepen: sommige taken staan bloot aan AI, andere niet."),
    "Exposed: Gradient 1": ("midden", "Dit beroep zit in de laagste van vier groepen: enkele taken staan bloot aan AI, de meeste niet."),
    "Minimal Exposure": ("laag", "Dit beroep staat er bij de beroepen die maar weinig blootstaan aan AI."),
    "Not Exposed": ("laag", "Dit beroep staat er bij de beroepen die niet blootstaan aan AI. Bij sommige taken kan AI toch helpen, zoals je hierboven ziet."),
}


def laad(naam):
    return yaml.safe_load((MAP / naam).read_text())


def bouw():
    fout = []
    zone = {z["k"]: z["id"] for z in ZONES}
    d, soorten, pr = laad("jobs.yaml"), laad("soorten.yaml"), laad("proeven.yaml")
    proeven = {p["id"]: p for p in pr["proeven"]}
    ilo = {r["isco"]: r for r in csv.DictReader(open(MAP / "ilo.csv"))}
    sectoren = {s["id"] for s in d["sectoren"]}

    def link(s):
        x = soorten[s]
        if "proef" in x:
            if x["proef"] not in proeven: fout.append(f"soort {s}: onbekende proef")
            return f"/mijn-job/proeven#{x['proef']}"
        if "kaart" in x:
            job, kaart = x["kaart"].split("/")
            if not list((R / "content/jobs" / job).glob(f"[0-9]*-{kaart}.md")): fout.append(f"soort {s}: onbekende taakkaart")
            return "/jobs/" + x["kaart"]
        return x.get("link")

    def taak(waar, z, naam, soort="", ai="", jij="", extern=""):
        if z not in zone: fout.append(f"{waar}: onbekende zone {z}"); z = "s"
        x = {}
        bewijs = "inschatting"
        if soort == "@wet": bewijs = "onderzoek"
        elif soort:
            if soort not in soorten: fout.append(f"{waar}: onbekende soort {soort}"); return None
            x = soorten[soort]
            if "proef" in x or "kaart" in x: bewijs = "gelijk" if naam and naam != x["eigen"] else "getest"
        t = dict(taak=naam or x.get("eigen", ""), zone=zone[z], ai=ai or x.get("ai", ""), jij=jij or x.get("jij", ""), bewijs=bewijs,
                 link=extern or (link(soort) if x else None))
        for k in ("taak", "ai", "jij"):
            if not t[k]: fout.append(f"{waar}: {k} ontbreekt")
        if bewijs == "onderzoek" and not t["link"]: fout.append(f"{waar}: wet of onderzoek zonder link")
        if t["zone"] == "nu" and not (x.get("proef") and proeven[x["proef"]]["uitslag"] == "klopt"):
            fout.append(f"{waar}: Nu al vraagt een proef met uitslag klopt")
        if not t["link"]: del t["link"]
        return t

    jobs, gezien = [], {}
    for j in d["jobs"]:
        w = j["id"]
        if j["sector"] not in sectoren: fout.append(f"{w}: onbekende sector")
        taken = []
        for r in j["taken"].strip().splitlines():
            v = [x.strip() for x in r.split("|")]
            if len(v) > 6: fout.append(f"{w}: te veel velden: {r}"); continue
            taken.append(taak(f"{w}: {v[1] if len(v) > 1 else r}", *v))
        taken = [t for t in taken if t]
        if not 6 <= len(taken) <= 10: fout.append(f"{w}: {len(taken)} taken")
        hulp = [t for t in taken if t["zone"] in ("nu", "samen")]
        if sum(t["bewijs"] in ("getest", "gelijk") for t in hulp) * 2 < len(hulp): fout.append(f"{w}: minder dan de helft van Nu al en Samen getest")
        if not any(t["zone"] == "ons" for t in taken): fout.append(f"{w}: niets blijft van ons")
        g = [v for k, v in GROEP.items() if ilo[str(j["isco"])]["groep"].startswith(k)]
        if len(g) != 1: fout.append(f"{w}: ILO-groep onbekend"); g = [("laag", "")]
        for n in [j["naam"], *j["ook"]]:
            k = n.lower()
            if k in gezien and gezien[k] != w: fout.append(f"{w}: naam '{n}' ook bij {gezien[k]}")
            gezien[k] = w
        jobs.append(dict(id=w, naam=j["naam"], sector=j["sector"], ook=j["ook"], groep=g[0][0], ilo=g[0][1], taken=taken))
    if fout: sys.exit("FOUT\n" + "\n".join(fout))
    eigen = [dict(id=k, **taak(k, x["zone"], "", k)) for k, x in soorten.items()]
    proefjes = [dict(id=p["id"], titel=p["titel"], uitslag=p["uitslag"]) for p in pr["proeven"]]
    nu = str(d["nagekeken"])
    return dict(
        meta=dict(tool="Wat doet AI met mijn job?", versie=str(d["versie"]), configBijgewerktOp=nu, canonicalUrl="https://aiontcijferd.be/mijn-job",
                  insluitUrl="https://aiontcijferd.be/mijn-job/app/"),
        redactie=dict(gebouwdMet="Claude Opus 5.6", methodeGoedgekeurdOp="2026-12-22"),
        zones=[{k: v for k, v in z.items() if k != "k"} for z in ZONES], bewijs=BEWIJS, sectoren=d["sectoren"], jobs=jobs, eigen=eigen, proeven=proefjes,
        feiten=[
            dict(id="starters", status="gecontroleerd", laatstGecontroleerd=nu, naam="Stanford Digital Economy Lab, 12 augustus 2026",
                 bron="https://digitaleconomy.stanford.edu/news/canariesaug26/",
                 starter="In de Verenigde Staten werken 22- tot 25-jarigen in de beroepen die het meest aan AI blootstaan, 19 procent minder dan verwacht. Dat komt vooral door minder aanwervingen. Het is een verband, geen bewezen oorzaak.",
                 ervaren="In de Verenigde Staten zien onderzoekers bij jonge starters in sterk blootgestelde beroepen minder werk dan verwacht. Bij ervaren werknemers in dezelfde beroepen zien ze dat niet.",
                 grens="De onderzoekers gebruiken een eigen indeling, dus jouw beroep kan er anders in staan. Voor Vlaanderen bestaat zo'n meting niet.",
                 laag="We vonden geen meting die toont dat AI het aantal banen in dit beroep doet dalen of stijgen. Dat betekent niet dat er niets verandert."),
            dict(id="ilo", status="gecontroleerd", laatstGecontroleerd=nu, naam="Internationale Arbeidsorganisatie (ILO), Working Paper 140, 2025, CC BY 4.0",
                 bron="https://doi.org/10.54394/HETP0387", grens="Die index zegt wat AI in theorie kan raken, niet wat er zal gebeuren."),
        ],
    )


if __name__ == "__main__":
    cfg = bouw()
    html = APP.read_text()
    blok = json.dumps(cfg, ensure_ascii=False, indent=1).replace("</", "<\\/")
    nieuw = re.sub(r'(<script type="application/json" id="ao-config">\n).*?(\n</script>)', lambda m: m[1] + blok + m[2], html, count=1, flags=re.S)
    if "controleer" in sys.argv:
        if nieuw != html: sys.exit("De tool loopt achter: draai python3 pipeline/mijn_job.py")
    else: APP.write_text(nieuw)
    from collections import Counter
    t = [x for j in cfg["jobs"] for x in j["taken"]]
    print(len(cfg["jobs"]), "jobs,", len(t), "taken,", sum(len(j["ook"]) + 1 for j in cfg["jobs"]), "benamingen")
    print(dict(Counter(x["zone"] for x in t)), dict(Counter(x["bewijs"] for x in t)))
