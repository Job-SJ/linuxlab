#!/bin/bash
set -euo pipefail

[[ -d team && $(stat -c %a team) == 2770 ]] || { echo 'Map team moet modus 2770 hebben.'; exit 1; }
echo 'De gedeelde map heeft groepstoegang en setgid.'
