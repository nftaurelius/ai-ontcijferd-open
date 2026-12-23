# Wat doet AI met mijn job? (bouwplan B28)

Tool op `/mijn-job`, een pagina per job op `/mijn-job/<job>` en de proeven op `/mijn-job/proeven`.
De methode staat in `data/zoeker-per-job.md`.

- `jobs.yaml`: sectoren (wat je leert, waar je verder kijkt) en jobs. Een taak is één regel:
  `zone | taak | soort | wat AI doet | wat jij doet | link`. Zones: n Nu al, s Samen, e Met iets erbij, o Nog niet, b Blijft van ons.
- `soorten.yaml`: taken die in veel jobs terugkomen, elk met een proef of een taakkaart (`content/jobs/`).
- `proeven.yaml`: de proeven met invoer en uitvoer, altijd verzonnen gegevens. Uitvoer nooit achteraf mooier maken.
- `ilo.csv`: groep per beroep uit ILO Working Paper 140 (2025, CC BY 4.0), alleen als context.

De bouw van de site leest deze map, stopt als een regel van de methode niet klopt en zet de gegevens in de tool
(`site/src/lib/mijnjob.ts`). Testpaneel: `/mijn-job/app/#test`. Een job toevoegen: kies de juiste ISCO-code en vul zo nodig `ilo.csv` aan.

Het label "Zelf getest" komt er alleen als de taak dezelfde naam houdt als in `soorten.yaml`; met een eigen naam wordt het
"Vergelijkbare taak getest". Verschuift een taak door een nieuwe proef, verhoog dan `versie` en `nagekeken`.
