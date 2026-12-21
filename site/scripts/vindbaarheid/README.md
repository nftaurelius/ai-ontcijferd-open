# Vindbaarheid: vaste tests

Gebruikt bij de gebruikerstest van 17/12/2026 en de hertests (28/12/2026, eind februari en eind juni 2027).
De 22 profielen, hun opdrachten en de scores van de eerste meting staan in het rapport
"Gebruikerstest aiontcijferd.be met 22 profielen" (Claude Docs) en in het plan van aanpak.

Draai beide vanuit `site/`, na `npm run build`:

- `python3 scripts/vindbaarheid/linkcheck.py` kijkt in `dist/` na of elke interne link naar een bestaande pagina wijst.
- `python3 scripts/vindbaarheid/zoektest.py` zoekt 22 vaste termen op een lokale preview
  (`npx astro preview --port 4321`) en kijkt of het verwachte resultaat in de top drie staat. Nodig: Playwright
  (`pip install playwright`) en Chrome (pad in de omgevingsvariabele `CHROME`).

Verander de termen en verwachtingen niet tussen twee metingen, anders zijn de uitkomsten niet te vergelijken.
