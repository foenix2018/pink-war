import numpy as np
from prep import *
from kit import Kit
from zones.commun import HDR,ROT,SOL,SOLC
CENTRE=(10.5,2.2,-41.0);CIBLE=0.42
X0,X1,Z0,Z1=2.95,17.95,-35.25,-52.75
def geometrie():
    k=Kit();M=k.mat
    M('beton','8d8a82','beton',.8);M('sol','5d5a54','sol',.27);M('joint','1d1d1c','peint',.8);M('soub','3b4644','metal',.55);M('charp','47535a','metal',.5,.25);M('sombre','1f2426','metal',.55,.25);M('bois','8a6a48','peint',.6);M('jaune','c08a1c','metal',.42);M('acier','8f979a','metal',.32,.75);M('galva','9aa2a3','metal',.4,.75);M('blanc','cfccc2','metal',.45);M('ivoire','d8d5c8','metal',.4);M('rouge','8e1c16','metal',.38);M('noir','151718','peint',.55);M('cable','1a1c20','peint',.5);M('cuivre','9a6a48','metal',.35,.75);M('peinture','b48b26','peint',.6);M('bac','6d7579','metal',.5,.25);M('clair','a9a698','platre',.75);M('vert','2f6f4c','metal',.5)
    M('verre','cfe0e6','verre',.1,verre=1,o=.16)
    M('chaud','ffdcb0','lueur',em=30);M('froid','dcf0ff','lueur',em=26);M('ecran','7fb6d6','lueur',em=1.2);M('vVert','5dff9a','lueur',em=3);M('vRouge','ff5a4a','lueur',em=3)
    img={}
    for i in(162,163): img[i]=len(k.mt);k.mt.append(dict(c=[1,1,1],role='image',r=1,m=0,img=META[i]['mat']['map'],src=i))
    # reprises de l'existant (volumes et passages inchangés)
    R={159:'sol',160:None,161:None,158:'joint',164:None,165:'beton',166:'charp',167:'sombre',168:'chaud',169:'bac',170:'verre',171:'bois',172:'soub',173:'froid',174:'peinture',175:'blanc',176:'ecran',177:'noir',178:'acier',179:'sombre',180:'soub',181:'ivoire',182:'cuivre',183:'ecran'}
    P,N,U,m=charge(lambda c,q:(c[:,2]<-35.0)&(c[:,2]>-53.05)&(c[:,0]>2.6)&(c[:,0]<18.3) if R.get(q['i']) or q['i'] in img else False)
    # la cabine de préparation reçoit un enduit clair
    j=np.array([img[i] if i in img else k.T[R[i]] for i in m]);c=P.mean(1);cab=(m==165)&(c[:,0]>11.6)&(c[:,1]<4.3)&(c[:,2]<-44.2)&(c[:,2]>-52.4)&(c[:,0]<17.75);j[cab]=k.T['clair']
    # enveloppe extérieure : modélisée et éclairée avec le campus (zones/ext.py)
    n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
    g=~(((n[:,0]<-.8)&(c[:,0]<2.8))|((n[:,0]>.8)&(c[:,0]>18.1))|((n[:,1]>.5)&(c[:,1]>8.35))|((n[:,2]>.8)&(c[:,2]>-35.15)&(c[:,1]>8.3)));P,N,U,j=P[g],N[g],U[g],j[g]
    k.P.append(P);k.N.append(N);k.U.append(U);k.m.append(j)
    # --- murs : joints de panneaux préfabriqués, trous de banche
    for x,s in((X0+.012,1),(X1-.012,-1)):
        for z in np.arange(-38.0,-52,-3.5): k.boite('joint',x,4.2,z,.012,8.0,.022,0)
        for y in(3.05,6.1): k.boite('joint',x,y,-44,.012,.022,17.4,0)
        for z in np.arange(-36.6,-52,-3.5/2):
            for y in(1.75,2.55,4.0,5.2): k.cyl('joint',(x-.002*s,y,z),(x+.004*s,y,z),.024,n=12)
    # --- pont roulant : rails sur corbeaux, poutre au-dessus du banc optique
    for x,s in((3.42,1),(17.48,-1)):
        k.ipe('jaune',(x,5.35,-35.4),(x,5.35,-52.6),.26,.14,.012);k.boite('acier',x,5.5,-44,.05,.045,17.2,.006)
        for z in np.arange(-36.4,-52.6,-3.2): k.boite('charp',x-s*.24,5.16,z,.44,.1,.16,.01);k.boite('charp',x-s*.33,4.99,z,.16,.26,.12,.01,rz=s*.55)
    k.pont('jaune','sombre','acier',3.42,17.48,-40.1,5.78)
    # --- ventilation spiralée, piquages et bouches
    k.gaine('galva',(15.9,6.75,-35.6),(15.9,6.75,-52.4),.31,1.2,'acier',8.6)
    for z in(-38.4,-42.2,-49.0): k.cyl('galva',(15.9,6.75,z),(15.2,6.35,z),.16,n=20);k.cyl('acier',(15.2,6.35,z),(15.02,6.25,z),.2,.24,n=20)
    # --- chemins de câbles et descentes vers les prises
    CB=[('cable',.016),('cable',.012),('cuivre',.01),('noir',.02),('cable',.014),('noir',.012)]
    k.chemin('galva',(4.05,4.55,-35.6),(4.05,4.55,-52.4),.34,.07,CB,None);[k.boite('galva',3.5,4.53,z,1.1,.035,.05,.004) for z in np.arange(-36.2,-52.4,-1.75)]
    k.chemin('galva',(4.05,4.75,-52.3),(17.6,4.75,-52.3),.3,.07,CB[:4],None)
    for z in(-37.4,-41.2,-47.9,-50.6):
        k.tuyau('galva',[(3.9,4.52,z),(3.02,4.3,z),(3.02,1.42,z)],.014,8,.12);k.coffret('blanc','noir',2.99,1.28,z,.3,.24,.09,(1,0,0))
        for q in(-.07,.07): k.cyl('noir',(3.08,1.25,z+q),(3.1,1.25,z+q),.033,n=16);k.cyl('sombre',(3.1,1.25,z+q),(3.103,1.25,z+q),.024,n=16)
    # --- sprinklers rouges
    k.tuyau('rouge',[(12.4,.05,-35.42),(12.4,7.2,-35.42),(12.4,7.2,-52.4)],.045,14,.2)
    for z in np.arange(-37,-52,-3): k.cyl('rouge',(12.4,7.2,z),(12.4,7.02,z),.018,n=10);k.cyl('acier',(12.4,7.02,z),(12.4,6.98,z),.03,n=12);k.cyl('acier',(12.4,7.2,z-.05),(12.4,7.2,z+.05),.056,n=16)
    k.boite('rouge',12.4,1.2,-35.42,.16,.2,.16,.02);k.cyl('rouge',(12.4,1.2,-35.5),(12.4,1.2,-35.58),.09,n=20);k.cyl('acier',(12.52,1.45,-35.44),(12.52,1.45,-35.5),.05,n=20)
    # --- armoire électrique contre le mur droit, avant la cabine
    for i,z in enumerate((-37.3,-38.15,-39.0)):
        k.boite('blanc',17.72,1.08,z,.4,2.0,.82,.012);k.boite('soub',17.72,.06,z,.4,.12,.82,.004);k.boite('ivoire',17.51,1.1,z,.02,1.86,.76,.008);k.boite('noir',17.49,1.15,z+.3,.03,.22,.035,.008);k.grille('sombre','noir',17.5,.4,z-.02,.46,.22,(-1,0,0),6)
        for q in range(4): k.cyl(('vVert','vVert','vRouge','noir')[(q+i)%4],(17.5,1.78,z-.2+q*.09),(17.485,1.78,z-.2+q*.09),.014,n=12)
        k.tuyau('noir',[(17.7,2.08,z),(17.7,3.1,z),(17.86,3.3,z),(17.86,4.7,z)],.03,10,.2)
    # --- sécurité, manutention, atelier (dans l'épaisseur inaccessible des murs)
    for q in((2.96,.95,-39.3,(1,0,0)),(17.93,.95,-40.35,(-1,0,0))): k.extincteur('rouge','noir',*q)
    k.boite('noir',3.05,2.45,-49.4,.03,.75,1.25,.01);k.boite('ivoire',3.07,2.45,-49.4,.01,.68,1.18,.002)
    for x in(3.24,): 
        for y in(.35,1.0,1.65,2.25): k.boite('galva',x,y,-45.2,.42,.03,2.3,.004)
        for z in(-44.07,-46.33): 
            for a in(3.05,3.43): k.boite('galva',a,1.15,z,.035,2.3,.035,.003)
        rg=np.random.default_rng(5)
        for y in(.37,1.02,1.67):
            z=-44.2
            while z>-46.1:
                w=rg.uniform(.22,.42);h=rg.uniform(.16,.4);c=rg.choice(['soub','blanc','bois','vert','sombre','ivoire']);k.boite(str(c),x+rg.uniform(-.02,.03),y+h/2+.01,z-w/2,.33,h,w-.03,.012);k.boite('noir',x+.18,y+h*.6,z-w/2,.012,.035,.1,.004) if h>.22 else None;z-=w
    k.quad('joint',(2.9,.004,-35.1),(18,.004,-35.1),(18,.004,-52.9),(2.9,.004,-52.9))
    # caniveau technique et bandes au sol
    k.boite('sombre',10.9,.021,-41.0,.26,.012,10.6,.002)
    for z in np.arange(-35.9,-46.2,-.06): k.boite('acier',10.9,.028,z,.235,.008,.016,0)
    # enseigne « PRÉPARATION » recentrée sur son bandeau
    n=0
    for Q in k.P:
        q=(np.abs(Q[:,:,2]+44.434)<.002).all(1)&(Q[:,:,0]>13.1).all(1)&(Q[:,:,0]<16.62).all(1)&((Q[:,:,1]>3.93)&(Q[:,:,1]<3.96)|(np.abs(Q[:,:,1]-3.315)<.004)).all(1);Q[q]-=np.array([0,.1,0],Q.dtype);n+=q.sum()
    print('enseigne',n)
    return k.fin()
def observateurs(): return [(x,y,z) for x in(4.2,7.5,11,16.5) for y in(.5,1.7,4.6) for z in(-36,-39.5,-43,-46.6,-51.5)]+[(8,1.7,-33),(3,1.7,-25),(9.6,1.7,-60)]
def lumieres(g): g['monde'](HDR,1.5,ROT,SOL,6,SOLC,.03)
