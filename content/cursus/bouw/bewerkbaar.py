#!/usr/bin/env python3
"""Maakt van de cursusbron bewerkbare versies: Word (.docx) en platte tekst (Markdown).
Gebruik: python3 bewerkbaar.py   (vanuit content/cursus/bouw, na build.py)
Nodig: python-docx, weasyprint, pillow en pdftoppm (poppler). De bestanden komen naast de PDF's.
Huisstijl voor Office: Georgia en Arial, rechte hoeken, vlakken zonder rand, geel alleen als blokje."""
import os, re, sys, io, copy, hashlib, subprocess, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B
from weasyprint import HTML
from PIL import Image
from docx import Document
from docx.shared import Pt, Cm, RGBColor, Emu
from docx.enum.text import WD_BREAK
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

INKT, GRIJS, LIJN, VLAK, GEEL = "20262B", "5C6368", "CFD3CC", "E8EAE4", "FFD400"
BREED = 16.4  # cm tekstbreedte (A4, marges 2,3)

# ---------------------------------------------------------------- de bron als blokken
def blokken(lines):
    """Geeft (soort, kop, inhoud) voor elk blok in de bron."""
    i = 0; buf = []
    def tekst():
        nonlocal buf
        b, buf = buf, []
        return [("tekst", "", b)] if any(x.strip() for x in b) else []
    while i < len(lines):
        ln = lines[i]; s = ln.strip()
        if s.startswith(":::") and len(s) > 3:
            yield from tekst(); soort, _, kop = s[3:].partition(" "); body = []; i += 1
            while lines[i].strip() != ":::": body.append(lines[i]); i += 1
            yield (soort.strip(), kop.strip(), body); i += 1; continue
        m = re.match(r"^(#{1,3}) (.*)$", s)
        if m: yield from tekst(); yield (f"h{len(m.group(1))}", m.group(2), []); i += 1; continue
        for teken, soort in ((">> ", "citaat"), ("> ", "anker"), ("? ", "waarom")):
            if s.startswith(teken): yield from tekst(); yield (soort, s[len(teken):], []); break
        else:
            if s == "@pb" or s == "@toc": yield from tekst(); i += 1; continue
            if s.startswith("|"):
                yield from tekst(); t = []
                while i < len(lines) and lines[i].strip().startswith("|"): t.append(lines[i]); i += 1
                yield ("tabel", "", t); continue
            buf.append(ln)
        i += 1
    yield from tekst()

def alineas(lines):
    """Geeft ('p', tekst), ('ul', [..]) en ('ol', [..])."""
    out = []; cur = []; lst = None
    def fp():
        nonlocal cur
        if cur: out.append(("p", " ".join(cur))); cur = []
    for ln in lines:
        s = ln.strip()
        if not s: fp(); lst = None; continue
        m = re.match(r"^(-|\d+\.)\s+(.*)$", s)
        if m:
            fp(); k = "ul" if m.group(1) == "-" else "ol"
            if not lst or lst[0] != k: lst = (k, []); out.append(lst)
            lst[1].append(m.group(2)); continue
        if lst and ln.startswith("  "): lst[1][-1] += " " + s; continue
        lst = None; cur.append(s)
    fp(); return out

def rijen(lines):
    return [[c.strip() for c in l.strip().strip("|").split("|")] for l in lines if not re.match(r"^\|\s*:?-{3,}", l.strip())]

def hoofdstuk(kop, teller):
    """'# [KICKER] Titel | onder' of '# Titel | onder' -> (kicker, titel, onder)."""
    m = re.match(r"^\[(.+?)\]\s*(.*)$", kop)
    kick, t = (m.group(1), m.group(2)) if m else (None, kop)
    titel, _, onder = t.partition("|")
    if kick is None: teller[0] += 1; kick = f"HOOFDSTUK {teller[0]}"
    return kick, titel.strip(), onder.strip()

def zonder(s):
    s = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)", r"\1", s)
    return re.sub(r"\*+", "", s)

