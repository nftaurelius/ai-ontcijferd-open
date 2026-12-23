"""Voert de ijkproeven van het lab uit (bouwplan B50), elk in een schone oproep via de API.

Zo krijgt het model alleen de opdracht en de bijlagen: geen geheugen, geen eigen instructies, geen kennis van dit
project. Dat is stap 2 en 3 uit content/experimenten/README.md.

  python -m pipeline.ijkproeven toon                       wat er zou gebeuren, met het hoogste aantal tokens
  python -m pipeline.ijkproeven voer-uit [model] [proef]   uitvoeren (kost geld); leeg = alles

Regels
- De eerste poging telt. Bestaat er al uitvoer van deze ronde, dan slaat het script die combinatie over.
- Welke bestanden een model krijgt, staat in BIJLAGEN. Nooit een sleutel, bekijken.md of maak.py.
- Uitvoer: data/ijkronden/<ronde>/<model>/<proef>.md (privé, niet in de spiegel), zoals ze uit het model kwam.
- Beoordelen gebeurt apart: gesloten proeven met de sleutel, door iemand of iets dat de uitvoer niet maakte.
- De strip is een beeld en gaat niet langs hier: die maak je met de hand in een beeldmodel.
"""

from __future__ import annotations

import datetime as dt
import os
import sys

import yaml

from pipeline.common import CONTENT, DATA, DROOG, _log_kosten, _opnieuw, log, nu

MAX_TOKENS = 64000
MODELLEN = {
    "claude-opus-5-6": {"leverancier": "anthropic", "model": "claude-opus-5-6"},
    "gpt-6-astra": {"leverancier": "openai", "model": "gpt-6-astra"},
    "grok-4.7": {"leverancier": "xai", "model": "grok-4.7"},
}
BIJLAGEN = {
    "lindebrug": ["dossier.txt"],
    "orvisk": ["opgave.txt"],
    "festival": ["acts.csv"],
    "studie-die-niet-klopt": ["leerlingen.csv"],
    "postvak": ["postvak.txt", "regels.txt", "bestellingen.csv"],
}
MET_DE_HAND = {"strip-met-klok"}
SLEUTELS = {"anthropic": "ANTHROPIC_API_KEY", "openai": "OPENAI_API_KEY", "xai": "XAI_API_KEY"}


def proeven() -> dict[str, dict]:
    alle = yaml.safe_load((CONTENT / "experimenten" / "ijkproeven.yaml").read_text(encoding="utf-8"))["proeven"]
    return {p["id"]: p for p in alle if p.get("vastgesteld") and p["id"] not in MET_DE_HAND}


def opdracht(p: dict) -> str:
    if p["toegang"] == "open":
        return p["opdracht"].strip()
    map_ = DATA / "ijkproeven" / p["id"]
    delen = [(map_ / "opdracht.txt").read_text(encoding="utf-8").strip()]
    for naam in BIJLAGEN[p["id"]]:  # KeyError = een nieuwe gesloten proef zonder lijst: bewust stoppen
        delen.append(f"--- Bijlage: {naam} ---\n{(map_ / naam).read_text(encoding='utf-8').strip()}")
    return "\n\n".join(delen)


def roep(m: dict, tekst: str) -> tuple[str, int, int, str]:
    if DROOG:
        return "Proefdraai.", len(tekst) // 4, 10, "proefdraai"
    if m["leverancier"] == "anthropic":
        import anthropic

        def oproep():
            with anthropic.Anthropic().messages.stream(model=m["model"], max_tokens=MAX_TOKENS,
                                                       messages=[{"role": "user", "content": tekst}]) as s:
                return s.get_final_message()
        r = _opnieuw(oproep)
        return "".join(b.text for b in r.content if b.type == "text"), r.usage.input_tokens, r.usage.output_tokens, str(r.stop_reason)
    import openai

    client = openai.OpenAI() if m["leverancier"] == "openai" else openai.OpenAI(api_key=os.environ["XAI_API_KEY"], base_url="https://api.x.ai/v1")
    r = _opnieuw(lambda: client.responses.create(model=m["model"], input=tekst, max_output_tokens=MAX_TOKENS))
    return r.output_text, r.usage.input_tokens, r.usage.output_tokens, str(getattr(r, "status", ""))


def main() -> None:
    doe = sys.argv[1] if len(sys.argv) > 1 else "toon"
    if doe not in ("toon", "voer-uit"):
        sys.exit(__doc__)
    kies_m, kies_p = (sys.argv[2:4] + ["", ""])[:2]
    if (kies_m and kies_m not in MODELLEN) or (kies_p and kies_p not in proeven()):
        sys.exit(f"Onbekend model of onbekende proef. Modellen: {', '.join(MODELLEN)}. Proeven: {', '.join(proeven())}.")
    ronde = os.environ.get("IJK_RONDE") or f"{nu():%Y-%m}"
    os.environ.setdefault("AIO_KOSTEN_PAD", f"data/ijkronden/{ronde}/kosten.csv")
    werk = [(mid, m, p) for mid, m in MODELLEN.items() if kies_m in ("", mid) for p in proeven().values() if kies_p in ("", p["id"])]
    invoer = sum(len(opdracht(p)) for _, _, p in werk) // 3
    log(f"Ronde {ronde}: {len(werk)} uitvoeringen, ongeveer {invoer} tokens invoer en hoogstens {len(werk) * MAX_TOKENS} tokens uitvoer.")
    mislukt = 0
    for mid, m, p in werk:
        doel = DATA / "ijkronden" / ronde / mid / f"{p['id']}.md"
        if doe == "toon" or doel.exists():
            log(f"{'bestaat al' if doel.exists() else 'zou uitvoeren'}: {mid} · {p['id']}")
            continue
        if not DROOG and not os.environ.get(SLEUTELS[m["leverancier"]]):
            log(f"overgeslagen, geen {SLEUTELS[m['leverancier']]}: {mid} · {p['id']}")
            continue
        try:
            tekst, tin, tuit, einde = roep(m, opdracht(p))
        except Exception as fout:  # één mislukte oproep houdt de ronde niet tegen
            log(f"MISLUKT {mid} · {p['id']}: {fout.__class__.__name__}: {str(fout)[:200]}")
            mislukt += 1
            continue
        _log_kosten(f"ijkproef-{p['id']}", m, tin, tuit)
        kop = {"proef": p["id"], "model": mid, "datum": dt.date.fromisoformat(f"{nu():%Y-%m-%d}"), "tool": "API, zonder systeemprompt", "hulpmiddelen": "geen: geen internet, geen code",
               "pogingen": "1, de eerste", "max_tokens": MAX_TOKENS, "einde": einde, "tokens_in": tin, "tokens_uit": tuit}
        doel.parent.mkdir(parents=True, exist_ok=True)
        doel.write_text("---\n" + yaml.safe_dump(kop, allow_unicode=True, sort_keys=False) + "---\n" + tekst + "\n", encoding="utf-8")
        log(f"klaar: {mid} · {p['id']} ({tuit} tokens, einde: {einde})")
    if mislukt:
        sys.exit(f"{mislukt} uitvoeringen mislukt; start opnieuw, wat klaar is wordt overgeslagen.")


if __name__ == "__main__":
    main()
