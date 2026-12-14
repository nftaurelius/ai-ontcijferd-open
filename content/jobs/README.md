# AI per job (bouwplan B12)

Per job een map met `job.md` (de jobpagina) en vijf taakkaarten `NN-<slug>.md`. De site maakt `/jobs`,
`/jobs/<job>` en `/jobs/<job>/<taak>`; het portaal van de doelgroep (`/voor/<doelgroep>`) toont de jobs.
Lib: `site/src/lib/jobs.ts`.

## job.md

```yaml
titel: "Medewerker van een gemeente"
wie: "Loket, communicatie en welzijn"   # één regel onder de titel
doelgroep: lokale-overheden             # slug uit DOELGROEPEN
kort: "Eén of twee zinnen voor de lijst."
volgorde: 10
nagekeken: 2026-12-11
versie: "1.0"
verder:                                 # links onderaan de jobpagina
  - tekst: "Fiche: AI aan het loket"
    href: /fiches/ai-aan-het-loket
bronnen: [{naam, url}]
```

Daarna in Markdown: waarom deze job, wat er voor iedereen in deze job geldt.

## Taakkaart

```yaml
taak: "Een brief aan een inwoner in klare taal herschrijven"
kort: "Eén of twee zinnen: wat je eraan hebt."
niveau: "N1 · Starter"
duur: "10 minuten"
kan: [wat AI hier goed doet]
kan_niet: [wat AI hier niet kan of waar je zelf voor instaat]
niet_plakken: [wat er nooit in gaat]
regels: [regels en afspraken, met markdown-links naar bronnen]
bronnen: [{naam, url}]
getest: "Eerlijk: wie testte, waarin, en wat nog niet."
nagekeken: 2026-12-11
versie: "1.0"
status: gecontroleerd                   # alleen dan komt de kaart online
```

Daarna in Markdown: `## Zo doe je het` (stappen, met de prompt in een codeblok), `## Nakijken`,
`## Uitgeprobeerd` (verzonnen invoer, wat eruit kwam, wat werkte en wat niet).

## Regels

- **Testen:** elke taak echt uitvoeren met een verzonnen maar realistisch voorbeeld, nooit met echte gegevens.
  Noteer bij `getest` in welke tool(s) en wat nog niet getest is. Het bouwplan vraagt minstens twee gratis tools.
- **Feiten met een datum** (regels, termijnen, prijzen) krijgen een bron; bij een wijziging versie en `nagekeken`
  ophogen.
- Taakkaarten zijn de bouwstenen voor de zoeker per job (B28).
