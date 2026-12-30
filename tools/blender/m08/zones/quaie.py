# terminal de fret, moitié est : façade HELIX, second camion, conteneurs, tours de guet
from zones.n8 import *
from zones.quaio import quais,QX
CENTRE=(72.,2.4,76.);DMAX=26;SALE=1.15;MOUILLE=.55;EXPO=4.8;COUPE=1.3;POSE=0;KVU=2
W0=((96.06,54.70,6.42,9.70),(96.10,87.97,6.71,10.04))
def helix(k,F,a,b,H,rg,portes=()):
    """façade du programme industriel : cassettes laquées, bandeaux vitrés, meneaux, socle"""
    F.e('noir',a,b,0,H,-.3,.02,0);F.e('coules',a,b,0,.9,0,.16,.02);n=max(1,round((b-a)/1.55));w=(b-a)/n
    for h0,h1,m in((.92,3.0,'laqg'),(3.0,4.1,'vit'),(4.12,6.6,'laqg'),(6.6,7.7,'vit'),(7.72,10.2,'laqn'),(10.2,11.3,'vit'),(11.32,HD,'laqn')):
        for i in range(n):
            u=a+i*w
            if m=='vit': r=rg.random();F.e('fenr' if r<.42 else 'fenw' if r<.5 else 'vitre',u+.06,u+w-.06,h0+.08,h1-.08,.0,.035,0);F.e('graph',u-.035,u+.035,h0,h1,0,.14,.008)
            else: F.e(m,u+.008,u+w-.008,h0,h1-.012,.03,.10,.012)
        if m=='vit': F.e('graph',a,b,h0-.02,h0+.07,.0,.16,.01);F.e('graph',a,b,h1-.07,h1+.02,.0,.16,.01)
    F.e('ledc',a,b,4.16,4.20,.10,.115,.002)
