#!/bin/sh
cd /tmp/claude-0/s/257660981116/scratchpad/ci/b
export UNIE=1
export SORTIE=/home/user/pink-war/dist/assets/m19-citadelle/
timeout 2400 ./py zone.py $1 $2 $3 2>&1 | grep --line-buffered -E "^ *[0-9.]+s |Error|line "; [ -f cuit/$1.npz ] && ./py teintes.py $1 && ./py emballe.py $1
