# portes du Secteur Zéro : six portes à deux vantaux, pièces mobiles <id>-a et <id>-b, éclairées des deux côtés
from zones.zero import *
CENTRE=(0.,1.6,34.);DMAX=80;SALE=.6;MOUILLE=0;EXPO=3.0;COUPE=1.;POSE=0;KVU=1
P=[('gate','x',31.37,0,2.15,2.91,0,'ledz'),('energy','z',-14.12,43,3.72,3.32,0,'ledz'),('sync','z',14.12,49,3.72,3.32,0,'ledz'),('archive','x',61.12,0,4.04,3.50,0,'ledz'),('service','x',35.42,-11,2.16,2.31,0,'ledz'),('egress','x',61.12,0,3.20,2.79,14.6,'ledz')]
def geometrie():
    k=debutz()
    for n,ax,f,c,w,h,y,l in P:
        porte21(k,n,ax,f,c,w,h,y,l)
        for s in(-1,1):
            for u in(-w*.3,w*.3): lum((c+u,y+h*.92,f+s*2.2) if ax=='x' else (f+s*2.2,y+h*.92,c+u),26,FZ)
    geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [((c+u,y+1.7,f+s*d) if ax=='x' else (f+s*d,y+1.7,c+u)) for n,ax,f,c,w,h,y,l in P for s in(-1,1) for d in(1.1,3.2) for u in(-w*.35,w*.35)]
def lumieres(g): g['nuit'](.02,(.42,.52,.75));lampes8(g,geometrie.lum)
