#!/bin/sh
cd /tmp/claude-0/s/257660981116/scratchpad/n19
rm -f cuit/$1.npz; timeout 2400 ./py zone.py $1 $2 $3 2>&1 | grep --line-buffered -E "^ *[0-9.]+s |Error|line "; [ -f cuit/$1.npz ] && ./py emballe.py $1
