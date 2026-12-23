# "Wat doet AI met mijn job?": methode (B28)

Stand: 22 december 2026. Methode en woorden goedgekeurd door Duncan op 22/12/2026. Uitgebouwd tot 62 jobs in elf sectoren; gegevens in `content/mijn-job/`.

## De vijf keuzes

1. **Woorden:** de vijf zones van de cursus (Nu al, Samen, Met iets erbij, Nog niet, Blijft van ons), niet "neemt over, helpt,
   nog niet" zoals eerst in het plan stond. Zo gebruiken cursus, lezing en tool dezelfde woorden.
2. **Bewijs per taak zichtbaar:** "Zelf getest" (taakkaart of proef), "Vergelijkbare taak getest", "Uit onderzoek of wet", of "Onze inschatting".
   Een inschatting blijft een inschatting, ook als ze logisch klinkt.
3. **De bezoeker mag het oneens zijn:** elke taak kan naar een andere zone. De samenvatting en de deellink volgen.
4. **Geen percentage en geen kans dat je job verdwijnt.** Alleen een telling van taken in woorden, en een vast blok
   "Wat we niet weten".
5. **De ILO-index alleen als context,** nooit als basis voor een zone. Ze scoort hele beroepen, dateert van begin 2025 en
   zet leraars secundair bij "niet blootgesteld" (gemiddelde 0,30), terwijl onze taakkaarten tonen dat AI helpt bij hun
   voorbereiding. Kantoorbedienden staan in de hoogste groep (0,60), loodgieters bij "niet blootgesteld" (0,18).

## Hoe een taak een zone krijgt

- **Nu al:** het resultaat klopt in onze test na nakijken, zonder herschrijven.
- **Samen:** bruikbare eerste versie, maar er zat een fout of keuze in die een mens moet zien.
- **Met iets erbij:** lukt niet met alleen een chatbot; wel met toegang tot agenda of documenten, een ander programma of toestel.
- **Nog niet:** geprobeerd of beredeneerd, en het resultaat is niet bruikbaar. Elk halfjaar opnieuw.
- **Blijft van ons:** een mens hoort dit te doen, om de wet, het vertrouwen of het handwerk.

Twijfel tussen twee zones: kies de voorzichtigste. Per job is minstens de helft van de taken in "Nu al" en "Samen" getest,
zelf of met een vergelijkbare taak. (In het voorstel stond "de helft van alle taken, behalve bij handwerk". Een taak die van ons
blijft, valt niet te testen; daarom telt nu alleen waar AI iets doet. De regel geldt nu wel voor elke job.)
"Nu al" vraagt altijd een proef die klopte. De bouw van de site controleert dat (`site/src/lib/mijnjob.ts`).

**Wat nog zwak is:** elke proef is één keer uitgevoerd, door het model dat ook het voorbeeld bedacht. Nog te doen: herhalen in
twee gratis tools (samen met B12), en de taken per job laten nalezen door wie de job doet.

## Bronnen en licenties (nagekeken op 22/12/2026)

| Bron | Waarvoor | Licentie |
| --- | --- | --- |
| ESCO (Europese Commissie) | namen en synoniemen van beroepen | vrij, met verplichte vermelding; niet gebruikt: de benamingen schreven we zelf |
| ILO Working Paper 140 (2025) | context per beroep | CC BY 4.0 |
| VDAB Competent | Vlaamse taken per beroep | Gratis Open Data Licentie, maar de API vraagt een sleutel: Duncan vraagt die aan als we ze willen |
| Anthropic Economic Index | hoe vaak AI voor een taak gebruikt wordt | open (de makers vermelden CC BY voor data); Amerikaanse taken, van een AI-bedrijf |
| Stanford Digital Economy Lab (12/8/2026) | starters tegenover ervaren werknemers | geciteerd |

## Daarna

Elk kwartaal nakijken (volgende keer 22/3/2027), jobs toevoegen op vraag van lezers.
