#!/bin/sh
cd "$(dirname "$0")"
for a in "$@"; do set -- $a; echo "== $1 $(date +%T)"; ./fais.sh $1 $2 $3; done; echo FILE-FINIE $(date +%T)
