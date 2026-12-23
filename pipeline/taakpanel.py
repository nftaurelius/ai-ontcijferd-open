"""Het taakpanel (bouwplan B48): dertig vaste taken, elk kwartaal opnieuw. Taken: content/taakpanel/taken.yaml.

  python3 pipeline/taakpanel.py controleer            taken nakijken (en vergelijken met het slot)
  python3 pipeline/taakpanel.py vastleggen            vingerafdruk per taak naar content/taakpanel/slot.json
  python3 pipeline/taakpanel.py blad <2027-k1> <uit>  invulblad om antwoorden met de hand te verzamelen
  python3 pipeline/taakpanel.py blind <2027-k1> <map> antwoorden zonder toolnaam, voor de beoordelaar

Antwoorden: data/taakpanel/<kwartaal>/antwoorden.json. De codes blijven apart in codes.json.
"""
import hashlib, json, random, sys
from datetime import date
from pathlib import Path
import yaml
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from pipeline.modeltest import NAMEN, opkuisen

R = Path(__file__).resolve().parent.parent
MAP, SLOT = R / "content/taakpanel", R / "content/taakpanel/slot.json"
laad = lambda: yaml.safe_load((MAP / "taken.yaml").read_text())
vinger = lambda t: hashlib.sha256(json.dumps([t["nr"], t["titel"], t["opdracht"]], ensure_ascii=False).encode()).hexdigest()


def controleer():
    d, fout = laad(), []
    T = d["taken"]
    if [t["nr"] for t in T] != list(range(1, 31)): fout.append("niet dertig taken, genummerd 1 tot 30")
    fout += [f"{t['nr']}: leeg invulveld [...]" for t in T if "[...]" in t["opdracht"] or "[plak" in t["opdracht"]]
    if SLOT.exists():
        slot = {x["nr"]: x["sha256"] for x in json.loads(SLOT.read_text())["taken"]}
        fout += [f"{t['nr']}: gewijzigd na het vastleggen" for t in T if slot.get(t["nr"]) != vinger(t)]
    if fout: sys.exit("FOUT\n" + "\n".join(fout))
    print("dertig taken in orde", "(vastgelegd)" if SLOT.exists() else "(nog niet vastgelegd)")
    return d


def vastleggen():
    if SLOT.exists(): sys.exit("Het taakpanel ligt al vast.")
    d = controleer()
    SLOT.write_text(json.dumps(dict(vastgelegd=str(date.today()), taken=[dict(nr=t["nr"], sha256=vinger(t)) for t in d["taken"]]), indent=1) + "\n")
    print("vastgelegd in", SLOT.relative_to(R))


def blad(kwartaal, uit):
    d = controleer()
    data = dict(ronde=kwartaal, tools=d["tools"], herhalen=[], taken=[dict(nr=t["nr"], soort="Taakpanel", titel=t["titel"], opdracht=t["opdracht"].rstrip()) for t in d["taken"]])
    h = (R / "pipeline/modeltest_blad.html").read_text()
    for a, b in [("Invulblad modeltest, ronde", "Invulblad taakpanel,"), ("Invulblad modeltest", "Invulblad taakpanel"), ("ao-modeltest-", "ao-taakpanel-"),
                 ("'/15'", "'/30'"), ("modeltest-ronde-", "taakpanel-"), ("[1,2,3].map", "[1].map"),
                 ("Dit bestand is geheim tot de ronde gesloten is. ", "Dertig taken in twee gratis tools. Je hoeft het niet in één keer te doen. ")]:
        if a not in h: sys.exit(f"Het sjabloon van het invulblad veranderde: {a!r} staat er niet meer in.")
        h = h.replace(a, b)
    Path(uit).write_text(h.replace("/*DATA*/", json.dumps(data, ensure_ascii=False).replace("</", "<\\/")))
    print("invulblad:", uit)


def blind(kwartaal, uit):
    map_ = R / "data/taakpanel" / kwartaal
    antw = [a for a in json.loads((map_ / "antwoorden.json").read_text())["antwoorden"] if a["antwoord"].strip()]
    random.SystemRandom().shuffle(antw)
    codes, stuk = {}, []
    for i, a in enumerate(antw, 1):
        c = f"P{i:03d}"
        codes[c] = dict(tool=a["tool"], model=a.get("model", ""), taak=a["taak"])
        stuk.append(dict(code=c, taak=a["taak"], antwoord=NAMEN.sub("[NAAM]", opkuisen(a["antwoord"]))))
    Path(uit).mkdir(parents=True, exist_ok=True)
    (Path(uit) / "blind.json").write_text(json.dumps(sorted(stuk, key=lambda x: (x["taak"], x["code"])), ensure_ascii=False, indent=1))
    (map_ / "codes.json").write_text(json.dumps(codes, ensure_ascii=False, indent=1))
    print(len(stuk), "antwoorden geblindeerd")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] not in ("controleer", "vastleggen", "blad", "blind"): sys.exit(__doc__)
    globals()[a[0]](*a[1:])
