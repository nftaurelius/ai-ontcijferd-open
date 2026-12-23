/* =====================================================================
   LOGICA. Zuivere functies zonder DOM, zodat ze te testen zijn.
   ===================================================================== */

AO.CATEGORIEEN = [
  { id: 'publiek', titel: 'Openbare of algemene tekst', kort: 'openbare of algemene tekst', vb: 'Een persbericht, een lesidee zonder namen, een vraag over een formule in Excel.' },
  { id: 'intern', titel: 'Interne werkinformatie zonder personen', kort: 'interne werkinformatie zonder personen', vb: 'Een verslag zonder namen, een planning, een ontwerp van een beleidstekst.' },
  { id: 'vertrouwelijk', titel: 'Vertrouwelijke bedrijfsinformatie', kort: 'vertrouwelijke bedrijfsinformatie', vb: 'Contracten, offertes van leveranciers, prijsafspraken, strategische plannen, broncode.' },
  { id: 'persoon', titel: 'Gewone persoonsgegevens', kort: 'gewone persoonsgegevens', vb: 'Namen, e-mailadressen, een klantenlijst, punten van leerlingen, een sollicitatiebrief.' },
  { id: 'gevoelig', titel: 'Gevoelige persoonsgegevens', kort: 'gevoelige persoonsgegevens', vb: 'Gezondheid of zorg, een rijksregisternummer, schulden of inkomen, een evaluatie of tuchtdossier, gegevens over kinderen.' },
  { id: 'geheim', titel: 'Gegevens onder beroepsgeheim of geheimhouding', kort: 'gegevens onder beroepsgeheim of geheimhouding', vb: 'Een cliëntdossier van een boekhouder, arts of advocaat, of alles waarvoor je een geheimhoudingsclausule tekende.' },
  { id: 'sleutels', titel: 'Wachtwoorden, codes en sleutels', kort: 'wachtwoorden, codes en sleutels', vb: 'Wachtwoorden, pincodes, API-sleutels, de gegevens van een bankkaart.' }
];
AO.CONTEXTEN = [
  { id: 'werk', titel: 'Voor mijn werk, mijn zaak of mijn organisatie', kort: 'voor werk of organisatie', vb: 'Ook als vrijwilliger of bestuurder van een vereniging.' },
  { id: 'prive', titel: 'Voor mezelf of mijn gezin', kort: 'privé', vb: 'Een brief begrijpen, een reis plannen, je eigen administratie.' }
];
AO.ACCOUNTS = [
  { id: 'gratis', titel: 'Een gratis account, of zonder aanmelden', kort: 'gratis account', vb: '' },
  { id: 'betaald_particulier', titel: 'Een betaald abonnement op mijn eigen naam', kort: 'betaald abonnement voor particulieren', vb: 'Ook als je werkgever het terugbetaalt.' },
  { id: 'zakelijk', titel: 'Een account dat mijn organisatie beheert', kort: 'account beheerd door de organisatie', vb: 'Je meldt je aan met je werk- of schooladres en een beheerder regelt de instellingen.' },
  { id: 'lokaal', titel: 'Een model op mijn eigen toestel of onze eigen server', kort: 'lokaal model', vb: 'Er gaat niets naar een externe dienst.' },
  { id: 'weetniet', titel: 'Dat weet ik niet', kort: 'onbekend account', vb: '' }
];
AO.EIGENSCHAPPEN = [
  { id: 't', titel: 'Wat ik invoer, wordt niet gebruikt om modellen te trainen.', kort: 'Geen training op je invoer', sub: 'Standaard zo ingesteld, of door jou of je beheerder uitgezet.' },
  { id: 'd', titel: 'Er is een verwerkersovereenkomst met de aanbieder.', kort: 'Verwerkersovereenkomst', sub: 'Het contract dat de AVG eist zodra een dienst persoonsgegevens verwerkt voor je organisatie.' },
  { id: 'o', titel: 'Mijn organisatie heeft deze tool goedgekeurd voor dit soort gegevens.', kort: 'Goedgekeurd door de organisatie', sub: 'Ben je zelfstandige, dan ben jij de organisatie: heb je er bewust over beslist?' }
];
AO.ANTWOORDEN = [
  { id: 'ja', naam: 'Ja' },
  { id: 'nee', naam: 'Nee' },
  { id: 'weetniet', naam: 'Weet ik niet' }
];
AO.RANG = { groen: 0, oranje: 1, rood: 2 };
AO.KLEUR = {
  groen: { naam: 'Groen', kop: 'Dit kan.' },
  oranje: { naam: 'Oranje', kop: 'Eerst iets regelen.' },
  rood: { naam: 'Rood', kop: 'Niet op deze manier.' }
};

AO.REDENEN = {
  SLEUTELS: 'Wachtwoorden, codes en sleutels horen in geen enkel chatvenster, ook niet in een goedgekeurde of lokale tool. Wie het gesprek later kan lezen, kan ermee binnen.',
  PUBLIEK: 'Openbare of algemene tekst zonder namen kan in elke tool. Er staat niets in dat iemand kan schaden.',
  LOKAAL: 'Een model op je eigen toestel of server stuurt niets naar een externe dienst. Het risico verschuift naar het toestel: wie kan erbij, en gaat de gespreksgeschiedenis mee in een cloudback-up?',
  INTERN_OK: 'Interne informatie zonder personen, in een account dat je invoer niet voor training gebruikt: het risico is beperkt.',
  TRAINING_AAN: 'Je invoer kan gebruikt worden om modellen te trainen. Wat erin zit, haal je er niet meer uit.',
  TRAINING_ONBEKEND: 'Je weet niet of je invoer voor training wordt gebruikt. Zoek dat uit voor je iets invoert dat niet openbaar is.',
  VERTROUWELIJK_OK: 'Vertrouwelijke informatie, zonder training en met akkoord van je organisatie: dat is een verdedigbare keuze.',
  VERTROUWELIJK_PRIVE_OK: 'Het gaat om je eigen vertrouwelijke informatie en je invoer wordt niet voor training gebruikt. De keuze is aan jou.',
  NIET_GOEDGEKEURD: 'Je organisatie heeft deze tool niet goedgekeurd voor dit soort gegevens.',
  GOEDKEURING_ONBEKEND: 'Je weet niet of je organisatie deze tool toelaat voor dit soort gegevens.',
  PERSOON_WERK_OK: 'Er is een verwerkersovereenkomst, je invoer wordt niet voor training gebruikt en je organisatie is akkoord. De basis is in orde.',
  GEEN_DPA: 'Er is geen verwerkersovereenkomst. Die is verplicht zodra een externe dienst persoonsgegevens verwerkt voor je organisatie (artikel 28 AVG).',
  DPA_ONBEKEND: 'Je weet niet of er een verwerkersovereenkomst is. Zonder mag het niet, dus dat moet je eerst weten.',
  PRIVE_OK: 'Je gebruikt dit privé en je invoer wordt niet voor training gebruikt. De regels voor organisaties gelden hier niet; de keuze is aan jou.',
  PRIVE_RISICO: 'Privé beslis je zelf, maar wat je invoert, staat daarna bij een bedrijf. Gaat het over iemand anders, dan beslis je ook voor die persoon.',
  PRIVE_GEVOELIG: 'Het zijn gevoelige gegevens. Privé mag je ze delen, maar ze blijven bij de aanbieder staan en je kunt dat niet terugdraaien.',
  GEVOELIG_PARTICULIER: 'Gevoelige gegevens van anderen horen niet in een account dat je organisatie niet beheert, ook niet als je ervoor betaalt.',
  GEVOELIG_STRENG: 'Bij gevoelige gegevens telt "weet ik niet" als nee. Overeenkomst, training en goedkeuring moeten alle drie vaststaan.',
  GEVOELIG_VOORWAARDEN: 'Alles wat deze tool kan nagaan, is in orde. Groen wordt het toch niet: bij gevoelige gegevens beslist je organisatie, vaak met een DPO of een beroepsregel, en niet een webtool.',
  GEHEIM: 'Beroepsgeheim en geheimhoudingsclausules gelden in elke tool. Of een AI-dienst is toegelaten, staat in je beroepsregels of je contract, niet in de voorwaarden van de aanbieder.',
  GEHEIM_PARTICULIER: 'Gegevens onder beroepsgeheim of geheimhouding horen niet in een account dat je organisatie niet beheert. Dat geldt ook thuis.',
  GEHEIM_AFSPRAKEN: 'Voor gegevens onder geheimhouding moeten overeenkomst, training en goedkeuring alle drie vaststaan. Minstens één ontbreekt of is onbekend.'
};

AO.STAPPEN = {
  NOOIT: 'Haal wachtwoorden, codes en sleutels uit je tekst. Stond er al een in een gesprek? Wijzig het wachtwoord of trek de sleutel in.',
  NAKIJKEN: 'Lees na wat de tool teruggeeft. Jij blijft verantwoordelijk voor wat je doorstuurt.',
  TRAINING_UIT: 'Zet in de instellingen uit dat je gesprekken voor training gebruikt worden, of kies een account waar dat standaard uit staat. Onderaan staat per aanbieder waar je het nakijkt.',
  ANONIMISEER: 'Haal namen, nummers, adressen en herkenbare details weg voor je iets invoert. Schrijf "leerling A" of "klant 1".',
  MINIMALISEER: 'Voer alleen in wat de taak nodig heeft. Een samenvatting van een dossier heeft geen rijksregisternummer nodig.',
  VRAAG_DPA: 'Vraag je ICT-dienst, DPO of leverancier of er een verwerkersovereenkomst is, en bewaar het antwoord.',
  ZAKELIJK_ACCOUNT: 'Gebruik hiervoor een account dat je organisatie beheert en waarvoor een verwerkersovereenkomst bestaat, niet je persoonlijke account.',
  VRAAG_GOEDKEURING: 'Vraag wie bij jullie over ICT of gegevensbescherming gaat of deze tool hiervoor mag. Ben je zelfstandige, beslis dan zelf en schrijf je keuze op.',
  DPO: 'Leg dit gebruik voor aan je DPO of aan wie instaat voor gegevensbescherming. Bij gevoelige gegevens kan een effectbeoordeling (DPIA) nodig zijn.',
  BEROEPSREGELS: 'Kijk na wat je beroepsorganisatie of je contract zegt over AI-diensten voor je iets invoert.',
  TOESTEL: 'Beveilig het toestel: schermvergrendeling, een versleutelde schijf, en kijk na of de gespreksgeschiedenis in een cloudback-up belandt.',
  AL_GEBEURD: 'Al ingevoerd? Meld het aan je DPO of leidinggevende. Een organisatie moet een mogelijk datalek binnen 72 uur beoordelen en zo nodig melden.'
};

AO.ALTERNATIEVEN = {
  anoniem: 'Als je eerst anonimiseert',
  traininguit: 'Als je training uitzet en dat zeker weet',
  beheerd: 'In een account van je organisatie waar overeenkomst, training en goedkeuring vaststaan',
  lokaal: 'Met een model op je eigen toestel of server'
};

function bevat(lijst, x) { return lijst.indexOf(x) !== -1; }
function uniek(lijst) {
  var uit = [];
  lijst.forEach(function (x) { if (!bevat(uit, x)) uit.push(x); });
  return uit;
}
function idsVan(lijst) { return lijst.map(function (x) { return x.id; }); }
function zoek(lijst, id) {
  for (var i = 0; i < lijst.length; i++) { if (lijst[i].id === id) return lijst[i]; }
  return null;
}
AO.zoek = zoek;

function trainingReden(t) { return t === 'nee' ? 'TRAINING_AAN' : 'TRAINING_ONBEKEND'; }
function goedkeuringReden(o) { return o === 'nee' ? 'NIET_GOEDGEKEURD' : 'GOEDKEURING_ONBEKEND'; }

