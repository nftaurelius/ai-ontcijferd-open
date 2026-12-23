/* Gedeeld door de tools: elementen maken, kopiëren, afdrukken, bronnen, testpaneel, hoogte van het kader. */
var cfg = JSON.parse(document.getElementById('ao-config').textContent);
var ingesloten = window.self !== window.top || /[?&]embed=1\b/.test(location.search);
if (ingesloten) document.documentElement.classList.add('ingesloten');

function $(id) { return document.getElementById(id); }
function el(tag, attrs, kinderen) {
  var n = document.createElement(tag);
  Object.keys(attrs || {}).forEach(function (k) {
    var v = attrs[k];
    if (v == null || v === false) return;
    if (k === 'tekst') n.textContent = v;
    else if (k === 'klasse') n.className = v;
    else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  });
  (kinderen || []).forEach(function (c) { if (c != null) n.append(c); });
  return n;
}
function leeg(n) { n.replaceChildren(); }
function lijst(tag, teksten) { return el(tag, null, teksten.map(function (t) { return el('li', { tekst: t }); })); }
function link(l) { return el('a', { href: l.url, target: '_top', rel: 'noopener', tekst: l.naam }); }
function bronLink(url, tekst) { return url ? el('a', { href: url, target: '_blank', rel: 'noopener', tekst: tekst }) : tekst; }
function rijTabel(t, kop, rijen) {
  leeg(t);
  t.append(
    el('thead', null, [el('tr', null, kop.map(function (k) { return el('th', { scope: 'col', tekst: k }); }))]),
    el('tbody', null, rijen.map(function (r) { return el('tr', null, r.map(function (c) { return el('td', { tekst: c }); })); }))
  );
}
function basisAdres() { return cfg.meta.canonicalUrl || (location.origin + location.pathname); }

function kopieer(tekst, wat) {
  var uit = $('uitvoer'), vak = el('textarea', { readonly: true, 'aria-label': wat });
  uit.hidden = false;
  vak.value = tekst;
  uit.replaceChildren(el('p', { tekst: wat + ':' }), vak);
  function gelukt() { $('kopie-live').textContent = wat + ' gekopieerd.'; uit.append(el('p', { klasse: 'klein', tekst: 'Gekopieerd naar je klembord.' })); }
  function mislukt() { vak.focus(); vak.select(); $('kopie-live').textContent = 'Selecteer de tekst en kopieer hem zelf.'; }
  if (navigator.clipboard) navigator.clipboard.writeText(tekst).then(gelukt, mislukt); else mislukt();
}
/* Op een telefoon wacht print() niet: de klasse blijft staan tot het afdrukken klaar is of de lezer verder werkt. */
function drukAf(klasse, na) {
  function klaar() {
    window.removeEventListener('afterprint', klaar);
    window.removeEventListener('pointerdown', klaar);
    if (klasse) document.body.classList.remove(klasse);
    if (na) na();
  }
  if (klasse) document.body.classList.add(klasse);
  window.addEventListener('afterprint', klaar);
  window.addEventListener('pointerdown', klaar);
  window.print();
}

/* Bronnen en transparantie, voor de tools met feiten en redactionele keuzes ("regels") in config.json. */
function standLabel(x, dagen) {
  var goed = x.status === 'gecontroleerd', oud = goed && dagen && AO.isVerouderd(x.laatstGecontroleerd, dagen, AO.vandaagIso());
  return el('span', { klasse: goed && !oud ? 'label vol' : 'label', tekst: !goed ? 'Te controleren' : oud ? 'Verouderd' : 'Nagekeken' });
}
function doorTekst(x) {
  return x.status !== 'gecontroleerd' ? '' : { model: ' door het AI-model, in de bron zelf', eindredacteur: ' door de eindredacteur' }[x.gecontroleerdDoor] || '';
}
function bouwBronnen(wat) {
  var r = cfg.regels;
  $('bron-inhoud').replaceChildren.apply($('bron-inhoud'), cfg.feiten.map(function (f) {
    var uitleg = [bronLink(f.url, f.bron), ' · nagekeken op ' + AO.datumLeesbaar(f.laatstGecontroleerd) + doorTekst(f)];
    (f.meerBronnen || []).forEach(function (b, i) { uitleg.push(i ? ' · ' : ' · zie ook: ', bronLink(b.url, b.naam)); });
    return el('div', { klasse: 'bron' }, [el('p', null, [standLabel(f, cfg.meta.houdbaarheidDagen.feiten), f.wat]), el('p', { klasse: 'klein' }, uitleg)]);
  }).concat(el('div', { klasse: 'bron' }, [el('p', null, [standLabel(r), wat + ' ' + r.uitleg +
    (r.nagekekenDoorEindredacteurOp ? ' Nagekeken door de eindredacteur op ' + AO.datumLeesbaar(r.nagekekenDoorEindredacteurOp) + '.' : ' De eindredacteur heeft ze nog niet nagekeken.')])])));
}
function bouwTransparantie(getest) {
  var red = cfg.redactie, stand = 'ersie ' + cfg.meta.versie + ' · bijgewerkt op ' + AO.datumLeesbaar(cfg.meta.configBijgewerktOp);
  $('trans-inhoud').replaceChildren(
    el('p', { tekst: 'Deze tool is ontworpen en geschreven door een AI-model, ' + red.gebouwdMet + ', op ' + AO.datumLeesbaar(red.gebouwdOp) + ', in opdracht van de eindredacteur van AI Ontcijferd, ' + red.eindredacteur + '. ' +
      (red.nagekekenDoorEindredacteurOp ? 'Hij keek deze versie na op ' + AO.datumLeesbaar(red.nagekekenDoorEindredacteurOp) + '.' : 'Hij heeft deze versie nog niet nagekeken.') }),
    el('p', { tekst: 'Getest door de redactie: ' + getest + ' De tool doet geen enkel netwerkverzoek: een beveiligingsinstelling in de pagina blokkeert elke verbinding naar buiten.' })
  );
  $('stand').textContent = 'V' + stand + ' · CC BY 4.0';
  $('voet-tekst').textContent = 'AI Ontcijferd · aiontcijferd.be · CC BY 4.0 · v' + stand + ' · geen juridisch advies';
}

