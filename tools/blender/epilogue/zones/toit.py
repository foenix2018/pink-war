from zones.rue_base import *
from zones.guerre import *
# Toit d'une ancienne tour des Bas-Niveaux : potager de survivants, antenne de Radio Vesper, bâches à eau, panneaux récupérés. Les deux sœurs regardent vers −z.
del contexte                                                    # les façades de la rue n'ont rien à faire ici : elles cachaient le soleil
CENTRE=(0,1.9,1.5);DMAX=30;SALE=.70;MOUILLE=.12;EXPO=.72;COUPE=.75;VIF=1.;POSE=0
X,ZA,ZB,Y=9.0,-4.0,14.0,.07
def lisse(k,a,b,ep=.36,h=.44):
    """acrotère de béton, couvertine d'alu pliée, garde-corps de tube"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);c=(a+b)/2;ry=float(np.arctan2(-d[1],d[0]));u=d/L
    k.boite('betonm',c[0],Y+h/2-.10,c[1],L+ep,h+.2,ep,.012,ry=ry);n=max(1,int(L/2.0))
    for i in range(n): q=a+u*(i+.5)*L/n;k.boite('galva',q[0],Y+h+.018,q[1],L/n-.012,.030,ep+.10,.006,ry=ry);[k.boite('galva',q[0]+e*u[1]*(ep/2+.045),Y+h-.03,q[1]-e*u[0]*(ep/2+.045),L/n-.012,.09,.006,.002,ry=ry) for e in(-1,1)]
    for y in(.62,.93): k.cyl('galva',(a[0],Y+y,a[1]),(b[0],Y+y,b[1]),.021,n=10)
    for t in np.linspace(0,1,n+1): q=a+d*t;k.cyl('galva',(q[0],Y+h,q[1]),(q[0],Y+.95,q[1]),.021,n=10);k.boite('galva',q[0],Y+h+.038,q[1],.13,.012,.13,.004,ry=ry);[k.cyl('acier',(q[0]+e*.045,Y+h+.04,q[1]+f*.045),(q[0]+e*.045,Y+h+.058,q[1]+f*.045),.009,n=6) for e in(-1,1) for f in(-1,1)]
def solaire(k,x,z,ry,n=3,inc=.62):
    """panneaux récupérés sur des bornes d'ORDRE, châssis d'alu lesté de parpaings"""
    def f(q):
        for i in range(n):
            u=(i-(n-1)/2)*1.10;c,s=np.cos(inc),np.sin(inc);P=lambda a,t,e=0:(u+a,Y+.42+t*s+e*c,-t*c+e*s)
            q.quad('ecrann',P(-.51,-.80,.02),P(.51,-.80,.02),P(.51,.80,.02),P(-.51,.80,.02));q.quad('noir',P(-.51,-.80,-.02),P(-.51,.80,-.02),P(.51,.80,-.02),P(.51,-.80,-.02))
            for a in(-.52,.52): q.cyl('alu',P(a,-.82),P(a,.82),.022,n=6)
            for t in(-.82,.82): q.cyl('alu',P(-.52,t),P(.52,t),.022,n=6)
            for a in np.linspace(-.34,.34,5): q.cyl('grisc',P(a,-.79,.024),P(a,.79,.024),.0035,n=3,bouts=False)
            for t in np.linspace(-.6,.6,7): q.cyl('grisc',P(-.5,t,.024),P(.5,t,.024),.0025,n=3,bouts=False)
            for a in(-.46,.46): q.cyl('alu',P(a,.70),(u+a,Y+.02,-.62),.018,n=6);q.cyl('alu',(u+a,Y+.03,.72),(u+a,Y+.03,-.68),.018,n=6);[q.boite('parp',u+a,Y+.13,w,.20,.20,.40,.01) for w in(-.5,.5)]
    tourne(k,f,x,z,ry)
def bac(k,x,z,ry,rg,w=1.7,d=.75,h=.42,quoi='tomate'):
    """caisse de munitions d'ORDRE devenue carré de potager"""
    def f(q):
        for e in(-1,1): q.boite('vertc',0,Y+h/2+.05,e*(d/2-.02),w,h,.035,.006);q.boite('vertc',e*(w/2-.02),Y+h/2+.05,0,.035,h,d-.05,.006);[q.boite('gris',u,Y+h/2+.05,e*(d/2+.002),.05,h+.02,.02,.004) for u in(-w*.36,0,w*.36)]
        q.boite('terre',0,Y+h-.03,0,w-.07,.10,d-.08,.01);[q.boite('planche',u,Y+.03,0,.09,.06,d,.006) for u in(-w*.4,w*.4)]
        for i in range(int(w/.30)):
            u=-w/2+.18+i*.30
            for v in(-d*.24,d*.24):
                if quoi=='tomate':
                    H=float(rg.uniform(.7,1.05));q.cyl('planche',(u,Y+h,v),(u,Y+h+H,v),.010,n=5);buisson(q,u,Y+h+.05,v,.17,H*.95,rg,9)
                    for j in range(4): a=float(rg.uniform(0,6.28));q.cyl('fruitr' if rg.random()<.7 else 'fruito',(u+.12*np.cos(a),Y+h+.2+j*.16,v+.12*np.sin(a)),(u+.12*np.cos(a),Y+h+.255+j*.16,v+.12*np.sin(a)),.030,.024,n=9)
                elif quoi=='salade': buisson(q,u,Y+h,v,.15,.20,rg,8)
                else: buisson(q,u,Y+h,v,.14,.42,rg,6);q.cyl('petale' if (i+int(v>0))%2 else 'jaune',(u,Y+h+.44,v),(u,Y+h+.475,v),.02,.05,n=9)
    tourne(k,f,x,z,ry)
