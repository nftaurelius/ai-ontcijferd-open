var SITE = 'https://aiontcijferd.be';

/* =====================================================================
   VRAGEN. Redactionele keuzes, na te kijken door de eindredacteur (stand in ao-config, onder "regels").
   Per functie vijf vragen: gewicht, drie vragen over de uitweg, en onder welk recht de leverancier valt.
   Het recht telt nooit mee in de uitslag: het is een gegeven, geen fout.
   ===================================================================== */
var GEWICHT = { id: 'gewicht', vraag: 'Hoe erg is het als dit een week wegvalt?', a: ['Bijna niemand merkt het', 'Hinderlijk, maar we werken door', 'Een deel van het werk valt stil', 'Bijna alles valt stil'] };
var DATA = { id: 'data', vraag: 'Krijgen jullie je gegevens eruit?', a: ['Daar dachten we nog niet over na', 'Het zou moeten kunnen', 'Ja, we weten hoe', 'Ja, we probeerden het en konden alles elders openen'] };
var NOOD = { id: 'nood', vraag: 'Wat doen jullie als dit morgen uitvalt?', a: ['Niets afgesproken', 'We zouden improviseren', 'Er is een noodplan', 'Er is een noodplan en we oefenden het'] };
var SLEUTELS = { id: 'sleutels', vraag: 'Wie kan dit beheren, en op wiens naam staat het?', a: ['Dat weten we niet', 'Eén persoon, of alleen de leverancier', 'Minstens twee mensen van de organisatie', 'Minstens twee mensen, en contract en accounts staan op naam van de organisatie'] };
var RECHT = { id: 'recht', vraag: 'Waar is het bedrijf erachter gevestigd?', hint: 'Het gaat om het bedrijf dat de dienst bezit, niet om de plaats van het datacenter. Dit antwoord telt niet mee in de uitslag.', a: ['In de Europese Unie', 'Buiten de Europese Unie', 'We beheren het zelf'] };

var FUNCTIES = [
  { id: 'mail', naam: 'E-mail en agenda', vb: 'Bijvoorbeeld Outlook, Gmail of de mail van je webhost.', vragen: [GEWICHT, DATA, NOOD, SLEUTELS, RECHT] },
  { id: 'documenten', naam: 'Documenten en bestanden', vb: 'Waar je teksten, rekenbladen en foto’s staan, en waarmee je ze maakt.', vragen: [GEWICHT, DATA, NOOD, SLEUTELS, RECHT] },
  { id: 'aanmelden', naam: 'Aanmelden', vb: 'Het account waarmee mensen inloggen, vaak ook bij andere diensten.', vragen: [GEWICHT,
    { id: 'data', vraag: 'Weten jullie welke diensten op deze aanmelding steunen?', a: ['Nee', 'Ongeveer', 'Ja, er is een lijst', 'Ja, en we weten hoe we op een andere aanmelding overschakelen'] }, NOOD, SLEUTELS, RECHT] },
  { id: 'gegevens', naam: 'Leden, klanten en boekhouding', vb: 'De programma’s met de lijsten waar je werk op steunt: leden, leerlingen, klanten, dossiers, facturen.', vragen: [GEWICHT, DATA, NOOD, SLEUTELS, RECHT] },
  { id: 'ai', naam: 'AI-tools', vb: 'Chatbots, en AI die in andere programma’s zit.', vragen: [GEWICHT, DATA, NOOD, SLEUTELS, RECHT] }
];
var LETTERS = ['a', 'b', 'c', 'd'];
var WEET = 4;  // "Weet ik niet"
var PER = 5;   // vragen per functie
var UITWEG = ['data', 'nood', 'sleutels'];

