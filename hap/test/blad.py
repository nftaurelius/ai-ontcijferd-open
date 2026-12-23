# Zet de schermafbeeldingen van een speelbeurt naast elkaar op één blad.
import sys
from pathlib import Path
from PIL import Image
m = Path(__file__).parent.parent / "beelden"
for s, k, b in (("laptop", 2, 960), ("telefoon", 7, 330)):
    f = sorted(m.glob(f"{s}-*.png"), key=lambda p: int(p.stem.split("-")[1]))
    if not f: continue
    i = [Image.open(x).convert("RGB") for x in f]; i = [x.resize((b, round(x.height * b / x.width))) for x in i]
    h = i[0].height; r = -(-len(i) // k); u = Image.new("RGB", (k * b, r * h))
    for n, x in enumerate(i): u.paste(x, (n % k * b, n // k * h))
    u.save(m / f"blad-{s}.png")
