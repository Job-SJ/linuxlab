#!/bin/bash
set -euo pipefail

[[ -f bytes.txt && $(cat bytes.txt) == "$(stat -c %s data/rapport.bin)" ]] || { echo 'Schrijf de bestandsgrootte in bytes als één getal naar bytes.txt.'; exit 1; }
echo 'De bestandsgrootte klopt.'