/* Beoordeelt één categorie. Geeft kleur, redenen en stappen terug. */
AO.beoordeelCategorie = function (cat, inv) {
  var t = inv.e.t, d = inv.e.d, o = inv.e.o, c = inv.c;
  var lokaal = inv.a === 'lokaal';
  var beheerd = inv.a === 'zakelijk';
  var werk = c === 'werk';
  function uit(kleur, redenen, stappen) { return { cat: cat, kleur: kleur, redenen: redenen, stappen: stappen }; }
  var red, st, kleur;

  if (cat === 'sleutels') return uit('rood', ['SLEUTELS'], ['NOOIT']);
  if (cat === 'publiek') return uit('groen', ['PUBLIEK'], ['NAKIJKEN']);

  if (cat === 'intern') {
    if (lokaal) return uit('groen', ['LOKAAL'], ['NAKIJKEN']);
    if (t === 'ja') return uit('groen', ['INTERN_OK'], ['NAKIJKEN']);
    return uit('oranje', [trainingReden(t)], ['TRAINING_UIT']);
  }

  if (cat === 'vertrouwelijk') {
    if (lokaal) return uit('groen', ['LOKAAL'], ['TOESTEL', 'NAKIJKEN']);
    if (t === 'nee') return uit('rood', ['TRAINING_AAN'], ['TRAINING_UIT', 'ZAKELIJK_ACCOUNT']);
    if (t === 'weetniet') return uit('oranje', ['TRAINING_ONBEKEND'], ['TRAINING_UIT']);
    if (!werk) return uit('groen', ['VERTROUWELIJK_PRIVE_OK'], ['NAKIJKEN']);
    if (o === 'ja') return uit('groen', ['VERTROUWELIJK_OK'], ['NAKIJKEN']);
    return uit('oranje', [goedkeuringReden(o)], ['VRAAG_GOEDKEURING']);
  }

  if (cat === 'persoon') {
    if (lokaal) return uit('groen', ['LOKAAL'], ['TOESTEL', 'MINIMALISEER']);
    if (!werk) {
      if (t === 'ja') return uit('groen', ['PRIVE_OK'], ['MINIMALISEER']);
      return uit('oranje', ['PRIVE_RISICO', trainingReden(t)], ['ANONIMISEER', 'TRAINING_UIT']);
    }
    red = []; st = []; kleur = 'groen';
    if (d === 'nee') { kleur = 'rood'; red.push('GEEN_DPA'); }
    if (t === 'nee') { kleur = 'rood'; red.push('TRAINING_AAN'); }
    if (d === 'weetniet') { if (kleur !== 'rood') kleur = 'oranje'; red.push('DPA_ONBEKEND'); }
    if (t === 'weetniet') { if (kleur !== 'rood') kleur = 'oranje'; red.push('TRAINING_ONBEKEND'); }
    if (kleur === 'groen') {
      if (o === 'ja') return uit('groen', ['PERSOON_WERK_OK'], ['MINIMALISEER', 'NAKIJKEN']);
      return uit('oranje', [goedkeuringReden(o)], ['VRAAG_GOEDKEURING', 'MINIMALISEER']);
    }
    st.push('ANONIMISEER');
    if (d === 'nee') st.push('ZAKELIJK_ACCOUNT');
    if (d === 'weetniet') st.push('VRAAG_DPA');
    if (t !== 'ja') st.push('TRAINING_UIT');
    if (kleur === 'rood') st.push('AL_GEBEURD');
    return uit(kleur, red, st);
  }

  if (cat === 'gevoelig') {
    if (lokaal) {
      if (werk && o !== 'ja') return uit('oranje', ['LOKAAL', goedkeuringReden(o)], ['VRAAG_GOEDKEURING', 'TOESTEL']);
      return uit('groen', ['LOKAAL'], ['TOESTEL', 'MINIMALISEER']);
    }
    if (!werk) {
      if (t === 'ja') return uit('oranje', ['PRIVE_GEVOELIG'], ['ANONIMISEER', 'MINIMALISEER']);
      return uit('rood', ['PRIVE_GEVOELIG', trainingReden(t)], ['ANONIMISEER', 'TRAINING_UIT']);
    }
    if (!beheerd) return uit('rood', ['GEVOELIG_PARTICULIER'], ['ZAKELIJK_ACCOUNT', 'ANONIMISEER', 'AL_GEBEURD']);
    if (d === 'ja' && t === 'ja' && o === 'ja') return uit('oranje', ['GEVOELIG_VOORWAARDEN'], ['MINIMALISEER', 'DPO']);
    red = ['GEVOELIG_STRENG']; st = ['ANONIMISEER'];
    if (d === 'nee') red.push('GEEN_DPA');
    if (d === 'weetniet') red.push('DPA_ONBEKEND');
    if (t !== 'ja') red.push(trainingReden(t));
    if (o !== 'ja') red.push(goedkeuringReden(o));
    if (d !== 'ja') st.push('VRAAG_DPA');
    if (t !== 'ja') st.push('TRAINING_UIT');
    if (o !== 'ja') st.push('VRAAG_GOEDKEURING');
    st.push('AL_GEBEURD');
    return uit('rood', red, st);
  }

  if (cat === 'geheim') {
    if (lokaal) return uit('oranje', ['GEHEIM', 'LOKAAL'], ['BEROEPSREGELS', 'TOESTEL']);
    if (!beheerd) return uit('rood', ['GEHEIM_PARTICULIER'], ['BEROEPSREGELS', 'ZAKELIJK_ACCOUNT']);
    if (d === 'ja' && t === 'ja' && o === 'ja') return uit('oranje', ['GEHEIM'], ['BEROEPSREGELS', 'MINIMALISEER']);
    return uit('rood', ['GEHEIM_AFSPRAKEN', 'GEHEIM'], ['BEROEPSREGELS', 'VRAAG_GOEDKEURING']);
  }
  return null;
};

/* Volledig oordeel. Geeft null terug zolang een vraag onbeantwoord is. */
AO.beoordeel = function (inv) {
  if (!inv || !inv.g || !inv.g.length || !inv.c || !inv.a || !inv.e) return null;
  var volgorde = idsVan(AO.CATEGORIEEN);
  var delen = [];
  inv.g.forEach(function (cat) {
    var deel = AO.beoordeelCategorie(cat, inv);
    if (deel) delen.push(deel);
  });
  if (!delen.length) return null;
  delen.sort(function (a, b) {
    var verschil = AO.RANG[b.kleur] - AO.RANG[a.kleur];
    return verschil !== 0 ? verschil : volgorde.indexOf(b.cat) - volgorde.indexOf(a.cat);
  });
  var kleur = delen[0].kleur;
  var tellend = kleur === 'groen' ? delen : delen.filter(function (x) { return x.kleur !== 'groen'; });
  var redenen = [], stappen = [];
  tellend.forEach(function (x) {
    redenen = redenen.concat(x.redenen);
    stappen = stappen.concat(x.stappen);
  });
  return { kleur: kleur, zwaarste: delen[0].cat, redenen: uniek(redenen), stappen: uniek(stappen), delen: delen };
};

/* Welke eigenschappen doen ertoe bij deze keuzes? */
AO.zichtbareEigenschappen = function (inv) {
  if (!inv) return ['t'];
  var geheim = bevat(inv.g || [], 'geheim');
  if (inv.a === 'lokaal') return inv.c === 'werk' ? ['o'] : [];
  if (inv.c === 'werk' || geheim) return ['t', 'd', 'o'];
  return ['t'];
};

function kopie(inv) {
  return { g: inv.g.slice(), c: inv.c, a: inv.a, e: { t: inv.e.t, d: inv.e.d, o: inv.e.o } };
}

/* Wat zou het oordeel verbeteren? Geeft alleen echte verbeteringen terug. */
AO.alternatieven = function (inv) {
  var huidig = AO.beoordeel(inv);
  if (!huidig || huidig.kleur === 'groen') return [];
  var lijst = [];
  function probeer(id, variant) {
    var r = AO.beoordeel(variant);
    if (r && AO.RANG[r.kleur] < AO.RANG[huidig.kleur]) lijst.push({ id: id, kleur: r.kleur });
  }
  var v;
  if (bevat(inv.g, 'persoon') || bevat(inv.g, 'gevoelig')) {
    v = kopie(inv);
    v.g = uniek(inv.g.map(function (x) { return (x === 'persoon' || x === 'gevoelig') ? 'intern' : x; }));
    probeer('anoniem', v);
  }
  if (inv.a !== 'lokaal' && inv.e.t !== 'ja') {
    v = kopie(inv); v.e.t = 'ja';
    probeer('traininguit', v);
  }
  if (inv.c === 'werk' || bevat(inv.g, 'geheim')) {
    v = kopie(inv); v.a = 'zakelijk'; v.e = { t: 'ja', d: 'ja', o: 'ja' };
    probeer('beheerd', v);
  }
  if (inv.a !== 'lokaal') {
    v = kopie(inv); v.a = 'lokaal';
    probeer('lokaal', v);
  }
  return lijst;
};

/* Wat neemt de Urenrekening over van de Plakcheck? */
AO.koppeling = function (inv, cfg) {
  var res = AO.beoordeel(inv);
  if (!res) return { soort: 'leeg' };
  if (res.kleur === 'groen') return { soort: 'groen' };
  var ids = idsVan(AO.alternatieven(inv));
  if (bevat(ids, 'anoniem')) return { soort: 'anoniem', minuten: cfg.aannames.anonimiserenMinutenPerTaak };
  if (bevat(ids, 'beheerd')) return { soort: 'beheerd' };
  if (bevat(ids, 'traininguit')) return { soort: 'traininguit' };
  if (bevat(ids, 'lokaal')) return { soort: 'lokaal' };
  return { soort: 'geen' };
};

/* ---- Getallen ---- */
AO.parseGetal = function (x) {
  if (typeof x === 'number') return isFinite(x) ? x : null;
  if (typeof x !== 'string') return null;
  var s = x.replace(/\s/g, '').replace(',', '.');
  if (s === '') return null;
  var n = Number(s);
  return isFinite(n) ? n : null;
};
AO.schoon = function (x, min, max, std) {
  var n = AO.parseGetal(x);
  if (n === null) return std;
  if (n < min) return min;
  if (n > max) return max;
  return n;
};
AO.VELDEN = {
  n: { min: 1, max: 100000, geheel: true },
  taken: { min: 0, max: 10000 },
  zonder: { min: 0, max: 100000 },
  met: { min: 0, max: 100000 },
  nakijk: { min: 0, max: 100000 },
  voorb: { min: 0, max: 100000 },
  uur: { min: 0, max: 10000 },
  weken: { min: 0, max: 52 },
  lic: { min: 0, max: 100000 },
  opl: { min: 0, max: 10000 },
  eenm: { min: 0, max: 100000000 }
};
AO.schoneRekening = function (r, std) {
  var uit = {};
  Object.keys(AO.VELDEN).forEach(function (k) {
    var v = AO.VELDEN[k];
    var basis = std && typeof std[k] === 'number' ? std[k] : v.min;
    var n = AO.schoon(r ? r[k] : null, v.min, v.max, basis);
    uit[k] = v.geheel ? Math.round(n) : n;
  });
  return uit;
};

