#!/bin/bash
set -euo pipefail

expected=$(awk '/^MemTotal:/ { print $2 }' /proc/meminfo)
[[ -f geheugen-kib.txt && $(cat geheugen-kib.txt) == "$expected" ]] || { echo 'Bewaar alleen de numerieke waarde van MemTotal in geheugen-kib.txt.'; exit 1; }
echo "Het geheugenrapport klopt: $expected KiB."
