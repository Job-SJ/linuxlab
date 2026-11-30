#!/bin/bash
set -euo pipefail

[[ -f proces.pid && -f status.txt ]] || { echo 'Bewaar het proces-ID in proces.pid en de exitstatus in status.txt.'; exit 1; }
pid=$(cat proces.pid)
[[ "$pid" =~ ^[1-9][0-9]*$ ]] || { echo 'proces.pid moet een positief proces-ID bevatten.'; exit 1; }
[[ ! -d "/proc/$pid" ]] || { echo 'Het proces draait nog.'; exit 1; }
[[ $(cat status.txt) == 143 ]] || { echo 'Verwacht Bash-exitstatus 143 na SIGTERM.'; exit 1; }
echo 'De achtergrondtaak is beëindigd met SIGTERM.'
