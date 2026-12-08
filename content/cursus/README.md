# De AI-cursus

Editie 2027 (december 2026). Geschreven door Duncan Panis. Licentie: CC BY 4.0 (zoals de rest van de inhoud).

- `src/`: de bron, één tekstbestand per deel, in een lichte eigen opmaak (koppen met `#`, blokken met `:::soort`, figuren met `:::fig`). Alles staat uitgelegd in `BRONFORMAAT.md`. De velden voor, niveau, duur en nodig bovenaan elk bestand vormen de bijsluiter op het omslag en op de site.
- `bouw/build.py`: maakt de PDF's in de huisstijl (`python3 build.py all`). Ze komen in `content/materiaal/ai-cursus/bestanden/`, samen met de volledige band.
- `bouw/web.py`: zet de bron om in JSON voor de website (`content/cursus/web/`). De site toont de cursus op `/cursus`.
- `bouw/bewerkbaar.py`: maakt van elk document een Word-versie en een tekstversie (Markdown), zodat anderen ze kunnen aanpassen. Ze komen naast de PDF's.
- `bouw/assets/`: de stijl van de PDF (`cursus.css`), de schema's (`diagrams.py`) en de lettertypen Literata en Atkinson Hyperlegible Next (SIL Open Font License).

Na een wijziging in `src/`: draai `python3 build.py all`, `python3 bewerkbaar.py` en `python3 web.py` in `bouw/` (nodig: Python 3, `weasyprint`, `pypdf`, `pdfplumber`, `python-docx`, `pillow` en poppler) en commit alles samen. Verdwijnt of verandert een adres, zet dan een doorverwijzing in `site/vercel.json`.
