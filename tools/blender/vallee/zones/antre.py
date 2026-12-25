# La galerie : la grotte se resserre, prend des cintres d'acier, puis débouche sur le sas de la planque (la porte par laquelle on part en mission).
from zones.halle import *
from zones.rue_base import soleil
from zones.roche import rocher,rochers,lisse_n
from zones.relief import *
from bruits import *
PLAN=(.10,.9);CENTRE=(1.6,1.9,-22);DMAX=34;SALE=.8;MOUILLE=.5;EXPO=2.9;COUPE=.8;POSE=0;KVU=2
Z0,ZR,ZF=-10.4,-26.2,-35.6                                             # entrée, fin de la roche nue, porte du sas
AX=lambda z:1.2+1.9*np.sin(np.clip((-10-np.asarray(z,float))/17,0,1)*np.pi)*1.+0.*z
def matieres_(k):
    matieres(k);M=k.mat;M('parois','5a5048','roche',.9,detail=1);M('sols','5d564c','gravier',.95);M('bloc','5f5750','roche',.93,detail=1);M('betonm','6f6a62','coffrage',.88);M('orangem','a5552a','metal',.6);M('plaque','43484b','tole',.6,.4);M('portes','4c5457','metal',.5,.45);M('briquea','5b4a42','brique',.88)
def profil(n=28):
    return np.array([(-2.62,-.05),(-2.75,.45),(-2.78,.9)]+[(2.78*np.cos(t),.9+2.95*np.sin(t)) for t in np.linspace(np.pi,0,n)[1:-1]]+[(2.78,.9),(2.75,.45),(2.62,-.05)])
def coque(k,rg):
    P=profil();Z=np.linspace(Z0+.35,ZR,64);G=np.zeros((len(Z),len(P),3))
    for i,z in enumerate(Z):
        l=1+.10*float(fbm(np.array(z*.21),np.array(3.),2))+.13*np.exp(-((z+19.5)/2.6)**2);o=float(AX(z))
        for j,(x,y) in enumerate(P):
            q=(1 if .25<y else .3);r=np.hypot(x,max(0,y-.9))+1e-6;b=(.34*float(fbm(np.array(x*.55+z*.62),np.array(y*.75+5),4))+.16*float(fbm(np.array(z*.5),np.array(y*2.4+x*.2),3)))*q;b+=(.42*float(blocs(np.array([x*.45+z*.55]),np.array([y*.7+x*.1]),5)[0][0])+.16*float(blocs(np.array([z*1.2+x]),np.array([y*1.5]),17)[0][0]))*q;b=max(b,-.18);G[i,j]=(o+x*l+x/r*b,y*(1+.06*(l-1))+(max(0,y-.9)/r)*b,z)
    a,b,c,d=G[:-1,:-1],G[1:,:-1],G[1:,1:],G[:-1,1:];T=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]);q=T.mean(1);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);s=(n[:,0]*(AX(q[:,2])-q[:,0])+n[:,1]*(1.2-q[:,1]))<0;T[s]=T[s][:,[0,2,1]];k.tri('parois',T,lisse_n(T,32))
    # sol de gravier tassé, caniveau, chemin de tôles
    for z0,z1 in zip(np.arange(Z0+.6,ZR,-1.),np.arange(Z0+.6,ZR,-1.)-1.): x=float(AX((z0+z1)/2));k.boite('sols',x,-.06,(z0+z1)/2,6.4,.10,1.004,0)
    k.boite('sols',1.2,-.06,ZR-.4,6.4,.10,1.9,0)
def cintres(k,rg):
    for i,z in enumerate((-13.2,-16.4,-19.6,-22.8,-25.6)):
        o=float(AX(z));e=1.07+(.12 if abs(z+19.6)<.1 else 0);P=[(o+2.55*e*np.cos(t),.95+2.62*np.sin(t)*e,z) for t in np.linspace(np.pi,0,15)]
        for a,b in zip([(P[0][0],0.,z)]+P,P+[(P[-1][0],0.,z)]): k.ipe('toler' if i%2 else 'acierb',a,b,.16,.12,.012,haut=(0,0,1))
        [k.boite('acierc',P[j][0],P[j][1],z,.20,.05,.20,.006,rz=float(-np.pi/2+np.linspace(np.pi,0,15)[j])) for j in(4,10)];[k.boite('betonm',o+s*2.55*e,.10,z,.42,.24,.42,.02) for s in(-1,1)]
        # blindage de tôle entre deux cintres, côté abîmé
        if i<4:
            z2=z-3.2;s=(1,-1)[i%2];[k.boite('planches',float(AX((z+z2)/2))+s*2.60*np.cos(t)*1.08,.95+2.68*np.sin(t),(z+z2)/2,.045,.26,3.32,.006,rz=s*float(t)+float(rg.normal(0,.02)),ry=float(np.arctan2(AX(z)-AX(z2),z-z2))) for t in(.10,.24,.38,.53) ]
    for z0 in np.arange(-11.2,-34.6,-1.2):
        x=float(AX(z0-.6)) if z0>-26 else 1.2;k.boite('alul',x,.004,z0-.6,1.5,.022,1.19,.002);[k.boite('jauneu',x+e*.72,.0165,z0-.6,.05,.003,1.19,0) for e in(-1,1)]