def geometrie():
    k=debut();rg=np.random.default_rng(82);x1=98.59;R=[(48,76,45,94.6),(76,x1,20.25,94.6),(60,x1,94.6,98.66)]
    C=[(48,98.59,55.0,55.36),(80,80.36,20.25,55.0),(71.4,71.76,55.36,94.6)];dallage(k,('hangs','hangs','hang'),decoupe(R,C),6.);[caniveau(k,*c) for c in C]
    A=Face(k,'x',44.9,1);helix(k,A,48,76,HD,rg);B=Face(k,'z',75.9,1);helix(k,B,20.25,45.1,HD,rg);A.img('s8-helix',62,5.4,6.2,1.7,.125,1.6,True);A.img('j-scelle',52.,2.0,1.8,1.42,.115,1.1);k.boite('laqn',76,HD/2,45,.24,HD,.24,.03)
    for u in(50,58,66,74): projo(A,u,4.9,620,FR,'blch')
    N=Face(k,'x',20.35,1);voile(N,76,x1,HD,(),4.4,'voils',3.6);O=Face(k,'z',98.49,-1);voile(O,20.25,98.7,HD,(),4.4,'voils',3.6,pil=None);S=Face(k,'x',98.76,-1);voile(S,60,98.6,HD,(),4.4,'voils',3.6)
    quais(k,48.,60.,rg);k.entre('coules',(59.6,0,94.62),(60.,1.38,98.7),.02);gardecorps(k,[(59.85,94.8),(59.85,97.2)],1.40)
    reseau(O,21,52,8.6,rg,n=4,d=.62);reseau(O,57.4,85.4,8.6,rg,n=4,d=.62);reseau(S,62,97,8.4,rg,n=3,d=.6);cables(N,76.5,97.8,6.2,rg)
    for u in(26,38,70,81.5): projo(O,u,5.7,620,SO,'sod')
    for u in(66,78,90): projo(S,u,5.7,620,SO,'sod')
    projo(N,84,5.2,560,FR,'blch');N.pose('rollershutter_door',92,0,.35,ech=1.3,cible=900) if 0 else None
    for u,h in((73.80,4.65),): O.e('graph',u-.16,u+.16,h-.23,h+.12,.06,.17,.01);O.e('graph',u-.05,u+.05,h-.14,h-.04,.1,.5,.008);O.e('noir',u+.21,u+.57,3.27,3.66,.08,.32,.02)
    for u,h in((72.45,4.56),): S.e('graph',u-.16,u+.16,h-.23,h+.12,.06,.17,.01);S.e('graph',u-.05,u+.05,h-.14,h-.04,.1,.5,.008);S.e('noir',u+.21,u+.57,3.27,3.66,.08,.32,.02)
    dalle_station(k,48,99,20,97.4,(26,52,72,90),rg);puits_haut(k,PUITS[1],rg)
    for x,z in PILES:
        if x>48: pile(k,x,z,HD)
    for i,w in enumerate(W0): guet(k,*w,i,rg)
    for x,z,y,h in((96.06-1.73,54.70+.85,4.83,3.09),(96.10-1.73,87.97+.83,5.09,3.09)): k.boite('graph',x-.03,y-.06,z,.08,.34,.32,.01);k.boite('graph',x-.2,y-.1,z,.42,.09,.10,.008);k.boite('noir',x-.12,h,z+.39,.24,.38,.36,.02)
    # conteneurs, camion, engins
    conteneur(k,84,88,t=assombrit(.62,(1.35,.55,.85)));conteneur(k,84,60,t=assombrit(.8));conteneur(k,81.2,87.9,2.8,math.pi/2+.03,(2.8,2.8,6.),assombrit(.9),1,'shipping-container-20ft')
    for x,z,s,i in((84,86.58,-1,0),(84,61.42,1,1)): image(k,'s8-janus',(x,1.7,z),(0,0,s),4.2,1.15,1.,.02,True)
    camion(k,64,72,math.pi);pose(k,'reefer-container-plug-rack@1',86.4,0,22.1,dims=(9.,7.6,1.9)) ;pose(k,'forklift@1',86.6,0,70.4,ry=-1.9)
    for x,z,r in((79.2,72.2,.1),(80.6,72.4,-.05),(79.3,73.7,0)): charge(k,x,z,r,rangs=2 if r==0 else 1)
    for x,z in((60.9,96.4),(62.3,96.6),(63.8,96.3),(61.6,97.7)): charge(k,x,z,rg.uniform(-.1,.1))
    bidons(k,97.3,79.4,rg,4);bidons(k,77.3,26.2,rg,3);pose(k,'container-twistlock-bin@1',77.2,0,64.2,ry=.2);pose(k,'container-twistlock-bin@1',77.2,0,65.9,ry=-.1);pose(k,'portable_generator',52.2,0,46.2,ry=.2,ech=1.5,cible=1500);pose(k,'gas-tanks@2',0,0,0) if 0 else None
    pose(k,'utility_box_02',49.4,0,45.6,cible=900,ech=1.5);A.pose('korean_fire_extinguisher_01',56.2,.0,.34,cible=900);O.pose('junction-cabinet@1',44.4,.4,.24);pose(k,'waste-bin@2',70.8,0,45.5);[pose(k,'round-concrete-bollard@1',x,0,46.6) for x in(60.4,63.6)]
    for x in(60.6,67.4): bande(k,'jaunep',x,x+.12,58,94)
    [plan(k,f's8-Q{i%4+1}',x,.004,91.8,1.9,1.0) for i,x in enumerate(QX) if x>48];zebra(k,77.8,90.2,61.7,62.0);zebra(k,77.8,90.2,86.0,86.3);cadre_sol(k,'jaunep',77.6,90.4,58.3,61.7);cadre_sol(k,'jaunep',77.6,90.4,86.3,89.7);plan(k,'s8-5t',84,.004,75.4,4.,.8)
    pluie_flaques(k,[(89,73,3.2,3.2),(84,78,2.4,1.6),(92,66,2.,1.8),(70,60,2.2,1.),(56,84,2.4,1.2),(86,44,1.8,2.4)],rg)
    [gamelle(k,x,9.6,z,HD-.9,'blch',150,FR,.42) for x,z in((56,60),(56,82),(70,82),(80,48),(88,34))];geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,1.7,z) for x in(49.5,55.,61.,68.5,76.,83.,91.5) for z in(47.5,53.5,64.,72.,80.,85.,92.5)]+[(x,1.7,z) for x in(78.,85.,96.) for z in(23.,31.,39.)]+[(94.6,8.2,87),(94.4,8.0,53.6),(96,8.2,90),(96,2,54.4),(96,4.5,54.2),(96,2,87.6),(96,4.5,87.4),(30,1.7,60),(30,1.7,85),(58,2.8,96),(69,6,66),(86,7,75),(44,1.7,72)]
def lumieres(g):
    nuit8(g,.045);a,b,c,d=PUITS[1];g['surface'](((a+b)/2,27.5,(c+d)/2),((a+b)/2,0,(c+d)/2),4200,(.62,.76,1.),12,20);lampes8(g,geometrie.lum)
