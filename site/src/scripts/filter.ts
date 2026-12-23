/**
 * Filters op een lijst (component FilterRij). Een kaart heeft per veld data-<veld>="a|b"; een knop kiest één waarde.
 * De keuze staat in het adres (?veld=waarde), zodat je een gefilterde lijst kunt delen en ernaar kunt linken.
 */
export function koppelFilter(kaartKiezer: string, groepKiezer = "") {
  const knoppen = [...document.querySelectorAll<HTMLButtonElement>(".filter button")];
  const kaarten = [...document.querySelectorAll<HTMLElement>(kaartKiezer)];
  const groepen = groepKiezer ? [...document.querySelectorAll<HTMLElement>(groepKiezer)] : [];
  const leeg = document.getElementById("filter-leeg");
  const staat: Record<string, string> = {};

  function pasToe() {
    const keuzes = Object.entries(staat).filter(([, waarde]) => waarde);
    for (const k of kaarten) k.hidden = !keuzes.every(([veld, waarde]) => (k.dataset[veld] ?? "").split("|").includes(waarde));
    for (const g of groepen) g.hidden = !g.querySelector(`${kaartKiezer}:not([hidden])`);
    if (leeg) leeg.hidden = kaarten.some((k) => !k.hidden);
    for (const b of knoppen) b.setAttribute("aria-pressed", String((staat[b.dataset.veld!] ?? "") === b.dataset.waarde));
    // Staat een gekozen filter in een dicht blok (via een gedeelde link), klap het dan open.
    for (const b of knoppen) if (b.dataset.waarde && b.getAttribute("aria-pressed") === "true") b.closest("details")?.setAttribute("open", "");
    const adres = new URLSearchParams(keuzes);
    history.replaceState(null, "", (keuzes.length ? `?${adres}` : location.pathname) + location.hash);
  }

  for (const b of knoppen) {
    const veld = b.dataset.veld!, waarde = b.dataset.waarde!;
    // Nog eens op een gekozen knop: de filter gaat weer uit.
    b.addEventListener("click", () => { staat[veld] = staat[veld] === waarde ? "" : waarde; pasToe(); });
    if (waarde && new URLSearchParams(location.search).get(veld) === waarde) staat[veld] = waarde;
  }
  if (Object.keys(staat).length) pasToe();
}