/* De uitweg: som van drie antwoorden (0 tot 9). */
var STANDEN = [
  { nr: 1, naam: 'Geen uitweg', van: 0, tot: 2, uitleg: 'Valt de dienst weg, dan begin je van nul.' },
  { nr: 2, naam: 'Smalle uitweg', van: 3, tot: 5, uitleg: 'Een deel is geregeld, maar er zit nog een gat in.' },
  { nr: 3, naam: 'Uitweg bekend', van: 6, tot: 7, uitleg: 'Jullie weten hoe het moet, maar probeerden het nog niet helemaal.' },
  { nr: 4, naam: 'Uitweg getest', van: 8, tot: 9, uitleg: 'Jullie kunnen weg, en weten dat het werkt.' }
];
/* Wanneer iets doen: gewicht (0 tot 3) naast de uitweg (1 tot 4). */
var VOLGORDE = {
  eerst: { rang: 1, naam: 'Eerst doen', uitleg: 'Er valt werk stil, en de uitweg ontbreekt of is smal.' },
  daarna: { rang: 2, naam: 'Daarna', uitleg: 'Er valt werk stil maar de uitweg is bekend, of het is alleen hinderlijk en de uitweg is smal.' },
  goed: { rang: 3, naam: 'Kan wachten', uitleg: 'De uitweg is getest, of het werk hangt er weinig van af. De stap blijft nuttig, maar heeft geen haast.' }
};

function L(naam, pad) { return { naam: naam, url: SITE + pad }; }
var M = {
  stand: L('Digitale soevereiniteit: de stand', '/digitale-soevereiniteit'), mis: L('Wat als het misgaat?', '/materiaal/wat-als-het-misgaat'),
  veilig: L('Veilig digitaal werken', '/materiaal/veilig-digitaal-werken'), tweestaps: L('Tweestapsverificatie: waar begin je?', '/vragen/tweestapsverificatie-waar-beginnen'),
  bijsluiters: L('Bijsluiters van AI-tools', '/bijsluiters'), kaart: L('Afsprakenkaart', '/afsprakenkaart'), voorbeeld: L('Voorbeeld: waar wij van afhangen', '/zo-werken-we#afhankelijkheden')
};
var STAPPEN = {
  mail: {
    data: { stap: 'Exporteer één mailbox en één agenda, en open ze in een ander programma.', links: [M.stand] },
    nood: { stap: 'Spreek een tweede weg af: een telefoonlijst op papier, en hoe je elkaar bereikt als de mail uitvalt.', links: [M.mis] },
    sleutels: { stap: 'Zorg dat twee mensen de mail kunnen beheren, en dat de domeinnaam op naam van de organisatie staat.', links: [M.veilig] }
  },
  documenten: {
    data: { stap: 'Download één belangrijke map en open de bestanden in een ander programma. Kijk vooral naar sjablonen en rekenbladen met formules.', links: [M.stand] },
    nood: { stap: 'Bewaar wat je in de eerste week nodig hebt ook buiten deze dienst, en werk die kopie op een vast moment bij.', links: [M.veilig, M.mis] },
    sleutels: { stap: 'Duid twee beheerders aan, en zet belangrijke mappen op naam van de organisatie in plaats van één medewerker.', links: [M.veilig] }
  },
  aanmelden: {
    data: { stap: 'Maak een lijst van de diensten die op deze aanmelding steunen. Valt ze weg, dan vallen die allemaal mee weg.', links: [M.voorbeeld] },
    nood: { stap: 'Houd een noodaccount klaar dat niet van deze aanmelding afhangt, en bewaar de toegang op een veilige plaats.', links: [M.mis] },
    sleutels: { stap: 'Zorg voor twee beheerders met elk een eigen account en tweestapsverificatie.', links: [M.tweestaps] }
  },
  gegevens: {
    data: { stap: 'Vraag de leverancier hoe je al je gegevens eruit krijgt en in welk formaat. Probeer het met één lijst.', links: [M.stand] },
    nood: { stap: 'Schrijf op welke lijst je de eerste dag nodig hebt, en bewaar er een recente kopie van op een beveiligde plaats.', links: [M.mis, M.veilig] },
    sleutels: { stap: 'Kijk na op wiens naam het contract staat, wanneer het afloopt en wie het mag opzeggen.', links: [M.voorbeeld] }
  },
  ai: {
    data: { stap: 'Bewaar je prompts, werkwijzen en teksten als gewone bestanden buiten de tool.', links: [M.bijsluiters] },
    nood: { stap: 'Doe één taak die je vaak met AI doet eens in een andere tool, en noteer wat er anders is.', links: [M.bijsluiters] },
    sleutels: { stap: 'Gebruik accounts van de organisatie in plaats van privéaccounts, en laat twee mensen het beheer kennen.', links: [M.kaart] }
  }
};
var BLIJF = { stap: 'Houd het zo, en herhaal de test elk jaar en bij elk nieuw contract.', links: [M.stand] };

