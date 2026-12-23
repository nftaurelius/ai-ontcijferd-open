// Toeval met een zaadje: dezelfde ronde kan opnieuw gespeeld en getest worden.
export function toeval(zaad) {
  let a = zaad >>> 0;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    r,
    tussen: (a, b) => a + (b - a) * r(),
    kies: (l) => l[Math.floor(r() * l.length)],
    kans: (p) => r() < p,
  };
}
