#!/bin/bash
set -euo pipefail

[[ -f logs.txt ]] || { echo 'Sla de gevonden paden op in logs.txt.'; exit 1; }
diff -q logs.txt <(find project -type f -name '*.log' | LC_ALL=C sort) >/dev/null || { echo 'Verwacht elk .log-pad op een eigen regel, alfabetisch en beginnend met project/.'; exit 1; }
echo 'Alle logbestanden zijn gevonden en gesorteerd.'