/* Voor de raad: vragen aan het bestuur. */
var RAAD = [
  { vraag: 'Van welke leveranciers hangen e-mail, documenten, aanmelding, dossiers en AI af?', op: 'Is er een lijst, en wie houdt ze bij?' },
  { vraag: 'Welke dienst aan inwoners valt stil als één ervan een week uitvalt?', op: 'Het antwoord hoort over het loket te gaan, niet over servers.' },
  { vraag: 'Wat deed het bestuur de laatste keer dat de mail of een programma uitviel?', op: 'Was er een plan, en is het daarna aangepast?' },
  { vraag: 'Wanneer lopen de grootste contracten af, en wanneer moeten we beslissen?', op: 'Een keuze maak je voor een verlenging, niet erna.' },
  { vraag: 'Kunnen we onze gegevens meenemen, en is dat al eens geprobeerd?', op: 'Vraag naar de datum van de laatste test.' },
  { vraag: 'Wat zou weggaan kosten, in geld, in uren en in opleiding?', op: 'Een schatting volstaat. Geen idee is ook een antwoord.' },
  { vraag: 'Weegt afhankelijkheid mee in onze bestekken?', op: 'De regels voor overheidsopdrachten blijven gelden: je kunt voorwaarden stellen, niet zomaar een Europese leverancier kiezen.' },
  { vraag: 'Met welke andere besturen kunnen we dit samen doen?', op: 'Denk aan de regio, een intercommunale of een gezamenlijk contract.' }
];