def citerne(k,x,z,r=1.05,h=2.1):
    for a in np.arange(0,6.28,1.5708)+.78: k.boite('ipn' if 0 else 'gris',x+r*.72*np.cos(a),Y+.42,z+r*.72*np.sin(a),.12,.84,.12,.01)
    for e in(-1,1): k.boite('gris',x,Y+.80,z+e*r*.6,2*r,.12,.10,.01);k.boite('gris',x+e*r*.6,Y+.70,z,.10,.12,2*r,.01)
    y=Y+.88;k.cyl('bacheb' if 0 else 'marinem',(x,y,z),(x,y+h,z),r,n=40,ch=.05);[k.cyl('acier',(x,y+t,z),(x,y+t+.05,z),r+.014,n=40) for t in(.18,.80,1.42,1.95)];k.cyl('marinem',(x,y+h,z),(x,y+h+.26,z),r*.98,.22,n=40);k.cyl('gris',(x,y+h+.24,z),(x,y+h+.34,z),.24,n=20)
    k.tuyau('cuivre',[(x+r*.9,y+.10,z+r*.5),(x+r+.22,y+.10,z+r*.5),(x+r+.22,Y+.30,z+r*.5)],.022,8);k.cyl('laiton',(x+r+.22,Y+.52,z+r*.5),(x+r+.32,Y+.52,z+r*.5),.022,n=8);k.boite('rouge',x+r+.22,Y+.60,z+r*.5,.10,.02,.03,.005)
