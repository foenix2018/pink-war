from zones.rue_base import *
CENTRE=(0,2.6,4);DMAX=78;SALE=.9;MOUILLE=.35;EXPO=.80;COUPE=1.1;VIF=1.;POSE=0
def geometrie(): return rue(True)
def lumieres(g):
    # neuf heures moins vingt : le soleil passe au-dessus du viaduc et descend toute la rue
    g['monde']('jour.hdr',1.45);soleil((1.,.80,.58),50.,vers=(-.13,.40,-.905),ang=.010)
