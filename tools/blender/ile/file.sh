#!/bin/sh
cd /tmp/claude-0/s/257660981116/scratchpad/n19
for a in "$@"; do set -- $a; echo "== $1 $(date +%T)"; ./fais.sh $1 $2 $3; done; echo FILE-FINIE $(date +%T)