def antenne(k,x,z,rg):
    """mât haubané de Radio Vesper, monté sur l'ancien brouilleur d'ORDRE"""
    k.boite('laque',x,Y+.45,z,1.3,.9,1.1,.05,seg=2);k.boite('laquer',x,Y+.62,z-.556,1.1,.10,.01,0);image(k,'radiov',(x+.655,Y+.50,z),(1,0,0),.50,.70,d=.004)
    H=9.5;p=[(x+.24*np.cos(a),z+.24*np.sin(a)) for a in(0.5,2.6,4.7)]
    for a,b in p: k.cyl('galva',(a,Y+.9,b),(a,Y+H,b),.020,n=8)
    for i in range(16):
        y=Y+.95+i*.53
        for (a,b),(c,d) in zip(p,p[1:]+p[:1]): k.cyl('galva',(a,y,b),(c,y+.53,d),.009,n=5,bouts=False);k.cyl('galva',(a,y,b),(c,y,d),.009,n=5,bouts=False)
    k.cyl('galva',(x,Y+H-.2,z),(x,Y+H+2.4,z),.022,n=8);[k.cyl('alu',(x-l,Y+H+t,z),(x+l,Y+H+t,z),.009,n=6) for t,l in((.3,.62),(.7,.56),(1.1,.50),(1.5,.44))]
    for y,a,r in((6.2,-.3,.46),(7.4,2.4,.34)):
        dx,dz=np.sin(a),-np.cos(a);q=np.array([x+dx*.30,Y+y,z+dz*.30]);w=np.array([dx,.10,dz]);w/=np.linalg.norm(w);k.cyl('ivoire',tuple(q),tuple(q+w*.16),.08,r,n=30,bouts=False);k.cyl('ivoire',tuple(q+w*.165),tuple(q+w*.005),r*.985,.06,n=30,bouts=False);k.cyl('gris',tuple(q),tuple(q+w*.38),.012,n=6);k.cyl('noir',tuple(q+w*.34),tuple(q+w*.42),.035,n=10)
    k.cyl('ledr',(x,Y+H+2.38,z),(x,Y+H+2.52,z),.05,n=12)
    for a in(.9,3.0,5.1): e=(x+4.2*np.cos(a),Y+.05,z+2.6*np.sin(a));k.cyl('acier',(x+.2*np.cos(a),Y+7.8,z+.2*np.sin(a)),e,.006,n=4,bouts=False);k.boite('parp',e[0],Y+.10,e[2],.4,.2,.4,.01)
def edicule(k,rg):
    """sortie d'escalier : brique, porte d'acier ouverte, lampe, bancs"""
    x0,x1,z0,z1,h=-2.3,2.3,8.4,12.6,2.95
    for a,b in((x0,-.62),(.62,x1)): k.boite('brique',(a+b)/2,Y+h/2,z0,b-a,h,.26,0)
    k.boite('brique',0,Y+(2.22+h)/2,z0,1.24,h-2.22,.26,0)
    for x in(x0,x1): k.boite('brique',x,Y+h/2,(z0+z1)/2,.26,h,z1-z0+.26,0)
    k.boite('brique',0,Y+h/2,z1,x1-x0,h,.26,0);k.boite('beton',0,Y+h+.09,(z0+z1)/2,x1-x0+.7,.20,z1-z0+.7,.02);k.boite('zinc',0,Y+h+.21,(z0+z1)/2,x1-x0+.76,.04,z1-z0+.76,.01)
    for e in(-.66,.66): k.boite('gris',e,Y+1.12,z0-.02,.08,2.24,.32,.008)
    k.boite('gris',0,Y+2.25,z0-.02,1.40,.08,.32,.008);k.boite('beton',0,Y+.01,z0-.10,1.5,.06,.6,.01);k.boite('noir',0,Y+1.1,z0+1.6,1.2,2.2,.02,0);k.boite('larm',0,Y-.02,z0+.8,1.24,.03,1.6,0)
    # vantail ouvert contre le mur
    k.boite('vertc',.64+.60,Y+1.10,z0-.20,1.16,2.14,.05,.008);[k.boite('vertc',1.24,y,z0-.232,1.0,.06,.02,.004) for y in(.35,1.1,1.9)];k.boite('acier',.80,Y+1.06,z0-.26,.05,.20,.05,.01)
    k.cyl('noir',(-1.0,Y+2.42,z0-.14),(-1.0,Y+2.42,z0-.34),.02,n=8);k.cyl('noir',(-1.0,Y+2.30,z0-.36),(-1.0,Y+2.46,z0-.36),.16,.05,n=22,bouts=False);k.cyl('guirl',(-1.0,Y+2.30,z0-.36),(-1.0,Y+2.38,z0-.36),.05,n=12)
    image(k,'votes',(-1.55,Y+1.45,z0-.13),(0,0,-1),.62,.87,d=.012);k.boite('planche',-1.45,Y+.44,z0-.40,1.3,.05,.34,.01);[k.boite('parp',-1.45+e*.45,Y+.21,z0-.40,.20,.42,.30,.01) for e in(-1,1)]
    for i,m in enumerate(('toilef','drapb')): k.cyl('acier',(1.86,Y+1.75-.0*i,z0-.13),(1.86,Y+1.75,z0-.22),.012,n=6) if i==0 else None
    descente(k,x0-.18,z0+.3,Y,Y+h,(-1,0,0));k.boite('gris',x1+.22,Y+1.2,z0+1.2,.22,.7,.5,.015);k.boite('jauneu',x1+.34,Y+1.3,z0+1.2,.012,.14,.14,0)
