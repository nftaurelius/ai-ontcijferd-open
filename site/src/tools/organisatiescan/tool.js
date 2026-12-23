var SITE = 'https://aiontcijferd.be';

/* =====================================================================
   VRAGEN. Redactionele keuzes, na te kijken door de eindredacteur.
   Elke vraag heeft vier antwoorden (a tot d, 0 tot 3 punten) en "Weet ik niet" (0 punten).
   ===================================================================== */
var ONDERDELEN = [
  { id: 'mensen', naam: 'Mensen en vaardigheden', waarom: 'Wie gebruikt AI, en weet die hoe?', vragen: [
    { vraag: 'Hoeveel mensen gebruiken AI voor hun werk?', a: ['Niemand, of we weten het niet', 'Een paar, op eigen houtje', 'Een flink deel, en we weten wie', 'Wie het nodig heeft, gebruikt het en weet hoe'] },
    { vraag: 'Kregen de mensen die AI gebruiken uitleg of vorming?', a: ['Nee', 'Wie wil, zoekt zelf iets', 'Ja, een eenmalige sessie of uitleg', 'Ja, op maat van hun taak, en nieuwe collega’s krijgen het ook'] },
    { vraag: 'Is er iemand bij wie je terechtkunt met vragen over AI?', a: ['Nee', 'Informeel: een collega die er veel van weet', 'Ja, iemand is aangeduid', 'Ja, aangeduid en met tijd en mandaat'] }
  ]},
  { id: 'afspraken', naam: 'Afspraken en beleid', waarom: 'Wat mag, wat niet, en wie beslist?', vragen: [
    { vraag: 'Zijn er afspraken over wat wel en niet mag met AI?', a: ['Nee', 'Mondeling, of per team verschillend', 'Ja, op papier en bekend bij iedereen', 'Ja, in een beleid dat de leiding goedkeurde'] },
    { vraag: 'Weet de leiding waarvoor AI gebruikt wordt?', a: ['Nee', 'Ongeveer', 'Ja, er is een overzicht', 'Ja, en ze beslist mee over nieuw gebruik'] },
    { vraag: 'Worden de afspraken herbekeken?', a: ['Er zijn geen afspraken', 'Nog nooit', 'Als er iets misloopt', 'Op een vast moment, bijvoorbeeld elk jaar'] }
  ]},
  { id: 'data', naam: 'Data en privacy', waarom: 'Wat gaat erin, en wat doet de tool ermee?', vragen: [
    { vraag: 'Weten de mensen wat ze nooit in een AI-tool zetten?', a: ['Nee', 'Sommigen', 'Ja, er is een duidelijke regel', 'Ja, met voorbeelden uit ons eigen werk, en we kijken het na'] },
    { vraag: 'Weet je wat de AI-tools die jullie gebruiken met jullie gegevens doen (bewaren, trainen, waar)?', a: ['Nee', 'Voor sommige tools', 'Voor alle tools die we gebruiken', 'Ja, en we kozen tools of instellingen daarop'] },
    { vraag: 'Weet je wat je doet als er gegevens in een AI-tool terechtkomen die er niet in horen?', a: ['Nee', 'Ongeveer', 'Ja, we weten wie we verwittigen', 'Ja, er is een plan en we oefenden het'] }
  ]},
  { id: 'tools', naam: 'Tools en afhankelijkheden', waarom: 'Welke tools, en wat als ze wegvallen?', vragen: [
    { vraag: 'Welke AI-tools worden gebruikt?', a: ['Dat weten we niet', 'Wat ieder zelf kiest, ook gratis tools met een privéaccount', 'Een korte lijst die de organisatie koos', 'Een lijst met per tool een eigenaar, en voorwaarden die we nalazen'] },
    { vraag: 'Wat als een AI-tool morgen veel duurder wordt of verdwijnt?', a: ['Daar dachten we nog niet over na', 'We zouden dan iets anders zoeken', 'We weten welk werk erop steunt', 'We hebben een alternatief en kunnen onze gegevens meenemen'] },
    { vraag: 'Weet je waar de AI-tools en jullie gegevens staan (bij welk bedrijf, in welk land)?', a: ['Nee', 'Voor een deel', 'Ja', 'Ja, en dat woog mee bij de keuze'] }
  ]},
  { id: 'proeven', naam: 'Proeven en meten', waarom: 'Wordt AI ingezet waar het iets oplevert?', vragen: [
    { vraag: 'Is AI al ingezet voor een concrete taak?', a: ['Nee', 'Losse proeven door enkelen', 'Een afgesproken proef rond één taak', 'Na een proef bewust ingevoerd voor meerdere taken'] },
    { vraag: 'Weten jullie of het iets oplevert?', a: ['Nee', 'We hebben een gevoel', 'We vergeleken voor en na (tijd, kwaliteit)', 'We meten het, en stoppen wat niet werkt'] },
    { vraag: 'Worden de mensen die het werk doen betrokken bij keuzes over AI?', a: ['Nee', 'Soms', 'Ja, ze kiezen mee voor welke taken', 'Ja, en hun ervaring stuurt bij'] }
  ]}
];
var LETTERS = ['a', 'b', 'c', 'd'];
var WEET = 4; // "Weet ik niet"
var AANTAL = 15;

