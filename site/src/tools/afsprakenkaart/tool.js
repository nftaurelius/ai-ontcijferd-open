var staat = AO.standaardStaat('werk');

function bouwContexten() {
  var doos = $('contexten');
  leeg(doos);
  AO.VOLGORDE.forEach(function (id) {
    var r = REGELS[id];
    var input = el('input', { type: 'radio', name: 'context', value: id, checked: staat.c === id, onchange: function () { kiesContext(id); } });
    doos.appendChild(el('label', { klasse: 'keuze' + (staat.c === id ? ' gekozen' : '') }, [
      input, el('span', null, [el('span', { klasse: 'titel', tekst: r.naam }), el('span', { klasse: 'vb', tekst: r.uitleg })])
    ]));
  });
}
function veld(id, label, waarde, max, hulp, soort, vol) {
  var invoer = el(soort === 'textarea' ? 'textarea' : 'input', { id: 'v-' + id, maxlength: max, autocomplete: 'off', spellcheck: 'true' });
  if (soort && soort !== 'textarea') invoer.type = soort;
  invoer.value = waarde;
  invoer.addEventListener('input', function () {
    if (id === 'd') { if (/^\d{4}-\d{2}-\d{2}$/.test(invoer.value)) staat.d = invoer.value; else return; }
    else staat[id] = AO.kort(invoer.value, max);
    toonKaart();
  });
  return el('div', { klasse: 'veld' + (vol ? ' vol' : '') }, [
    el('label', { for: 'v-' + id, tekst: label }), invoer, hulp ? el('p', { klasse: 'hulp', tekst: hulp }) : null
  ]);
}
function bouwVelden() {
  var r = REGELS[staat.c], doos = $('velden');
  leeg(doos);
  doos.appendChild(veld('n', r.naamLabel, staat.n, AO.MAX.n, null));
  doos.appendChild(veld('d', 'Besproken op', staat.d, 10, null, 'date'));
  doos.appendChild(veld('a', r.wieLabel || 'Aanspreekpunt voor vragen en fouten', staat.a, AO.MAX.a, r.wieHulp || 'Naam en functie, eventueel een mailadres.'));
  doos.appendChild(veld('t', staat.c === 'gezin' ? 'Welke AI-apps?' : 'Welke AI-tools?', staat.t, AO.MAX.t, 'Komt op de kaart bij vraag 1. Bijvoorbeeld de naam van de chatbot en het soort account.', null));
  doos.appendChild(veld('x', 'Nog een eigen afspraak (mag leeg blijven)', staat.x, AO.MAX.x, null, 'textarea', true));
}
function bouwVragen() {
  var r = REGELS[staat.c], form = $('f-vragen');
  leeg(form);
  r.vragen.forEach(function (v, i) {
    var fs = el('fieldset', { klasse: 'vraag' }, [
      el('legend', null, [el('span', { klasse: 'nr', 'aria-hidden': 'true', tekst: String(i + 1) }), v.vraag]),
      el('p', { klasse: 'hint', tekst: v.type === 'een' ? 'Kies er één.' : 'Kies wat voor jullie geldt.' })
    ]);
    if (v.vast) fs.appendChild(el('p', { klasse: 'vast', tekst: 'Staat altijd op de kaart: ' + v.vast }));
    var keuzes = el('div', { klasse: 'keuzes' });
    v.opties.forEach(function (o) {
      var aan = v.type === 'een' ? staat.k[v.id] === o.id : staat.k[v.id].indexOf(o.id) >= 0;
      var input = el('input', { type: v.type === 'een' ? 'radio' : 'checkbox', name: 'q-' + v.id, value: o.id, checked: aan });
      var label = el('label', { klasse: 'keuze' + (aan ? ' gekozen' : '') }, [input, el('span', null, [el('span', { klasse: 'titel', tekst: o.label })])]);
      input.addEventListener('change', function () {
        if (v.type === 'een') staat.k[v.id] = o.id;
        else {
          var lijst = staat.k[v.id].filter(function (x) { return x !== o.id; });
          if (input.checked) lijst.push(o.id);
          staat.k[v.id] = v.opties.map(function (x) { return x.id; }).filter(function (x) { return lijst.indexOf(x) >= 0; });
        }
        keuzes.querySelectorAll('.keuze').forEach(function (l) { l.classList.toggle('gekozen', l.querySelector('input').checked); });
        toonKaart();
      });
      keuzes.appendChild(label);
    });
    fs.appendChild(keuzes);
    form.appendChild(fs);
  });
}
function toonKaart() {
  var k = AO.maakKaart(staat), doos = $('kaart');
  leeg(doos);
  doos.appendChild(el('h3', { tekst: k.titel }));
  if (k.sub) doos.appendChild(el('p', { klasse: 'sub', tekst: k.sub }));
  doos.appendChild(el('p', { klasse: 'wie', tekst: k.wie || ' ' }));
  var ol = el('ol', { klasse: 'afspraken' });
  k.blokken.forEach(function (b, i) {
    ol.appendChild(el('li', null, [
      el('span', { klasse: 'blokje', 'aria-hidden': 'true', tekst: String(i + 1) }),
      el('div', null, [el('h4', { tekst: b.kop }), el('ul', null, b.regels.map(function (t) { return el('li', { tekst: t }); }))])
    ]));
  });
  if (k.extra) ol.appendChild(el('li', null, [el('span'), el('div', null, [el('h4', { tekst: 'Ook afgesproken' }), el('ul', null, [el('li', { tekst: k.extra })])])]));
  doos.appendChild(ol);
  doos.appendChild(el('p', { klasse: 'voetregel', tekst: k.voet + ' · versie ' + cfg.meta.versie }));
}
function kiesContext(id) {
  var oud = staat;
  staat = AO.standaardStaat(id);
  staat.n = oud.n; staat.d = oud.d; staat.a = oud.a; staat.t = oud.t; staat.x = oud.x;
  bouwAlles();
}
function bouwAlles() {
  bouwContexten();
  bouwVelden();
  bouwVragen();
  toonKaart();
}