def figuur_tekst(kop, body):
    """Een schema in woorden, voor Markdown en voor wie het beeld niet ziet."""
    pos, kw = B.opts(kop.partition("|")[0].strip()); soort = pos[0]
    r = [[c.strip() for c in l.split("|")] for l in body if l.strip()]
    if soort == "ladder": r = [[a, b] for a, b in B.D.LADDER]
    elif soort == "methode": r = [["Vertel", "alles wat je weet en wil"], ["Antwoord", "op de vragen die hij stelt"], ["Stuur bij", "één ding per keer"], ["Kijk na", "klopt het, en zou je het versturen?"]]
    elif soort == "kaart": r = [["De ladder, in volgorde", "; ".join(f"{a}: {b}" for a, b in B.D.LADDER)], ["De modules, op behoefte", "; ".join(B.D.MODULES)], ["De naslag", "Levende Toolgids; Veiligheidskaart"]]
    elif soort == "bars": r = [[x[0], x[2]] for x in r]
    elif soort == "two": r = [[x[0].capitalize(), x[1] + ": " + x[2]] for x in r]
    elif soort == "cards": r = [[x[1], "; ".join(y for y in x[2:] if y)] for x in r]
    regels = [f"{i}. **{x[0]}**" + (f": {x[1]}" if len(x) > 1 and x[1] else "") for i, x in enumerate(r, 1)]
    for k in ("foot", "loop", "note"):
        if kw.get(k): regels.append(f"\n({kw[k]})")
    return regels

# ---------------------------------------------------------------- Markdown
def md_tabel(t):
    r = rijen(t); n = len(r[0])
    esc = lambda c: re.sub(r"…+", "", c)
    return ["| " + " | ".join(r[0]) + " |", "|" + " --- |" * n] + ["| " + " | ".join(esc(c) for c in x + [""] * (n - len(x))) + " |" for x in r[1:]]

def markdown(meta, lines, diep=1):
    h = "#" * diep; o = [f"{h} {meta['title']}" + (f": {meta['subtitle'][0].lower() + meta['subtitle'][1:]}" if meta.get("subtitle") else ""), "", f"*{meta.get('tagline','')}*", ""]
    for k, v in (("Voor wie", "voor"), ("Niveau", "niveau"), ("Duur", "duur"), ("Nodig", "nodig"), ("Versie", "version")):
        if meta.get(v): o.append(f"- **{k}:** {meta[v]}")
    o += ["- **Licentie:** CC BY 4.0, Duncan Panis en AI Ontcijferd (aiontcijferd.be/cursus)", ""]
    teller = [0]
    q = lambda body: [("> " + l).rstrip() for l in body]
    def alin(body):
        uit = []
        for k, v in alineas(body):
            uit += [v, ""] if k == "p" else [*(f"- {x}" if k == "ul" else f"{n}. {x}" for n, x in enumerate(v, 1)), ""]
        return uit[:-1] if uit else uit
    for soort, kop, body in blokken(lines):
        label, _, cap = kop.partition("|"); label = label.strip(); cap = cap.strip()
        if soort == "tekst": o += alin(body)
        elif soort == "h1":
            kick, t, onder = hoofdstuk(kop, teller)
            nr = f"{teller[0]}. " if kick.startswith("HOOFDSTUK") else ""
            o += [f"{h}# {nr}{t}"] + (["", f"*{onder}*"] if onder else [])
        elif soort == "h2": o.append(f"{h}## {kop}")
        elif soort == "h3": o.append(f"{h}### {kop}")
        elif soort == "anker": o.append(f"> **{kop}**")
        elif soort == "citaat": o.append(f"> {kop}")
        elif soort == "waarom": o.append(f"*{kop}*")
        elif soort == "tabel": o += md_tabel(body)
        elif soort == "prompt": o += [f"**{label or 'Kopieer dit'}**", "", "```text", *[l.rstrip() for l in "\n".join(body).strip("\n").split("\n")], "```"]
        elif soort == "fig": o += [f"**Schema.** {cap}", "", *figuur_tekst(kop, body)]
        elif soort == "vs":
            a, b = [x.strip() for x in kop.split("|")]; i = body.index("---")
            o += q([f"**{a}**", "", *alin(body[:i])]) + ["", "<!-- -->", ""] + q([f"**{b}**", "", *alin(body[i + 1:])])
        elif soort == "recap": o += q([f"**{label or 'In het kort'}**", ""] + [l.strip() for l in body if l.strip()])
        elif soort == "fill": o += ["_____________________________________________", ""] * int(label or 1)
        elif soort == "checks": o += [f"- [ ] {l.strip()[2:]}" for l in body if l.strip().startswith("- ")]
        else:
            kopje = {"deeper": f"Ga dieper: {label}", "note": label or "Onthoud", "warn": label or "Let op", "refbox": ""}.get(soort, label)
            o += q(([f"**{kopje}**", ""] if kopje else []) + alin(body))
        o.append("")
    return re.sub(r"\n{3,}", "\n\n", "\n".join(o)).strip() + "\n"

