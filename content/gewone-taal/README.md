# AI in gewone taal (bouwplan B18)

Bladen voor wie moeilijk leest, Nederlands leert of weinig met computers werkt. Eén boodschap per blad, één A4.
De site maakt er `/gewone-taal` en `/gewone-taal/<slug>` van (lib `site/src/lib/gewonetaal.ts`).

Regels (naar de kenmerken van eenvoudige taal van Heerlijk Helder, Vlaamse overheid):

- Zinnen van hoogstens 12 woorden, gemiddeld hoogstens 9. **De bouw stopt als een zin te lang is.**
- Eén gedachte per zin. Korte, gewone woorden. Geen beeldspraak, geen afkortingen zonder uitleg.
- Spreek de lezer aan met "je". Zeg wat iemand moet doen, in de volgorde waarin het gebeurt.
- Niet kinderachtig: de lezer is een volwassene.
- Elk blad past afgedrukt op één A4 met letters van minstens 16 punt. Te lang? Schrap woorden, maak de letter niet kleiner.
- Feiten (telefoonnummers, adressen) krijgen een bron in de frontmatter en worden elk kwartaal nagekeken.

Frontmatter: `titel`, `kort` (één zin), `volgorde`, `tekening` (naam in `TEKENINGEN` in de lib), `versie`, `nagekeken`,
`getest` (eerlijk), `bronnen` (naam, url), `meer` (tekst, href) voor wie meer wil lezen.
