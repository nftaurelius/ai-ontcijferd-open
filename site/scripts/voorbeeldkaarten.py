"""Maakt de pdf's van de ingevulde voorbeelden van de Afsprakenkaart (bouwplan B57).

Draait vanzelf: de workflow "Voorbeeldkaarten" (.github/workflows/voorbeeldkaarten.yml) start bij elke wijziging aan de
tool op main, maakt de pdf's opnieuw en zet ze terug in main. Met de hand: bouw de site (npm run build), start
`npx astro preview --port 4321` en draai dan `python3 scripts/voorbeeldkaarten.py` vanuit site/. Nodig: playwright
voor Python en een Chrome (pad in de omgevingsvariabele CHROME, standaard /usr/bin/google-chrome).
Het script leest de deellinks van /afsprakenkaart, drukt elke kaart af via de tool zelf en schrijft
public/afsprakenkaart/voorbeelden/<context>.pdf en stand.json (met de versie van de tool).
De pagina toont de pdf's alleen als die versie gelijk is aan de huidige, zodat er nooit een verouderde kaart online staat.
"""
import asyncio, json, os, re, sys
from pathlib import Path
from playwright.async_api import async_playwright

BASIS = "http://localhost:4321"
UIT = Path("public/afsprakenkaart/voorbeelden")
CHROME = os.environ.get("CHROME", "/usr/bin/google-chrome")


async def main():
    UIT.mkdir(parents=True, exist_ok=True)
    html = Path("public/afsprakenkaart/app/index.html").read_text(encoding="utf-8")
    cfg = json.loads(re.search(r'<script type="application/json" id="ao-config">([\s\S]*?)</script>', html).group(1))
    versie = cfg["meta"]["versie"]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME)
        pg = await b.new_page()
        await pg.goto(f"{BASIS}/afsprakenkaart")
        links = await pg.eval_on_selector_all(
            "details.voorbeeldkaart",
            "els => els.map(e => [e.id.replace('voorbeeld-', ''), e.querySelector('a[href^=\"/afsprakenkaart#p=\"]').getAttribute('href')])",
        )
        for ctx, link in links:
            await pg.goto(f"{BASIS}/afsprakenkaart/app/{link.split('/afsprakenkaart', 1)[1]}")
            await pg.wait_for_timeout(500)
            await pg.emulate_media(media="print")
            pdf = UIT / f"{ctx}.pdf"
            await pg.pdf(path=str(pdf), format="A4", print_background=True, prefer_css_page_size=True)
            print(pdf)
        await b.close()
    (UIT / "stand.json").write_text(json.dumps({"versie": versie, "contexten": [c for c, _ in links]}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


asyncio.run(main())
