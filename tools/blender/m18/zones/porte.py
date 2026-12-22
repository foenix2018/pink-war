# Porte du cœur : pièce mobile, cuite dans son logement (zone « coeur » en simple contexte)
from zones.commun import *
from zones import coeur
CENTRE=(9.6,3.5,-218.0);CIBLE=.3;PROCHE=1
def geometrie(): return coeur.geometrie(True)
def contexte(): return coeur.geometrie()
def observateurs(): return [(x,y,z) for x in(5,9.6,14) for y in(1.7,5) for z in(-219,-214,-206)]
lumieres=coeur.lumieres
