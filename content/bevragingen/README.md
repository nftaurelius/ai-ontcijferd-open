# Bevragingen (bouwplan B11: meten waar niemand meet)

Korte, anonieme vragenlijsten voor groepen waarover geen meting over AI bestaat: verenigingen, bibliotheekmedewerkers,
raadsleden en eenmanszaken. Tien vragen, vijf minuten. Op de site: `/bevraging` en `/bevraging/<slug>`.

## Bestanden

- `_kern.yaml`: de zeven kernvragen die elke lijst gebruikt (`kern: <id>`), zodat de groepen vergelijkbaar blijven.
  `{bij}` en `{wie}` vult de lijst in. Een lijst mag `tekst` of `hint` overschrijven; andere `opties` alleen met een
  reden in `opmerking`.
- `<slug>.yaml`: één vragenlijst. Velden: `code` (B11-XXX), `titel`, `voor`, `kort`, `waarom`, `bronnen`, `bij`, `wie`,
  `versie`, `nagekeken`, `status` (`klaar` = op de site), `open_van`, `open_tot`, `resultaten`, `opmerking`, `vragen`.
  Een eigen vraag heeft `id`, `soort` (keuze, meer, max2, open), `tekst`, `hint`, `opties`.
- Antwoordcodes zijn de letters a, b, c ... in de volgorde van de opties. **Verander je opties of hun volgorde, verhoog
  dan de versie.** Na de opening liever niets meer veranderen: dan zijn de antwoorden niet meer vergelijkbaar.

## Zo komen de antwoorden binnen

De site slaat niets op en gebruikt geen enquêtedienst. De browser zet de antwoorden in een mail aan
redactie@aiontcijferd.be die de invuller zelf verstuurt (onderwerp "Bevraging B11-XXX (versie 1.0)"). Vóór `open_van`
kan versturen niet, behalve in testmodus: `/bevraging/<slug>#test`; het onderwerp en de eerste regel krijgen dan TEST.

Koepels mogen de vragen in hun eigen tool zetten (CC BY 4.0): `/bevraging/<slug>.md` (vragen met codeboek) en
`/bevraging/<slug>.csv` (leeg antwoordblad).

## Verwerken

1. Sla de mails op als `.eml` (of plak de tekst in `.txt`-bestanden) in een map **buiten de repo**.
2. `python3 pipeline/bevraging.py inlezen <map>`: voegt de antwoorden toe aan `data/bevragingen/<slug>/antwoorden.csv`
   (nr, bron, versie, één kolom per vraag), zonder naam, adres of datum. Testmails en foute codes worden gemeld en
   overgeslagen. Een antwoordblad van een koepel: apart, met `--bron "<naam koepel>"`.
3. Lees de open antwoorden na (het script toont ze) en haal namen en herkenbare details weg vóór je commit.
4. Wis de mails uiterlijk een maand na `open_tot` (zo staat het op de site en op /privacy).
5. `python3 pipeline/bevraging.py telling <slug>`: tellingen per vraag in Markdown, als basis voor de resultaten.

## Resultaten

Per groep een dossier met de tellingen, wat opvalt en wat we eraan doen, met de kanttekening dat een open bevraging
niet representatief is (wie invult, is al geïnteresseerd). De tabel `antwoorden.csv` gaat mee online (publieke spiegel,
CC BY 4.0). Vragen uit het open antwoord die breder gelden, worden vragen in de vragenbank.
