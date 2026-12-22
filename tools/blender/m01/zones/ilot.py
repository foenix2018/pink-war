from zones.commun import *
from zones.arbres import arbre
CENTRE=(38,2.4,-85);DMAX=40;EXPO=DEHORS;MOUILLE=1.;SALE=1.1
def loin(c): return (c[:,1]>10.5)|(c[:,2]<-103)|(c[:,0]<14.6)
def test(c,q):
    if not q['top'].startswith('Boutique') or q['i'] in(423,424): return False
    return (c[:,2]<=-76.3)|('Boutique06' not in q['chemin'] and q['i'] not in(387,388,389,447,448))|((q['i'] in(447,448))&((c[:,2]<-75.7)&((c[:,0]<21.2)|(c[:,0]>34.8))|(c[:,2]<=-76.3)))
def piece(q): return 'sas7' if 'Sas07_' in q['chemin'] else None
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(17)
    Reprise(k)(test,force={**{i:'beton' for i in(425,426,427,428,429,430)},**{i:'betonf' for i in(431,435,439,443)},422:None,365:'asph',358:'betons'},part=piece)
    # chaussée : tampons, bordures arrachées, marquage effacé
    for x,z in((22.6,-81.6),(44.4,-86.2)):
        k.cyl('sombre',(x,-.01,z),(x,.010,z),.42,n=36);k.cyl('gris',(x,0,z),(x,.013,z),.35,n=36)
        for i in range(-3,4): k.boite('sombre',x+i*.09,.0145,z,.022,.004,.5*np.sqrt(1-(i/4)**2),0)
    # l'immeuble effondré : gravats en éventail, dalles basculées, fers tordus
    eclats(k,'betons',28,-95.4,9,1.6,170,rg,.02,(.08,.55));eclats(k,'briques',30,-94.8,8,1.8,130,rg,.02,(.05,.18));eclats(k,'platre',26,-94.6,7,1.5,60,rg,.02,(.04,.16))
    for i in range(26): x=rg.uniform(19,37);z=rg.uniform(-97,-94.4);k.tuyau('rouille',[(x,.1,z),(x+rg.uniform(-.3,.3),rg.uniform(.6,1.3),z+rg.uniform(0,.5)),(x+rg.uniform(-.8,.8),rg.uniform(.7,1.9),z+rg.uniform(.3,1.1))],.010,5,.2)
    # végétation : la rue est reprise par les herbes
    for x,z,h in((19.2,-88.6,8.6),(40.6,-94.9,9.4),(50.2,-78.4,7.4),(17.8,-78.9,6.4)):
        arbre(k,x,-.05,z,h,rg,1);eclats(k,'asphs',x,z,.7,.7,16,rg,0,(.05,.18));n=260;a=rg.uniform(0,6.28,n);d=np.abs(rg.normal(0,.55,n));touffes(k,x+d*np.cos(a),z+d*np.sin(a),0,rg,(.06,.3))
    for p,u,n,L,H in(((16.42,0,-94),(0,0,1),(1,0,0),10,4.2),((16.42,0,-83),(0,0,1),(1,0,0),5.4,3.6),((52.48,0,-84.6),(0,0,1),(-1,0,0),7.6,4.),((52.48,0,-96),(0,0,1),(-1,0,0),6,3.8),((36.4,0,-76.78),(1,0,0),(0,0,-1),7,3.9),((45.6,0,-76.78),(1,0,0),(0,0,-1),6,4.1),((17,0,-76.78),(1,0,0),(0,0,-1),3.6,3.6)): lierre(k,p,u,(0,1,0),n,L,H,rg,6,(.48,.85))
    for x,z,r,h in((17.2,-92.5,.8,1.4),(17.1,-84.2,.6,1.),(51.8,-93.8,.9,1.5),(51.7,-80.4,.6,1.1),(36.2,-77.4,.5,.8),(47.6,-77.4,.6,1.),(38.8,-95.9,.9,1.6),(45.3,-96.6,.8,1.3),(23.6,-93.6,.7,1.),(33.1,-93.9,.7,1.1)): buisson(k,x,0,z,r,h,rg,24)
    n=9000;c=rg.random(n);X=np.where(c<.2,16.6+np.abs(rg.normal(0,.3,n)),np.where(c<.4,52.3-np.abs(rg.normal(0,.3,n)),rg.uniform(16.8,52.2,n)));Z=np.where(c<.4,rg.uniform(-97,-77,n),np.where(c<.62,-76.95-np.abs(rg.normal(0,.2,n)),np.where(c<.85,-96.4+rg.normal(0,1.2,n),rg.uniform(-96,-77.2,n))));q=(np.sin(X*.8+Z*.7)+np.sin(X*2.1-Z*1.1)+rg.normal(0,.45,n)>np.where(c<.85,.0,1.15))&~((X>21.3)&(X<34.7)&(Z>-77.4))&~((X>51)&(Z>-89)&(Z<-85.4));touffes(k,X[q],Z[q],0,rg,(.05,.30))
    for x,z,a,b,w in((26.4,-80.2,2.2,.9,.1),(36.8,-83.4,2.6,1.1,-.2),(46.7,-88.2,2.2,.9,.4),(23.8,-88.6,1.7,.8,.2),(48.8,-82.6,1.4,.6,0)): flaque(k,x,z,a,b,rg,.005,w)
    T=[]
    for i in range(520):
        x,z=rg.uniform(17,52),rg.uniform(-96,-77);a=rg.uniform(0,6.28);s=rg.uniform(.025,.055);u=np.array([np.cos(a),rg.uniform(-.2,.2),np.sin(a)])*s;v=np.array([-np.sin(a),rg.uniform(-.2,.2),np.cos(a)])*s*.6;p=np.array([x,.02,z]);T+=[[p-u,p+v,p+u],[p-u,p+u,p-v]]
    k.tri('fane',T,np.tile(np.array([0,1,0],'f4'),(len(T),3,1)))
    return fin(k)
def contexte():
    k=Kit();palette(k);Reprise(k)(lambda c,q:(c[:,2]>-76.3)&(c[:,1]>1) if 'Boutique06' in q['chemin'] else False);Reprise(k)(lambda c,q:(c[:,0]<62) if q['top'].startswith('Carrefour') and 'Viaduc07' in q['chemin'] else False);k.quad('beton',(21,3.7,-76.3),(35,3.7,-76.3),(35,3.7,-60),(21,3.7,-60));return fin(k)
def observateurs(): return [(x,y,z) for x in(18.5,24,30,36,42,48,51.4) for y in(.6,1.7,3.2) for z in(-78.4,-82,-87,-92)]+[(28,1.7,-74),(28,1.7,-70),(58,1.7,-87),(65,1.7,-87),(57,1.7,-80)]
def lumieres(g): jour(g)