MD_KOP = ("<!-- De AI-cursus, editie 2027. Duncan Panis, AI Ontcijferd (aiontcijferd.be/cursus), CC BY 4.0.\n"
          "Neem je dit over, laat dan deze regel staan:\n" + B.VERMELDING + " -->\n\n")

# ---------------------------------------------------------------- schema's als beeld
TMP = tempfile.mkdtemp()
def png(kop, body):
    html = B.figure(kop.partition("|")[0].strip(), body, "")
    svg = re.search(r"<svg.*</svg>", html, re.S).group(0)
    b, h = map(float, re.search(r'viewBox="0 0 (\d+) (\d+)"', svg).groups())
    doel = os.path.join(TMP, hashlib.md5(svg.encode()).hexdigest())
    if not os.path.exists(doel + ".png"):
        css = "\n".join(re.findall(r"@font-face.*", B.CSS)) + f"@page{{size:132mm {132*h/b:.2f}mm;margin:0}}body{{margin:0}}svg{{width:132mm;display:block}}"
        HTML(string=f"<style>{css}</style>{svg}", base_url=os.path.join(B.ROOT, "assets") + "/").write_pdf(doel + ".pdf")
        subprocess.run(["pdftoppm", "-png", "-r", "220", "-f", "1", "-l", "1", "-singlefile", doel + ".pdf", doel], check=True)
        Image.open(doel + ".png").convert("RGB").quantize(64).save(doel + ".png", optimize=True)
    return doel + ".png"

# ---------------------------------------------------------------- Word
def el(naam, **attrs):
    e = OxmlElement(naam)
    for k, v in attrs.items(): e.set(qn("w:" + k), str(v))
    return e

def lettertype(st, naam, pt, vet=None, kleur=INKT, cursief=None):
    f = st.font; f.name = naam; f.size = Pt(pt); f.color.rgb = RGBColor.from_string(kleur)
    f.bold = vet; f.italic = cursief
    rf = st.element.get_or_add_rPr().get_or_add_rFonts()
    for a in list(rf.attrib): del rf.attrib[a]
    for a in ("ascii", "hAnsi", "cs", "eastAsia"): rf.set(qn("w:" + a), naam)