/* ---- De rekening ---- */
AO.reken = function (invoer, factor) {
  var r = AO.schoneRekening(invoer, null);
  var metTotaal = r.met + r.nakijk + r.voorb;
  var nettoPerTaak = r.zonder - metTotaal;
  var minPerWeekPp = nettoPerTaak * r.taken;
  var urenJaarBruto = minPerWeekPp / 60 * r.weken * r.n;
  /* Verlies telt volledig; alleen winst wordt met de scenariofactor verminderd. */
  var toegepast = urenJaarBruto > 0 ? factor : 1;
  var urenJaar = urenJaarBruto * toegepast;
  var baten = urenJaar * r.uur;
  var kostLicentie = r.lic * 12 * r.n;
  var kostOpleiding = r.opl * r.uur * r.n;
  var kosten = kostLicentie + kostOpleiding + r.eenm;
  return {
    invoer: r, metTotaal: metTotaal, nettoPerTaak: nettoPerTaak, minPerWeekPp: minPerWeekPp,
    urenJaarBruto: urenJaarBruto, urenJaar: urenJaar, factor: toegepast, baten: baten,
    kostLicentie: kostLicentie, kostOpleiding: kostOpleiding, kostEenmalig: r.eenm,
    kosten: kosten, saldo: baten - kosten
  };
};

/* Hoeveel minuten per week per persoon moet je echt winnen om uit de kosten te komen? */
AO.breakEvenMinuten = function (invoer, factor) {
  var uit = AO.reken(invoer, factor);
  var r = uit.invoer;
  var noemer = r.uur * r.weken * r.n * factor;
  if (!(noemer > 0)) return null;
  return uit.kosten / noemer * 60;
};

AO.besluit = function (invoer, cfg) {
  var sc = cfg.aannames.scenarios;
  var voorzichtig = AO.reken(invoer, zoek(sc, 'voorzichtig').factor);
  var verwacht = AO.reken(invoer, zoek(sc, 'verwacht').factor);
  if (verwacht.nettoPerTaak <= 0) return 'LANGER';
  if (verwacht.saldo <= 0) return 'VERLIES';
  if (voorzichtig.saldo <= 0) return 'KWETSBAAR';
  return 'ROBUUST';
};
AO.BESLUITEN = {
  LANGER: 'Met AI duurt deze taak even lang of langer dan zonder, zodra je nakijken en voorbereiden meetelt. Dan is er niets om terug te verdienen.',
  VERLIES: 'Met deze cijfers kost het meer dan het opbrengt.',
  KWETSBAAR: 'Het loont alleen als de tijdwinst echt is. Meet ze een maand voor je een jaar vastlegt.',
  ROBUUST: 'Ook in het voorzichtige scenario blijft er iets over.'
};

/* ---- Config ---- */
AO.naarEuro = function (prijs, cfg) {
  if (!prijs) return null;
  if (prijs.munt === 'EUR') return prijs.bedrag;
  if (prijs.munt === 'USD') return Math.round(prijs.bedrag * cfg.wisselkoers.usdNaarEur * 100) / 100;
  return null;
};
AO.dagenTussen = function (isoVan, isoTot) {
  var a = Date.parse(isoVan + 'T00:00:00Z'), b = Date.parse(isoTot + 'T00:00:00Z');
  if (isNaN(a) || isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
};
AO.alleItems = function (cfg) {
  var lijst = [];
  (cfg.prijzen || []).forEach(function (x) { lijst.push({ groep: 'prijzen', item: x }); });
  (cfg.aanbieders || []).forEach(function (x) { lijst.push({ groep: 'aanbieders', item: x }); });
  (cfg.feiten || []).forEach(function (x) { lijst.push({ groep: 'feiten', item: x }); });
  if (cfg.wisselkoers) lijst.push({ groep: 'prijzen', item: cfg.wisselkoers });
  return lijst;
};
AO.telStatus = function (cfg) {
  var alles = AO.alleItems(cfg);
  var na = alles.filter(function (x) { return x.item.status === 'TE CONTROLEREN'; }).length;
  return { totaal: alles.length, teControleren: na };
};
AO.valideerConfig = function (cfg) {
  var fouten = [];
  if (!cfg || typeof cfg !== 'object') return ['Config ontbreekt of is geen object.'];
  if (!cfg.meta || !cfg.meta.versie) fouten.push('meta.versie ontbreekt.');
  var toegestaan = (cfg.meta && cfg.meta.toegestaneStatussen) || [];
  var gezien = {};
  AO.alleItems(cfg).forEach(function (x) {
    var it = x.item, naam = x.groep + '/' + (it.id || '(zonder id)');
    if (!it.id) fouten.push(naam + ': id ontbreekt.');
    if (it.id && gezien[it.id]) fouten.push(naam + ': id komt twee keer voor.');
    gezien[it.id] = true;
    if (!it.bron) fouten.push(naam + ': bron ontbreekt.');
    if (typeof it.bronUrl !== 'string') fouten.push(naam + ': bronUrl ontbreekt (mag leeg zijn).');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(it.laatstGecontroleerd || '')) fouten.push(naam + ': laatstGecontroleerd is geen datum (jjjj-mm-dd).');
    if (!bevat(toegestaan, it.status)) fouten.push(naam + ': status is niet toegestaan.');
    if (it.gecontroleerdDoor && !bevat(cfg.meta.toegestaneControleurs || [], it.gecontroleerdDoor)) fouten.push(naam + ': gecontroleerdDoor is niet toegestaan.');
    (it.meerBronnen || []).forEach(function (b) { if (!b || !b.naam || typeof b.url !== 'string') fouten.push(naam + ': meerBronnen is onvolledig.'); });
  });
  (cfg.prijzen || []).forEach(function (p) {
    if (typeof p.bedrag !== 'number' || p.bedrag < 0) fouten.push('prijzen/' + p.id + ': bedrag is geen positief getal.');
    if (p.munt !== 'EUR' && p.munt !== 'USD') fouten.push('prijzen/' + p.id + ': munt moet EUR of USD zijn.');
    if (p.soort !== 'particulier' && p.soort !== 'zakelijk') fouten.push('prijzen/' + p.id + ': soort moet particulier of zakelijk zijn.');
  });
  if (!cfg.wisselkoers || !(cfg.wisselkoers.usdNaarEur > 0)) fouten.push('wisselkoers.usdNaarEur ontbreekt.');
  var sc = (cfg.aannames && cfg.aannames.scenarios) || [];
  ['voorzichtig', 'verwacht', 'optimistisch'].forEach(function (id) {
    var s = zoek(sc, id);
    if (!s) fouten.push('aannames.scenarios: ' + id + ' ontbreekt.');
    else if (!(s.factor > 0 && s.factor <= 1)) fouten.push('aannames.scenarios/' + id + ': factor moet tussen 0 en 1 liggen.');
  });
  if (!cfg.aannames || !cfg.aannames.standaardRekening) fouten.push('aannames.standaardRekening ontbreekt.');
  return fouten;
};

/* ---- Staat en deellink ---- */
AO.standaardStaat = function (cfg) {
  return {
    g: [], c: '', a: '', e: { t: 'weetniet', d: 'weetniet', o: 'weetniet' },
    r: AO.schoneRekening(cfg.aannames.standaardRekening, cfg.aannames.standaardRekening),
    sc: cfg.aannames.standaardScenario,
    p: cfg.aannames.standaardPrijsId || ''
  };
};
AO.normaliseerStaat = function (ruw, cfg) {
  var std = AO.standaardStaat(cfg);
  if (!ruw || typeof ruw !== 'object') return std;
  var cats = idsVan(AO.CATEGORIEEN), antw = idsVan(AO.ANTWOORDEN);
  var uit = std;
  if (Array.isArray(ruw.g)) uit.g = uniek(ruw.g.filter(function (x) { return bevat(cats, x); }));
  if (bevat(idsVan(AO.CONTEXTEN), ruw.c)) uit.c = ruw.c;
  if (bevat(idsVan(AO.ACCOUNTS), ruw.a)) uit.a = ruw.a;
  if (ruw.e && typeof ruw.e === 'object') {
    ['t', 'd', 'o'].forEach(function (k) { if (bevat(antw, ruw.e[k])) uit.e[k] = ruw.e[k]; });
  }
  if (ruw.r && typeof ruw.r === 'object') uit.r = AO.schoneRekening(ruw.r, std.r);
  if (zoek(cfg.aannames.scenarios, ruw.sc)) uit.sc = ruw.sc;
  if (ruw.p === '' || ruw.p === 'gratis' || zoek(cfg.prijzen, ruw.p)) uit.p = ruw.p;
  return uit;
};
var LETTER = { ja: 'j', nee: 'n', weetniet: 'w' };
var VAN_LETTER = { j: 'ja', n: 'nee', w: 'weetniet' };
var REKEN_VOLGORDE = ['n', 'taken', 'zonder', 'met', 'nakijk', 'voorb', 'uur', 'weken', 'lic', 'opl', 'eenm'];
AO.codeerStaat = function (staat) {
  var compact = {
    v: 1, g: staat.g, c: staat.c, a: staat.a,
    e: LETTER[staat.e.t] + LETTER[staat.e.d] + LETTER[staat.e.o],
    r: REKEN_VOLGORDE.map(function (k) { return staat.r[k]; }),
    sc: staat.sc, p: staat.p
  };
  return naarB64(JSON.stringify(compact));
};
AO.decodeerStaat = function (code, cfg) {
  try {
    if (typeof code !== 'string' || !/^[A-Za-z0-9_-]+$/.test(code)) return null;
    var o = JSON.parse(vanB64(code));
    if (!o || o.v !== 1) return null;
    var ruw = { g: o.g, c: o.c, a: o.a, e: {}, r: {}, sc: o.sc, p: o.p };
    if (typeof o.e === 'string' && o.e.length === 3) {
      ruw.e = { t: VAN_LETTER[o.e.charAt(0)], d: VAN_LETTER[o.e.charAt(1)], o: VAN_LETTER[o.e.charAt(2)] };
    }
    if (Array.isArray(o.r)) REKEN_VOLGORDE.forEach(function (k, i) { ruw.r[k] = o.r[i]; });
    return AO.normaliseerStaat(ruw, cfg);
  } catch (fout) {
    return null;
  }
};

