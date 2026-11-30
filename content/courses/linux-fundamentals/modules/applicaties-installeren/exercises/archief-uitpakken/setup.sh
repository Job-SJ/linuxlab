#!/bin/bash
set -euo pipefail

mkdir -p .voorbeeld/release/config uitgepakt
printf '%s\n' 'LinuxLab demo' > .voorbeeld/release/README.txt
printf '%s\n' 'mode=demo' > .voorbeeld/release/config/lab.conf
tar -czf release.tar.gz -C .voorbeeld release
rm -r -- .voorbeeld
