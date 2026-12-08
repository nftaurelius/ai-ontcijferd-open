#!/usr/bin/env python3
"""Zet de cursusbron om in JSON voor de website (content/cursus/web/<id>.json).
Gebruik: python3 web.py   (vanuit content/cursus/bouw; nodig na elke wijziging in src/)
De PDF's maak je met: python3 build.py all, Word en Markdown met: python3 bewerkbaar.py
(alles komt in content/materiaal/ai-cursus/bestanden/)."""
import os, json, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B

UIT = os.path.join(B.ROOT, "..", "web")
os.makedirs(UIT, exist_ok=True)
for f in os.listdir(UIT): os.remove(os.path.join(UIT, f))  # oude delen verdwijnen mee
S = B.sources()
volgorde = []
for groep, ids in B.GROUPS:
    for i in ids: volgorde.append((groep, i))
index = []
MODULES = {"AI om je heen": "m-omjeheen", "Leren met AI": "m-leren", "Diep onderzoek": "m-onderzoek", "Bestanden maken": "m-bestanden",
           "Beeld": "m-beeld", "AI in je organisatie": "m-organisatie"}
def links(html, hier):
    """Op de site worden module-namen (cursief) en de eerste vermelding van de Levende Toolgids per hoofdstuk links."""
    for naam, doel in MODULES.items():
        if doel != hier: html = html.replace(f"<em>{naam}</em>", f'<a href="/cursus/{doel}"><em>{naam}</em></a>')
    if hier in ("toolgids", "wegwijzer"): return html
    for m in re.finditer(r"<p>(?:(?!</p>).)*?Levende Toolgids", html):
        return html[:m.end() - 16] + '<a href="/cursus/toolgids">Levende Toolgids</a>' + html[m.end():]
    return html
for nr, (groep, i) in enumerate(volgorde, 1):
    meta, lines = B.parse(S[i][0])
    intro, chapters = B.render_body(lines)
    ih = "".join(intro).replace("@@TOC@@", "")
    a = meta.get("anchor", "ladder:1"); ak, _, an = a.partition(":")
    doc = {
        "id": i, "nr": nr, "groep": groep, "bestand": meta["file"], "pdf": f"/materiaal/ai-cursus/bestanden/{meta['file']}.pdf",
        "kicker": meta.get("kicker", ""), "titel": meta["title"], "ondertitel": meta.get("subtitle", ""),
        "tagline": meta.get("tagline", ""), "versie": meta.get("version", ""), "korteTitel": meta.get("toctitle", meta["title"]),
        "regel": meta.get("tocline", ""), "intro": links(ih, i),
        "voor": meta.get("voor", ""), "niveau": meta.get("niveau", ""), "duur": meta.get("duur", ""), "nodig": meta.get("nodig", ""),
        "hoofdstukken": [{"id": c["id"], "nr": c["num"], "kicker": c["kicker"], "titel": c["title"], "onder": c["sub"], "html": links("".join(c["parts"]), i)} for c in chapters],
    }
    json.dump(doc, open(os.path.join(UIT, f"{nr:02d}-{i}.json"), "w", encoding="utf-8"), ensure_ascii=False)
    index.append({k: doc[k] for k in ("id", "nr", "groep", "titel", "ondertitel", "korteTitel", "regel", "versie", "pdf")})
    print(f"{nr:2d} {i:13s} {len(chapters):2d} hoofdstukken")
json.dump(index, open(os.path.join(UIT, "index.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
