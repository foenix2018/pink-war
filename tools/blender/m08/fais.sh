#!/bin/sh
cd "$(dirname "$0")"
rm -f "cuit/${1:?zone}.npz"; timeout 2400 ${PY:-python3} zone.py $1 $2 $3 2>&1 | grep --line-buffered -E "^ *[0-9.]+s |Error|line "; [ -f cuit/$1.npz ] && ${PY:-python3} emballe.py $1