function bouwDelen() {
  $('k-print').addEventListener('click', function () { drukAf(); });
  $('k-link').addEventListener('click', function () { kopieer(basisAdres() + '#p=' + AO.codeerStaat(staat), 'Link met deze kaart'); });
  $('k-tekst').addEventListener('click', function () { kopieer(AO.kaartAlsTekst(AO.maakKaart(staat)), 'De kaart als tekst'); });
}
function leesHash() {
  var m = /[#&]p=([A-Za-z0-9_-]+)/.exec(location.hash);
  if (!m) return false;
  var gelezen = AO.decodeerStaat(m[1]);
  if (!gelezen) return false;
  staat = gelezen;
  return true;
}

/* =====================================================================
   TESTS. Draaien in het verborgen testpaneel (Ctrl+Shift+T of #test).
   ===================================================================== */
AO.tests = function (test) {
  vasteTests(test);
  test('Er zijn vijf contexten', function () { return AO.VOLGORDE.length === 5 && AO.VOLGORDE.every(function (c) { return !!REGELS[c]; }); });
  AO.VOLGORDE.forEach(function (c) {
    test(c + ': acht vragen in de vaste volgorde', function () { return REGELS[c].vragen.map(function (v) { return v.id; }).join() === AO.VRAAG_IDS.join() || REGELS[c].vragen.map(function (v) { return v.id; }).join(); });
    test(c + ': elke optie heeft een uniek id, een label en een kaarttekst', function () {
      return REGELS[c].vragen.every(function (v) {
        var ids = v.opties.map(function (o) { return o.id; });
        return ids.length >= 2 && ids.length === new Set(ids).size && v.opties.every(function (o) { return o.label && (o.tekst || o.maanden); });
      });
    });
    test(c + ': elke vraag met één keuze heeft precies één standaard', function () {
      return REGELS[c].vragen.filter(function (v) { return v.type === 'een'; }).every(function (v) { return v.opties.filter(function (o) { return o.aan; }).length === 1; });
    });
    test(c + ': de kaart heeft acht blokken en niets is leeg', function () {
      var k = AO.maakKaart(AO.standaardStaat(c));
      return k.blokken.length === 8 && k.blokken.every(function (b) { return b.kop && b.regels.length > 0 && b.regels.every(function (t) { return t && t.indexOf('{') < 0; }); });
    });
    test(c + ': de kaart zegt wanneer ze opnieuw bekeken wordt', function () {
      return AO.maakKaart(AO.standaardStaat(c)).blokken[7].regels.some(function (t) { return /opnieuw op \d+ \w+ \d{4}/.test(t); });
    });
  });
  test('Werk, gemeente en vereniging noemen de AI Act bij deepfakes; klas en gezin niet als plicht', function () {
    var ok = ['werk', 'gemeente', 'vereniging'].every(function (c) { return /AI Act/.test(AO.maakKaart(AO.standaardStaat(c)).blokken[5].regels[0]); });
    var nee = ['klas', 'gezin'].every(function (c) { return !/AI Act/.test(AO.maakKaart(AO.standaardStaat(c)).blokken[5].regels.join(' ')); });
    return ok && nee;
  });
  test('Een deellink overleeft heen en terug, ook met accenten', function () {
    var s = AO.standaardStaat('gemeente');
    s.n = 'Gemeente Geraardsbergen, dienst Burgerzaken'; s.a = 'Hélène Dubois (DPO), één mail'; s.t = 'Copilot (werkaccount)'; s.x = 'Café-afspraak: ë, ç, € en "aanhalingstekens"';
    s.k.erin = ['inwoners', 'wachtwoord']; s.k.tools = 'openbaar'; s.d = '2027-01-04';
    var terug = AO.decodeerStaat(AO.codeerStaat(s));
    return JSON.stringify(terug) === JSON.stringify(s) || JSON.stringify(terug);
  });
  test('Een kapotte link geeft geen kaart', function () { return AO.decodeerStaat('dit-is-geen-kaart') === null && AO.decodeerStaat('') === null; });
  test('Onbekende keuzes in een link vallen weg', function () {
    var s = AO.standaardStaat('klas'); s.k.tools = 'bestaatniet'; s.k.erin = ['fotos', 'hack']; s.c = 'klas';
    var t = AO.decodeerStaat(AO.codeerStaat(s));
    return t.k.tools === 'school' && t.k.erin.join() === 'fotos';
  });
  test('Een onbekende context in een link wordt geweigerd', function () { var s = AO.standaardStaat('werk'); s.c = 'kantoor'; return AO.decodeerStaat(AO.codeerStaat(s)) === null; });
  test('Te lange tekst wordt ingekort', function () {
    var s = AO.standaardStaat('werk'); s.n = new Array(500).join('x'); s.x = new Array(900).join('y');
    var t = AO.decodeerStaat(AO.codeerStaat(s));
    return t.n.length === AO.MAX.n && t.x.length === AO.MAX.x;
  });
  test('Tekst van de gebruiker komt nooit als HTML op de kaart', function () {
    var oud = staat;
    staat = AO.standaardStaat('werk'); staat.n = '<img src=x onerror=alert(1)>'; staat.a = '<b>vet</b>';
    toonKaart();
    var ok = $('kaart').querySelector('img,b') === null && $('kaart').textContent.indexOf('<b>vet</b>') >= 0;
    staat = oud; toonKaart();
    return ok;
  });
  test('Datum plus maanden: 26/11/2026 + 6 = 26/5/2027', function () { return AO.plusMaanden('2026-11-26', 6) === '2027-05-26'; });
  test('Datum plus maanden: 31/8/2026 + 6 = 28/2/2027', function () { return AO.plusMaanden('2026-08-31', 6) === '2027-02-28'; });
  test('Datum plus maanden: 30/11/2026 + 3 = 28/2/2027', function () { return AO.plusMaanden('2026-11-30', 3) === '2027-02-28'; });
  test('Zonder aanspreekpunt staat er een gewone omschrijving', function () {
    var k = AO.maakKaart(AO.standaardStaat('klas'));
    return k.blokken[6].regels[0].indexOf('de leraar') >= 0 && AO.maakKaart(AO.standaardStaat('gezin')).blokken[6].regels[0].indexOf('een ouder') >= 0;
  });
  test('Alles uitgevinkt geeft toch een volledige kaart', function () {
    var s = AO.standaardStaat('werk'); s.k.erin = []; s.k.wel = []; s.k.nooit = [];
    var k = AO.maakKaart(s);
    return k.blokken[1].regels.length === 1 && k.blokken[2].regels[0] === 'Nog niets afgesproken.';
  });
  test('De kaart als tekst bevat acht genummerde blokken', function () {
    var t = AO.kaartAlsTekst(AO.maakKaart(AO.standaardStaat('vereniging')));
    return [1, 2, 3, 4, 5, 6, 7, 8].every(function (n) { return t.indexOf('\n' + n + '. ') >= 0; });
  });
};

bouwDelen();
bouwBronnen('De afspraken die je kunt kiezen.');
bouwTransparantie('elke context doorlopen, afgedrukt en als link gedeeld. Nog geen feedback van gebruikers.');
begin(function () { leesHash(); bouwAlles(); });