/* Fase uit de som van drie antwoorden (0 tot 9). */
var FASES = [
  { nr: 1, naam: 'Verkennen', van: 0, tot: 2, uitleg: 'Er gebeurt nog weinig, of niemand heeft er zicht op.' },
  { nr: 2, naam: 'Proberen', van: 3, tot: 5, uitleg: 'Mensen proberen AI, maar los van elkaar en zonder vaste afspraken.' },
  { nr: 3, naam: 'Afspreken', van: 6, tot: 7, uitleg: 'Er zijn afspraken, een aanspreekpunt en een eerste overzicht.' },
  { nr: 4, naam: 'Verankeren', van: 8, tot: 9, uitleg: 'AI zit in het beleid, wordt gemeten en op een vast moment herbekeken.' }
];

function L(naam, pad) { return { naam: naam, url: SITE + pad }; }
var M = {
  niveau: L('Niveaucheck', '/niveaucheck'), doos: L('AI-geletterdheid in een doos', '/materiaal/ai-geletterdheid-in-een-doos'),
  art4: L('Fiche artikel 4', '/fiches/artikel-4-na-de-omnibus'), cursus: L('De AI-cursus', '/cursus'),
  materiaal: L('Open lesmateriaal', '/materiaal'), profielen: L('Nieuwe profielen', '/profielen'),
  kaart: L('Afsprakenkaart', '/afsprakenkaart'), beleid: L('Van afspraken naar AI-beleid', '/materiaal/van-afspraken-naar-ai-beleid'),
  plak: L('Plakcheck', '/plakcheck'), chatbot: L('Werken met een chatbot zonder risico', '/materiaal/chatbot-zonder-risico'),
  bijsluiters: L('Bijsluiters van AI-tools', '/bijsluiters'), mis: L('Wat als het misgaat?', '/materiaal/wat-als-het-misgaat'),
  veilig: L('Veilig digitaal werken', '/materiaal/veilig-digitaal-werken'), afhankelijk: L('Voorbeeld: waar wij van afhangen', '/zo-werken-we#afhankelijkheden'),
  jobs: L('AI per job', '/jobs'), uren: L('Urenrekening', '/plakcheck'), meedoen: L('Deel je ervaring', '/meedoen')
};
var STAPPEN = {
  mensen: [
    { stap: 'Vraag wie AI al gebruikt en waarvoor, en geef die mensen een eerste korte uitleg.', links: [M.niveau, M.doos] },
    { stap: 'Geef wie AI gebruikt uitleg op maat van zijn taak, en duid één aanspreekpunt aan.', links: [M.doos, M.art4] },
    { stap: 'Maak de vorming vast: elke nieuwe collega krijgt ze, en het aanspreekpunt krijgt er tijd voor.', links: [M.cursus, M.niveau] },
    { stap: 'Laat wie het goed doet het doorgeven aan collega’s, en kijk welke rollen je de komende jaren nodig hebt.', links: [M.materiaal, M.profielen] }
  ],
  afspraken: [
    { stap: 'Maak in een uur samen een eerste afsprakenkaart: wat mag, wat nooit, bij wie je terechtkunt.', links: [M.kaart, M.doos] },
    { stap: 'Zet de afspraken op papier, maak ze voor iedereen dezelfde en laat de leiding ze kennen.', links: [M.kaart] },
    { stap: 'Maak van de afspraken een beleid met eigenaars en een vast moment om het te herbekijken.', links: [M.beleid] },
    { stap: 'Herbekijk het beleid op het afgesproken moment, samen met wie AI elke dag gebruikt.', links: [M.beleid] }
  ],
  data: [
    { stap: 'Spreek af wat nooit in een AI-tool mag, en leg het iedereen uit met voorbeelden.', links: [M.plak, M.chatbot] },
    { stap: 'Zoek per tool uit wat hij met jullie gegevens doet, en kies daarop.', links: [M.bijsluiters, M.plak] },
    { stap: 'Oefen wat je doet als het misgaat, voor het misgaat.', links: [M.mis, M.veilig] },
    { stap: 'Houd de bijsluiters van je tools bij en herhaal de oefening elk jaar.', links: [M.mis, M.bijsluiters] }
  ],
  tools: [
    { stap: 'Maak een lijst van de AI-tools die mensen al gebruiken, ook gratis tools met een privéaccount.', links: [M.bijsluiters, M.plak] },
    { stap: 'Kies samen een korte lijst van tools, en zeg welke niet meer.', links: [M.bijsluiters, M.kaart] },
    { stap: 'Schrijf op welk werk op welke tool steunt, en wat je doet als die tool wegvalt of duurder wordt.', links: [M.afhankelijk] },
    { stap: 'Laat afhankelijkheid meewegen bij elke nieuwe keuze, en houd een uitweg klaar.', links: [M.afhankelijk, M.beleid] }
  ],
  proeven: [
    { stap: 'Kies één taak die tijd kost en waar een fout weinig schade doet, en probeer AI daar een maand.', links: [M.jobs, M.uren] },
    { stap: 'Maak van losse proeven één afgesproken proef: welke taak, wie, hoelang, en wat je meet.', links: [M.jobs, M.uren] },
    { stap: 'Vergelijk voor en na eerlijk: tijd, kwaliteit, kosten en wat misging.', links: [M.uren] },
    { stap: 'Stop wat niet werkt, en deel wat werkt met andere organisaties.', links: [M.meedoen] }
  ]
};

