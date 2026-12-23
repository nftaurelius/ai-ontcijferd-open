#!/bin/sh
# Bewaart bestanden op main vanuit een workflow. Gebruik: sh .github/bewaar.sh [--vercel] "<boodschap>" <pad>...
# Verandert er niets, dan gebeurt er niets. Pushte een andere workflow net iets, dan probeert dit het opnieuw.
# --vercel: commit als Duncan, want Vercel bouwt alleen zijn commits.
if [ "$1" = "--vercel" ]; then
  shift; naam="nftaurelius"; mail="129065880+nftaurelius@users.noreply.github.com"
else
  naam="ai-ontcijferd-bot"; mail="actions@users.noreply.github.com"
fi
boodschap="$1"; shift
git config user.name "$naam"
git config user.email "$mail"
for pad in "$@"; do [ ! -e "$pad" ] || git add "$pad"; done
git diff --cached --quiet && exit 0
git commit -m "$boodschap" || exit 1
for poging in 1 2 3 4; do
  git pull --rebase --autostash origin main && git push origin HEAD:main && exit 0
  git rebase --abort 2>/dev/null
  [ $poging = 4 ] || sleep $((poging * 20)) # GitHub hapert soms even (25/11)
done
exit 1
