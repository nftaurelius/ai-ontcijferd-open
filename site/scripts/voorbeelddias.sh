#!/bin/sh
# Maakt per lespakket een kleine afbeelding van een voorbeelddia (bouwplan B58), voor /materiaal.
# We nemen dia 3: de titeldia zegt weinig over hoe het pakket eruitziet.
# Gebruik vanuit site/: sh scripts/voorbeelddias.sh. Nodig: pdftoppm (poppler) en LibreOffice.
# Heeft een pakket een presentatie als pdf, dan wordt die gebruikt; anders zet LibreOffice de pptx om.
# Draai dit opnieuw als een presentatie verandert.
set -e
UIT=public/materiaal-voorbeeld
TMP=$(mktemp -d)
mkdir -p "$UIT"
for map in ../content/materiaal/*/; do
  slug=$(basename "$map")
  pdf=$(find "$map/bestanden" -iname "*presentatie*.pdf" 2>/dev/null | head -1)
  if [ -z "$pdf" ]; then
    pptx=$(find "$map/bestanden" -iname "*presentatie*.pptx" 2>/dev/null | head -1)
    [ -z "$pptx" ] && continue
    soffice --headless --convert-to pdf --outdir "$TMP/$slug" "$pptx" >/dev/null 2>&1
    pdf=$(find "$TMP/$slug" -name "*.pdf" | head -1)
  fi
  [ -z "$pdf" ] && continue
  n=$(pdfinfo "$pdf" | awk '/^Pages:/{print $2}')
  dia=3; [ "$n" -lt 3 ] && dia=$n
  pdftoppm -f $dia -l $dia -png -scale-to-x 480 -scale-to-y -1 "$pdf" "$TMP/$slug-dia"
  mv "$TMP/$slug-dia"-*.png "$UIT/$slug.png"
  echo "$UIT/$slug.png"
done
rm -rf "$TMP"
