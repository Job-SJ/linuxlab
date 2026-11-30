#!/bin/bash
set -euo pipefail

mkdir -p data
head -c 1536 /dev/zero > data/rapport.bin
head -c 640 /dev/zero > data/extra.bin