/* ===================================================================== REKENREGELS */
AO.leeg = function () { return FUNCTIES.map(function () { return { nvt: false, a: [null, null, null, null, null] }; }); };
AO.punten = function (x) { return x === null || x === WEET ? 0 : x; };
/* Weet je niet hoe erg het is, dan rekenen we voorzichtig: alsof een deel van het werk stilvalt. */
AO.gewicht = function (x) { return x === WEET ? 2 : x; };
AO.standVanSom = function (som) { for (var i = 0; i < STANDEN.length; i++) if (som >= STANDEN[i].van && som <= STANDEN[i].tot) return STANDEN[i]; return null; };
AO.volgorde = function (gewicht, nr) {
  if (gewicht >= 2) return nr <= 2 ? 'eerst' : nr === 3 ? 'daarna' : 'goed';
  if (gewicht === 1) return nr <= 2 ? 'daarna' : 'goed';
  return 'goed';
};
AO.uitslag = function (staat) {
  return FUNCTIES.map(function (f, i) {
    var s = staat[i], r = { functie: f, index: i, nvt: s.nvt, klaar: false, recht: s.a[4], weetNiet: s.a.slice(0, 4).filter(function (x) { return x === WEET; }).length };
    if (s.nvt || s.a.slice(0, 4).some(function (x) { return x === null; })) return r;
    var u = s.a.slice(1, 4).map(AO.punten);
    r.klaar = true;
    r.gewicht = AO.gewicht(s.a[0]);
    r.stand = AO.standVanSom(u[0] + u[1] + u[2]);
    r.volgorde = AO.volgorde(r.gewicht, r.stand.nr);
    var laagste = Math.min.apply(null, u);
    r.zwakste = laagste === 3 ? null : UITWEG[u.indexOf(laagste)];
    r.stap = r.zwakste ? STAPPEN[f.id][r.zwakste] : BLIJF;
    return r;
  });
};
AO.compleet = function (rijen) { return rijen.every(function (r) { return r.nvt || r.klaar; }) && rijen.some(function (r) { return r.klaar; }); };
/* Eerst wat stilvalt zonder uitweg; bij gelijke stand het zwaarste gewicht, dan de smalste uitweg, dan de volgorde van de lijst. */
AO.sorteer = function (rijen) {
  return rijen.filter(function (r) { return r.klaar; }).sort(function (x, y) {
    return VOLGORDE[x.volgorde].rang - VOLGORDE[y.volgorde].rang || y.gewicht - x.gewicht || x.stand.nr - y.stand.nr || x.index - y.index;
  });
};
AO.codeer = function (staat) { return staat.map(function (s) { return s.nvt ? 'xxxxx' : s.a.map(function (x) { return x === null ? '-' : x === WEET ? 'w' : String(x); }).join(''); }).join(''); };
AO.decodeer = function (t) {
  if (typeof t !== 'string' || !/^(xxxxx|[0-3w-]{4}[0-2w-]){5}$/.test(t)) return null;
  return FUNCTIES.map(function (f, i) {
    var deel = t.slice(i * PER, i * PER + PER);
    if (deel === 'xxxxx') return { nvt: true, a: [null, null, null, null, null] };
    return { nvt: false, a: deel.split('').map(function (c) { return c === '-' ? null : c === 'w' ? WEET : Number(c); }) };
  });
};
AO.rechtTekst = function (x) { return x === null ? null : x === WEET ? 'Waar het bedrijf gevestigd is, weten jullie nog niet.' : ['Bedrijf in de Europese Unie.', 'Bedrijf buiten de Europese Unie.', 'In eigen beheer: denk dan aan wie het onderhoudt.'][x]; };
AO.alsTekst = function (staat, datum, namen) {
  var r = AO.uitslag(staat), regels = ['Afhankelijkheidsscan (AI Ontcijferd), ingevuld op ' + datum, ''];
  AO.sorteer(r).forEach(function (x, i) {
    regels.push((i + 1) + '. ' + x.functie.naam + (namen && namen[x.index] ? ' (' + namen[x.index] + ')' : '') + ': ' + VOLGORDE[x.volgorde].naam);
    regels.push('   Als het een week wegvalt: ' + GEWICHT.a[x.gewicht].toLowerCase() + '. ' + x.stand.naam + '.');
    regels.push('   Volgende stap: ' + x.stap.stap, '   ' + x.stap.links.map(function (l) { return l.naam + ' (' + l.url + ')'; }).join(', '));
  });
  r.forEach(function (x) { if (x.nvt) regels.push('Niet in gebruik: ' + x.functie.naam); else if (!x.klaar) regels.push('Nog niet ingevuld: ' + x.functie.naam); });
  regels.push('', 'Geen totaalscore. ' + SITE + '/afhankelijkheidsscan');
  return regels.join('\n');
};

/* ===================================================================== INTERFACE */
var staat = AO.leeg();
var namen = ['', '', '', '', ''];