/* ---- Opmaak van getallen (zonder DOM) ---- */
AO.euro = function (n) {
  var afgerond = Math.round(n);
  var s = String(Math.abs(afgerond)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (afgerond < 0 ? '− ' : '') + '€ ' + s;
};
AO.getal = function (n, decimalen) {
  var d = typeof decimalen === 'number' ? decimalen : 1;
  var f = Math.pow(10, d);
  var afgerond = Math.round(n * f) / f;
  var delen = String(Math.abs(afgerond)).split('.');
  delen[0] = delen[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (afgerond < 0 ? '−' : '') + delen.join(',');
};

/* ---- Samenvatting als platte tekst ---- */
AO.samenvattingTekst = function (staat, cfg, vandaagIso) {
  var regels = [];
  var res = AO.beoordeel(staat);
  var sc = zoek(cfg.aannames.scenarios, staat.sc) || cfg.aannames.scenarios[0];
  var uit = AO.reken(staat.r, sc.factor);
  var be = AO.breakEvenMinuten(staat.r, sc.factor);
  regels.push('Plakcheck en Urenrekening van AI Ontcijferd');
  regels.push('Datum: ' + AO.datumLeesbaar(vandaagIso));
  regels.push('');
  regels.push('PLAKCHECK');
  if (res) {
    regels.push('Gegevens: ' + staat.g.map(function (id) { return zoek(AO.CATEGORIEEN, id).kort; }).join('; '));
    regels.push('Context: ' + zoek(AO.CONTEXTEN, staat.c).kort);
    regels.push('Account: ' + zoek(AO.ACCOUNTS, staat.a).kort);
    AO.zichtbareEigenschappen(staat).forEach(function (k) {
      regels.push(zoek(AO.EIGENSCHAPPEN, k).kort + ': ' + zoek(AO.ANTWOORDEN, staat.e[k]).naam.toLowerCase());
    });
    regels.push('Oordeel: ' + AO.KLEUR[res.kleur].naam.toUpperCase() + '. ' + AO.KLEUR[res.kleur].kop);
    regels.push('Waarom:');
    res.redenen.forEach(function (c) { regels.push('- ' + AO.REDENEN[c]); });
    regels.push('Wat nu:');
    res.stappen.forEach(function (c) { regels.push('- ' + AO.STAPPEN[c]); });
  } else {
    regels.push('Nog niet ingevuld.');
  }
  regels.push('');
  regels.push('URENREKENING, JAAR 1 (scenario ' + sc.naam.toLowerCase() + ')');
  regels.push('Per taak: ' + AO.getal(uit.invoer.zonder) + ' min zonder AI, ' + AO.getal(uit.metTotaal) + ' min met AI (inclusief nakijken en voorbereiden).');
  regels.push('Gewonnen tijd: ' + AO.getal(uit.urenJaar) + ' uur, goed voor ' + AO.euro(uit.baten));
  regels.push('Kosten: ' + AO.euro(uit.kosten) + ' (licenties ' + AO.euro(uit.kostLicentie) + ', opleiding ' + AO.euro(uit.kostOpleiding) + ', eenmalig ' + AO.euro(uit.kostEenmalig) + ')');
  regels.push('Saldo: ' + AO.euro(uit.saldo));
  if (be !== null) regels.push('Nodig om uit de kosten te komen: ' + AO.getal(be) + ' minuten winst per persoon per week. Ingevuld: ' + AO.getal(uit.minPerWeekPp) + ' minuten.');
  regels.push(AO.BESLUITEN[AO.besluit(staat.r, cfg)]);
  regels.push('');
  regels.push('Dit is een eerste check, geen juridisch of financieel advies. Stand van de gegevens: ' + AO.datumLeesbaar(cfg.meta.configBijgewerktOp) + '.');
  return regels.join('\n');
};

/* =====================================================================
   TESTS. Draaien in het verborgen testpaneel (Ctrl+Shift+T).
   ===================================================================== */
AO.tests = function (toets) {
  function test(naam, fn) { toets(naam, function () { fn(); return true; }); }
  function gelijk(a, b, uitleg) {
    if (a !== b) throw new Error((uitleg ? uitleg + ': ' : '') + 'verwacht ' + JSON.stringify(b) + ', kreeg ' + JSON.stringify(a));
  }
  function bijna(a, b, uitleg) {
    if (!(Math.abs(a - b) < 1e-6)) throw new Error((uitleg ? uitleg + ': ' : '') + 'verwacht ' + b + ', kreeg ' + a);
  }
  function waar(x, uitleg) { if (!x) throw new Error(uitleg || 'verwacht waar'); }
  function inv(g, c, a, t, d, o) {
    return { g: g, c: c, a: a, e: { t: t || 'weetniet', d: d || 'weetniet', o: o || 'weetniet' } };
  }
  function kleur(i) { var r = AO.beoordeel(i); return r ? r.kleur : null; }
  var REK = { n: 1, taken: 10, zonder: 20, met: 8, nakijk: 5, voorb: 0, uur: 60, weken: 40, lic: 20, opl: 0, eenm: 0 };
  function rek(wijzig) {
    var r = {}; Object.keys(REK).forEach(function (k) { r[k] = REK[k]; });
    Object.keys(wijzig || {}).forEach(function (k) { r[k] = wijzig[k]; });
    return r;
  }

  /* Plakcheck */
  test('Wachtwoorden zijn altijd rood, ook lokaal en met alles in orde', function () {
    gelijk(kleur(inv(['sleutels'], 'werk', 'zakelijk', 'ja', 'ja', 'ja')), 'rood');
    gelijk(kleur(inv(['sleutels'], 'prive', 'lokaal', 'ja', 'ja', 'ja')), 'rood');
  });
  test('Openbare tekst is groen, ook in een gratis account zonder zekerheid', function () {
    gelijk(kleur(inv(['publiek'], 'werk', 'gratis')), 'groen');
  });
  test('Interne informatie: groen zonder training, anders oranje', function () {
    gelijk(kleur(inv(['intern'], 'werk', 'gratis', 'ja')), 'groen');
    gelijk(kleur(inv(['intern'], 'werk', 'gratis', 'weetniet')), 'oranje');
    gelijk(kleur(inv(['intern'], 'werk', 'gratis', 'nee')), 'oranje');
  });
  test('Persoonsgegevens voor werk zonder verwerkersovereenkomst zijn rood', function () {
    gelijk(kleur(inv(['persoon'], 'werk', 'gratis', 'ja', 'nee', 'ja')), 'rood');
    waar(bevat(AO.beoordeel(inv(['persoon'], 'werk', 'gratis', 'ja', 'nee', 'ja')).redenen, 'GEEN_DPA'), 'reden GEEN_DPA ontbreekt');
  });
  test('Persoonsgegevens voor werk: groen als alle drie vaststaan', function () {
    gelijk(kleur(inv(['persoon'], 'werk', 'zakelijk', 'ja', 'ja', 'ja')), 'groen');
  });
  test('Persoonsgegevens voor werk: oranje als goedkeuring onbekend is', function () {
    gelijk(kleur(inv(['persoon'], 'werk', 'zakelijk', 'ja', 'ja', 'weetniet')), 'oranje');
    gelijk(kleur(inv(['persoon'], 'werk', 'zakelijk', 'ja', 'weetniet', 'ja')), 'oranje');
  });
  test('Gevoelige gegevens voor werk in een particulier account zijn rood', function () {
    gelijk(kleur(inv(['gevoelig'], 'werk', 'betaald_particulier', 'ja', 'ja', 'ja')), 'rood');
    gelijk(kleur(inv(['gevoelig'], 'werk', 'gratis', 'ja', 'ja', 'ja')), 'rood');
  });
  test('Gevoelige gegevens voor werk worden nooit groen in een externe dienst', function () {
    gelijk(kleur(inv(['gevoelig'], 'werk', 'zakelijk', 'ja', 'ja', 'ja')), 'oranje');
  });
  test('Gevoelige gegevens: "weet ik niet" telt als nee', function () {
    gelijk(kleur(inv(['gevoelig'], 'werk', 'zakelijk', 'ja', 'weetniet', 'ja')), 'rood');
    gelijk(kleur(inv(['gevoelig'], 'werk', 'zakelijk', 'weetniet', 'ja', 'ja')), 'rood');
  });
  test('Gevoelige gegevens privé: oranje zonder training, anders rood', function () {
    gelijk(kleur(inv(['gevoelig'], 'prive', 'gratis', 'ja')), 'oranje');
    gelijk(kleur(inv(['gevoelig'], 'prive', 'gratis', 'nee')), 'rood');
    gelijk(kleur(inv(['gevoelig'], 'prive', 'gratis', 'weetniet')), 'rood');
  });
  test('Lokaal model: persoonsgegevens groen, gevoelig voor werk oranje zonder goedkeuring', function () {
    gelijk(kleur(inv(['persoon'], 'werk', 'lokaal')), 'groen');
    gelijk(kleur(inv(['gevoelig'], 'werk', 'lokaal', 'ja', 'ja', 'nee')), 'oranje');
    gelijk(kleur(inv(['gevoelig'], 'werk', 'lokaal', 'ja', 'ja', 'ja')), 'groen');
  });
  test('Geheimhouding geldt ook thuis en wordt nooit groen', function () {
    gelijk(kleur(inv(['geheim'], 'prive', 'gratis', 'ja', 'ja', 'ja')), 'rood');
    gelijk(kleur(inv(['geheim'], 'werk', 'zakelijk', 'ja', 'ja', 'ja')), 'oranje');
    gelijk(kleur(inv(['geheim'], 'werk', 'lokaal', 'ja', 'ja', 'ja')), 'oranje');
  });
  test('Bij meerdere soorten gegevens telt de zwaarste', function () {
    var r = AO.beoordeel(inv(['publiek', 'intern', 'sleutels'], 'werk', 'zakelijk', 'ja', 'ja', 'ja'));
    gelijk(r.kleur, 'rood'); gelijk(r.zwaarste, 'sleutels');
    waar(!bevat(r.redenen, 'PUBLIEK'), 'groene redenen horen niet in een rood oordeel');
  });
  test('Onvolledige invoer geeft geen oordeel', function () {
    gelijk(AO.beoordeel(inv([], 'werk', 'gratis')), null);
    gelijk(AO.beoordeel(inv(['publiek'], '', 'gratis')), null);
    gelijk(AO.beoordeel(inv(['publiek'], 'werk', '')), null);
    gelijk(AO.beoordeel(null), null);
  });
  test('Elke combinatie geeft een geldige kleur met minstens één reden en één stap', function () {
    var n = 0;
    idsVan(AO.CATEGORIEEN).forEach(function (g) {
      idsVan(AO.CONTEXTEN).forEach(function (c) {
        idsVan(AO.ACCOUNTS).forEach(function (a) {
          idsVan(AO.ANTWOORDEN).forEach(function (t) {
            idsVan(AO.ANTWOORDEN).forEach(function (d) {
              idsVan(AO.ANTWOORDEN).forEach(function (o) {
                var r = AO.beoordeel(inv([g], c, a, t, d, o)); n++;
                waar(r && AO.RANG.hasOwnProperty(r.kleur), 'geen kleur bij ' + [g, c, a, t, d, o].join('/'));
                waar(r.redenen.length > 0 && r.stappen.length > 0, 'lege uitleg bij ' + [g, c, a, t, d, o].join('/'));
                r.redenen.forEach(function (code) { waar(AO.REDENEN[code], 'onbekende reden ' + code); });
                r.stappen.forEach(function (code) { waar(AO.STAPPEN[code], 'onbekende stap ' + code); });
              });
            });
          });
        });
      });
    });
    gelijk(n, 7 * 2 * 5 * 27, 'aantal combinaties');
  });
  test('Meer zekerheid maakt het oordeel nooit slechter', function () {
    var orde = ['nee', 'weetniet', 'ja'];
    idsVan(AO.CATEGORIEEN).forEach(function (g) {
      idsVan(AO.CONTEXTEN).forEach(function (c) {
        idsVan(AO.ACCOUNTS).forEach(function (a) {
          orde.forEach(function (t) { orde.forEach(function (d) { orde.forEach(function (o) {
            var basis = AO.RANG[kleur(inv([g], c, a, t, d, o))];
            [['t', t], ['d', d], ['o', o]].forEach(function (paar) {
              var i = orde.indexOf(paar[1]);
              if (i === orde.length - 1) return;
              var beter = { t: t, d: d, o: o }; beter[paar[0]] = orde[i + 1];
              var nieuw = AO.RANG[kleur(inv([g], c, a, beter.t, beter.d, beter.o))];
              waar(nieuw <= basis, 'slechter na verbetering van ' + paar[0] + ' bij ' + [g, c, a, t, d, o].join('/'));
            });
          }); }); });
        });
      });
    });
  });
  test('Alternatieven zijn altijd echte verbeteringen; anonimiseren helpt bij persoonsgegevens', function () {
    var i = inv(['persoon'], 'werk', 'gratis', 'ja', 'nee', 'nee');
    var alts = AO.alternatieven(i);
    waar(bevat(idsVan(alts), 'anoniem'), 'anoniem ontbreekt');
    alts.forEach(function (a) { waar(AO.RANG[a.kleur] < AO.RANG[kleur(i)], 'alternatief is geen verbetering'); });
    gelijk(AO.alternatieven(inv(['publiek'], 'werk', 'gratis')).length, 0, 'groen heeft geen alternatieven');
    gelijk(AO.alternatieven(inv(['sleutels'], 'werk', 'gratis')).length, 0, 'sleutels hebben geen uitweg');
  });
  test('Zichtbare eigenschappen volgen context en account', function () {
    gelijk(AO.zichtbareEigenschappen(inv(['persoon'], 'werk', 'gratis')).join(''), 'tdo');
    gelijk(AO.zichtbareEigenschappen(inv(['persoon'], 'prive', 'gratis')).join(''), 't');
    gelijk(AO.zichtbareEigenschappen(inv(['geheim'], 'prive', 'gratis')).join(''), 'tdo');
    gelijk(AO.zichtbareEigenschappen(inv(['persoon'], 'werk', 'lokaal')).join(''), 'o');
    gelijk(AO.zichtbareEigenschappen(inv(['persoon'], 'prive', 'lokaal')).length, 0);
  });
  test('Koppeling: anonimiseren levert extra minuten uit de config', function () {
    var k = AO.koppeling(inv(['persoon'], 'werk', 'gratis', 'ja', 'nee', 'nee'), cfg);
    gelijk(k.soort, 'anoniem'); gelijk(k.minuten, cfg.aannames.anonimiserenMinutenPerTaak);
    gelijk(AO.koppeling(inv(['publiek'], 'werk', 'gratis'), cfg).soort, 'groen');
    gelijk(AO.koppeling(inv(['sleutels'], 'werk', 'gratis'), cfg).soort, 'geen');
    gelijk(AO.koppeling(inv([], '', ''), cfg).soort, 'leeg');
  });

  /* Urenrekening */
  test('Rekening: bekend voorbeeld klopt tot op de euro', function () {
    var u = AO.reken(rek(), 1);
    gelijk(u.nettoPerTaak, 7); gelijk(u.minPerWeekPp, 70);
    bijna(u.urenJaar, 70 / 60 * 40); bijna(u.baten, 2800); gelijk(u.kosten, 240); bijna(u.saldo, 2560);
  });
  test('Rekening: verlies wordt niet verzacht door de scenariofactor', function () {
    var u = AO.reken(rek({ met: 15, nakijk: 10 }), 0.5);
    gelijk(u.nettoPerTaak, -5); gelijk(u.factor, 1);
    bijna(u.baten, -5 * 10 / 60 * 40 * 60); waar(u.saldo < -u.kosten + 1e-9, 'saldo moet onder de kosten zakken');
  });
  test('Rekening: break-even in minuten per week', function () {
    bijna(AO.breakEvenMinuten(rek(), 1), 6);
    bijna(AO.breakEvenMinuten(rek(), 0.5), 12);
    gelijk(AO.breakEvenMinuten(rek({ uur: 0 }), 1), null, 'zonder uurkost geen break-even');
    bijna(AO.breakEvenMinuten(rek({ lic: 0 }), 1), 0);
  });
  test('Rekening: wie precies de break-even wint, eindigt op nul', function () {
    var r = rek({ opl: 3, eenm: 150, n: 4 });
    var be = AO.breakEvenMinuten(r, 0.75);
    var r2 = rek({ opl: 3, eenm: 150, n: 4, taken: 1, zonder: be, met: 0, nakijk: 0, voorb: 0 });
    bijna(AO.reken(r2, 0.75).saldo, 0);
  });
  test('Rekening: dubbel zoveel gebruikers verdubbelt baten en licenties', function () {
    var a = AO.reken(rek(), 0.75), b = AO.reken(rek({ n: 2 }), 0.75);
    bijna(b.baten, 2 * a.baten); bijna(b.kostLicentie, 2 * a.kostLicentie);
  });
  test('Rekening: voorzichtig is nooit beter dan verwacht, verwacht nooit beter dan optimistisch', function () {
    var sc = cfg.aannames.scenarios;
    var v = AO.reken(rek(), zoek(sc, 'voorzichtig').factor).saldo;
    var w = AO.reken(rek(), zoek(sc, 'verwacht').factor).saldo;
    var o = AO.reken(rek(), zoek(sc, 'optimistisch').factor).saldo;
    waar(v <= w && w <= o, 'volgorde van scenario\'s klopt niet');
  });
  test('Rekening: extra voorbereidingstijd verlaagt het saldo', function () {
    waar(AO.reken(rek({ voorb: 3 }), 1).saldo < AO.reken(rek(), 1).saldo);
    gelijk(AO.reken(rek({ voorb: 3 }), 1).nettoPerTaak, 4);
  });
  test('Besluit volgt de cijfers', function () {
    gelijk(AO.besluit(rek(), cfg), 'ROBUUST');
    gelijk(AO.besluit(rek({ met: 20 }), cfg), 'LANGER');
    gelijk(AO.besluit(rek({ lic: 5000 }), cfg), 'VERLIES');
    gelijk(AO.besluit(rek({ lic: 140 }), cfg), 'KWETSBAAR');
  });
  test('Invoer: komma, onzin en negatieve getallen worden opgevangen', function () {
    gelijk(AO.parseGetal('12,5'), 12.5); gelijk(AO.parseGetal(' 1 000 '), 1000);
    gelijk(AO.parseGetal('abc'), null); gelijk(AO.parseGetal(''), null); gelijk(AO.parseGetal(NaN), null);
    gelijk(AO.schoon('-4', 0, 100, 7), 0); gelijk(AO.schoon('999', 0, 100, 7), 100); gelijk(AO.schoon('x', 0, 100, 7), 7);
    var s = AO.schoneRekening({ n: 2.6, taken: -1, weken: 80 }, null);
    gelijk(s.n, 3); gelijk(s.taken, 0); gelijk(s.weken, 52);
  });

  /* Deellink */
  test('Deellink: coderen en decoderen geeft dezelfde staat terug', function () {
    var s = AO.standaardStaat(cfg);
    s.g = ['persoon', 'gevoelig']; s.c = 'werk'; s.a = 'zakelijk'; s.e = { t: 'ja', d: 'nee', o: 'weetniet' };
    s.r.taken = 12.5; s.r.voorb = 3; s.sc = 'voorzichtig'; s.p = 'claude-team';
    gelijk(JSON.stringify(AO.decodeerStaat(AO.codeerStaat(s), cfg)), JSON.stringify(s));
  });
  test('Deellink: onzin of een geknoeide link geeft null en nooit een fout', function () {
    gelijk(AO.decodeerStaat('!!!', cfg), null);
    gelijk(AO.decodeerStaat('', cfg), null);
    gelijk(AO.decodeerStaat('abc', cfg), null);
    gelijk(AO.decodeerStaat(naarB64('{"v":2}'), cfg), null);
    gelijk(AO.decodeerStaat(null, cfg), null);
  });
  test('Deellink: onbekende waarden worden geweigerd en getallen begrensd', function () {
    var code = naarB64(JSON.stringify({ v: 1, g: ['persoon', '<script>', 'persoon'], c: 'elders', a: 'gratis', e: 'jxz', r: [-5, 1e12, 'a'], sc: 'gok', p: 'bestaat-niet' }));
    var s = AO.decodeerStaat(code, cfg);
    gelijk(s.g.join(','), 'persoon'); gelijk(s.c, ''); gelijk(s.a, 'gratis');
    gelijk(s.e.t, 'ja'); gelijk(s.e.d, 'weetniet'); gelijk(s.r.n, 1); gelijk(s.r.taken, 10000);
    gelijk(s.r.zonder, cfg.aannames.standaardRekening.zonder);
    gelijk(s.sc, cfg.aannames.standaardScenario);
  });

  /* Config */
  test('Config: elk feit en elke prijs heeft bron, datum en status', function () {
    var fouten = AO.valideerConfig(cfg);
    gelijk(fouten.length, 0, fouten.join(' | '));
  });
  test('Config: de controle merkt een item zonder bron of met foute status op', function () {
    var kapot = JSON.parse(JSON.stringify(cfg));
    kapot.prijzen[0].bron = ''; kapot.feiten[0].status = 'misschien'; kapot.feiten[1].laatstGecontroleerd = 'gisteren';
    gelijk(AO.valideerConfig(kapot).length, 3);
  });
  test('Config: wie controleerde en extra bronnen worden nagekeken', function () {
    var kapot = JSON.parse(JSON.stringify(cfg));
    kapot.prijzen[0].gecontroleerdDoor = 'de buurman'; kapot.feiten[0].meerBronnen = [{ naam: '' }];
    gelijk(AO.valideerConfig(kapot).length, 2);
  });
  test('Config: dollarprijzen worden omgerekend met de wisselkoers uit de config', function () {
    var nep = { wisselkoers: { usdNaarEur: 0.88 } };
    gelijk(AO.naarEuro({ bedrag: 20, munt: 'USD' }, nep), 17.6);
    gelijk(AO.naarEuro({ bedrag: 23, munt: 'EUR' }, nep), 23);
    gelijk(AO.naarEuro({ bedrag: 5, munt: 'GBP' }, nep), null);
  });
  test('Config: verouderde gegevens worden herkend', function () {
    gelijk(AO.isVerouderd('2026-11-11', 60, '2026-12-01'), false);
    gelijk(AO.isVerouderd('2026-11-11', 60, '2027-02-01'), true);
    gelijk(AO.isVerouderd('geen datum', 60, '2026-12-01'), true);
    gelijk(AO.dagenTussen('2026-11-11', '2026-11-12'), 1);
  });
  test('Opmaak: euro, getallen en datums in het Nederlands', function () {
    gelijk(AO.euro(1234.4), '€ 1.234'); gelijk(AO.euro(-50), '− € 50');
    gelijk(AO.getal(14.26), '14,3'); gelijk(AO.getal(1500, 0), '1.500');
    gelijk(AO.datumLeesbaar('2026-11-11'), '11 november 2026');
  });
  test('Samenvatting als tekst bevat oordeel, saldo en voorbehoud', function () {
    var s = AO.standaardStaat(cfg);
    s.g = ['persoon']; s.c = 'werk'; s.a = 'gratis';
    var tekst = AO.samenvattingTekst(s, cfg, '2026-11-11');
    waar(tekst.indexOf('Oordeel: ORANJE') !== -1, 'oordeel ontbreekt');
    waar(tekst.indexOf('Saldo:') !== -1, 'saldo ontbreekt');
    waar(tekst.indexOf('geen juridisch') !== -1, 'voorbehoud ontbreekt');
    waar(AO.samenvattingTekst(AO.standaardStaat(cfg), cfg, '2026-11-11').indexOf('Nog niet ingevuld') !== -1);
  });
};

/* =====================================================================
   INTERFACE
   ===================================================================== */
var staat = AO.standaardStaat(cfg);
var vandaag = AO.vandaagIso();
function chip(kleur) {
  return el('span', { klasse: 'chip ' + kleur }, [el('span', { klasse: 'vorm', 'aria-hidden': 'true' }), AO.KLEUR[kleur].naam]);
}

/* ---- Deel 1: formulier ---- */
function keuzeRij(soort, naam, optie) {
  var id = naam + '-' + optie.id;
  var invoer = el('input', { type: soort, name: naam, value: optie.id, id: id });
  var tekst = el('span', null, [el('span', { klasse: 'titel', tekst: optie.titel })]);
  if (optie.vb) tekst.appendChild(el('span', { klasse: 'vb', tekst: optie.vb }));
  return el('label', { klasse: 'keuze', for: id }, [invoer, tekst]);
}
function vraag(nr, titel, hint, soort, naam, opties) {
  var kinderen = [el('legend', null, [el('span', { klasse: 'nr', 'aria-hidden': 'true', tekst: String(nr) }), el('span', null, [el('span', { klasse: 'alleen-lezer', tekst: 'Vraag ' + nr + ': ' }), titel])])];
  if (hint) kinderen.push(el('p', { klasse: 'hint', tekst: hint }));
  kinderen.push(el('div', { klasse: 'keuzes' }, opties.map(function (o) { return keuzeRij(soort, naam, o); })));
  return el('fieldset', { klasse: 'vraag', id: 'vraag-' + naam }, kinderen);
}
function bouwPlakcheck() {
  var f = $('f-plak');
  f.appendChild(vraag(1, 'Wat wil je invoeren?', 'Kruis alles aan wat in je tekst of bestand voorkomt. Het zwaarste telt.', 'checkbox', 'g', AO.CATEGORIEEN));
  f.appendChild(vraag(2, 'Voor wie doe je dit?', '', 'radio', 'c', AO.CONTEXTEN));
  f.appendChild(vraag(3, 'In welk account?', 'Kies het account waarin je de gegevens zou invoeren, niet het merk.', 'radio', 'a', AO.ACCOUNTS));
  var v4 = el('fieldset', { klasse: 'vraag', id: 'vraag-e' }, [
    el('legend', null, [el('span', { klasse: 'nr', 'aria-hidden': 'true', tekst: '4' }), el('span', null, [el('span', { klasse: 'alleen-lezer', tekst: 'Vraag 4: ' }), 'Wat weet je zeker over dat account?'])]),
    el('p', { klasse: 'hint', tekst: 'Gok niet. "Weet ik niet" is een eerlijk antwoord; de tool zegt dan wat je moet uitzoeken.' })
  ]);
  AO.EIGENSCHAPPEN.forEach(function (eig) {
    var drie = el('div', { klasse: 'drie' }, AO.ANTWOORDEN.map(function (antw) {
      return el('label', null, [
        el('input', { type: 'radio', name: 'e-' + eig.id, value: antw.id }),
        el('span', { tekst: antw.naam })
      ]);
    }));
    v4.appendChild(el('fieldset', { klasse: 'eigenschap', id: 'eig-' + eig.id }, [
      el('legend', { tekst: eig.titel }), el('p', { klasse: 'sub', tekst: eig.sub }), drie
    ]));
  });
  v4.appendChild(el('p', { klasse: 'hint', id: 'eig-geen', tekst: 'Bij een model op je eigen toestel gaat er niets naar een aanbieder. Hier valt niets na te kijken.' }));
  f.appendChild(v4);
  f.addEventListener('submit', function (ev) { ev.preventDefault(); });
  f.addEventListener('change', function () { leesPlakcheck(); toonAlles(); });
}
function leesPlakcheck() {
  var f = $('f-plak');
  staat.g = [];
  Array.prototype.forEach.call(f.querySelectorAll('input[name="g"]'), function (i) { if (i.checked) staat.g.push(i.value); });
  var c = f.querySelector('input[name="c"]:checked'); staat.c = c ? c.value : '';
  var a = f.querySelector('input[name="a"]:checked'); staat.a = a ? a.value : '';
  ['t', 'd', 'o'].forEach(function (k) {
    var gekozen = f.querySelector('input[name="e-' + k + '"]:checked');
    staat.e[k] = gekozen ? gekozen.value : 'weetniet';
  });
}
function zetPlakcheck() {
  var f = $('f-plak');
  Array.prototype.forEach.call(f.querySelectorAll('input'), function (i) {
    if (i.name === 'g') i.checked = staat.g.indexOf(i.value) !== -1;
    else if (i.name === 'c') i.checked = staat.c === i.value;
    else if (i.name === 'a') i.checked = staat.a === i.value;
    else if (i.name.indexOf('e-') === 0) i.checked = staat.e[i.name.slice(2)] === i.value;
  });
}
function werkKeuzesBij() {
  Array.prototype.forEach.call(document.querySelectorAll('.keuze'), function (rij) {
    var i = rij.querySelector('input');
    if (i.checked) rij.classList.add('gekozen'); else rij.classList.remove('gekozen');
  });
  var zichtbaar = AO.zichtbareEigenschappen(staat);
  ['t', 'd', 'o'].forEach(function (k) { $('eig-' + k).hidden = zichtbaar.indexOf(k) === -1; });
  $('eig-geen').hidden = zichtbaar.length !== 0;
}

/* ---- Deel 1: oordeel ---- */
var laatsteLive = '';
function toonOordeel() {
  var doel = $('oordeel');
  leeg(doel);
  var res = AO.beoordeel(staat);
  if (!res) {
    doel.className = 'oordeel leeg';
    var mist = [];
    if (!staat.g.length) mist.push('1');
    if (!staat.c) mist.push('2');
    if (!staat.a) mist.push('3');
    doel.appendChild(el('p', { tekst: 'Het antwoord verschijnt hier. Nog te beantwoorden: vraag ' + mist.join(', ').replace(/, ([^,]*)$/, ' en $1') + '.' }));
    laatsteLive = '';
    return;
  }
  doel.className = 'oordeel';
  var k = AO.KLEUR[res.kleur];
  doel.appendChild(el('div', { klasse: 'band ' + res.kleur }, [
    el('p', { klasse: 'band-label' }, [el('span', { klasse: 'vorm', 'aria-hidden': 'true' }), k.naam]),
    el('h3', { tekst: k.kop }),
    el('p', { klasse: 'zwaarste', tekst: 'Het zwaarste in je selectie: ' + AO.zoek(AO.CATEGORIEEN, res.zwaarste).kort + '.' })
  ]));
  var inhoud = el('div', { klasse: 'oordeel-inhoud' });
  inhoud.appendChild(el('h4', { tekst: 'Waarom' }));
  inhoud.appendChild(lijst('ul', res.redenen.map(function (c) { return AO.REDENEN[c]; })));
  inhoud.appendChild(el('h4', { tekst: 'Wat nu' }));
  inhoud.appendChild(lijst('ol', res.stappen.map(function (c) { return AO.STAPPEN[c]; })));
  var alts = AO.alternatieven(staat);
  if (alts.length) {
    inhoud.appendChild(el('h4', { tekst: 'Wat verandert het antwoord' }));
    inhoud.appendChild(el('ul', { klasse: 'alt' }, alts.map(function (a) {
      return el('li', null, [chip(a.kleur), el('span', { tekst: AO.ALTERNATIEVEN[a.id] + ': ' + AO.KLEUR[a.kleur].kop.toLowerCase() })]);
    })));
    if (alts.some(function (a) { return a.id === 'anoniem'; })) {
      inhoud.appendChild(el('p', { klasse: 'klein', tekst: 'Anonimiseren is moeilijker dan het lijkt. In een kleine klas, een klein team of een dorp maakt een functie, een datum of een detail iemand al herkenbaar.' }));
    }
  }
  inhoud.appendChild(el('p', { klasse: 'klein', tekst: 'Dit is een eerste check op basis van wat je aanklikt, geen juridisch advies. De tool kent je contract en je organisatie niet. Bij twijfel beslist je DPO of ICT-verantwoordelijke.' }));
  doel.appendChild(inhoud);
  var live = 'Oordeel: ' + k.naam + '. ' + k.kop;
  if (live !== laatsteLive) { $('oordeel-live').textContent = live; laatsteLive = live; }
}

/* ---- Deel 2: formulier ---- */
var VELDTEKST = [
  { kop: 'De taak' },
  { k: 'taken', label: 'Taken per persoon per week', hulp: 'Bijvoorbeeld tien mails, verslagen of samenvattingen.', stap: '1' },
  { k: 'n', label: 'Aantal mensen dat de tool gebruikt', hulp: '', stap: '1' },
  { k: 'zonder', label: 'Minuten per taak zonder AI', hulp: '', stap: '1' },
  { k: 'met', label: 'Minuten per taak met AI', hulp: 'De vraag formuleren, wachten en het antwoord overnemen.', stap: '1' },
  { k: 'nakijk', label: 'Minuten nakijken en verbeteren per taak', hulp: 'Feiten controleren, toon bijsturen, fouten eruit halen. Zet dit niet op nul.', stap: '1' },
  { k: 'voorb', label: 'Minuten voorbereiden per taak', hulp: 'Anonimiseren, gegevens weglaten, het juiste account openen.', stap: '1' },
  { kop: 'Wat het kost' },
  { k: 'uur', label: 'Wat een uur werk kost, in euro', hulp: 'De loonkost voor de werkgever, of je eigen uurtarief. De startwaarde is de gemiddelde Belgische loonkost (zie bronnen).', stap: '1' },
  { k: 'weken', label: 'Werkweken per jaar', hulp: 'Zonder vakantie en feestdagen.', stap: '1' },
  { prijs: true },
  { k: 'lic', label: 'Licentie per persoon per maand, in euro', hulp: '', stap: '0.01' },
  { k: 'opl', label: 'Uren opleiding en inwerken per persoon', hulp: 'Eenmalig, in het eerste jaar.', stap: '0.5' },
  { k: 'eenm', label: 'Andere eenmalige kosten, in euro', hulp: 'Installatie, advies, een overeenkomst laten nakijken.', stap: '1' }
];
function bouwRekening() {
  var f = $('f-reken');
  var velden = el('div', { klasse: 'velden' });
  VELDTEKST.forEach(function (v) {
    if (v.kop) { velden.appendChild(el('h3', { klasse: 'groepkop', tekst: v.kop })); return; }
    if (v.prijs) {
      var sel = el('select', { id: 'r-prijs', 'aria-describedby': 'r-prijs-hulp' });
      sel.appendChild(el('option', { value: '', tekst: 'Eigen bedrag' }));
      sel.appendChild(el('option', { value: 'gratis', tekst: 'Gratis account: 0 euro' }));
      [['particulier', 'Abonnementen voor particulieren'], ['zakelijk', 'Zakelijke abonnementen']].forEach(function (groep) {
        var og = el('optgroup', { label: groep[1] });
        cfg.prijzen.filter(function (p) { return p.soort === groep[0]; }).forEach(function (p) {
          var tekst = p.naam + ': ' + AO.getal(AO.naarEuro(p, cfg), 2) + ' euro' + (p.status === 'TE CONTROLEREN' || p.munt !== 'EUR' ? ' (richtprijs)' : '');
          og.appendChild(el('option', { value: p.id, tekst: tekst }));
        });
        sel.appendChild(og);
      });
      velden.appendChild(el('div', { klasse: 'veld vol' }, [
        el('label', { for: 'r-prijs', tekst: 'Kies een richtprijs, of vul hieronder je eigen bedrag in' }),
        sel,
        el('p', { klasse: 'hulp', id: 'r-prijs-hulp' })
      ]));
      return;
    }
    var grens = AO.VELDEN[v.k];
    var invoer = el('input', { type: 'number', inputmode: 'decimal', id: 'r-' + v.k, name: v.k, min: grens.min, max: grens.max, step: v.stap, 'aria-describedby': v.hulp ? 'r-' + v.k + '-hulp' : null });
    var kinderen = [el('label', { for: 'r-' + v.k, tekst: v.label }), invoer];
    if (v.hulp) kinderen.push(el('p', { klasse: 'hulp', id: 'r-' + v.k + '-hulp', tekst: v.hulp }));
    velden.appendChild(el('div', { klasse: 'veld' }, kinderen));
  });
  f.appendChild(velden);
  var scen = el('fieldset', { klasse: 'scenario' }, [
    el('legend', { tekst: 'Hoeveel van de gewonnen tijd wordt nuttig werk?' }),
    el('div', { klasse: 'keuzes' }, cfg.aannames.scenarios.map(function (s) {
      return keuzeRij('radio', 'sc', { id: s.id, titel: s.naam, vb: s.uitleg });
    }))
  ]);
  f.appendChild(scen);
  f.addEventListener('submit', function (ev) { ev.preventDefault(); });
  f.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.name && AO.VELDEN[t.name]) {
      var grens = AO.VELDEN[t.name];
      var n = AO.schoon(t.value, grens.min, grens.max, grens.min);
      staat.r[t.name] = grens.geheel ? Math.round(n) : n;
      if (t.name === 'lic') { staat.p = ''; $('r-prijs').value = ''; }
      toonRekening(); toonKoppeling(); toonFiche(); werkPrijsHulpBij();
    }
  });
  f.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.id === 'r-prijs') {
      staat.p = t.value;
      if (t.value === 'gratis') staat.r.lic = 0;
      else if (t.value) staat.r.lic = AO.naarEuro(AO.zoek(cfg.prijzen, t.value), cfg);
      $('r-lic').value = staat.r.lic;
    } else if (t.name === 'sc') {
      staat.sc = t.value;
    } else if (t.name && AO.VELDEN[t.name]) {
      t.value = staat.r[t.name];
    }
    toonAlles();
  });
}
function zetRekening() {
  Object.keys(AO.VELDEN).forEach(function (k) { $('r-' + k).value = staat.r[k]; });
  $('r-prijs').value = staat.p;
  Array.prototype.forEach.call(document.querySelectorAll('input[name="sc"]'), function (i) { i.checked = i.value === staat.sc; });
}
function werkPrijsHulpBij() {
  var doel = $('r-prijs-hulp');
  leeg(doel);
  var p = AO.zoek(cfg.prijzen, staat.p);
  if (!p) {
    doel.textContent = staat.p === 'gratis' ? 'Gratis is zelden gratis: kijk in de Plakcheck wat het account met je invoer doet.' : 'Prijzen veranderen vaak. De lijst met bronnen en datums staat onderaan.';
    return;
  }
  var stukken = [p.btw.charAt(0).toUpperCase() + p.btw.slice(1) + '. ' + p.opmerking + ' '];
  if (p.munt === 'USD') stukken.push('Omgerekend uit ' + AO.getal(p.bedrag, 2) + ' dollar tegen een richtkoers. ');
  doel.appendChild(document.createTextNode(stukken.join('')));
  doel.appendChild(document.createTextNode('Bron: '));
  doel.appendChild(bronLink(p.bronUrl, p.bron));
  doel.appendChild(document.createTextNode(', laatst gecontroleerd op ' + AO.datumLeesbaar(p.laatstGecontroleerd) + doorTekst(p) + '. '));
  doel.appendChild(statusBadge(p, 'prijzen'));
}