def reseaux(k,rg):
    C=[(float(AX(z))-1.5,3.05,float(z)) for z in np.linspace(-10.2,-26.4,10)]+[(-.5,2.95,-28.),(-.5,2.95,-35.4)]
    for j in range(4): k.tuyau(('noir','noir','cable','bordl')[j],[(x+.075*j,y+.03*(j%2),z) for x,y,z in C],.018+.006*(j==0),6,.2,2)
    T=[(float(AX(z))+2.05,2.25,float(z)) for z in np.linspace(-10.8,-26.2,8)]+[(3.0,2.5,-28.),(3.0,2.5,-35.3)];k.tuyau('toler',T,.075,12,.3,3);k.tuyau('galva',[(x-.02,y-.24,z) for x,y,z in T],.035,10,.3,3)
    for z in(-12.6,-15.8,-19.,-22.2,-25.): x=float(AX(z));baladeuse(k,x,3.18,z);k.cyl('noir',(x,3.38,z),(x,3.72,z),.008,n=5,bouts=False)
    k.coffret('kaki','acierc',float(AX(-24))-2.30,1.5,-24.,.5,.7,.18,(1,0,0),['ledv','ambre','ledr'])
def halte(k,rg):
    """niche de veille : paquetages, râtelier, caisses, affiches"""
    sacs(k,-.55,-12.5,1.35,4,5,rg,0.,'jute');sacs(k,3.75,-14.4,1.75,4,4,rg,0.,'jute')
    x=float(AX(-19.6));malle(k,x-2.45,0,-18.6,1.5);malle(k,x-2.42,.35,-18.65,1.62,.62,.28,.42,'sable');bidon(k,x-2.35,0,-20.2,'kaki');bidon(k,x-2.5,0,-20.9,'orangem');paquetage(k,x+2.45,0,-18.3,-1.6,rg);paquetage(k,x+2.5,0,-19.2,-1.4,rg);lit_camp(k,x+2.35,0,-21.0,.04,rg);jerrycan(k,x-2.3,0,-17.5,.5);jerrycan(k,x-2.35,0,-17.1,.35,'sable')
    rochers(k,'bloc',[(-1.2,-.02,-11.2,.34),(3.9,-.02,-11.8,.42),(4.6,0,-16.8,.3),(.4,0,-23.6,.26),(4.7,0,-24.2,.36)],rg);eclats(k,'bloc',4.2,-23.,.6,1.6,16,rg,0.,(.03,.10));eclats(k,'bloc',-.3,-14.8,.5,1.4,14,rg,0.,(.03,.10))
