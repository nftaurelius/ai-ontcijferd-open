import asyncio, json, sys
from playwright.async_api import async_playwright
TESTS=[("ledenlijst",["plakcheck","persoonsgegevens-in-chatbot"]),("eindtermen",["zesde-leerjaar"]),("GDPR",["werkgegevens-in-chatgpt","plakcheck","persoonsgegevens"]),
("artikel 4",["artikel-4"]),("deepfake",["nepvideo","is-dit-echt","nepnaaktbeeld"]),("nepnaaktbeeld",["nepnaaktbeeld"]),("nagemaakte stem",["stem-van-familielid"]),
("raadsleden",["briefing-raadsleden","raadsleden","tien-vragen"]),("AI Act",["ai-act"]),("phishing",["phishing"]),("afspraken school",["ai-afspraken-op-school"]),
("ouderavond",["ai-thuis"]),("kapper",["mijn-job/kapper"]),("boekhouder",["mijn-job/boekhouder"]),("wat doet AI met mijn job",["/mijn-job"]),("mijn job",["/mijn-job","wat-doet-ai-met-je-job","neemt-ai-mijn-job-over","/jobs"]),("Copilot",["bijsluiters","plakcheck","werkgegevens"]),("loopbaancheque",["wat-doet-ai-met-je-job"]),
("cyberveiligheid",["cyberveilig","cyberveiligheid","veilig-digitaal-werken"]),("valse factuur",["nieuw-rekeningnummer","oplichting-gericht-op-je-zaak","verdachte-factuur"]),("prompt schrijven",["goede-prompt"]),
("niveau",["niveaucheck"]),("barometer",["barometer"]),("les volgen",["waar-les-volgen","wegwijzer"]),("lespakket",["materiaal"]),("soevereiniteit",["digitale-soevereiniteit"]),("afhankelijkheidsscan",["afhankelijkheidsscan"]),("nextcloud",["open-alternatieven"]),("libreoffice",["open-alternatieven"]),("gewone taal",["gewone-taal"]),("leren met AI",["leren-met-ai","leer-ik-nog-iets","studeren-met-ai"]),("jobs verdwijnen door AI",["ai-en-werk","neemt-ai-mijn-job","wat-doet-ai-met-je-job","mijn-job"]),("claimcheck",["claimcheck"]),("cijfers AI Vlaanderen",["ai-in-vlaanderen","pers"]),("AI-week",["ai-week"]),("overhoren",["laat-ai-je-overhoren"]),("open source",["jargon/open-source"]),("weg van Microsoft",["moeten-we-weg"])]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path=__import__("os").environ.get("CHROME","/usr/bin/google-chrome"))
    pg=await b.new_page()
    ok=0
    for q,verwacht in TESTS:
      await pg.goto("http://localhost:4321/zoeken?q="+q)
      await pg.wait_for_function("document.querySelector('[data-zoekstand]').textContent && !document.querySelector('[data-zoekstand]').textContent.startsWith('Even')", timeout=15000)
      hrefs=await pg.eval_on_selector_all("[data-zoekresultaten] li a","els=>els.map(e=>e.getAttribute('href'))")
      top=hrefs[:3]; hit=any(any(v in h for v in verwacht) for h in top)
      ok+=hit
      print(("OK  " if hit else "MIS ")+q.ljust(18),top)
    print(f"{ok} van {len(TESTS)}")
    await b.close()
asyncio.run(main())