/* ---- Deel 2: koppeling met de Plakcheck ---- */
function toonKoppeling() {
  var doel = $('koppel');
  leeg(doel);
  var k = AO.koppeling(staat, cfg);
  var tekst = {
    leeg: 'Vul eerst de Plakcheck in, dan weet je wat veilig werken hier vraagt. Of reken meteen met je eigen cijfers.',
    groen: 'De Plakcheck geeft groen. Reken met het account dat je nu gebruikt.',
    beheerd: 'Veilig werken betekent hier: een account dat je organisatie beheert. Reken met een zakelijke prijs, niet met je eigen abonnement.',
    traininguit: 'Veilig werken betekent hier: training uitzetten. Dat kost niets extra, dus reken met het account dat je nu gebruikt.',
    lokaal: 'Veilig werken kan hier alleen met een lokaal model. Reken dan met nul euro licentie, en zet de kost van het toestel en het beheer bij de eenmalige kosten.',
    geen: 'Voor deze gegevens bestaat geen veilige werkwijze met een chatbot. Reken met een taak waarin ze niet voorkomen.'
  };
  if (k.soort === 'anoniem') {
    doel.appendChild(el('p', { tekst: 'Veilig werken betekent hier: eerst anonimiseren. Dat kost tijd bij elke taak, en die tijd hoort in de rekening.' }));
    if (staat.r.voorb < k.minuten) {
      var knop = el('button', { type: 'button', klasse: 'knop licht', tekst: 'Tel ' + k.minuten + ' minuten voorbereiden per taak mee' });
      knop.addEventListener('click', function () {
        staat.r.voorb = k.minuten; $('r-voorb').value = k.minuten; toonAlles(); $('r-voorb').focus();
      });
      doel.appendChild(el('p', null, [knop]));
    } else {
      doel.appendChild(el('p', { klasse: 'klein', tekst: 'Je rekent nu met ' + AO.getal(staat.r.voorb) + ' minuten voorbereiden per taak.' }));
    }
    return;
  }
  doel.appendChild(el('p', { tekst: tekst[k.soort] }));
}

