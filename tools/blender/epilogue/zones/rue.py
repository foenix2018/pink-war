from zones.rue_base import *
from zones import rue_base as R
CENTRE=(0,2.6,4);DMAX=78;SALE=1.0;MOUILLE=.75;EXPO=5.0;COUPE=1.1;VIF=1.;POSE=0
def geometrie(): return rue(False)
def lumieres(g):
    g['monde']('nuit.hdr',1.0)
    for q in R.rue.lum:
        p,w,c=q[:3]
        if len(q)>3: g['projecteur'](p,(p[0],0,p[2]),w*9,c,128,.12,.75,vif=True)
        else: lampe(g,p,w,c,.25,vif=True)
