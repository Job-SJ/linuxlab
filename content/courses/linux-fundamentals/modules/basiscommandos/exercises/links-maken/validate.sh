#!/bin/bash
set -euo pipefail

[[ -L sym.txt && $(readlink sym.txt) == bron.txt ]] || { echo 'sym.txt moet een symbolische link naar het relatieve pad bron.txt zijn.'; exit 1; }
[[ -f hard.txt && ! -L hard.txt && bron.txt -ef hard.txt ]] || { echo 'hard.txt moet dezelfde inode hebben als bron.txt.'; exit 1; }
echo 'Beide links zijn correct.'
