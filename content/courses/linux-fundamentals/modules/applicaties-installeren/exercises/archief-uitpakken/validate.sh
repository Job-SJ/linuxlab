#!/bin/bash
set -euo pipefail

[[ -f uitgepakt/release/README.txt && -f uitgepakt/release/config/lab.conf ]] || { echo 'Pak het archief uit in uitgepakt met behoud van de mappen.'; exit 1; }
cmp -s uitgepakt/release/README.txt <(tar -xOzf release.tar.gz release/README.txt) &&
cmp -s uitgepakt/release/config/lab.conf <(tar -xOzf release.tar.gz release/config/lab.conf) || { echo 'De uitgepakte bestanden wijken af van het archief.'; exit 1; }
echo 'De distributie is correct uitgepakt.'