/* ---- Deel 2: uitkomst ---- */
function balkRij(naam, segmenten, totaal, max) {
  var beschrijving = naam + ': ' + AO.getal(totaal) + ' minuten';
  var balk = el('div', { klasse: 'balk', role: 'img', 'aria-label': beschrijving });
  segmenten.forEach(function (s) {
    if (s.min > 0) balk.appendChild(el('span', { klasse: s.klasse, style: 'width:' + (max > 0 ? (s.min / max * 100).toFixed(2) : 0) + '%' }));
  });
  return el('div', { klasse: 'balkrij' }, [el('span', { tekst: naam }), balk, el('span', { tekst: AO.getal(totaal) + ' min' })]);
}
function rij(naam, detail, bedrag) {
  var th = el('th', { scope: 'row' }, [naam]);
  if (detail) th.appendChild(el('small', { tekst: detail }));
  return el('tr', null, [th, el('td', { tekst: bedrag })]);
}
function toonRekening() {
  var doel = $('reken-uit');
  leeg(doel);
  var sc = AO.zoek(cfg.aannames.scenarios, staat.sc);
  var u = AO.reken(staat.r, sc.factor);
  var r = u.invoer;
  var ticket = el('div', { klasse: 'ticket' });
  ticket.appendChild(el('h3', { tekst: 'De rekening na één jaar' }));
  ticket.appendChild(el('p', { klasse: 'onder', tekst: 'Scenario ' + sc.naam.toLowerCase() + ': ' + sc.uitleg.charAt(0).toLowerCase() + sc.uitleg.slice(1) }));

  var max = Math.max(r.zonder, u.metTotaal);
  var balken = el('div', { klasse: 'balken' }, [
    balkRij('Zonder AI', [{ klasse: 'seg-zonder', min: r.zonder }], r.zonder, max),
    balkRij('Met AI', [{ klasse: 'seg-ai', min: r.met }, { klasse: 'seg-nakijk', min: r.nakijk }, { klasse: 'seg-voorb', min: r.voorb }], u.metTotaal, max),
    el('ul', { klasse: 'legenda' }, [
      el('li', null, [el('i', { klasse: 'seg-ai', 'aria-hidden': 'true' }), 'werken: ' + AO.getal(r.met) + ' min']),
      el('li', null, [el('i', { klasse: 'seg-nakijk', 'aria-hidden': 'true' }), 'nakijken: ' + AO.getal(r.nakijk) + ' min']),
      el('li', null, [el('i', { klasse: 'seg-voorb', 'aria-hidden': 'true' }), 'voorbereiden: ' + AO.getal(r.voorb) + ' min'])
    ])
  ]);
  ticket.appendChild(balken);
  var perTaak = u.nettoPerTaak > 0 ? 'Per taak win je ' + AO.getal(u.nettoPerTaak) + ' minuten.'
    : (u.nettoPerTaak < 0 ? 'Per taak verlies je ' + AO.getal(-u.nettoPerTaak) + ' minuten.' : 'Per taak win je niets.');
  ticket.appendChild(el('p', { tekst: perTaak }));

  var tabel = el('table', { klasse: 'rekening' });
  tabel.appendChild(el('caption', { klasse: 'alleen-lezer', tekst: 'Baten en kosten in het eerste jaar' }));
  var teken = u.baten >= 0 ? '+ ' : '';
  var tijdNaam = u.urenJaar >= 0 ? 'Gewonnen tijd' : 'Verloren tijd';
  var tbody = el('tbody', null, [
    rij(tijdNaam, AO.getal(Math.abs(u.urenJaar)) + ' uur per jaar, aan ' + AO.euro(r.uur) + ' per uur', teken + AO.euro(u.baten)),
    rij('Licenties', r.n + ' ' + (r.n === 1 ? 'persoon' : 'personen') + ', 12 maanden aan ' + AO.getal(r.lic, 2) + ' euro', AO.euro(-u.kostLicentie)),
    rij('Opleiding en inwerken', AO.getal(r.opl) + ' uur per persoon', AO.euro(-u.kostOpleiding)),
    rij('Andere eenmalige kosten', '', AO.euro(-u.kostEenmalig))
  ]);
  tabel.appendChild(tbody);
  tabel.appendChild(el('tfoot', null, [el('tr', null, [
    el('th', { scope: 'row', tekst: 'Saldo' }),
    el('td', null, [el('span', { klasse: 'gemarkeerd', tekst: AO.euro(u.saldo) })])
  ])]));
  ticket.appendChild(tabel);

  ticket.appendChild(el('p', { klasse: 'besluit' }, [el('strong', { tekst: AO.BESLUITEN[AO.besluit(staat.r, cfg)] })]));

  var be = AO.breakEvenMinuten(staat.r, sc.factor);
  if (be === null) {
    ticket.appendChild(el('p', { tekst: 'Zonder uurkost of werkweken valt niet te berekenen wanneer je uit de kosten bent.' }));
  } else {
    ticket.appendChild(el('p', null, [
      'Om uit de kosten te komen moet elke gebruiker minstens ',
      el('strong', { tekst: AO.getal(be) + ' minuten per week' }),
      ' winnen. Met jouw cijfers is dat ',
      el('strong', { tekst: AO.getal(u.minPerWeekPp) + ' minuten' }), '.'
    ]));
  }

  var scenTabel = el('table', { klasse: 'scen-tabel' }, [
    el('caption', { klasse: 'alleen-lezer', tekst: 'Saldo per scenario' }),
    el('thead', null, [el('tr', null, [
      el('th', { scope: 'col', tekst: 'Scenario' }), el('th', { scope: 'col', tekst: 'Uren per jaar' }), el('th', { scope: 'col', tekst: 'Saldo jaar 1' })
    ])]),
    el('tbody', null, cfg.aannames.scenarios.map(function (s) {
      var x = AO.reken(staat.r, s.factor);
      return el('tr', { klasse: s.id === staat.sc ? 'actief' : null }, [
        el('td', { tekst: s.naam }), el('td', { tekst: AO.getal(x.urenJaar) }), el('td', { tekst: AO.euro(x.saldo) })
      ]);
    }))
  ]);
  ticket.appendChild(scenTabel);
  ticket.appendChild(el('p', { klasse: 'klein', style: 'margin:1rem 0 0', tekst: 'Tijd is pas geld als je er iets anders mee doet. Deze rekening telt geen betere of slechtere kwaliteit mee, geen fouten die er toch door glippen en geen energieverbruik. Het is een schatting met jouw cijfers, geen financieel advies.' }));
  doel.appendChild(ticket);
}

