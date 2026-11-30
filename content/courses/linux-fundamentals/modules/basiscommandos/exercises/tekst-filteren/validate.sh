#!/bin/bash
set -euo pipefail

[[ -f fouten.txt ]] || { echo 'Maak het bestand fouten.txt.'; exit 1; }
diff -q fouten.txt <(printf '%s\n' 'ERROR config' 'ERROR timeout') >/dev/null || { echo 'Verwacht de twee unieke foutregels in alfabetische volgorde.'; exit 1; }
echo 'De foutregels zijn goed gefilterd.'
