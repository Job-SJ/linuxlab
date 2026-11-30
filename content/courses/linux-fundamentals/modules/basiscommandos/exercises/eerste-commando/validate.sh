#!/bin/bash
set -euo pipefail

[[ -d notities && -f notities/welkom.txt ]] || { echo 'Maak notities/welkom.txt in de oefenmap.'; exit 1; }
diff -q notities/welkom.txt <(printf 'Hallo Linux!\n') >/dev/null || { echo 'Het bestand moet precies één regel bevatten: Hallo Linux!'; exit 1; }
echo 'De map en het welkomstbestand zijn correct.'