/* ---- Samenvatting ---- */
function toonFiche() {
  var doel = $('fiche');
  leeg(doel);
  doel.appendChild(el('p', { klasse: 'datum', tekst: 'Opgemaakt op ' + AO.datumLeesbaar(vandaag) + ' met de Plakcheck en Urenrekening van AI Ontcijferd. Stand van prijzen en regels: ' + AO.datumLeesbaar(cfg.meta.configBijgewerktOp) + '.' }));
  doel.appendChild(el('h3', { tekst: 'Plakcheck' }));
  var res = AO.beoordeel(staat);
  if (!res) {
    doel.appendChild(el('p', { tekst: 'Nog niet ingevuld.' }));
  } else {
    var dl = el('dl');
    function paar(dt, dd) { dl.appendChild(el('dt', { tekst: dt })); dl.appendChild(typeof dd === 'string' ? el('dd', { tekst: dd }) : el('dd', null, [dd])); }
    paar('Gegevens', staat.g.map(function (id) { return AO.zoek(AO.CATEGORIEEN, id).kort; }).join('; '));
    paar('Context', AO.zoek(AO.CONTEXTEN, staat.c).kort);
    paar('Account', AO.zoek(AO.ACCOUNTS, staat.a).kort);
    AO.zichtbareEigenschappen(staat).forEach(function (k) {
      paar(AO.zoek(AO.EIGENSCHAPPEN, k).kort, AO.zoek(AO.ANTWOORDEN, staat.e[k]).naam.toLowerCase());
    });
    paar('Oordeel', el('span', null, [chip(res.kleur), ' ' + AO.KLEUR[res.kleur].kop]));
    doel.appendChild(dl);
    doel.appendChild(el('p', null, [el('strong', { tekst: 'Waarom' })]));
    doel.appendChild(lijst('ul', res.redenen.map(function (c) { return AO.REDENEN[c]; })));
    doel.appendChild(el('p', null, [el('strong', { tekst: 'Wat nu' })]));
    doel.appendChild(lijst('ol', res.stappen.map(function (c) { return AO.STAPPEN[c]; })));
  }
  var sc = AO.zoek(cfg.aannames.scenarios, staat.sc);
  var u = AO.reken(staat.r, sc.factor), r = u.invoer;
  doel.appendChild(el('h3', { tekst: 'Urenrekening, jaar 1' }));
  var dl2 = el('dl');
  function paar2(dt, dd) { dl2.appendChild(el('dt', { tekst: dt })); dl2.appendChild(el('dd', { tekst: dd })); }
  paar2('Taak', r.taken + ' per persoon per week, ' + r.n + ' ' + (r.n === 1 ? 'persoon' : 'personen') + ', ' + AO.getal(r.weken) + ' werkweken');
  paar2('Zonder AI', AO.getal(r.zonder) + ' minuten per taak');
  paar2('Met AI', AO.getal(u.metTotaal) + ' minuten per taak (' + AO.getal(r.met) + ' werken, ' + AO.getal(r.nakijk) + ' nakijken, ' + AO.getal(r.voorb) + ' voorbereiden)');
  paar2('Scenario', sc.naam + ': ' + sc.uitleg);
  paar2(u.urenJaar >= 0 ? 'Gewonnen tijd' : 'Verloren tijd', AO.getal(Math.abs(u.urenJaar)) + ' uur, of ' + AO.euro(u.baten) + ' aan ' + AO.euro(r.uur) + ' per uur');
  paar2('Kosten', AO.euro(u.kosten) + ' (licenties ' + AO.euro(u.kostLicentie) + ', opleiding ' + AO.euro(u.kostOpleiding) + ', eenmalig ' + AO.euro(u.kostEenmalig) + ')');
  paar2('Saldo', AO.euro(u.saldo));
  var be = AO.breakEvenMinuten(staat.r, sc.factor);
  if (be !== null) paar2('Nodig om uit de kosten te komen', AO.getal(be) + ' minuten winst per persoon per week (ingevuld: ' + AO.getal(u.minPerWeekPp) + ')');
  doel.appendChild(dl2);
  doel.appendChild(el('p', null, [el('strong', { tekst: AO.BESLUITEN[AO.besluit(staat.r, cfg)] })]));
  doel.appendChild(el('p', { klasse: 'klein', style: 'margin:0', tekst: 'Dit is een eerste check met de keuzes en cijfers van de invuller. Het is geen juridisch of financieel advies.' }));
}

