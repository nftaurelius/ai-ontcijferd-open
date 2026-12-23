/* Gedeelde logica zonder pagina: datums en de code in een deellink. */
var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
AO.vandaagIso = function () {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
AO.datumLeesbaar = function (iso) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? Number(m[3]) + ' ' + MAANDEN[Number(m[2]) - 1] + ' ' + m[1] : String(iso || '');
};
AO.isVerouderd = function (iso, dagen, vandaag) {
  var d = (Date.parse(vandaag) - Date.parse(iso)) / 86400000;
  return isNaN(d) || d > dagen;
};
function naarB64(tekst) {
  var bin = '';
  new TextEncoder().encode(tekst).forEach(function (b) { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function vanB64(code) {
  var bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, function (c) { return c.charCodeAt(0); }));
}