def nieuw_document(meta):
    d = Document(); s = d.sections[0]
    s.page_width, s.page_height = Cm(21), Cm(29.7)
    s.left_margin = s.right_margin = s.top_margin = s.bottom_margin = Cm(2.3)
    S = d.styles
    def stijl(naam, font="Arial", pt=11, vet=None, kleur=INKT, cursief=None, voor=0, na=6, regel=1.2, samen=False, basis="Normal"):
        try: st = S[naam]
        except KeyError: st = S.add_style(naam, WD_STYLE_TYPE.PARAGRAPH); st.base_style = S[basis]
        lettertype(st, font, pt, vet, kleur, cursief)
        p = st.paragraph_format; p.space_before, p.space_after, p.line_spacing, p.keep_with_next = Pt(voor), Pt(na), regel, samen
        ppr = st.element.get_or_add_pPr()
        for b in ppr.findall(qn("w:pBdr")): ppr.remove(b)
        return st
    stijl("Normal")
    stijl("Title", "Georgia", 24, True, voor=0, na=4, regel=1.1, samen=True)
    stijl("Heading 1", "Georgia", 18, True, voor=0, na=4, regel=1.15, samen=True)
    stijl("Heading 2", "Georgia", 13, True, voor=14, na=4, regel=1.15, samen=True)
    stijl("Heading 3", "Arial", 11, True, voor=10, na=3, samen=True)
    stijl("Soortlabel", "Arial", 9, True, GRIJS, na=4, samen=True)
    stijl("Ondertitel", "Arial", 13, None, GRIJS, na=12)
    stijl("Hoofdstukzin", "Arial", 11, None, GRIJS, na=10)
    stijl("Ankerzin", "Georgia", 14, True, voor=8, na=10, regel=1.25)
    stijl("Voorbeeldzin", "Georgia", 12, None, INKT, True, voor=4, na=8).paragraph_format.left_indent = Cm(0.6)
    stijl("Bijschrift", "Arial", 9, None, GRIJS, voor=2, na=10)
    stijl("Kaderkop", "Arial", 9, True, GRIJS, voor=2, na=3, samen=True)
    stijl("Kadertekst", "Arial", 10.5, na=4)
    stijl("Opdrachtkop", "Arial", 11, True, voor=2, na=4, samen=True)
    stijl("Prompt", "Courier New", 9.5, na=0, regel=1.15)
    stijl("Tabeltekst", "Arial", 9.5, na=0, regel=1.15)
    stijl("Tabelkop", "Arial", 9.5, None, GRIJS, na=0, regel=1.15, samen=True)
    stijl("List Bullet", na=3); stijl("List Number", na=3)
    voet(s, f"AI Ontcijferd · aiontcijferd.be · CC BY 4.0 · {meta.get('version','')} · pagina ")
    cp = d.core_properties; cp.author = "Duncan Panis, AI Ontcijferd"; cp.title = f"{meta['title']} — AI-cursus, editie 2027"; cp.language = "nl-BE"; cp.comments = B.VERMELDING
    S.element.find(qn("w:docDefaults")).find(qn("w:rPrDefault")).find(qn("w:rPr")).append(el("w:lang", val="nl-BE")) if S.element.find(".//" + qn("w:lang")) is None else S.element.find(".//" + qn("w:lang")).set(qn("w:val"), "nl-BE")
    z = d.settings.element.find(qn("w:zoom"))
    if z is not None: z.set(qn("w:percent"), "100")
    return d

VOLGORDE = {"tblPr": "tblStyle tblpPr tblOverlap bidiVisual tblStyleRowBandSize tblStyleColBandSize tblW jc tblCellSpacing tblInd tblBorders shd tblLayout tblCellMar tblLook".split(),
            "pPr": "pStyle keepNext keepLines pageBreakBefore framePr widowControl numPr suppressLineNumbers pBdr shd tabs suppressAutoHyphens spacing ind contextualSpacing jc outlineLvl rPr".split()}
def bewaar(d, pad):
    """Word is streng: de eigenschappen staan in de volgorde van het schema, elk één keer."""
    for naam, orde in VOLGORDE.items():
        for pr in d.element.body.iter(qn("w:" + naam)):
            kind = {}
            for e in list(pr): kind[e.tag] = e; pr.remove(e)
            for e in sorted(kind.values(), key=lambda e: orde.index(e.tag.split("}")[1])): pr.append(e)
    d.save(pad)