/* ---- Bronnen ---- */
function statusBadge(item, groep) {
  var doos = el('span');
  if (item.status === 'gecontroleerd') doos.appendChild(el('span', { klasse: 'badge ok', tekst: 'gecontroleerd' }));
  else doos.appendChild(el('span', { klasse: 'badge na', tekst: 'TE CONTROLEREN' }));
  var dagen = cfg.meta.houdbaarheidDagen[groep];
  if (AO.isVerouderd(item.laatstGecontroleerd, dagen, vandaag)) {
    doos.appendChild(document.createTextNode(' '));
    doos.appendChild(el('span', { klasse: 'badge oud', tekst: 'ouder dan ' + dagen + ' dagen' }));
  }
  return doos;
}
function bronItem(titel, tekst, item, groep) {
  var meta = el('span', { klasse: 'meta' }, [(item.meerBronnen && item.meerBronnen.length ? 'Bronnen: ' : 'Bron: '), bronLink(item.bronUrl, item.bron)]);
  (item.meerBronnen || []).forEach(function (b) {
    meta.appendChild(document.createTextNode('; '));
    meta.appendChild(bronLink(b.url, b.naam));
  });
  meta.appendChild(document.createTextNode('. Laatst gecontroleerd op ' + AO.datumLeesbaar(item.laatstGecontroleerd) + doorTekst(item) + '. '));
  meta.appendChild(statusBadge(item, groep));
  return el('li', null, [el('span', { klasse: 'wat', tekst: titel }), el('span', { tekst: tekst }), meta]);
}
function toonBronnen() {
  var tel = AO.telStatus(cfg);
  $('bron-intro').textContent = 'Alles wat kan veranderen, staat hier met bron en datum, en met wie het nakeek: het AI-model of de eindredacteur. ' + (tel.teControleren === 0 ? 'Alle ' + tel.totaal + ' gegevens zijn nagekeken.' : tel.teControleren + ' van de ' + tel.totaal + ' gegevens ' + (tel.teControleren === 1 ? 'is' : 'zijn') + ' nog niet nagekeken. Die zijn gemarkeerd, en het oordeel van de Plakcheck hangt er niet van af.');
  var doel = $('bron-inhoud');
  leeg(doel);

  var d1 = el('details', null, [el('summary', { tekst: 'Waar je nakijkt wat een aanbieder met je invoer doet' })]);
  d1.appendChild(el('ul', { klasse: 'bronlijst' }, cfg.aanbieders.map(function (a) { return bronItem(a.naam, a.bewering, a, 'aanbieders'); })));
  doel.appendChild(d1);

  var d2 = el('details', null, [el('summary', { tekst: 'Richtprijzen van abonnementen' })]);
  var prijsItems = cfg.prijzen.map(function (p) {
    var bedrag = AO.getal(p.bedrag, 2) + (p.munt === 'USD' ? ' dollar' : ' euro') + ' per gebruiker per maand, ' + p.btw + '. ';
    return bronItem(p.naam, bedrag + p.opmerking, p, 'prijzen');
  });
  prijsItems.push(bronItem('Wisselkoers dollar naar euro', 'De tool rekent met ' + AO.getal(cfg.wisselkoers.usdNaarEur, 2) + ' euro per dollar. Dollarprijzen zijn daardoor altijd richtprijzen.', cfg.wisselkoers, 'prijzen'));
  d2.appendChild(el('ul', { klasse: 'bronlijst' }, prijsItems));
  doel.appendChild(d2);

  var d3 = el('details', null, [el('summary', { tekst: 'Regels en cijfers waarop de tool steunt' })]);
  d3.appendChild(el('ul', { klasse: 'bronlijst' }, cfg.feiten.map(function (f) { return bronItem(f.onderwerp, f.bewering, f, 'feiten'); })));
  doel.appendChild(d3);

  var d4 = el('details', null, [el('summary', { tekst: 'En de AI Act?' })]);
  d4.appendChild(el('p', { tekst: 'Voor gewoon chatbotgebruik weegt vooral de privacywet, de AVG. De AI Act komt erbij als je AI inzet om over mensen te beslissen, bijvoorbeeld bij sollicitanten, leerlingen of steunaanvragen. Daarvoor bestaan betere hulpmiddelen dan dit:' }));
  d4.appendChild(el('ul', null, cfg.verder.map(function (v) { return el('li', null, [bronLink(v.url, v.naam)]); })));
  doel.appendChild(d4);
}

/* ---- Transparantie, insluiten, voet ---- */
function toonTransparantie() {
  var doel = $('trans-inhoud');
  leeg(doel);
  var red = cfg.redactie;
  doel.appendChild(el('p', null, ['Deze tool is van ', bronLink(red.site, red.uitgever), ', een Vlaamse site die AI-ontwikkelingen analyseert. Eindredacteur: ' + red.eindredacteur + '.']));
  doel.appendChild(el('p', { tekst: 'De tool is ontworpen en geprogrammeerd door een AI-model, ' + red.gebouwdMet + ', in opdracht van de eindredacteur, op ' + AO.datumLeesbaar(red.gebouwdOp) + '. Het model zocht ook de bronnen op en schreef de teksten.' }));
  doel.appendChild(el('p', null, [el('strong', { tekst: red.nagekekenDoorEindredacteurOp ? 'De eindredacteur heeft deze versie nagekeken op ' + AO.datumLeesbaar(red.nagekekenDoorEindredacteurOp) + '.' : 'De eindredacteur heeft deze versie nog niet nagekeken.' })]));
  doel.appendChild(el('p', { tekst: 'Een belang om te kennen: Anthropic, de maker van het model, verkoopt zelf abonnementen die in de prijslijst staan. Het oordeel van de Plakcheck hangt daarom nooit af van een merk, alleen van eigenschappen die je zelf kunt nakijken.' }));
  doel.appendChild(el('h3', { tekst: 'Wat deze tool niet is' }));
  doel.appendChild(lijst('ul', [
    'Geen juridisch advies. De tool kent je contract, je sector en je organisatie niet.',
    'Geen scanner. De tool leest je tekst niet en kan dus niet zien wat er werkelijk in staat.',
    'Geen veiligheidsaudit en geen effectbeoordeling (DPIA).',
    'Geen financieel advies. De rekening is zo goed als de cijfers die je invult.',
    'Geen garantie dat prijzen en voorwaarden nog kloppen. Daarom staat bij elk gegeven een datum.'
  ]));
  doel.appendChild(el('h3', { tekst: 'Hoe het technisch zit' }));
  doel.appendChild(lijst('ul', [
    'Alles draait in je browser. Er zijn geen cookies, geen opslag, geen statistieken en geen externe bestanden of lettertypes.',
    'De pagina heeft een beveiligingsinstelling (Content Security Policy) die elke verbinding naar buiten blokkeert.',
    'Een deellink bevat je keuzes in het stuk na het hekje. Dat stuk stuurt een browser niet mee naar de server.',
    'Staat de tool in een kader op een andere site, dan geeft hij alleen zijn hoogte door aan die pagina.'
  ]));
  doel.appendChild(el('p', { klasse: 'klein', style: 'margin:0', tekst: 'Versie ' + cfg.meta.versie + '. Gegevens bijgewerkt op ' + AO.datumLeesbaar(cfg.meta.configBijgewerktOp) + '. Fout gezien? Meld het via ' + red.site.replace(/^https?:\/\//, '').replace(/\/$/, '') + '.' }));
}
function toonVasteTekst() {
  $('stand').textContent = 'Prijzen en regels bijgewerkt op ' + AO.datumLeesbaar(cfg.meta.configBijgewerktOp) + '. Geen juridisch advies.';
  var voet = $('voet-tekst');
  leeg(voet);
  voet.appendChild(document.createTextNode('Plakcheck en Urenrekening, een gratis tool van '));
  voet.appendChild(bronLink(cfg.redactie.site, cfg.redactie.uitgever));
  voet.appendChild(document.createTextNode('. Versie ' + cfg.meta.versie + '.'));
}

/* ---- Delen ---- */
function bouwDelen() {
  $('k-print').addEventListener('click', function () { drukAf(); });
  $('k-link').addEventListener('click', function () {
    kopieer(basisAdres() + '#p=' + AO.codeerStaat(staat), 'Link met je instellingen');
  });
  $('k-tekst').addEventListener('click', function () {
    kopieer(AO.samenvattingTekst(staat, cfg, vandaag), 'Samenvatting als tekst');
  });
}

/* ---- Alles samen ---- */
function toonAlles() {
  werkKeuzesBij();
  toonOordeel();
  toonKoppeling();
  toonRekening();
  werkPrijsHulpBij();
  toonFiche();
}
function leesHash() {
  var m = /[#&]p=([A-Za-z0-9_-]+)/.exec(location.hash);
  if (!m) return false;
  var gelezen = AO.decodeerStaat(m[1], cfg);
  if (!gelezen) return false;
  staat = gelezen;
  return true;
}

bouwPlakcheck();
bouwRekening();
bouwDelen();
toonVasteTekst();
toonBronnen();
toonTransparantie();
begin(function () { leesHash(); zetPlakcheck(); zetRekening(); toonAlles(); });
