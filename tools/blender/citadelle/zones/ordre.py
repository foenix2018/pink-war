# 12 · Salle d'ORDRE : nef de béton noir, six fermes croisées, allée d'acier, optique centrale rouge et couronne du projecteur.
from zones.citadelle import *
Y=46.89;ZC=-344.7;X0,X1=360.42,398.9;W=13.79;CENTRE=(379.,Y+2.,ZC);DMAX=24;SALE=.9;EXPO=5.4;MOUILLE=.55;POSE=0;KVU=2;COUPE=1.1;PLAN=(.08,.9)
RIBS=(361.2,367.75,374.58,381.42,388.26,395);HT=21.4;GX=354.43
def geometrie():
    k=K();rg=np.random.default_rng(1912);k.mob=[]
    k.boite('solc',(X0+X1)/2,Y-.12,ZC,X1-X0+1.4,.24,2*W+1,0)
    for x in np.arange(X0+3.98,X1,3.98): k.boite('joint',x,Y+.0015,ZC,.03,.003,2*W,0)
    for s in(-1,1):
        for q in(5.24,8.27,11.3): k.boite('joint',(X0+X1)/2,Y+.0015,ZC+s*q,X1-X0,.003,.03,0)
        k.boite('acier',(X0+X1)/2,Y+.006,ZC+s*2.32,X1-X0-.4,.012,.09,.002);k.boite('roses',(X0+394)/2,Y+.010,ZC+s*2.42,394-X0-1.5,.006,.022,0);grillage(k,X0+1,X1-1,ZC+s*11.3-.25,ZC+s*11.3+.25,Y+.012,'caillebotisf')
    for i in range(12): x=X0+(i+.5)*(393.9-X0)/12;L=(393.9-X0)/12;[k.boite('larmee' if (i+j)%4 else 'larmeem',x,Y+.003,ZC-1.5+j*1.5,L-.02,.006,1.48,.001) for j in range(3)]
    flaque(k,370,ZC+7,2.2,1.4,rg,Y+.004);flaque(k,384,ZC-6.4,2.8,1.6,rg,Y+.004)
    # ------- murs latéraux : voile banché, orgue de serveurs, corniche technique
    for s in(-1,1):
        z=ZC+s*(W+.02);mur(k,'betonf','z',z if s>0 else z-.6,.6,X0-1.2,X1+1.2,Y-.2,Y+HT+1,[],col=False)
        for h in(10.6,13.7,16.8,19.9): k.boite('joint',(X0+X1)/2,Y+h,z-s*.005,X1-X0,.05,.01,0)
        for i,(a,b) in enumerate(zip(RIBS,RIBS[1:])):
            c=(a+b)/2;f=z-s*.02;k.boite('ferc',c,Y+.55,f-s*.55,4.7,1.1,1.1,.04);k.boite('noir',c,Y+4.9,f-s*.10,4.7,7.4,.2,.02)
            for j in range(6):
                u=c-1.95+j*.78;k.boite('gris' if (i+j)%4==0 else 'ferc',u,Y+4.8,f-s*.42,.68,7.2-.35*abs(j-2.5),.62,.03,2)
                for q in range(9): k.boite('fer',u,Y+1.7+q*.62,f-s*.74,.52,.40,.03,.004);k.boite(('rouges','roses','ambre','rouges')[int(rg.integers(4))],u-.16+.32*rg.random(),Y+1.96+q*.62,f-s*.765,.10,.022,.012,0)
            k.boite('ferc',c,Y+8.75,f-s*.6,5.0,.35,1.3,.03);[k.tuyau(('cable','noir','cable')[j],[(c-1.5+j*1.5,Y+8.9,f-s*.5),(c-1.5+j*1.5,Y+10.2,f-s*.6),(c-1.2+j*1.5,Y+12.6,f-s*.25),(c-1.2+j*1.5,Y+20.8,f-s*.2)],.10,8,.6,4) for j in range(3)]
            for t in(-1,1): k.cyl('fer',(c+t*2.4,Y+12.1,f),(c+t*2.4,Y+12.1,f-s*.02),.05,n=10)
        conduite(k,[(X0+.2,Y+9.5,z-s*1.1),(X1-.2,Y+9.5,z-s*1.1)],.24,'gris',3.4,n=16);k.chemin('galva',(X0+.2,Y+9.0,z-s*1.6),(X1-.2,Y+9.0,z-s*1.6),.5,.1,[('cable',.05),('rouge',.03),('noir',.045)])
    # ------- fermes : pied blindé, montant, jambe de force, couronne
    P=[(12.75,0),(12.7,6.),(11.5,9.6),(8.9,14.8),(6.4,18.2),(4.2,19.2),(0,19.4)]
    for i,x in enumerate(RIBS):
        for s in(-1,1):
            for (a,h),(b,g_) in zip(P,P[1:]): k.profil('betonc',[(-.60,-.62),(.60,-.62),(.60,.62),(-.60,.62)],(x,Y+h,ZC+s*a),(x,Y+g_,ZC+s*b),haut=(1,0,0));k.profil('ferc',[(-.24,-.70),(.24,-.70),(.24,.70),(-.24,.70)],(x,Y+h,ZC+s*a),(x,Y+g_,ZC+s*b),haut=(1,0,0))
            k.boite('ferc',x,Y+.7,ZC+s*12.72,1.5,1.4,1.9,.06,2);k.boite('betonc',x,Y+.12,ZC+s*12.72,1.7,.24,2.1,.03);[k.cyl('acier',(x+t*.55,Y+.24,ZC+s*11.72),(x+t*.55,Y+.42,ZC+s*11.72),.07,n=6) for t in(-1,1)];[k.boite('fer',x,Y+h,ZC+s*12.72,1.36,.16,1.42,.02) for h in(2.4,3.9,5.4)];k.boite('rouges' if i%2 else 'froid',x-.62,Y+4.6,ZC+s*12.02,.04,1.7,.08,.004);k.boite('rouges' if i%2 else 'froid',x,Y+4.6,ZC+s*12.02,.08,1.7,.04,.004)
        k.boite('ferc',x,Y+18.6,ZC,1.3,.9,2.2,.05);k.cyl('ferc',(x,Y+18.2,ZC),(x,Y+16.9,ZC),.10,n=12)
    for s in(-1,1): k.ipe('ferc',(X0+.1,Y+18.6,ZC+s*6.),(X1-.1,Y+18.6,ZC+s*6.),.5,.24,.024);k.ipe('ferc',(X0+.1,Y+14.,ZC+s*9.2),(X1-.1,Y+14.,ZC+s*9.2),.4,.2,.02)
    k.boite('betonf',(X0+X1)/2,Y+HT+.2,ZC,X1-X0+2,.5,2*W+1,0);k.gaine('galva',(X0+.5,Y+20.2,ZC-3.2),(X1-3,Y+20.2,ZC-3.2),.5,1.5);k.gaine('galva',(X0+.5,Y+20.2,ZC+3.2),(X1-3,Y+20.2,ZC+3.2),.5,1.5)
    # ------- mur d'entrée, sas
    for s in(-1,1): a,b=sorted((ZC+s*4.09,ZC+s*(W+.7)));k.boite('betonf',359.82,Y+HT/2,(a+b)/2,1.2,HT+.4,b-a,0);k.boite('ferc',359.82,Y+3.7,ZC+s*4.0,1.7,7.4,.44,.04);k.boite('rouges',360.69,Y+3.6,ZC+s*3.95,.03,5.6,.05,.004)
    k.boite('betonf',359.82,Y+(7.3+HT)/2+.1,ZC,1.2,HT-7.3+.2,8.4,0);k.boite('ferc',359.82,Y+7.55,ZC,1.7,.5,8.4,.05);k.boite('ordre',360.69,Y+7.56,ZC,.02,.32,5.,.004);k.image('obeir',(360.44,Y+11.8,ZC),(0,0,-8.4),(0,2.9,0),.5)
    a,b=354.75,359.3;k.boite('solf',(353.2+b)/2,Y-.1,ZC,b-353.2,.2,8.2,0);k.boite('betonf',(a+b)/2,Y+7.45,ZC,b-a,.34,8.4,0)
    for s in(-1,1): k.boite('betonf',(353.4+b)/2,Y+3.6,ZC+s*4.18,b-353.4,7.4,.6,0);k.boite('ferc',(a+b)/2,Y+2.3,ZC+s*3.84,b-a-.2,2.6,.10,.02);[k.boite('gris',a+.8+j*1.5,Y+2.3,ZC+s*3.77,1.3,2.2,.06,.02) for j in range(3)];k.boite('rouges',(a+b)/2,Y+3.75,ZC+s*3.80,b-a-.4,.05,.03,.004);conduite(k,[(a,Y+5.8,ZC+s*3.6),(b,Y+5.8,ZC+s*3.6)],.16,'gris',2.,n=14);k.boite('ferc',GX,Y+3.7,ZC+s*4.02,.9,7.5,.40,.04);k.boite('jauneu',GX-.46,Y+1.4,ZC+s*3.98,.012,2.8,.28,.002)
    for x in(355.8,358.1): reglette(k,x,Y+7.1,ZC,2.4,'z','froid',None);k.lum.append(('spot',(x,Y+6.9,ZC),(x,Y,ZC),120,(.80,.88,1.),130,False))
    bandes(k,GX-.35,GX+.35,ZC-3.8,ZC+3.8,Y+.004,axe='x')
    M=('gris','ferc','jauneu','noir','ordre','rouges','acier');piece(k,M,'herse');q=lambda m:m+'@herse';k.boite(q('ferc'),GX,Y+3.5,ZC,.24,7.0,7.60,.03);[k.boite(q('noir' if j%2 else 'gris'),GX-.14,Y+.5+j*.98,ZC,.06,.90,7.3,.02) for j in range(7)];k.boite(q('rouges'),GX-.18,Y+3.9,ZC,.03,.06,3.8,.004);k.boite(q('ordre'),GX-.175,Y+4.5,ZC,.03,.5,3.8,.01);k.boite(q('jauneu'),GX-.18,Y+.18,ZC,.012,.30,7.2,.002)
    # ------- mur du fond : estrade, niche acoustique, couronne de l'optique
    k.boite('betonf',X1+.35,Y+HT/2,ZC,.7,HT+.4,2*W+1,0);k.boite('noir',X1-.12,Y+8.2,ZC,.24,14.6,8.9,.03);[k.boite('ferc' if j%2 else 'noir',X1-.30,Y+8.2,ZC+(j-6)*.68,.16,14.2,.36,.02) for j in range(13)]
    k.boite('betonc',396.66,Y+.50,ZC,4.6,1.0,8.2,.06,2);k.boite('ferc',396.66,Y+1.05,ZC,4.5,.10,8.1,.02);[k.boite('jauneu',394.35,Y+.88,ZC+u,.012,.16,.7,.002) for u in np.arange(-3.6,3.7,.9)];k.boite('rouges',394.35,Y+.62,ZC,.02,.05,7.4,.004)
    [k.boite('ferc',394.34,Y+.30,ZC+u,.04,.40,1.1,.01) for u in(-2.8,-1.4,0,1.4,2.8)]
    k.cyl('ferc',(396.9,Y+1.1,ZC),(396.9,Y+1.55,ZC),1.75,1.55,n=40);k.cyl('gris',(396.9,Y+1.55,ZC),(396.9,Y+1.85,ZC),1.40,n=40);k.cyl('rouges',(396.9,Y+1.85,ZC),(396.9,Y+1.90,ZC),1.15,n=40);k.cyl('noir',(396.9,Y+1.90,ZC),(396.9,Y+1.98,ZC),.92,n=36)
    for i in range(14): a=i*2*math.pi/14;k.boite('acier',396.9+1.66*math.cos(a),Y+1.36,ZC+1.66*math.sin(a),.16,.44,.18,.02,ry=-a)
    for s in(-1,1):
        Q=[(4.75,1.0),(5.0,7.4),(4.1,11.8),(2.4,14.0),(0,14.6)]
        for (a,h),(b,g_) in zip(Q,Q[1:]):
            k.profil('ferc',[(-.55,-.42),(.55,-.42),(.55,.42),(-.55,.42)],(397.7,Y+h,ZC+s*a),(397.7,Y+g_,ZC+s*b),haut=(1,0,0));k.profil('gris',[(-.10,-.48),(.10,-.48),(.10,.48),(-.10,.48)],(397.4,Y+h,ZC+s*a),(397.4,Y+g_,ZC+s*b),haut=(1,0,0));n=np.array((397.12,0,0));k.tuyau('rouges',[(397.12,Y+h,ZC+s*(a-.12)),(397.12,Y+g_,ZC+s*(b-.12))],.045,7,.02,1)
        for h in(3.2,5.6,8.,10.4): k.boite('ferc',397.5,Y+h,ZC+s*(4.95 if h<8.5 else 4.45),1.3,.34,1.15,.04);k.cyl('acier',(396.9,Y+h,ZC+s*4.6),(396.5,Y+h,ZC+s*4.3),.13,.10,n=14);k.cyl('rouges',(396.5,Y+h,ZC+s*4.3),(396.46,Y+h,ZC+s*4.27),.085,n=14)
        for j in range(3): k.tuyau(('cable','rouge','noir')[j],[(398.2,Y+12.8,ZC+s*(3.6+j*.3)),(396.6,Y+15.4,ZC+s*(5.+j*.3)),(391.,Y+17.8,ZC+s*(6.8+j*.3)),(380.,Y+18.2,ZC+s*(7.6+j*.3)),(364.,Y+18.2,ZC+s*(7.6+j*.3))],.09,8,1.,5)
        for z in(6.6,8.6,10.6): k.boite('ferc',397.6,Y+2.6,ZC+s*z,1.9,5.2,1.7,.04);[k.boite('fer',396.62,Y+.7+j*.42,ZC+s*z,.03,.30,1.4,.004) for j in range(10)];[k.boite(('rouges','ambre','roses')[int(rg.integers(3))],396.60,Y+.76+j*.42,ZC+s*z+rg.uniform(-.5,.5),.012,.03,.14,0) for j in range(10)]
        echelle(k,396.2,ZC+s*12.5,Y,Y+8.8,(-1,0,0),'ferc')
    # ------- pupitres
    pupitre(k,dict(x=373.95,z=ZC+2.68,yaw=-math.pi/2),'gris','ordre',Y);pupitre(k,dict(x=389.6,z=ZC-3.1,yaw=-math.pi/2),'gris','ordre',Y)
    # ------- lampes
    for i,(a,b) in enumerate(zip(RIBS,RIBS[1:])):
        c=(a+b)/2
        for s in(-1,1): suspension(k,c,Y+12.2,ZC+s*5.2,Y+18.4,'froid',.44);k.lum.append(('spot',(c,Y+12.,ZC+s*5.2),(c,Y,ZC+s*4.6),380,(.76,.86,1.),82,False));projo(k,(c,Y+9.4,ZC+s*11.6),(c,Y+1,ZC+s*13.4),60,(1.,.40,.36),'rougev' if 'rougev' in k.T else 'chaud',100)
    for s in(-1,1): k.lum.append(('spot',(396.2,Y+7.,ZC+s*3.9),(386.,Y+0,ZC+s*1.),520,(1.,.20,.24),130,False))
    k.lum.append(('spot',(396.9,Y+2.4,ZC),(397.4,Y+9,ZC),420,(1.,.18,.24),150,False))
    return fin(k,'ordre')
def observateurs(): return [(x,y,ZC+z) for x in(362.6,366,370,377,382,386,392.) for z in(-10.4,-7,-2.0,1.2,7,10.4) for y in(Y+1.7,Y+.6)]+[(x,Y+1.7,ZC+z) for x in(350.5,353.4,356.4,359.2) for z in(-2.4,2.4)]
def lumieres(g): g['nuit'](.02,(.55,.62,1.));allume(g,'ordre')
