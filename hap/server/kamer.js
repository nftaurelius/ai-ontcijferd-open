// Doorgeefluik voor "Samen spelen": één kamer per link, hoogstens zes spelers. Cloudflare Worker met een Durable Object.
// De kamer geeft berichten door en bewaart geen spelgegevens, logboek of adressen. Alleen het plaatsnummer per
// willekeurige toestelcode blijft hoogstens twee uur staan, zodat je na een haperende verbinding terug kunt.
const MAG = [/^https:\/\/(www\.)?aiontcijferd\.be$/, /^https:\/\/ai-ontcijferd[a-z0-9-]*\.vercel\.app$/];
const LOKAAL = /^(null|file:\/\/|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const PLAATSEN = 6, GROOTST = 400_000, DUUR = 2 * 3600e3;

export default {
  async fetch(vraag, env) {
    const u = new URL(vraag.url), m = u.pathname.match(/^\/kamer\/([a-z0-9]{8,16})$/), van = vraag.headers.get("Origin") || "";
    if (!m || vraag.headers.get("Upgrade") !== "websocket") return new Response("Hap", { status: 404 });
    if (!MAG.some((r) => r.test(van)) && !(env.LOKAAL === "ja" && LOKAAL.test(van))) return new Response("Niet van hier", { status: 403 });
    const huis = env.LOKAAL === "ja" ? env.KAMER : env.KAMER.jurisdiction("eu"); // kamers draaien alleen in de Europese Unie
    return huis.get(huis.idFromName(m[1])).fetch(vraag);
  },
};

export class Kamer {
  constructor(staat) { this.staat = staat; }
  leden() { return this.staat.getWebSockets().filter((w) => w.readyState === 1 && w.deserializeAttachment()); }
  async fetch(vraag) {
    const id = (new URL(vraag.url).searchParams.get("id") || "").slice(0, 24), leden = this.leden();
    // Zelfde toestel opnieuw: het krijgt zijn oude plaats terug.
    const oud = leden.find((w) => w.deserializeAttachment().id === id), bezet = new Set(leden.filter((w) => w !== oud).map((w) => w.deserializeAttachment().nr));
    let nr = oud ? oud.deserializeAttachment().nr : (await this.staat.storage.get("plaats:" + id)) ?? 0;
    if (bezet.has(nr)) { nr = 0; while (bezet.has(nr)) nr++; }
    const [klant, hier] = Object.values(new WebSocketPair());
    this.staat.acceptWebSocket(hier);
    if (nr >= PLAATSEN) { hier.send('!{"vol":1}'); hier.close(4001, "vol"); return new Response(null, { status: 101, webSocket: klant }); }
    if (oud) { oud.serializeAttachment(null); try { oud.close(4002, "elders"); } catch { /* al weg */ } }
    hier.serializeAttachment({ id, nr, n: 0, sinds: Date.now() });
    await this.staat.storage.put("plaats:" + id, nr); await this.staat.storage.setAlarm(Date.now() + DUUR);
    hier.send("!" + JSON.stringify({ nr, nrs: [...bezet] }));
    this._naar(hier, "!" + JSON.stringify({ bij: nr }));
    return new Response(null, { status: 101, webSocket: klant });
  }
  _naar(niet, tekst) { for (const w of this.leden()) if (w !== niet) try { w.send(tekst); } catch { /* al weg */ } }
  webSocketMessage(ws, bericht) {
    const a = ws.deserializeAttachment(); if (!a || typeof bericht !== "string") return;
    if (bericht.length > GROOTST) return ws.close(4003, "te groot");
    const nu = Date.now(); if (nu - a.sinds > 5000) { a.sinds = nu; a.n = 0; } if (++a.n > 250) return ws.close(4004, "te druk"); ws.serializeAttachment(a);
    // ">3|..." gaat naar één speler, al de rest naar iedereen.
    const m = /^>(\d)\|/.exec(bericht);
    if (m) { const w = this.leden().find((q) => q.deserializeAttachment().nr === +m[1]); if (w) w.send(a.nr + "|" + bericht.slice(3)); } else this._naar(ws, a.nr + "|" + bericht);
  }
  webSocketClose(ws) { const a = ws.deserializeAttachment(); if (a) { ws.serializeAttachment(null); this._naar(ws, "!" + JSON.stringify({ weg: a.nr })); } }
  webSocketError(ws) { this.webSocketClose(ws); }
  // Twee uur na de laatste nieuwe speler ruimt de kamer zichzelf op, ook de plaatsnummers.
  async alarm() { for (const w of this.staat.getWebSockets()) try { w.close(4005, "tijd om"); } catch { /* al weg */ } await this.staat.storage.deleteAll(); }
}