function bouwVragen() {
  var form = $('f-vragen');
  leeg(form);
  FUNCTIES.forEach(function (f, fi) {
    var s = staat[fi];
    var inhoud = el('div', { klasse: 'functie-vragen', id: 'fv' + fi });
    inhoud.hidden = s.nvt;
    var naam = el('input', { type: 'text', id: 'naam' + fi, maxlength: '60', autocomplete: 'off' });
    naam.value = namen[fi];
    naam.addEventListener('input', function () { namen[fi] = naam.value; toonUitslag(); });
    inhoud.appendChild(el('div', { klasse: 'veld naamveld' }, [el('label', { 'for': 'naam' + fi, tekst: 'Welke dienst gebruiken jullie? (mag leeg)' }), naam]));
    f.vragen.forEach(function (v, vi) {
      var fs = el('fieldset', { klasse: 'vraag' }, [el('legend', { tekst: v.vraag }), v.hint ? el('p', { klasse: 'hint', tekst: v.hint }) : null]);
      var keuzes = el('div', { klasse: 'keuzes' + (v.a.length === 3 ? ' drie' : '') });
      v.a.concat(['Weet ik niet']).forEach(function (label, k) {
        var ai = k === v.a.length ? WEET : k, aan = s.a[vi] === ai;
        var input = el('input', { type: 'radio', name: 'q' + fi + '-' + vi, value: String(ai), checked: aan });
        var lab = el('label', { klasse: 'keuze' + (aan ? ' gekozen' : '') }, [input, el('span', null, [el('span', { klasse: 'titel', tekst: (ai === WEET ? '' : LETTERS[ai] + '. ') + label })])]);
        input.addEventListener('change', function () {
          s.a[vi] = ai;
          keuzes.querySelectorAll('.keuze').forEach(function (l) { l.classList.toggle('gekozen', l.querySelector('input').checked); });
          toonUitslag();
        });
        keuzes.appendChild(lab);
      });
      fs.appendChild(keuzes);
      inhoud.appendChild(fs);
    });
    var nvt = el('input', { type: 'checkbox', checked: s.nvt });
    var nvtLab = el('label', { klasse: 'keuze nvt' + (s.nvt ? ' gekozen' : '') }, [nvt, el('span', null, [el('span', { klasse: 'titel', tekst: 'Dit gebruiken we niet' })])]);
    nvt.addEventListener('change', function () { s.nvt = nvt.checked; inhoud.hidden = s.nvt; nvtLab.classList.toggle('gekozen', s.nvt); toonUitslag(); });
    form.appendChild(el('div', { klasse: 'onderdeel' }, [
      el('h3', null, [el('span', { klasse: 'nr', 'aria-hidden': 'true', tekst: String(fi + 1) }), f.naam]),
      el('p', { klasse: 'waarom', tekst: f.vb }), nvtLab, inhoud
    ]));
  });
}
function toonUitslag() {
  var r = AO.uitslag(staat), doos = $('uitslag'), lijst = AO.sorteer(r);
  var open = r.filter(function (x) { return !x.nvt && !x.klaar; });
  $('voortgang').textContent = AO.compleet(r) ? 'Alles is ingevuld. Je overzicht staat hieronder.' : (5 - open.length) + ' van de vijf functies ingevuld.';
  leeg(doos);
  doos.appendChild(el('h3', { tekst: 'Waar hangen we van af?' }));
  doos.appendChild(el('p', { klasse: 'sub', tekst: 'Afhankelijkheidsscan van AI Ontcijferd, ingevuld op ' + AO.datumLeesbaar(AO.vandaagIso()) }));
  if (!lijst.length) doos.appendChild(el('p', { klasse: 'begin', tekst: 'Vul minstens één functie in om je overzicht te zien.' }));
  else if (lijst[0].volgorde === 'goed') doos.appendChild(el('p', { klasse: 'begin', tekst: 'Bij wat je invulde, hoeft er nu niets dringends te gebeuren. Herhaal de scan volgend jaar, of bij een nieuw contract.' }));
  else doos.appendChild(el('p', { klasse: 'begin' }, [el('strong', { tekst: 'Begin hier: ' }), lijst[0].functie.naam + '. ' + lijst[0].stap.stap]));
  lijst.forEach(function (x) {
    doos.appendChild(el('div', { klasse: 'rij-onderdeel' }, [
      el('h4', null, [x.functie.naam + (namen[x.index].trim() ? ': ' + namen[x.index].trim() : ''), ' ', el('span', { klasse: x.volgorde === 'eerst' ? 'label vol' : 'label', tekst: VOLGORDE[x.volgorde].naam })]),
      el('p', { klasse: 'feit' }, [el('strong', { tekst: 'Een week zonder: ' }), GEWICHT.a[x.gewicht].toLowerCase() + (staat[x.index].a[0] === WEET ? ' (voorzichtig geschat, want je wist het niet)' : '') + '.']),
      el('div', { klasse: 'fasebalk', 'aria-hidden': 'true' }, STANDEN.map(function (f) { return el('span', { klasse: f.nr <= x.stand.nr ? 'aan' : null }); })),
      el('p', { klasse: 'fasenaam', tekst: x.stand.naam + ' (' + x.stand.nr + ' van 4)' }),
      el('p', { klasse: 'stap', tekst: x.stap.stap }),
      el('p', { klasse: 'links' }, x.stap.links.map(link)),
      AO.rechtTekst(x.recht) ? el('p', { klasse: 'weetniet', tekst: AO.rechtTekst(x.recht) }) : null
    ]));
  });
  var nietAf = open.map(function (x) { return x.functie.naam; }), nvt = r.filter(function (x) { return x.nvt; }).map(function (x) { return x.functie.naam; });
  if (nietAf.length && lijst.length) doos.appendChild(el('p', { klasse: 'weetniet', tekst: 'Nog niet ingevuld: ' + nietAf.join(', ') + '.' }));
  if (nvt.length) doos.appendChild(el('p', { klasse: 'weetniet', tekst: 'Niet in gebruik: ' + nvt.join(', ') + '.' }));
  doos.appendChild(el('p', { klasse: 'voetregel', tekst: 'Geen totaalscore, en geen oordeel over een leverancier. AI Ontcijferd · aiontcijferd.be/afhankelijkheidsscan · CC BY 4.0 · versie ' + cfg.meta.versie }));
}
function bouwUitleg() {
  rijTabel($('standtabel'), ['Uitweg', 'Punten', 'Wat het betekent'], STANDEN.map(function (s) { return [s.naam, s.van + ' tot ' + s.tot, s.uitleg]; }));
  rijTabel($('volgordetabel'), ['Volgorde', 'Wanneer'], ['eerst', 'daarna', 'goed'].map(function (k) { return [VOLGORDE[k].naam, VOLGORDE[k].uitleg]; }));
  var ol = $('raadlijst');
  leeg(ol);
  RAAD.forEach(function (q) { ol.appendChild(el('li', null, [el('strong', { tekst: q.vraag }), ' ' + q.op, el('span', { klasse: 'schrijflijn', 'aria-hidden': 'true' })])); });
}