/* ===================================================================== REKENREGELS */
AO.leeg = function () { var s = []; for (var i = 0; i < AANTAL; i++) s.push(null); return s; };
AO.punten = function (antwoord) { return antwoord === null || antwoord === WEET ? 0 : antwoord; };
AO.faseVanSom = function (som) {
  for (var i = 0; i < FASES.length; i++) if (som >= FASES[i].van && som <= FASES[i].tot) return FASES[i];
  return null;
};
AO.uitslag = function (staat) {
  return ONDERDELEN.map(function (o, i) {
    var a = staat.slice(i * 3, i * 3 + 3);
    var compleet = a.every(function (x) { return x !== null; });
    var som = a.reduce(function (t, x) { return t + AO.punten(x); }, 0);
    var fase = compleet ? AO.faseVanSom(som) : null;
    return { onderdeel: o, som: som, fase: fase, weetNiet: a.filter(function (x) { return x === WEET; }).length, stap: fase ? STAPPEN[o.id][fase.nr - 1] : null };
  });
};
/* Waar je het best begint: het onderdeel met de laagste fase; bij gelijke fase het eerste in de lijst. */
AO.beginHier = function (rijen) {
  var klaar = rijen.filter(function (r) { return r.fase; });
  if (klaar.length < ONDERDELEN.length) return null;
  var laagste = klaar.reduce(function (b, r) { return r.fase.nr < b.fase.nr ? r : b; });
  return laagste.fase.nr === 4 ? 'alles' : laagste;
};
AO.codeer = function (staat) { return staat.map(function (x) { return x === null ? '-' : x === WEET ? 'w' : String(x); }).join(''); };
AO.decodeer = function (tekst) {
  if (typeof tekst !== 'string' || !new RegExp('^[0-3w-]{' + AANTAL + '}$').test(tekst)) return null;
  return tekst.split('').map(function (c) { return c === '-' ? null : c === 'w' ? WEET : Number(c); });
};
AO.alsTekst = function (staat, datum) {
  var r = AO.uitslag(staat), b = AO.beginHier(r), regels = ['Organisatiescan AI (AI Ontcijferd), ingevuld op ' + datum, ''];
  if (b === 'alles') regels.push('Alle onderdelen staan in fase 4: Verankeren.', '');
  else if (b) regels.push('Begin bij: ' + b.onderdeel.naam, '');
  r.forEach(function (x, i) {
    regels.push((i + 1) + '. ' + x.onderdeel.naam + ': ' + (x.fase ? 'fase ' + x.fase.nr + ', ' + x.fase.naam : 'nog niet ingevuld'));
    if (x.stap) regels.push('   Volgende stap: ' + x.stap.stap, '   ' + x.stap.links.map(function (l) { return l.naam + ' (' + l.url + ')'; }).join(', '));
  });
  regels.push('', 'Geen totaalscore: elk onderdeel heeft een eigen fase. ' + SITE + '/organisatiescan');
  return regels.join('\n');
};

