from zones.n8 import *
CENTRE=(0,1.7,0)
def geometrie():
    k=debut();rg=np.random.default_rng(3);A=Face(k,'x',-6,1);bardage(A,-12,0,8,[(-6,3,4)]);cadre(A,-6,3,4,lum_='ledm');B=Face(k,'z',-12,1);voile(B,-6,6,8,pil=6.);C=Face(k,'x',-6,1);labo(C,0,12,8)
    dallage(k,('hang','hangs','hang'),decoupe([(-12,12,-6,6)],[(-2,-1.6,-6,6)]));caniveau(k,-2,-1.6,-6,6);charpente(k,-12,12,-6,6,8);zebra(k,-10,-4,2,2.6)
    porte8(k,'t','x',-6,-6,3,4);reseau(B,-5,5,5.2,rg);cables(B,-5,5,6,rg);gaine8(k,(-11,6,3),(11,6,3),pend=7.8);[baie(k,2+i*.64,0,-4,0,rg) for i in range(5)]
    pose(k,'forklift@1',-6,0,1,ry=.5);pose(k,'robot-arm@1',7,0,1.5);bidons(k,3,3,rg);charge(k,4.4,4);gamelle(k,0,5.4,0,7.8);gamelle(k,8,5.4,0,7.8);projo(B,2.5,3.6);A.img('j-ateliers',-9.4,4.4,3,.6,.2);camera8(B,-3,4);coffretmural(B,-1,1.2,rg);gardecorps(k,[(-1,5),(6,5)],0);geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(0,1.7,3)]
def lumieres(g): nuit8(g);lampes8(g,geometrie.lum)
