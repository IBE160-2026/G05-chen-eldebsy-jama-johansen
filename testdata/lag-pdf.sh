#!/bin/sh
# Lager cv.pdf fra cv.txt i hvert testsett. Bruker macOS-verktøyet cupsfilter (ingen ekstra pakker).
# Kjør fra repo-roten: sh testdata/lag-pdf.sh
# Ikke Mac? Åpne cv.txt i Word eller LibreOffice og velg «Lagre som PDF» / «Eksporter som PDF».
set -e
cd "$(dirname "$0")"
for txt in sett-*/cv.txt; do
  pdf="${txt%.txt}.pdf"
  cupsfilter -i text/plain -m application/pdf "$txt" > "$pdf" 2>/dev/null
  echo "Laget $pdf"
done