/* ===================================================================== INTERFACE */
var staat = AO.leeg();

function bouwVragen() {
  var form = $('f-vragen');
  leeg(form);
  var nr = 0;
  ONDERDELEN.forEach(function (o, oi) {
    var blok = el('div', { klasse: 'onderdeel' }, [
      el('h3', null, [el('span', { klasse: 'nr', 'aria-hidden': 'true', tekst: String(oi + 1) }), o.naam]),
      el('p', { klasse: 'waarom', tekst: o.waarom })
    ]);
    o.vragen.forEach(function (v, vi) {
      var i = oi * 3 + vi; nr++;
      var fs = el('fieldset', { klasse: 'vraag' }, [el('legend', { tekst: nr + '. ' + v.vraag })]);
      var keuzes = el('div', { klasse: 'keuzes' });
      v.a.concat(['Weet ik niet']).forEach(function (label, ai) {
        var aan = staat[i] === ai;
        var input = el('input', { type: 'radio', name: 'q' + i, value: String(ai), checked: aan });
        var lab = el('label', { klasse: 'keuze' + (aan ? ' gekozen' : '') }, [input, el('span', null, [el('span', { klasse: 'titel', tekst: (ai < 4 ? LETTERS[ai] + '. ' : '') + label })])]);
        input.addEventListener('change', function () {
          staat[i] = ai;
          keuzes.querySelectorAll('.keuze').forEach(function (l) { l.classList.toggle('gekozen', l.querySelector('input').checked); });
          toonUitslag();
        });
        keuzes.appendChild(lab);
      });
      fs.appendChild(keuzes);
      blok.appendChild(fs);
    });
    form.appendChild(blok);
  });
}
function toonUitslag() {
  var r = AO.uitslag(staat), doos = $('uitslag'), beantwoord = staat.filter(function (x) { return x !== null; }).length;
  $('voortgang').textContent = beantwoord === AANTAL ? 'Alle vijftien vragen beantwoord. Je uitslag staat hieronder.' : beantwoord + ' van de vijftien vragen beantwoord.';
  leeg(doos);
  doos.appendChild(el('h3', { tekst: 'Waar staan we met AI?' }));
  doos.appendChild(el('p', { klasse: 'sub', tekst: 'Organisatiescan van AI Ontcijferd, ingevuld op ' + AO.datumLeesbaar(AO.vandaagIso()) }));
  var b = AO.beginHier(r);
  if (b === 'alles') doos.appendChild(el('p', { klasse: 'begin', tekst: 'Alle onderdelen staan in fase 4. Houd het vast, en deel wat werkt met andere organisaties.' }));
  else if (b) doos.appendChild(el('p', { klasse: 'begin' }, [el('strong', { tekst: 'Waar je het best begint: ' }), b.onderdeel.naam + '. ' + b.stap.stap]));
  else doos.appendChild(el('p', { klasse: 'begin', tekst: 'Beantwoord alle vragen van een onderdeel om de fase te zien.' }));
  r.forEach(function (x, i) {
    var balk = el('div', { klasse: 'fasebalk', 'aria-hidden': 'true' }, FASES.map(function (f) { return el('span', { klasse: x.fase && f.nr <= x.fase.nr ? 'aan' : null }); }));
    var rij = el('div', { klasse: 'rij-onderdeel' }, [
      el('h4', { tekst: (i + 1) + '. ' + x.onderdeel.naam }),
      balk,
      el('p', { klasse: 'fasenaam', tekst: x.fase ? 'Fase ' + x.fase.nr + ' van 4: ' + x.fase.naam : 'Nog niet ingevuld' }),
      x.stap ? el('p', { klasse: 'stap', tekst: x.stap.stap }) : null,
      x.stap ? el('p', { klasse: 'links' }, x.stap.links.map(link)) : null,
      x.weetNiet ? el('p', { klasse: 'weetniet', tekst: 'Bij ' + x.weetNiet + (x.weetNiet === 1 ? ' vraag' : ' vragen') + ' wist je het niet. Dat telt als nul: uitzoeken hoe het zit, is al een stap.' }) : null
    ]);
    doos.appendChild(rij);
  });
  doos.appendChild(el('p', { klasse: 'voetregel', tekst: 'Geen totaalscore: elk onderdeel heeft een eigen fase. AI Ontcijferd · aiontcijferd.be/organisatiescan · CC BY 4.0 · versie ' + cfg.meta.versie }));
}
function bouwKnoppen() {
  $('k-print').addEventListener('click', function () { drukAf(); });
  $('k-papier').addEventListener('click', function () {
    var oud = staat; staat = AO.leeg(); bouwVragen();
    drukAf('papier', function () { staat = oud; bouwVragen(); toonUitslag(); });
  });
  $('k-link').addEventListener('click', function () { kopieer(basisAdres() + '#p=' + AO.codeer(staat), 'Link met deze uitslag'); });
  $('k-tekst').addEventListener('click', function () { kopieer(AO.alsTekst(staat, AO.datumLeesbaar(AO.vandaagIso())), 'De uitslag als tekst'); });
}
function leesHash() {
  var m = /[#&]p=([0-3w-]+)/.exec(location.hash);
  if (!m) return false;
  var g = AO.decodeer(m[1]);
  if (!g) return false;
  staat = g;
  return true;
}

/* ===================================================================== TESTS */
AO.tests = function (test) {
  vasteTests(test);
  test('Vijf onderdelen met elk drie vragen, samen vijftien', function () {
    return ONDERDELEN.length === 5 && ONDERDELEN.every(function (o) { return o.vragen.length === 3; }) && AANTAL === 15;
  });
  test('Elke vraag heeft vier verschillende antwoorden', function () {
    return ONDERDELEN.every(function (o) { return o.vragen.every(function (v) { return v.a.length === 4 && new Set(v.a).size === 4 && v.a.every(Boolean); }); });
  });
  test('De fases sluiten aan: elke som van 0 tot 9 hoort bij precies één fase', function () {
    for (var s = 0; s <= 9; s++) if (FASES.filter(function (f) { return s >= f.van && s <= f.tot; }).length !== 1) return 'som ' + s;
    return true;
  });
  test('Grenzen: 2 is Verkennen, 3 Proberen, 5 Proberen, 6 Afspreken, 8 Verankeren', function () {
    return AO.faseVanSom(2).nr === 1 && AO.faseVanSom(3).nr === 2 && AO.faseVanSom(5).nr === 2 && AO.faseVanSom(6).nr === 3 && AO.faseVanSom(8).nr === 4 && AO.faseVanSom(9).nr === 4;
  });
  test('Elke fase van elk onderdeel heeft een volgende stap met minstens één link naar aiontcijferd.be', function () {
    return ONDERDELEN.every(function (o) { return STAPPEN[o.id].length === 4 && STAPPEN[o.id].every(function (s) { return s.stap && s.links.length && s.links.every(function (l) { return l.naam && l.url.indexOf(SITE + '/') === 0; }); }); });
  });
  test('"Weet ik niet" telt als nul', function () {
    var s = AO.leeg(); s[0] = WEET; s[1] = WEET; s[2] = WEET;
    var r = AO.uitslag(s)[0]; return r.som === 0 && r.fase.nr === 1 && r.weetNiet === 3;
  });
  test('Een half ingevuld onderdeel krijgt geen fase', function () { var s = AO.leeg(); s[0] = 3; s[1] = 3; return AO.uitslag(s)[0].fase === null; });
  test('Alles op d geeft overal fase 4 en geen "begin hier"', function () {
    var s = AO.leeg().map(function () { return 3; }); var r = AO.uitslag(s);
    return r.every(function (x) { return x.fase.nr === 4; }) && AO.beginHier(r) === 'alles';
  });
  test('Begin hier is het onderdeel met de laagste fase', function () {
    var s = AO.leeg().map(function () { return 3; }); s[9] = 0; s[10] = 0; s[11] = 1; // tools: som 1
    return AO.beginHier(AO.uitslag(s)).onderdeel.id === 'tools';
  });
  test('Bij gelijke fase begint het eerste onderdeel', function () {
    var s = AO.leeg().map(function () { return 1; }); // overal som 3: fase 2
    return AO.beginHier(AO.uitslag(s)).onderdeel.id === 'mensen';
  });
  test('Er is nergens een totaalscore', function () {
    var s = AO.leeg().map(function () { return 2; }); var t = AO.alsTekst(s, 'vandaag');
    return !/totaal: \d|score: \d|\d+ ?\/ ?45|\d+%/.test(t) && /Geen totaalscore/.test(t);
  });
  test('Een deellink overleeft heen en terug', function () {
    var s = AO.leeg(); s[0] = 0; s[4] = WEET; s[14] = 3; s[7] = 2;
    return JSON.stringify(AO.decodeer(AO.codeer(s))) === JSON.stringify(s);
  });
  test('Een kapotte of te korte link wordt geweigerd', function () {
    return AO.decodeer('0123') === null && AO.decodeer('0123x0123012301') === null && AO.decodeer('') === null && AO.decodeer('<script>') === null;
  });
  test('De uitslag als tekst noemt alle vijf onderdelen', function () {
    var t = AO.alsTekst(AO.leeg().map(function () { return 1; }), 'vandaag');
    return ONDERDELEN.every(function (o) { return t.indexOf(o.naam) >= 0; });
  });
};

rijTabel($('fasetabel'), ['Fase', 'Punten per onderdeel', 'Wat het betekent'], FASES.map(function (f) { return [f.nr + '. ' + f.naam, f.van + ' tot ' + f.tot, f.uitleg]; }));
bouwBronnen('De vragen, de fases en de volgende stappen.');
bouwTransparantie('ingevuld voor vier verzonnen organisaties (een kleine vzw, een gemeente, een school en een kmo), afgedrukt en als link gedeeld. Nog niet door echte organisaties. De scan is een gespreksstarter, geen audit en geen meting: de uitslag zegt wat jullie antwoordden.');
bouwKnoppen();
begin(function () { leesHash(); bouwVragen(); toonUitslag(); });