def veld(par, code):
    instr = OxmlElement("w:instrText"); instr.set(qn("xml:space"), "preserve"); instr.text = code
    getal = OxmlElement("w:t"); getal.text = "1"
    for e in (el("w:fldChar", fldCharType="begin"), instr, el("w:fldChar", fldCharType="separate"), getal, el("w:fldChar", fldCharType="end")):
        r = par.add_run(); r.font.size = Pt(8); r.font.color.rgb = RGBColor.from_string(GRIJS); r._r.append(e)

def voet(sectie, tekst):
    p = sectie.footer.paragraphs[0]; r = p.add_run(tekst); r.font.size = Pt(8); r.font.color.rgb = RGBColor.from_string(GRIJS); veld(p, "PAGE")

def link(par, tekst, url, vet=False):
    rid = par.part.relate_to(url, "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink", is_external=True)
    h = OxmlElement("w:hyperlink"); h.set(qn("r:id"), rid)
    r = par.add_run(tekst); r.font.underline = True; r.bold = vet or None; h.append(r._r); par._p.append(h)

def tekst(par, s, vet=None, cursief=None):
    for stuk in re.split(r"(\[[^\]]+\]\(https?://[^)]+\)|\*\*.+?\*\*|(?<![\w*])\*(?!\s)[^*]+?(?<!\s)\*(?![\w*]))", s):
        if not stuk: continue
        m = re.match(r"^\[([^\]]+)\]\((https?://[^)]+)\)$", stuk)
        if m: link(par, m.group(1), m.group(2)); continue
        if stuk.startswith("**"): tekst(par, stuk[2:-2], True, cursief); continue
        if stuk.startswith("*") and stuk.endswith("*") and len(stuk) > 2: tekst(par, stuk[1:-1], vet, True); continue
        r = par.add_run(stuk); r.bold = vet; r.italic = cursief
    return par

