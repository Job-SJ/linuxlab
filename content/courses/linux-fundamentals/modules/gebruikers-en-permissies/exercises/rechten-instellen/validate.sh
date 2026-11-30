#!/bin/bash
set -euo pipefail

[[ -f vertrouwelijk.txt ]] || { echo 'Het oefenbestand ontbreekt.'; exit 1; }
[[ $(stat -c %a vertrouwelijk.txt) == 640 ]] || { echo 'Verwacht lezen en schrijven voor de eigenaar, alleen lezen voor de groep en geen rechten voor anderen.'; exit 1; }
echo 'De permissies zijn correct ingesteld op 640.'
