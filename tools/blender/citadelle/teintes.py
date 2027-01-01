# Teintes retouchées après la cuisson, sans recuire : `python teintes.py <salle> …` (fais.sh le lance avant emballe.py).
# Flaques : eau sombre mais pas noire (sol mouillé vu au travers). Brique de la Forge et de l'usine : 6b4c42.
# Caillebotis : de loin la grille devient une bande pleine, le métal doit donc rester sombre.
import json,os,sys
def teinte(n,t):
    if t['n']=='eau': t['c']=[.028,.029,.033];t['r']=.09
    elif t['n']=='brique' and n in('forge','usine'): t['c']=[.1470,.0723,.0545]
    elif t['n']=='caillebotis': t['c']=[.046,.050,.054]
    elif t['n']=='caillebotisf': t['c']=[.030,.033,.037]
for n in sys.argv[1:]:
    f=f'cuit/{n}-mt.json';t0=os.path.getmtime(f'cuit/{n}.npz');m=json.load(open(f))
    for t in m: teinte(n,t)
    json.dump(m,open(f,'w'));os.utime(f,(t0-5,t0-5))
