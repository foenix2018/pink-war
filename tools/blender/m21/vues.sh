#!/bin/sh
# vues.sh zone sortie "vue" … : une vue par processus, dossier séparé
cd "$(dirname "$0")"; z=$1; o=$2; shift 2; ./py apercu.py vu/$o.jpg $z "$@" 2>&1 | tail -1