class Schrijver:
    def __init__(s, d): s.d = d; s.beelden = {}
    def par(s, waar, stijl, t=""):
        p = waar.add_paragraph(style=s.d.styles[stijl])
        if t: tekst(p, t)
        return p
    def lijst(s, waar, k, items, klein=False):
        if k == "ol":
            num = s.d.part.numbering_part.element
            st = s.d.styles["List Number"].element.pPr.numPr.numId.val
            ab = next(n for n in num.findall(qn("w:num")) if n.numId == st).abstractNumId.val
            n = num.add_num(ab); n.add_lvlOverride(0).add_startOverride(1)
        for x in items:
            p = s.par(waar, "List Number" if k == "ol" else "List Bullet", x)
            if klein:
                for r in p.runs: r.font.size = Pt(10.5)
            if k == "ol":
                pr = p._p.get_or_add_pPr().get_or_add_numPr(); pr.get_or_add_numId().val = n.numId; pr.get_or_add_ilvl().val = 0
    def alineas(s, waar, body, stijl="Normal"):
        for k, v in alineas(body):
            if k == "p": s.par(waar, stijl, v)
            else: s.lijst(waar, k, v, stijl == "Kadertekst")
    def tabelbasis(s, r, k, breedtes):
        t = s.d.add_table(rows=r, cols=k); t.autofit = False; pr = t._tbl.tblPr
        for e in pr.findall(qn("w:tblW")): pr.remove(e)
        pr.append(el("w:tblW", w=int(sum(breedtes) * 567), type="dxa")); pr.append(el("w:tblInd", w=0, type="dxa")); pr.append(el("w:tblLayout", type="fixed"))
        mar = OxmlElement("w:tblCellMar")
        for z in ("left", "right"): mar.append(el("w:" + z, w=0, type="dxa"))
        pr.append(mar)
        for g, b in zip(t._tbl.tblGrid.findall(qn("w:gridCol")), breedtes): g.set(qn("w:w"), str(int(b * 567)))
        for rij in t.rows:
            rij._tr.get_or_add_trPr().append(el("w:cantSplit"))
            for c, b in zip(rij.cells, breedtes): c.width = Cm(b)
        return t
    def vulling(s, c, kleur=None, marge=170, rand=None):
        pr = c._tc.get_or_add_tcPr()
        if rand:
            bd = OxmlElement("w:tcBorders")
            for z in ("top", "left", "bottom", "right"): bd.append(el("w:" + z, val="single", sz=4, color=rand, space=0))
            pr.append(bd)
        if kleur: pr.append(el("w:shd", val="clear", color="auto", fill=kleur))
        m = OxmlElement("w:tcMar")
        for z in ("top", "left", "bottom", "right"): m.append(el("w:" + z, w=marge if z in ("left", "right") else 110, type="dxa"))
        pr.append(m)
    def opruimen(s, c):
        """Een cel begint met een lege alinea; die mag weg zodra er iets anders in staat."""
        if len(c.paragraphs) > 1 and not c.paragraphs[0].text: c._tc.remove(c.paragraphs[0]._p)
    def lucht(s): p = s.par(s.d, "Normal"); p.paragraph_format.space_after = Pt(9); p.paragraph_format.line_spacing = Pt(1)
    def kader(s, kop, vul, stijl="Kadertekst", kleur=VLAK, rand=None, kopstijl="Kaderkop", blokje=False):
        t = s.tabelbasis(1, 1, [BREED]); c = t.cell(0, 0); s.vulling(c, kleur, rand=rand)
        if kop:
            p = c.add_paragraph(style=s.d.styles[kopstijl])
            if blokje:
                r = p.add_run(" → "); r.bold = True; r._r.get_or_add_rPr().append(el("w:shd", val="clear", color="auto", fill=GEEL)); p.add_run("  ")
            tekst(p, kop if kopstijl == "Opdrachtkop" else kop.upper())
        vul(c); s.opruimen(c); s.lucht()
    def tabel(s, body):
        r = rijen(body); n = len(r[0]); r = [x + [""] * (n - len(x)) for x in r]
        leeg = [all(not x[k].strip(" …") for x in r[1:]) for k in range(n)]; form = any(leeg)
        maat = [max([max(len(w) for w in (zonder(x[k]).split() or [""])) for x in r] + [4]) for k in range(n)]
        vol = [max(min(sum(len(zonder(x[k])) for x in r) / len(r), 60), maat[k]) for k in range(n)]
        if form: vol = [40 if l and n == 2 else max(m + 3, 10 if l else 22) for l, m in zip(leeg, maat)]
        som = sum(vol); br = [max(BREED * v / som, maat[k] * 0.19 + 0.35) for k, v in enumerate(vol)]
        f = BREED / sum(br); br = [b * f for b in br]
        t = s.tabelbasis(len(r), n, br)
        for i, x in enumerate(r):
            for k, v in enumerate(x):
                c = t.cell(i, k); p = c.paragraphs[0]; p.style = s.d.styles["Tabelkop" if i == 0 else "Tabeltekst"]
                if not (i and form and leeg[k]) : tekst(p, re.sub(r"^…+$", "", v))
                pr = c._tc.get_or_add_tcPr(); bd = OxmlElement("w:tcBorders"); bd.append(el("w:bottom", val="single", sz=4, color=LIJN, space=0)); pr.append(bd)
                m = OxmlElement("w:tcMar")
                for z, w in (("top", 70), ("left", 0), ("bottom", 70), ("right", 110)): m.append(el("w:" + z, w=w, type="dxa"))
                pr.append(m)
            if i == 0: t.rows[0]._tr.get_or_add_trPr().append(el("w:tblHeader"))
            elif form: t.rows[i].height = Cm(0.95)
        s.lucht()
    def lijnen(s, n):
        for _ in range(n):
            p = s.par(s.d, "Normal"); p.paragraph_format.space_after = Pt(10); b = OxmlElement("w:pBdr"); b.append(el("w:bottom", val="single", sz=4, color=LIJN, space=1)); b.append(el("w:between", val="single", sz=4, color=LIJN, space=1)); p._p.get_or_add_pPr().append(b)
    def document(s, meta, lines, nieuw=False):
        d = s.d
        p = s.par(d, "Soortlabel", meta["kicker"])
        if nieuw: p.paragraph_format.page_break_before = True
        s.par(d, "Title", meta["title"]); s.par(d, "Ondertitel", meta.get("subtitle", ""))
        bij = [("Voor wie", meta.get("voor")), ("Niveau", meta.get("niveau")), ("Duur", meta.get("duur")), ("Nodig", meta.get("nodig")), ("Versie", meta.get("version")), ("Nagekeken op", B.NAGEKEKEN.capitalize()), ("Getest", "Nog niet in de praktijk"), ("Licentie", "CC BY 4.0, Duncan Panis en AI Ontcijferd")]
        bij = [(a, b) for a, b in bij if b]; t = s.tabelbasis(len(bij), 2, [3.6, BREED - 3.6])
        for i, (a, b) in enumerate(bij):
            for k, v in ((0, a), (1, b)):
                c = t.cell(i, k); c.paragraphs[0].style = d.styles["Tabelkop" if k == 0 else "Tabeltekst"]; tekst(c.paragraphs[0], v); s.vulling(c, VLAK, 150)
                for z in c._tc.tcPr.find(qn("w:tcMar")): z.set(qn("w:w"), "60") if z.tag in (qn("w:top"), qn("w:bottom")) else None
        s.lucht(); s.par(d, "Normal", meta.get("tagline", "")).paragraph_format.space_after = Pt(10)
        teller = [0]
        for soort, kop, body in blokken(lines):
            label, _, cap = kop.partition("|"); label = label.strip(); cap = cap.strip()
            if soort == "tekst": s.alineas(d, body)
            elif soort == "h1":
                kick, ti, onder = hoofdstuk(kop, teller)
                s.par(d, "Soortlabel", kick).paragraph_format.page_break_before = True
                s.par(d, "Heading 1", ti)
                if onder: s.par(d, "Hoofdstukzin", onder)
            elif soort == "h2": s.par(d, "Heading 2", kop)
            elif soort == "h3": s.par(d, "Heading 3", kop)
            elif soort == "anker": s.par(d, "Ankerzin", kop)
            elif soort == "citaat": s.par(d, "Voorbeeldzin", kop)
            elif soort == "waarom": s.par(d, "Hoofdstukzin", kop)
            elif soort == "tabel": s.tabel(body)
            elif soort == "fig":
                p = s.par(d, "Normal"); p.paragraph_format.keep_with_next = True; p.paragraph_format.space_before = Pt(6)
                beeld = p.add_run().add_picture(png(kop, body), width=Cm(BREED - 0.4))
                beeld._inline.docPr.set("descr", (zonder(cap) + " " + zonder(" ".join(figuur_tekst(kop, body)))).strip()); beeld._inline.docPr.set("name", "Schema")
                s.par(d, "Bijschrift", cap)
            elif soort == "prompt":
                def vul(c):
                    for l in "\n".join(body).strip("\n").split("\n"): q = c.add_paragraph(style=d.styles["Prompt"]); q.add_run(l)
                s.kader(label or "Kopieer dit", vul)
            elif soort == "donow": s.kader(label, lambda c: s.alineas(c, body, "Kadertekst"), kopstijl="Opdrachtkop", blokje=True)
            elif soort == "deeper": s.kader("Ga dieper: " + label, lambda c: s.alineas(c, body, "Kadertekst"), kleur=None, rand=LIJN)
            elif soort in ("note", "warn"): s.kader(label or ("Onthoud" if soort == "note" else "Let op"), lambda c: s.alineas(c, body, "Kadertekst"))
            elif soort == "sample": s.kader(label, lambda c: s.alineas(c, body, "Kadertekst"), kleur=None, rand=LIJN)
            elif soort == "refbox": s.kader("", lambda c: s.alineas(c, body, "Kadertekst"))
            elif soort == "recap": s.kader(label or "In het kort", lambda c: s.alineas(c, body, "Kadertekst"))
            elif soort == "vs":
                i = body.index("---"); t = s.tabelbasis(1, 2, [BREED / 2] * 2)
                for k, (b, kl) in enumerate(((body[:i], None), (body[i + 1:], VLAK))):
                    c = t.cell(0, k); s.vulling(c, kl, rand=LIJN if k == 0 else None); c.add_paragraph(kop.split("|")[k].strip().upper(), style=d.styles["Kaderkop"]); s.alineas(c, b, "Kadertekst"); s.opruimen(c)
                s.lucht()
            elif soort == "fill": s.lijnen(int(label or 1))
            elif soort == "checks":
                for l in body:
                    if l.strip().startswith("- "): p = s.par(d, "Normal", "☐  " + l.strip()[2:]); p.paragraph_format.left_indent = Cm(0.7); p.paragraph_format.first_line_indent = Cm(-0.7); p.paragraph_format.space_after = Pt(4)
            else: raise ValueError(soort)
    def colofon(s):
        d = s.d; s.par(d, "Soortlabel", "COLOFON").paragraph_format.page_break_before = True
        s.par(d, "Heading 1", "Neem dit over")
        s.par(d, "Normal", "Deze cursus mag van jou worden. Je mag hem kopiëren, afdrukken, aanpassen, vertalen en ermee lesgeven, ook als je er geld voor vraagt. De licentie is [Creative Commons Naamsvermelding 4.0](https://creativecommons.org/licenses/by/4.0/deed.nl) (CC BY 4.0). Ze vraagt twee dingen: vermeld de bron, en zeg dat je iets veranderde.")
        s.par(d, "Heading 2", "De regel die je overneemt"); s.kader("", lambda c: s.par(c, "Kadertekst", B.VERMELDING))
        s.par(d, "Heading 2", "Zo maak je er je eigen versie van")
        s.lijst(d, "ul", ["**Vervang de voorbeelden** door mensen en situaties uit je eigen school, zaak of vereniging.", "**Kijk de Levende Toolgids na** voor je hem uitdeelt. Namen en prijzen veranderen snel.", "**Laat de drie gewoontes staan:** kijk na, bescherm gegevens, beslis zelf.", "**Zet je eigen naam vooraan**, en pas de voetregel aan. Gebruik het woordmerk van AI Ontcijferd niet op een versie die wij niet maakten."])
        s.par(d, "Normal", "Een prompt om dit bestand met AI aan te passen, en de nieuwste versie, staan op [aiontcijferd.be/materiaal/ai-cursus](https://aiontcijferd.be/materiaal/ai-cursus). Fout gezien? Mail naar redactie@aiontcijferd.be.")

def main():
    bron = B.sources(); ids = [i for _, g in B.GROUPS for i in g]; os.makedirs(B.OUT, exist_ok=True)
    bmeta, blines = B.parse(bron["band"][0]); alles = Schrijver(nieuw_document(bmeta)); alles.document(bmeta, blines)
    volledig = [MD_KOP + markdown(bmeta, blines)]
    for i in ids:
        meta, lines = B.parse(bron[i][0]); doel = os.path.join(B.OUT, meta["file"])
        w = Schrijver(nieuw_document(meta)); w.document(meta, lines); w.colofon(); bewaar(w.d, doel + ".docx")
        open(doel + ".md", "w", encoding="utf-8").write(MD_KOP + markdown(meta, lines))
        alles.document(meta, lines, nieuw=True); volledig.append(markdown(meta, lines)); print(meta["file"])
    alles.colofon(); bewaar(alles.d, os.path.join(B.OUT, "AI-Cursus-volledig.docx"))
    open(os.path.join(B.OUT, "AI-Cursus-volledig.md"), "w", encoding="utf-8").write("\n\n---\n\n".join(volledig))

if __name__ == "__main__": main()