/* Testpaneel (Ctrl+Shift+T, Alt+Shift+T of #test). Een test slaagt als hij true teruggeeft. */
function vasteTests(test) {
  test('De configuratie heeft een versie, een datum en een geldige status voor de regels', function () {
    return !!cfg.meta.versie && /^\d{4}-\d{2}-\d{2}$/.test(cfg.meta.configBijgewerktOp) && cfg.meta.toegestaneStatussen.includes(cfg.regels.status);
  });
  test('Elk feit heeft een bron, url, datum en geldige status', function () {
    return cfg.feiten.every(function (f) {
      return f.bron && /^https:\/\//.test(f.url) && /^\d{4}-\d{2}-\d{2}$/.test(f.laatstGecontroleerd) && cfg.meta.toegestaneStatussen.includes(f.status) &&
        (f.status !== 'gecontroleerd' || cfg.meta.toegestaneControleurs.includes(f.gecontroleerdDoor));
    });
  });
  test('De pagina laadt niets van buiten', function () {
    return /default-src 'none'/.test(document.querySelector('meta[http-equiv="Content-Security-Policy"]').content) &&
      !document.querySelector('script[src],link[rel="stylesheet"],img[src^="http"]');
  });
}
function draaiTests() {
  var uit = [], goed = 0;
  AO.tests(function (naam, fn) {
    var r;
    try { r = fn(); } catch (f) { r = f.message; }
    if (r === true) goed++;
    uit.push(el('li', null, [el('span', { klasse: r === true ? 'ok' : 'fout', tekst: r === true ? 'OK ' : 'FOUT ' }), naam + (r === true ? '' : ' (' + r + ')')]));
  });
  $('test-uit').replaceChildren(el('p', null, [el('strong', { tekst: goed + ' van ' + uit.length + ' tests geslaagd' })]), el('ul', { klasse: 'testlijst' }, uit));
}
var focusVoorTest = null;
function wisselTestpaneel(open) {
  $('testpaneel').hidden = !open;
  if (open) { focusVoorTest = document.activeElement; draaiTests(); $('h-test').focus(); }
  else if (focusVoorTest) focusVoorTest.focus();
}

/* De pagina eromheen vraagt de hoogte als ze klaar is om te luisteren; daarnaast melden we elke wijziging. */
function meldHoogte() {
  if (window.parent !== window) window.parent.postMessage({ type: 'ao-' + TOOL.slug + '-hoogte', hoogte: document.body.scrollHeight }, '*');
}
/* Als laatste aanroepen. `pasHash` leest een deellink uit het adres en tekent de pagina opnieuw. */
function begin(pasHash) {
  function bijHash() { if (/(^#|&)test\b/.test(location.hash)) wisselTestpaneel(true); else pasHash(); }
  $('insluit-code').textContent = TOOL.insluit;
  $('k-test-opnieuw').addEventListener('click', draaiTests);
  $('k-test-sluit').addEventListener('click', function () { wisselTestpaneel(false); });
  document.addEventListener('keydown', function (e) {
    var toets = (e.key || '').toLowerCase(), dicht = $('testpaneel').hidden;
    if ((e.ctrlKey || e.metaKey || e.altKey) && e.shiftKey && toets === 't') { e.preventDefault(); wisselTestpaneel(dicht); }
    if (toets === 'escape' && !dicht) wisselTestpaneel(false);
  });
  window.addEventListener('hashchange', bijHash);
  bijHash();
  window.addEventListener('message', function (e) { if (e.data && e.data.type === 'ao-hoogte-vraag') meldHoogte(); });
  new ResizeObserver(meldHoogte).observe(document.body);
}