def sas(k,rg):
    """antichambre de béton et porte blindée à deux vantaux, la même que dans la planque"""
    z0=ZR-.2;zc=(z0+ZF)/2;L=z0-ZF;k.boite('betonm',1.2,-.05,zc,4.6,.10,L,0);k.boite('coffs',1.2,3.35,zc,4.6,.1,L,0)
    for s in(-1,1): k.boite('briquea',1.2+s*2.3,1.65,zc,.2,3.4,L,0);k.boite('betons',1.2+s*2.19,.5,zc,.04,1.0,L,0);k.boite('acierb',1.2+s*2.17,1.03,zc,.05,.05,L,.004)
    # cadre de raccord entre la roche et le béton
    k.boite('betonm',1.2,3.75,z0+.10,7.2,.95,.5,.03);[k.boite('betonm',1.2+s*2.95,1.7,z0+.10,1.5,3.5,.5,.03) for s in(-1,1)];danger(k,-.9,3.3,z0+.30,z0+.46,.002)
    for z in(-28.4,-31.0,-33.6): k.ipe('acierb',(-1.1,3.20,z),(3.5,3.20,z),.18,.11,.010);k.boite('alub',1.2,3.06,z+1.1,1.5,.05,.16,.008);k.boite('tubec',1.2,3.032,z+1.1,1.36,.012,.09,0)
    # façade du sas : montants, linteau, voyants, clavier
    w=3.3;k.boite('betonm',1.2,3.02,ZF-.10,4.4,.7,.5,.02);[k.boite('betonm',1.2+s*2.0,1.35,ZF-.10,.75,2.7,.5,.02) for s in(-1,1)];[k.boite('jauneu' if i%2 else 'noir',1.2-1.62+i*.216,2.735,ZF+.165,.216,.09,.012,0) for i in range(16)]
    lettres(k,'passp','AEGIS',(1.2,3.02,ZF+.16),(0,0,1),.26,.012);lettres(k,'passp','SAS DE SURFACE',(1.2,2.84,ZF+.16),(0,0,1),.075,.006);[k.boite('ledr',1.2+s*1.98,2.3,ZF+.165,.05,.22,.012,0) for s in(-1,1)]
    k.boite('noir',2.98,1.32,ZF+.18,.20,.32,.06,.01,seg=2);k.boite('ledb',2.98,1.40,ZF+.213,.13,.08,.003,0);[k.boite('grisc',2.98-.045+i*.045,1.30-j*.045,ZF+.214,.032,.032,.008,.003) for i in range(3) for j in range(3)]
    for s,n in((-1,'vantail-g'),(1,'vantail-d')):
        M=k.mat;q=lambda b,c,r,ro,m=.4:(b+n[-1],M(b+n[-1],c,r,ro,m,part=n))[0]
        p1,p2,p3,p4=q('por','4c5457','metal',.5,.45),q('neg','232628','metal',.55,.4),q('jau','a8842c','peint',.8,0.),q('bor','6b2338','peint',.7,0.)
        x=1.2+s*w/4;k.boite(p1,x,1.35,ZF-.06,w/2-.012,2.7,.16,.012,seg=2);[k.boite(p1,x,y,ZF+.035,w/2-.20,.62,.04,.012,seg=2) for y in(.50,1.28,2.06)];[k.boite(p2,x,y,ZF+.03,w/2-.06,.05,.05,.006) for y in(.12,.89,1.67,2.45)]
        k.boite(p2,1.2+s*.035,1.35,ZF+.03,.06,2.66,.06,.006);k.boite(p4,x,1.28,ZF+.058,w/2-.22,.16,.004,0);k.boite(p3,x+s*.3,.50,ZF+.058,.5,.07,.004,0);k.boite(p2,1.2+s*.24,1.18,ZF+.09,.05,.42,.05,.012,seg=2);[k.cyl(p2,(x+e*.68,y,ZF+.02),(x+e*.68,y,ZF+.045),.02,n=8) for e in(-1,1) for y in(.24,.76,1.54,1.8,2.3)]
    affiche(k,'consignes',-.985,1.65,-29.6,1,.62,.87,'x');affiche(k,'garde',-.985,1.70,-32.2,1,.95,.655,'x');affiche(k,'affaegis',3.385,1.70,-30.4,-1,.70,.99,'x')
    r=R(k,3.0,0,-32.6,-np.pi/2);banquette_(r,1.9,.42,.46,rg,'toilek');malle(k,-.62,0,-33.9,1.57,.8,.34,.46);casque_(k,-.62,.36,-33.9);k.extincteur('rougep','noir',3.28,.9,-28.2,(-1,0,0));k.boite('ledr',1.2,3.14,ZF+.62,.14,.05,.14,.01)
def casque_(k,x,y,z):
    from zones.poste import casque_t;casque_t(k,x,y,z,.6)
def geometrie():
    k=Kit();matieres_(k);rg=np.random.default_rng(77);coque(k,rg);cintres(k,rg);reseaux(k,rg);halte(k,rg);sas(k,rg);return fin(k)
def contexte():
    import zones.vallee as V;k=Kit();V.matieres_(k);rg=np.random.default_rng(3);V.falaise(k,rg);X,Z=np.meshgrid(np.linspace(-40,40,81),np.linspace(-6,60,67),indexing='ij');T,N=V.grille_(X,Z,sol(X,Z),k,'');k.tri('therbe',T,N);return fin(k)
def observateurs(): return [(float(AX(z))+u,h,float(z)) for z in np.arange(-9.5,-26,-2.2) for u in(-1.6,0,1.6) for h in(.7,1.7,2.4)]+[(1.2+u,h,float(z)) for z in(-27.5,-30,-32.5,-34.8) for u in(-1.6,0,1.6) for h in(.6,1.7,2.4)]+[(1.2,1.7,-4),(-1,1.7,0),(3,1.7,2),(0,1.7,8)]
def peindre(P,N,md,noms,c):
    import zones.vallee as V;return V.peindre(P,N,md,['paroi' if n=='parois' else n for n in noms],c)
def lumieres(g):
    g['monde']('vallee.hdr',1.0);from_=(-.43,.20,.88);soleil((1.,.62,.47),2.6,nom='soleil',vers=from_)
    for z in(-12.6,-15.8,-19.,-22.2,-25.): lampe(g,(float(AX(z)),3.12,z),30,(1,.70,.40),.05)
    for z in(-27.3,-29.9,-32.5): g['surface']((1.2,3.0,z),(1.2,0,z),34,(1,.86,.68),1.3,.10)
    g['surface']((1.2,3.12,ZF+1.5),(1.2,2.7,ZF+.1),9,(1,.9,.75),1.6,.1)
    g['surface']((1.2,2.6,ZF+.55),(1.2,.4,ZF+.1),5,(1,.25,.2),1.,.1)
