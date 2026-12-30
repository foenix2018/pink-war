# ateliers JANUS, moitié est : fin de ligne, rampe, sas de maintenance, portique
from zones.n8 import *
from zones.atelo import moitie,HA
CENTRE=(-28.,2.6,40.);DMAX=28;SALE=1.05;MOUILLE=.15;EXPO=6.11;COUPE=1.3;POSE=0;KVU=2
def sas8(k,rg,s):
    """moitié du sas (s=-1 côté ateliers, 1 côté centre) : portiques, caisson, bandes"""
    x=-5+s*3.85;D=[(-9.1,-5.3),(-4.7,-.9)][s>0]
    for z in(16.7,23.3): k.boite('graph',D[0]+.25 if s<0 else D[1]-.25,2.75,z,.46,5.5,.42,.03);[k.boite('jaunep' if j%2 else 'noir',D[0]+.25 if s<0 else D[1]-.25,.3+j*.28,z,.47,.28,.43,.03) for j in range(6)]
    k.entre('graph',(D[0],5.5,16.48),(D[1],5.94,23.52),.03);F=Face(k,'z',D[0] if s<0 else D[1],s);F.e('noir',16.9,23.1,4.78,5.46,-.3,.0,.02);F.img('j-sas',20,5.12,3.2,.60,.012,1.5);k.boite('tubw',(D[0]+D[1])/2,5.46,20,.16,.05,4.6,.01);lum(((D[0]+D[1])/2,5.3,20),110,WA);k.boite('ledr' if s<0 else 'ledg',D[0]+.02 if s<0 else D[1]-.02,5.72,20,.03,.08,3.0,.004)
def geometrie():
    k=debut();rg=np.random.default_rng(84);N,S=moitie(k,-50,-5,rg);E=Face(k,'z',-5.15,-1);bardage(E,10,70,HA,[(20,6,5),(60,6,5)],6.,'bacs',1.4);cadre(E,20,6,5,.42,'graph',lum_='ledm');cadre(E,60,6,5,.42,'graph',lum_='ledm');E.img('j-quai',60,6.6,6.4,1.24,.5,1.4);sas8(k,rg,-1)
    for u in(33,48.5): projo(E,u,5.,430,FR,'blch',d=.85)
    reseau(E,26,54,8.6,rg,n=4,d=.9);coffretmural(E,28.4,.5,rg,'junction-cabinet@1');E.e('graph',23.62,24.38,1.0,1.75,.10,.30,.02) ;E.pose('korean_fire_extinguisher_01',30.2,0,.36,cible=900)
    # rampe : tablier, limons, garde-corps, butées
    y=lambda z:5*(58-z)/16;n=16
    for i in range(n):
        a,b=58-16*i/n,58-16*(i+1)/n;k.quad('larm',(-23.9,y(a),a),(-18.1,y(a),a),(-18.1,y(b),b),(-23.9,y(b),b));k.quad('larms',(-23.9,y(a)-.14 if i else 0,a),(-23.9,y(b)-.14,b),(-18.1,y(b)-.14,b),(-18.1,y(a)-.14 if i else 0,a))
        if i%2==0: k.boite('jaunep',-21,y(a)+.006,a-.06,5.7,.012,.05,0)
    for x in(-23.94,-18.06):
        k.quad('graph',(x,0,58),(x,y(58)+.12,58),(x,5.12,42),(x,4.68,42));k.quad('graph',(x,4.68,42),(x,5.12,42),(x,.12,58),(x,0,58));gardecorps(k,[(x,.02,58.),(x,5.,42.)],0)
        for z in(46,50,54): k.boite('graph',x,y(z)/2,z,.18,y(z)-.1,.18,.01);k.boite('coules',x,.08,z,.4,.16,.4,.02)
    zebra(k,-23.9,-18.1,58.05,58.5);pose(k,'forklift@1',-30,0,28,ry=0.);[charge(k,x,z,r,rangs=q) for x,z,r,q in((-34.4,33.2,0,1),(-15.2,33.0,.05,2),(-13.8,33.1,0,1),(-14.4,65.4,.1,1),(-41.4,48.6-2.2,0,1),(-9.2,42.6,0,2),(-9.2,44.1,.03,1))]
    # fin de ligne : robots finis dans leurs berceaux
    for i,x in enumerate((-31.,-26.4,-21.8,-17.2)): 
        for z,s in((12.2,1),(67.8,-1)):
            if s<0 and i==3: continue
            k.boite('graph',x,.08,z,2.6,.16,2.2,.02);cadre_sol(k,'jaunep',x-1.3,x+1.3,z-1.1,z+1.1,.08,.163);[k.boite('graph',x+q,1.5,z-s*.95,.12,2.9,.12,.01) for q in(-1.2,1.2)];k.boite('graph',x,2.95,z-s*.95,2.52,.14,.16,.01);k.boite('ledm' if i%2 else 'ledc',x,2.86,z-s*.86,2.0,.03,.02,.003);corps_robot(k,x,z,.16,0 if s>0 else math.pi,0);lum((x,2.8,z+s*.1),22,MA if i%2 else CY,120)
    k.quad('dal',(-41,5.01,41.2),(-39,5.01,41.2),(-39,5.01,38.),(-41,5.01,38.)) if 0 else None;pose(k,'metal_office_desk',-40,5.,37.1,ry=0,cible=1500);pose(k,'desktop-monitor@2',-39.6,5.78,36.9);k.boite('graph',-41.4,6.6,36.3,1.6,1.1,.06,.02);image(k,'j-plan',(-41.4,6.6,36.34),(0,0,1),1.45,.94,1.2,.003);reglette8(k,-40.4,7.4,36.6,1.4,'x','tubw',HA-1.4,30,WA)
    bidons(k,-7.2,52.4,rg,3);pose(k,'old_military_compressor',-12.6,0,11.8,ry=1.6,cible=2200);pose(k,'portable_welding_cart',-44.6,0,31.9,ry=.4,cible=1800);pose(k,'tool_cart',-33.6,0,22.8,ry=1.,cible=1500)
    k.boite('noir',-5.3,1.38,24,.10,.5,.45,.02);[gamelle(k,x,7.6,z,HA-1.4,'blch',170,FR,.45) for x,z in((-42,32),(-28,32),(-12,30),(-12,50),(-30,48),(-12,60))];geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,1.7,z) for x in(-47.,-39.,-31.,-25.5,-15.,-8.) for z in(12.6,20.,31.,45.,51.,65.)]+[(-46,6.7,39),(-32,6.7,39),(-21,6.7,39),(-21,4.2,50),(-60,1.7,32),(-60,6.7,39),(-60,1.7,50),(-2,1.7,20),(1,1.7,60)]
def lumieres(g): nuit8(g,.012);lampes8(g,geometrie.lum)