def geometrie():
    k=Kit();palette(k);matieres(k);rg=np.random.default_rng(404);LUM.clear()
    # dalles lavées par cinq semaines de pluie et de cendre : plus sombres que le béton neuf
    for n in('dalle','dallet','beton'): k.mt[k.T[n]]['c']=(np.array(k.mt[k.T[n]]['c'])*.66).tolist()
    for m in('guirl',): k.mt[k.T[m]]['em']*=.5
    for n,(c,e) in VITRES.items(): k.mat(n,c,'lueur',em=e*.5)
    # dalles sur plots, joints creux, quelques-unes changées
    k.boite('noir',0,-.20,(ZA+ZB)/2,2*X+.3,.40,ZB-ZA+.3,.02);nx,nz=15,15;px,pz=2*(X-.2)/nx,(ZB-ZA-.4)/nz
    for i in range(nx):
        for j in range(nz):
            x,z=-X+.2+(i+.5)*px,ZA+.2+(j+.5)*pz
            if -2.4<x<2.4 and z>8.7: continue
            t=rg.random();k.boite('dalle' if t<.46 else 'dallet' if t<.70 else 'beton' if t<.92 else 'betonm',x,Y-.032+float(rg.normal(0,.0022)),z,px-.024,.064,pz-.024,.007,rx=float(rg.normal(0,.0012)))
    for a,b in(((-X,ZA),(3.5,ZA)),((5.7,ZA),(X,ZA)),((-X,ZB),(X,ZB)),((-X,ZA),(-X,ZB)),((X,ZA),(X,ZB))): lisse(k,a,b)
    edicule(k,rg)
    # côté gauche (x<0) : potager et bâche à eau ; à droite : panneaux, antenne
    for x,z,ry,q in((-6.9,-2.0,0,'tomate'),(-6.9,-.6,0,'salade'),(-6.9,.8,0,'fleur'),(-6.9,2.2,0,'tomate'),(-4.6,3.4,1.57,'fleur'),(-4.3,-3.1,0,'fleur')): bac(k,x,z,ry,rg,quoi=q)
    citerne(k,-7.2,5.4);citerne(k,-7.2,8.2,.9,1.7);solaire(k,6.6,1.2,-2.55,3);solaire(k,6.4,4.4,-2.55,3);antenne(k,6.8,9.2,rg)
    # ventilations et gaines de la tour
    for x,z,w,h,d in((4.7,-1.6,.80,.92,.66),(-3.6,6.6,1.2,1.1,1.0)):
        k.boite('beton',x,Y+.08,z,w+.2,.16,d+.2,.01);k.boite('galva',x,Y+.16+h/2,z,w,h,d,.012);k.boite('galva',x,Y+.20+h,z,w+.10,.05,d+.10,.01);[k.boite('grisc',x,Y+.30+i*.085,z-d/2-.008,w*.82,.05,.02,.002,rx=.5) for i in range(int((h-.2)/.085))]
    k.gaine('galva',(4.7,Y+.75,-1.2),(4.7,Y+.75,3.0),.20,acc='acier') if 0 else None
    for z in(6.3,):
        k.tuyau('zinc',[(-3.0,Y+.5,z),(1.0,Y+.5,z+.9),(3.4,Y+.5,z+.9),(3.4,Y+.5,11.6)],.09,12,.2)
        for x,q in((-2.0,z+.22),(0,z+.67),(2.3,z+.9)): k.boite('gris',x,Y+.20,q,.10,.40,.24,.008)
    k.chemin('galva',(5.2,Y+.14,-3.4),(5.2,Y+.14,8.4),.22,.05,cables=[('cable',.016),('rouges',.011),('bleu',.011)])
    # vie sur le toit : deux chaises, thermos, gamelle, établi à semis, linge, arrosoirs
    for x,ry in((-2.7,.35),(2.35,-.42)): chaise(k,x,-1.9 if x<0 else -2.1,ry+np.pi,'boisf',y=Y)
    k.boite('planche',3.2,Y+.27,-2.6,.5,.04,.34,.01);[k.boite('parp',3.2+e*.14,Y+.12,-2.6,.12,.24,.26,.01) for e in(-1,1)];k.cyl('inox',(3.1,Y+.29,-2.6),(3.1,Y+.52,-2.6),.045,n=18);k.cyl('rouges',(3.1,Y+.52,-2.6),(3.1,Y+.58,-2.6),.042,n=18);[k.cyl('ivoire',(3.26+i*.10,Y+.29,-2.55-i*.1),(3.26+i*.10,Y+.37,-2.55-i*.1),.034,.04,n=14) for i in range(2)]
    linge(k,(-8.7,Y+2.25,11.4),(-2.6,Y+2.35,11.2),rg,.22,rempli=.85);[k.cyl('gris',(x,Y,z),(x,Y+2.4,z),.03,n=8) for x,z in((-8.7,11.4),)]
    for x,z,m in((-5.55,-1.3,'galva'),(-5.4,1.5,'vert')): k.cyl(m,(x,Y,z),(x,Y+.26,z),.13,.11,n=18);k.tuyau(m,[(x+.10,Y+.06,z),(x+.30,Y+.26,z)],.018,6);k.tuyau(m,[(x-.12,Y+.05,z),(x-.22,Y+.18,z),(x-.02,Y+.32,z)],.010,6);k.cyl(m,(x+.29,Y+.25,z),(x+.33,Y+.29,z),.02,.04,n=10)
    k.boite('planches',-4.9,Y+.80,6.3-.2,.55,.05,1.7,.01) if 0 else None
    caisse(k,-5.3,Y,4.3,.7,.45,.5,.2,'grisc','papier');caisse(k,-5.25,Y+.45,4.3,.55,.35,.42,-.1,'planche','papier');bidon(k,-4.6,Y,5.0,'bleu');bidon(k,3.0,Y,7.3,'jaune')
    # guirlande tendue entre l'édicule et l'antenne, câbles
    for a,b in(((-2.2,Y+2.9,8.3),(-8.6,Y+2.4,3.0)),((2.2,Y+2.9,8.3),(6.8,Y+3.6,9.0))): guirlande(k,a,b,.45,.62,'guirl',.0,rg)
    cable(k,(2.3,Y+3.1,11.0),(6.7,Y+4.8,9.3),.5,.010)
    for x,z,a,b in((-1.6,3.2,1.2,.5),(1.9,5.6,1.0,.45),(3.3,.8,.8,.4),(-3.4,1.1,.6,.35)): 
        n0=len(k.P);flaque(k,x,z,a,b,rg,Y+.004,float(rg.uniform(-.5,.5)))
    # le toit a servi de poste de tir : parapet soufflé et réparé, sacs devenus carré de fleurs, impacts, trou rebouché
    for x,e in((3.5,1),(5.7,-1)): [k.boite('betonm',x+e*float(rg.uniform(.02,.16)),Y+.05+i*.09,ZA+float(rg.normal(0,.03)),float(rg.uniform(.12,.42)),.10,.32,.008,rz=float(rg.normal(0,.10))) for i in range(5)];[k.tuyau('rouillev',[(x,Y+.12+i*.10,ZA+(i-1.5)*.08),(x+e*.22,Y+.14+i*.10,ZA+(i-1.5)*.08),(x+e*.42,Y+.05+i*.13,ZA+(i-1.5)*.12)],.007,5,.06,3) for i in range(4)]
    for y in(.42,.74,1.06): k.cyl('orange',(3.25,Y+y,ZA+.24),(5.95,Y+y,ZA+.24),.024,n=8)
    for x in(3.3,4.6,5.9): k.cyl('galva',(x,Y,ZA+.27),(x,Y+1.16,ZA+.27),.024,n=8);k.cyl('galva',(x,Y+.95,ZA+.27),(x,Y+.03,ZA+1.0),.020,n=6);k.boite('acier',x,Y+.012,ZA+1.0,.16,.02,.16,.003)
    sacs(k,4.6,ZA+.62,0,4,2,rg,Y)
    sacs(k,-6.9,-3.25,0,4,3,rg,Y);casquepot(k,-2.2,Y+.485,ZA,rg);casquepot(k,2.35,Y+.485,ZA,rg);casquepot(k,3.35,Y+.29,-2.74,rg)
    for x,y,r in((-1.05,1.18,.26),(1.62,2.45,.20)): k.cyl('platre',(x,Y+y,8.272),(x,Y+y,8.264),r,n=11);k.cyl('calcine',(x,Y+y,8.265),(x,Y+y,8.258),r*.5,n=9)
    for i in range(34): x,y=float(rg.uniform(-2.2,2.2)),float(rg.uniform(.3,2.8));r=float(rg.uniform(.028,.060));(k.cyl('platre',(x,Y+y,8.271),(x,Y+y,8.2655),r,n=7),k.cyl('noir',(x,Y+y,8.266),(x,Y+y,8.262),r*.34,n=6)) if abs(x)>.72 or y>2.4 else None
    n_=15;a_=np.linspace(0,2*np.pi,n_,endpoint=False);R_=1.05*rg.uniform(.8,1.15,n_);P_=[(-1.5+float(q*np.cos(t)),Y+.006,5.0+float(q*np.sin(t))*.8) for q,t in zip(R_,a_)];k.tri('goudron',[[(-1.5,Y+.006,5.0),P_[(i+1)%n_],P_[i]] for i in range(n_)])
    briquestriees(k,5.2,7.2,.3,rg,(4,4,3))
    # façades de la tour : les étages sous le toit
    corps(k,-X-.05,X+.05,ZA-.05,ZB+.05,-46.,-1.36,'betonm','grille',rg,.10,3.5)
    k.boite('beton',0,-.42,(ZA+ZB)/2,2*X+1.0,.24,ZB-ZA+1.0,.03)
    return fin(k)
def loin(c): return c[:,1]<-3.
AUBE=(-.60,.20,-.775)
def observateurs(): return [(x,y,z) for x in(-7.8,-4,-1.6,0,1.6,4.6,7.8) for y in(.3,1.7) for z in(-3.4,-2,0,2,4,6.5,7.6,12.8)]+[(x,9.,z) for x in(-14,0,14,22) for z in(-14,0,16,24)]+[(x,-20.,z) for x in(-40,40) for z in(-40,40)]+[(x,24,z) for x in(-30,30) for z in(-30,30)]
def lumieres(g): g['monde']('aube.hdr',1.0);soleil((1.,.62,.36),42.,vers=AUBE)
