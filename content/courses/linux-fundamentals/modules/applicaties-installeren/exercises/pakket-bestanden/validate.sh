#!/bin/bash
set -euo pipefail

[[ -f pakket.txt ]] && cmp -s pakket.txt <(dpkg -L bash) || { echo 'Bewaar de volledige uitvoer van dpkg -L bash in pakket.txt.'; exit 1; }
[[ -f executable.txt && $(cat executable.txt) == "$(command -v bash)" ]] || { echo 'Bewaar het door de shell gevonden pad naar bash in executable.txt.'; exit 1; }
echo 'De pakketlijst en de executable kloppen.'