function bouwKnoppen() {
  $('k-print').addEventListener('click', function () { drukAf(); });
  $('k-raad').addEventListener('click', function () { drukAf('raad'); });
  $('k-papier').addEventListener('click', function () {
    var oud = staat, oudN = namen; staat = AO.leeg(); namen = ['', '', '', '', '']; bouwVragen();
    drukAf('papier', function () { staat = oud; namen = oudN; bouwVragen(); toonUitslag(); });
  });
  $('k-link').addEventListener('click', function () { kopieer(basisAdres() + '#p=' + AO.codeer(staat), 'Link met deze uitslag'); });
  $('k-tekst').addEventListener('click', function () { kopieer(AO.alsTekst(staat, AO.datumLeesbaar(AO.vandaagIso()), namen), 'De uitslag als tekst'); });
}

function leesHash() {
  var m = /[#&]p=([0-3wx-]+)/.exec(location.hash), g = m && AO.decodeer(m[1]);
  if (!g) return false;
  staat = g;
  return true;
}

/* ===================================================================== TESTS */
AO.tests = function (test) {
  vasteTests(test);
  function zet(i, a) { var s = AO.leeg(); s[i].a = a; return s; }
  function alles(a) { return AO.leeg().map(function () { return { nvt: false, a: a.slice() }; }); }
  test('Vijf functies met elk dezelfde vijf soorten vragen', function () {
    return FUNCTIES.length === 5 && FUNCTIES.every(function (f) { return f.vragen.map(function (v) { return v.id; }).join() === 'gewicht,data,nood,sleutels,recht'; });
  });
  test('Elke vraag heeft verschillende antwoorden: vier, en drie bij de vestiging', function () {
    return FUNCTIES.every(function (f) { return f.vragen.every(function (v) { return new Set(v.a).size === v.a.length && v.a.length === (v.id === 'recht' ? 3 : 4); }); });
  });
  test('Elke som van 0 tot 9 hoort bij precies één stand van de uitweg', function () {
    for (var s = 0; s <= 9; s++) if (STANDEN.filter(function (f) { return s >= f.van && s <= f.tot; }).length !== 1) return 'som ' + s;
    return true;
  });
  test('Volgorde: de twaalf combinaties met werk dat hindert of stilvalt', function () {
    var v = [1, 2, 3].map(function (g) { return [1, 2, 3, 4].map(function (n) { return AO.volgorde(g, n); }).join(); });
    return v[0] === 'daarna,daarna,goed,goed' && v[1] === 'eerst,eerst,daarna,goed' && v[2] === v[1];
  });
  test('Wat niemand mist, komt nooit bij "eerst doen"', function () { return [1, 2, 3, 4].every(function (n) { return AO.volgorde(0, n) === 'goed'; }); });
  test('Elke functie heeft voor elk zwak punt een stap met een link naar aiontcijferd.be', function () {
    return FUNCTIES.every(function (f) { return UITWEG.every(function (u) { var s = STAPPEN[f.id][u]; return s.stap && s.links.length && s.links.every(function (l) { return l.naam && l.url.indexOf(SITE + '/') === 0; }); }); });
  });
  test('De stap hoort bij het zwakste punt, bij gelijke punten het eerste', function () {
    return AO.uitslag(zet(0, [3, 2, 0, 3, 0]))[0].zwakste === 'nood' && AO.uitslag(zet(0, [3, 1, 1, 1, 0]))[0].zwakste === 'data' && AO.uitslag(zet(0, [3, 3, 3, 3, 0]))[0].stap === BLIJF;
  });
  test('"Weet ik niet" telt als nul bij de uitweg, en als "een deel valt stil" bij het gewicht', function () {
    var r = AO.uitslag(zet(1, [WEET, WEET, WEET, WEET, WEET]))[1]; return r.stand.nr === 1 && r.gewicht === 2 && r.volgorde === 'eerst' && r.weetNiet === 4;
  });
  test('Waar het bedrijf gevestigd is, verandert de uitslag niet', function () {
    return [0, 1, 2, WEET, null].every(function (x) { var r = AO.uitslag(zet(0, [2, 1, 1, 1, x]))[0]; return r.klaar && r.volgorde === 'eerst' && r.stand.nr === 2 && r.stap === STAPPEN.mail.data; });
  });
  test('Een half ingevulde functie krijgt geen uitslag', function () { return AO.uitslag(zet(0, [3, 3, null, 3, 0]))[0].klaar === false; });
  test('Een functie die je niet gebruikt, valt weg uit de lijst', function () { var s = alles([3, 0, 0, 0, 1]); s[4].nvt = true; var r = AO.uitslag(s); return AO.sorteer(r).length === 4 && AO.compleet(r); });
  test('Alles "niet in gebruik" telt niet als ingevuld', function () { var s = AO.leeg(); s.forEach(function (x) { x.nvt = true; }); return AO.compleet(AO.uitslag(s)) === false; });
  test('Wat stilvalt zonder uitweg, staat bovenaan', function () {
    var s = alles([1, 1, 1, 1, 0]); s[3].a = [3, 0, 0, 0, 0]; s[2].a = [2, 0, 0, 0, 0]; s[0].a = [3, 3, 3, 3, 0];
    return AO.sorteer(AO.uitslag(s)).map(function (r) { return r.functie.id; }).join() === 'gegevens,aanmelden,documenten,ai,mail';
  });
  test('Een deellink overleeft heen en terug, ook met "niet in gebruik"', function () {
    var s = zet(0, [3, WEET, 0, null, 2]); s[4].nvt = true; return JSON.stringify(AO.decodeer(AO.codeer(s))) === JSON.stringify(s);
  });
  test('Een kapotte link wordt geweigerd', function () {
    return ['', '0123', '0000300000000000000000000', 'xxxx00000000000000000000', '<script>'].every(function (t) { return AO.decodeer(t) === null; });
  });
  test('De deellink bevat nooit een ingetikte naam', function () { return /^[0-3wx-]{25}$/.test(AO.codeer(staat)); });
  test('Er is nergens een totaalscore of percentage', function () { var t = AO.alsTekst(alles([2, 1, 1, 1, 1]), 'vandaag', []); return !/totaal: \d|score: \d|\d+%/.test(t) && /Geen totaalscore/.test(t); });
  test('Acht vragen voor de raad, elk met wat je beluistert', function () { return RAAD.length === 8 && RAAD.every(function (q) { return /\?$/.test(q.vraag) && q.op; }); });
};

bouwUitleg();
bouwBronnen('De vragen, de volgorde en de volgende stappen.');
bouwTransparantie('ingevuld voor AI Ontcijferd zelf en voor drie verzonnen organisaties (een vereniging, een school en een gemeente), afgedrukt en als link gedeeld. Nog niet door echte organisaties. De scan is een gespreksstarter, geen audit en geen advies over een leverancier.');
bouwKnoppen();
begin(function () { leesHash(); bouwVragen(); toonUitslag(); });
