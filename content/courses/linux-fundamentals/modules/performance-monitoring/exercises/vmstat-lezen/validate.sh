#!/bin/bash
set -euo pipefail

[[ -f meting.txt ]] || { echo 'Sla de uitvoer op als meting.txt.'; exit 1; }
grep -Eq '(^|[[:space:]])in[[:space:]]+cs([[:space:]]|$)' meting.txt || { echo 'De kolomkoppen van vmstat ontbreken.'; exit 1; }
awk '/^[[:space:]]*[0-9]/ { if (NF >= 16) n++ } END { exit n == 2 ? 0 : 1 }' meting.txt || { echo 'Verwacht twee volledige meetregels.'; exit 1; }
echo 'De koppen en twee metingen zijn aanwezig.'
