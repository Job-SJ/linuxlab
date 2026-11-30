#!/bin/bash
set -euo pipefail

[[ -f kernel.txt ]] || { echo 'Maak kernel.txt in de oefenmap.'; exit 1; }
cmp -s kernel.txt <(cat /proc/sys/kernel/osrelease) || { echo 'kernel.txt moet dezelfde inhoud hebben als /proc/sys/kernel/osrelease.'; exit 1; }
echo 'De kernelrelease is opgeslagen.'
