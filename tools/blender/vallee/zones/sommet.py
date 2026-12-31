# Sommet de la planque (interlude III) : crête refermée, poste de défense, tourelle ADMT, abri, trappe de l'échelle, coin de la sergente Roche. Au-delà, la montagne de 1 280 m (tools/blender/montagne).
from zones.vallee import *
import zones.vallee as V
Y0=30.6;PX0,PX1,PZ0,PZ1=-7.2,9.6,-20.6,-11.2                                  # dalle du poste
PIV=(1.2,Y0+1.42,-10.1)                                                    # croisement des axes de la tourelle
PLAN=(.35,1.0);CENTRE=(1.2,Y0+1.8,-16);DMAX=22;SALE=.7;MOUILLE=.0;EXPO=2.5;COUPE=1.0;POSE=0;KVU=2
def loin(c): return np.hypot(c[:,0]-1.2,c[:,2]+15)>17
def crete(x,z):
    """hauteur de la crête : plate sous la dalle, rochers autour, épaulement derrière"""
    x,z=np.asarray(x,float),np.asarray(z,float);dx=np.maximum(np.maximum(PX0-x,x-PX1),0);dz=np.maximum(PZ0-z,0);d=np.hypot(dx,dz);r=pas_(d,.25,2.2)
    h=Y0-.10+r*(.42*np.maximum(dx-.6,0)**.92+.95*np.minimum(np.maximum(dz-.4,0),7)+.10*np.maximum(dz-7,0)+1.7*ride(x*.07+3,z*.07+1,5)*pas_(d,1,9)+.55*fbm(x*.35,z*.35+4,4));A,J=blocs(x*.42+.1*z,z*.42,3);return h+r*(1.25*A*pas_(d,.4,3)-.3*np.exp(-(J/.08)**2))
def crete_(k,rg):
    U=np.concatenate([np.linspace(-62,-20,34)[:-1],np.linspace(-20,22,86),np.linspace(22,64,34)[1:]]);L=bord(U)-2.30
    H=crete(U,L-.9);rang=[]
    et=np.maximum(1,(H-16.)/14.5)                                               # sur les côtés la crête monte : son pied descend quand même jusque derrière la paroi
    for dy,dz,am in((-14.5,-5.2,0),(-12.,-1.6,.6),(-10.6,-.5,.9),(-9.4,.1,1.),(-8.3,.4,1.),(-7.2,.55,1.),(-6.1,.5,1.),(-5.,.45,1.),(-4.1,.5,1.),(-3.2,.5,1.),(-1.6,.35,.9),(-.55,.1,.5)):
        W=H+dy*et;A1,_=blocs(U*.24,W*.30,3);A2,_=blocs(U*.6+3,W*.7,11);z=L+dz+am*(1.25*A1+.7*A2+.35*fbm(U*.5,W*.5,3)-.5);rang.append(np.stack([U,W,z],-1))
    s=np.concatenate([[.0,.45,.9,1.6,2.5],np.linspace(3.6,11.5,12),np.linspace(12.6,30,14),np.linspace(33,66,9)])
    for q in s: z=L-q;rang.append(np.stack([U,crete(U,z)-(.25 if q==0 else 0),z],-1))
    G=np.stack(rang,1);a,b,c,d=G[:-1,:-1],G[1:,:-1],G[1:,1:],G[:-1,1:];T=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);s_=np.sign(np.sum(n[:,1]*2+n[:,2]));T=T if s_>0 else T[:,[0,2,1]]          # sens de la grille : un surplomb garde sa face vers la vallée
    m=T.mean(1);sous=(m[:,0]>PX0+.8)&(m[:,0]<PX1-.8)&(m[:,2]>PZ0+.8)&(m[:,2]<PZ1-.6)&(m[:,1]>Y0-1);T=T[~sous];k.tri('paroi',T,lisse_n(T,34))
GARDE=('paroi',)                                                    # jamais éclaircis : la crête se voit d'en bas, le fond se voit d'en haut
def camouflage(k,x0,x1,z0,z1,y,rg,fl=.34,dens=120):
    """filet tendu entre quatre mâts : mailles de corde, lanières découpées en feuilles qui pendent, bords festonnés"""
    def h(x,z): u,v=(x-x0)/(x1-x0),(z-z0)/(z1-z0);return y-fl*(np.sin(np.pi*np.clip(u,0,1))**.7)*(np.sin(np.pi*np.clip(v,0,1))**.7)-.05*np.abs(np.sin(u*np.pi*5))*np.abs(np.sin(v*np.pi*3))
    X=np.linspace(x0,x1,int((x1-x0)/.32));Z=np.linspace(z0,z1,int((z1-z0)/.32))
    for x in X: Q=[(float(x),float(h(x,z)),float(z)) for z in np.linspace(z0,z1,9)];[k.cyl('corde',a,b,.0035,n=3,bouts=False) for a,b in zip(Q,Q[1:])]
    for z in Z: Q=[(float(x),float(h(x,z)),float(z)) for x in np.linspace(x0,x1,13)];[k.cyl('corde',a,b,.0035,n=3,bouts=False) for a,b in zip(Q,Q[1:])]
    n=int((x1-x0)*(z1-z0)*dens);L={f'camo{q}':[] for q in range(4)};K=list(L);F=np.array([(-1,0),(-.45,-.62),(.1,-.38),(.55,-.72),(1,.05),(.4,.55),(-.1,.32),(-.6,.6)])
    for i in range(n):
        bord_=rg.random()<.16;x=float(rg.uniform(x0,x1));z=float(rg.uniform(z0,z1))
        if bord_: x,z=((x,z0 if rg.random()<.5 else z1) if rg.random()<.6 else (x0 if rg.random()<.5 else x1,z))
        a=float(rg.uniform(0,6.28));l=float(rg.uniform(.055,.105));w=l*float(rg.uniform(.45,.75));t=float(rg.uniform(.15,.9)) if not bord_ else float(rg.uniform(.8,1.5));c,e=np.cos(a),np.sin(a);y_=float(h(x,z));G=F*(l,w);u=G[:,0]+l;b=np.stack([x+u*np.cos(t)*c-G[:,1]*e,y_-u*np.sin(t)+.02*np.sin(G[:,1]*40),z+u*np.cos(t)*e+G[:,1]*c],-1);m=b.mean(0)
        for q in range(8): A,B_=b[q],b[(q+1)%8];L[K[int(rg.integers(4))] if q==0 else K[i%4]]+=[[m,A,B_],[m,B_,A]]
    [k.tri(m_,np.array(t_,float)) for m_,t_ in L.items() if t_]
def parapet(k,rg):
    b=lambda x0,x1,z0,z1,h,m='betonm':k.boite(m,(x0+x1)/2,Y0+h/2-.05,(z0+z1)/2,x1-x0,h+.1,z1-z0,.03,seg=2)
    # dalle, joints, caillebotis de ronde
    k.boite('betonm',(PX0+PX1)/2,Y0-.25,(PZ0+PZ1)/2,PX1-PX0,.5,PZ1-PZ0,.03,seg=2);[k.boite('noir',x,Y0+.001,(PZ0+PZ1)/2,.018,.004,PZ1-PZ0-1.1,0) for x in(-3.,1.2,5.4)];[k.boite('noir',(PX0+PX1)/2,Y0+.001,z,PX1-PX0-1.1,.004,.018,0) for z in(-14.4,-17.5)]
    for x0,x1 in((PX0,-.75),(3.15,PX1)):
        b(x0,x1,PZ1-.50,PZ1,.86);n=int((x1-x0)/.62);sacs(k,(x0+x1)/2,PZ1-.26,0,n,2,rg,Y0+.86,'jute');[k.boite('noir',float(x),Y0+.42,PZ1-.505,.018,.80,.01,0) for x in np.arange(x0+1.2,x1,1.9)]
    balcon(k,rg)
    for x,s in((PX0+.25,1),(PX1-.25,-1)): b(x-.25,x+.25,-16.2,PZ1-.5,.86);sacs(k,x,(-16.2+PZ1-.5)/2,np.pi/2,7,2,rg,Y0+.86,'jute')
    # pare-éclats : deux murets de part et d'autre de la pièce, à portée de quatre pas
    for x,z,l in((-3.7,-14.1,2.5),(5.9,-14.3,2.3)):
        b(x-l/2,x+l/2,z-.24,z+.24,1.05);sacs(k,x,z,0,int(l/.6),1,rg,Y0+1.05,'jute');k.boite('jaunep',x,Y0+.92,z-.246,l-.2,.08,.006,0);lettres(k,'passp','À COUVERT',(x,Y0+.56,z-.25),(0,0,-1),.17,.004)
def balcon(k,rg):
    """balcon de tir en porte-à-faux : dalle sur consoles d'acier, garde-corps blindés, bord avant ras pour plonger dans la vallée"""
    x0,x1,z0,z1=-.75,3.15,PZ1-.45,-9.2;m=(x0+x1)/2;zc=(z0+z1)/2;k.boite('betonm',m,Y0-.13,zc,x1-x0,.26,z1-z0,.02,seg=2);k.boite('acierb',m,Y0-.13,z1+.02,x1-x0+.04,.24,.05,.006,seg=2);danger(k,x0+.05,x1-.05,z1-.26,z1-.04,Y0+.002)
    for x in(-.4,1.2,2.8): k.ipe('rouillev',(x,Y0-.36,z0-.2),(x,Y0-.36,z1),.20,.11,.012);k.cyl('rouillev',(x,Y0-.44,z1-.12),(x,Y0-2.5,z1-1.5),.055,n=10)
    for e,x in((-1,x0+.03),(1,x1-.03)):
        k.boite('kaki',x,Y0+.52,zc+.10,.045,1.0,z1-z0-.35,.010,seg=2);[k.boite('acierb',x-e*.05,Y0+.52,z,.06,1.02,.06,.006) for z in(z0+.35,zc+.1,z1-.12)];k.cyl('acierb',(x,Y0+1.04,z0+.28),(x,Y0+1.04,z1-.06),.026,n=10);[k.cyl('acierc',(x+e*.02,Y0+y,z),(x+e*.036,Y0+y,z),.014,n=6) for y in(.12,.92) for z in np.linspace(z0+.45,z1-.2,5)]
def abri(k,rg):
    """abri couvert : voiles de béton, dalle sur IPN, sacs sur le toit ; ouvert vers la pièce"""
    x0,x1,z0,z1,h=5.3,9.3,-20.3,-16.6,2.25;m=(x0+x1)/2;c=(z0+z1)/2
    k.boite('betonm',m,Y0+h/2,z0+.15,x1-x0,h,.30,.02,seg=2);k.boite('betonm',x1-.15,Y0+h/2,c,.30,h,z1-z0,.02,seg=2);k.boite('betonm',m+.75,Y0+h/2,z1-.15,x1-x0-1.5,h,.30,.02,seg=2);k.boite('betonm',m,Y0+h+.14,c,x1-x0+.5,.28,z1-z0+.5,.03,seg=2)
    for z in(z0+.8,c,z1-.7): k.ipe('acierb',(x0+.05,Y0+h-.09,z),(x1-.3,Y0+h-.09,z),.16,.09,.010)
    k.cyl('acierb',(x0+.10,Y0,z1-.55),(x0+.10,Y0+h,z1-.55),.055,n=14);sacs(k,m,z1+.02,0,6,1,rg,Y0+h+.28,'jute');sacs(k,x0-.05,c,np.pi/2,5,1,rg,Y0+h+.28,'jute')
    # dedans : banc, radio, carte, soins, lanterne
    r=R(k,m+.3,0,z0+.62,0);k.boite('planches',m+.2,Y0+.44,z0+.62,2.6,.05,.42,.008,seg=2);[k.boite('acierb',m+.2+e*1.1,Y0+.22,z0+.62,.05,.44,.36,.004) for e in(-1,1)]
    k.boite('planches',x1-.62,Y0+.80,c-.1,.60,.045,1.7,.008,seg=2);[k.boite('acierb',x1-.62+a*.24,Y0+.39,c-.1+e*.75,.04,.78,.04,.003) for a in(-1,1) for e in(-1,1)]
    k.boite('kaki',x1-.58,Y0+.98,c+.25,.34,.30,.52,.016,seg=2);[k.cyl('noir',(x1-.755,Y0+1.02,c+.10+i*.14),(x1-.775,Y0+1.02,c+.10+i*.14),.034,n=14) for i in range(3)];k.boite('ambre',x1-.755,Y0+.90,c+.25,.006,.03,.22,0);k.cyl('acierc',(x1-.5,Y0+1.1,c+.44),(x1-.5,Y0+2.0,c+.44),.004,n=6)
    k.boite('passp',x1-.62,Y0+.826,c-.55,.42,.004,.56,0);tasse(k,x1-.74,Y0+.823,c-.20,'emailb',1.);k.boite('rougep',m-.9,Y0+1.35,z0+.36,.40,.30,.13,.012,seg=2);k.boite('passp',m-.9,Y0+1.35,z0+.427,.18,.055,.004,0);k.boite('passp',m-.9,Y0+1.35,z0+.427,.055,.18,.004,0)
    affiche(k,'affaegis',m+.9,Y0+1.45,z0+.305,1,.55,.78);paquetage(k,x1-.75,Y0,z1-.75,-1.4,rg);malle(k,x0+.7,Y0,z0+.62,.1,.7,.34,.44,'kaki');baladeuse(k,m,Y0+1.88,c)
    k.cyl('noir',(m,Y0+2.05,c),(m,Y0+h,c),.008,n=5,bouts=False);lettres(k,'jaunep','ABRI',(m+.75,Y0+h+.14,z1+.255),(0,0,1),.20,.004)
TRAPPE=(-4.7,-18.4)
def trappe(k,rg):
    """arrivée de l'échelle : margelle, panneau relevé, montants, gyrophare rouge"""
    x,z=TRAPPE;w=.62
    for a,c,l,d in((0,-w-.10,2*w+.4,.20),(0,w+.10,2*w+.4,.20),(-w-.10,0,.20,2*w),(w+.10,0,.20,2*w)): k.boite('betonm',x+a,Y0+.10,z+c,l,.30,d,.015,seg=2)
    k.boite('noir',x,Y0-.02,z,2*w,.02,2*w,0);[k.cyl('jaunep',(x+e*.23,Y0-.02,z-.42),(x+e*.23,Y0+1.10,z-.42),.022,n=10) for e in(-1,1)];[k.tuyau('jaunep',[(x+e*.23,Y0+1.10,z-.42),(x+e*.23,Y0+1.20,z-.52),(x+e*.23,Y0+1.10,z-.75),(x+e*.23,Y0+.2,z-.75)],.022,10,.08,4) for e in(-1,1)];[k.cyl('acierc',(x-.23,Y0+y,z-.42),(x+.23,Y0+y,z-.42),.014,n=8) for y in(.05,.33,.61)]
    k.boite('kaki',x+w+.24,Y0+.86,z,.07,1.24,1.26,.012,seg=2);k.boite('acierb',x+w+.19,Y0+.86,z,.03,.10,1.1,.004);[k.cyl('acier',(x+w+.14,Y0+.23,z+e*.45),(x+w+.30,Y0+.23,z+e*.45),.03,n=10) for e in(-1,1)];lettres(k,'passp','REFUGE',(x+w+.200,Y0+1.10,z),(-1,0,0),.18,.004)
    k.boite('alerte_',x,Y0-.005,z,2*w-.1,.006,2*w-.1,0);k.cyl('acierb',(x-w-.10,Y0+.25,z+w),(x-w-.10,Y0+1.35,z+w),.028,n=10);k.cyl('noir',(x-w-.10,Y0+1.35,z+w),(x-w-.10,Y0+1.40,z+w),.075,n=18);k.cyl('gyro',(x-w-.10,Y0+1.40,z+w),(x-w-.10,Y0+1.54,z+w),.058,.050,n=18)
def caisse_mun(k,x,y,z,ry,ouverte=False,rg=None):
    """caisse de bandes STAHLNEST : bois cerclé, pochoir ; ouverte, on voit la bande"""
    r=R(k,x,y,z,ry);r.b('kaki',0,.17,0,.86,.30,.40,.010,2);[r.b('acierb',e*.30,.17,0,.035,.312,.412,.003) for e in(-1,1)];[r.b('acierc',e*.445,.20,0,.02,.05,.16,.004) for e in(-1,1)]
    q=repere(x,y,z,ry);c=q(0,.17,.203);lettres(k,'jaunep','STAHLNEST',tuple(c),(float(np.sin(ry)),0,float(np.cos(ry))),.085,.003);c=q(0,.075,.203);lettres(k,'passp','30 × 113  ·  ADMT',tuple(c),(float(np.sin(ry)),0,float(np.cos(ry))),.040,.003)
    if ouverte:
        for i in range(15):
            a=q(-.34+i*.048,.335+.012*np.sin(i*1.3),-.13);b_=q(-.34+i*.048,.335+.012*np.sin(i*1.3),.08);c=q(-.34+i*.048,.335+.012*np.sin(i*1.3),.15);k.cyl('laiton',tuple(a),tuple(b_),.017,n=8);k.cyl('acierc',tuple(b_),tuple(c),.013,.003,n=8)
    else: r.b('kaki',0,.335,0,.88,.035,.42,.008,2)
def materiel(k,rg):
    y=Y0;[caisse_mun(k,*a) for a in((-.95,y,-13.9,.35,True),(-1.75,y,-14.9,1.3,False),(-1.72,y+.355,-14.88,1.42,False),(3.95,y,-15.7,-.5,True),(3.6,y,-17.2,1.9,False))]
    # tubes de rechange, douilles, bâche, jerrycans d'eau
    for e in(-1,1): k.boite('planches',-6.35,y+.30,-13.4+e*.75,.55,.60,.06,.006,seg=2)
    for i in range(4): k.cyl('acierb',(-6.53+i*.12,y+.62,-14.5),(-6.53+i*.12,y+.62,-12.35),.042,n=14);k.cyl('acier',(-6.53+i*.12,y+.62,-12.35),(-6.53+i*.12,y+.62,-12.12),.055,n=14)
    n0=len(k.P);douilles(k,2.3,-11.7,.5,.5,70,rg,Y0)
    [jerrycan(k,x,y,z,a,m) for x,z,a,m in((-6.5,-16.9,.2,'bleul'),(-6.5,-17.3,.1,'bleul'),(-6.1,-17.1,.5,'kaki'))];malle(k,8.7,y,-13.0,1.5,.8,.34,.46,'sable');k.boite('noir',8.7,y+.38,-13.0,.26,.09,.13,.02,seg=2)
    projecteur(k,-6.55,y,-12.6,.35,1.7);projecteur(k,8.95,y,-12.2,-.35,1.7);groupe(k,1.6,y,-19.8,0)
    # mât d'antenne, drapeau, filet sur la moitié arrière
    k.cyl('acierb',(-.6,y,-20.1),(-.6,y+6.6,-20.1),.05,.03,n=12);[k.cyl('acierc',(-.6-w,y+h,-20.1),(-.6+w,y+h,-20.1),.010,n=6) for h,w in((5.2,.9),(5.7,.7),(6.2,.5))];k.boite('grisc',-.6,y+4.4,-20.0,.34,.44,.18,.02,seg=2);k.boite('ledr',-.6,y+6.66,-20.1,.07,.09,.07,.01);[k.cyl('corde',(-.6,y+5.0,-20.1),(a,crete(a,b)+0.,b),.007,n=5,bouts=False) for a,b in((-4.4,-21.6),(3.6,-21.6))]
    for x,z in((-2.9,-20.0),(3.4,-20.0),(-2.9,-16.3),(3.4,-16.3)):
        k.cyl('acierb',(x,y,z),(x,y+.03,z),.13,n=20,ch=.004);k.cyl('kaki',(x,y+.03,z),(x,y+1.4,z),.036,n=14);k.cyl('acierb',(x,y+1.36,z),(x,y+1.46,z),.042,n=14,ch=.004);k.cyl('kaki',(x,y+1.4,z),(x,y+2.66,z),.028,n=14)
        ex,ez=(-1.1 if x<0 else 1.1),(-.5 if z<-18 else 1.1);k.cyl('corde',(x,y+2.6,z),(x+ex,y+.03,z+ez),.006,n=5,bouts=False);k.cyl('acierb',(x+ex,y,z+ez),(x+ex,y+.10,z+ez),.012,n=6)
    camouflage(k,-3.1,3.6,-20.1,-16.1,y+2.6,rg)
    coin_roche(k,rg);carte_tir(k)
    r=R(k,.4,y,-18.3,.25);r.b('planches',0,.70,0,1.3,.04,.70,.010,2);[r.t('acierb',[(e*.5,.01,-.26),(e*.5,.69,.22)],.014,8,.03,3) or r.t('acierb',[(e*.5,.01,.26),(e*.5,.69,-.22)],.014,8,.03,3) for e in(-1,1)];tasse(k,.7,y+.72,-18.2,'emailb',.4);tasse(k,.2,y+.72,-18.5,'emailv',1.4);k.boite('passp',.35,y+.723,-18.15,.44,.003,.32,0);chaise(k,.2,-17.4,3.0,y=y) if 0 else k.cyl('kaki',(.3,y,-17.5),(.3,y+.44,-17.5),.18,n=22,ch=.01)
    drapeau_(k,-6.2,y+1.5,-19.6,1.0,1.5) if 0 else None
    rochers(k,'bloc',[(x,float(crete(x,z))-.40*t,z,t) for x,z,t in((-8.6,-12.4,.8),(-9.2,-15.6,1.1),(-8.3,-19.4,.9),(10.9,-13.0,.9),(11.2,-16.4,1.2),(10.4,-20.6,1.0),(-4.8,-22.3,.8),(4.6,-22.2,1.1),(-1.4,-22.6,.6))],rg)
def coin_roche(k,rg):
    """là où la sergente veille : pliant, plaid, thermos, registre de garde, jumelles ; aucune tasse, elle est restée en bas"""
    x,z,y=-2.55,-12.55,Y0
    for e in(-1,1): k.tuyau('acierb',[(x+e*.24,y+.015,z-.22),(x+e*.24,y+.44,z+.20)],.013,8,.03,3);k.tuyau('acierb',[(x+e*.24,y+.015,z+.22),(x+e*.24,y+.44,z-.18),(x+e*.24,y+.90,z-.32)],.013,8,.05,4)
    for y_,z_ in((.02,-.22),(.02,.22),(.44,.20)): k.cyl('acierb',(x-.24,y+y_,z+z_),(x+.24,y+y_,z+z_),.012,n=8)
    U,V_=np.meshgrid(np.linspace(-1,1,9),np.linspace(0,1,7),indexing='ij');T,N=grille_(x+U*.23,z-.17+V_*.36,y+.445-.035*(1-U**2),k,'');k.tri('kaki',T,N);k.tri('kaki',T[:,[0,2,1]]-[0,.008,0],-N[:,[0,2,1]])
    A=np.stack([x+U*.23,y+.62+V_*.28,z-.225-V_*.095-.03*(1-U**2)],-1);a,b,c,d=A[:-1,:-1],A[1:,:-1],A[1:,1:],A[:-1,1:];T=np.concatenate([np.stack([a,b,c],2).reshape(-1,3,3),np.stack([a,c,d],2).reshape(-1,3,3)]);k.tri('kaki',T);k.tri('kaki',T[:,[0,2,1]]+[0,0,.008])
    # plaid jeté sur le dossier, plis tombants
    U,V_=np.meshgrid(np.linspace(-1,1,25),np.linspace(0,1,15),indexing='ij');q=np.abs(V_-.42);A=np.stack([x+.04+U*.20,y+.925-q*.95-.012*np.cos(U*14),z-.325+np.where(V_<.42,-.035,.03)-.02*np.sin(U*9+V_*4)*q*2.2-(q>.02)*np.where(V_<.42,1,-1)*q*.07],-1);a,b,c,d=A[:-1,:-1],A[1:,:-1],A[1:,1:],A[:-1,1:]
    for i in range(24):
        T=np.concatenate([np.stack([a[i],b[i],c[i]],1),np.stack([a[i],c[i],d[i]],1)]);m='bordl' if i%6 in(1,2) else 'sable' if i%6==4 else 'vertm';k.tri(m,T);k.tri(m,T[:,[0,2,1]])
    # caisse retournée en table : thermos, registre ouvert, crayon, jumelles
    u,w=x+.62,z+.05;malle(k,u,y,w,.12,.56,.40,.40,'sable');h=y+.425
    k.cyl('acier',(u-.15,h,w-.06),(u-.15,h+.21,w-.06),.040,n=22,ch=.004);k.cyl('kaki',(u-.15,h+.03,w-.06),(u-.15,h+.16,w-.06),.0415,n=22);k.cyl('noir',(u-.15,h+.21,w-.06),(u-.15,h+.265,w-.06),.036,.032,n=22,ch=.004)
    for e in(-1,1): k.boite('passp',u+.08+e*.075,h+.008,w+.05,.145,.012,.20,.002,ry=.15)
    k.boite('noir',u+.08,h+.002,w+.05,.31,.004,.215,0,ry=.15);[k.boite('grisc',u+.08+e*.075,h+.0146,w-.02+i*.022,.105,.0008,.003,0,ry=.15) for e in(-1,1) for i in range(7) if e<0 or i<4];k.cyl('jaunep',(u+.12,h+.02,w+.13),(u+.24,h+.02,w+.09),.0038,n=6)
    for e in(-1,1): k.cyl('noir',(u-.02+e*.032,h+.03,w-.15),(u+.0+e*.036,h+.03,w-.02),.024,.030,n=18,ch=.003)
    k.boite('noir',u-.01,h+.034,w-.09,.05,.022,.05,.004)
def carte_tir(k):
    """carte de tir vissée au parapet : distances apprises par cœur, tracées à la peinture"""
    x,y,z=-1.62,Y0+.50,PZ1-.525;n=(0,0,-1);k.boite('toler',x,y,z,1.05,.62,.016,.004,seg=2);k.boite('noir',x,y,z-.009,.99,.56,.003,0)
    lettres(k,'jaunep','CARTE DE TIR',(x,y+.215,z-.012),n,.052,.002)
    for i,(a,b) in enumerate((('REBORD','65'),('BOIS','110'),('COL','175'))): lettres(k,'passp',a,(x+.22,y+.10-i*.115,z-.012),n,.055,.002);lettres(k,'jaunep',b,(x-.32,y+.10-i*.115,z-.012),n,.072,.002);k.boite('grisc',x,y+.045-i*.115,z-.0115,.92,.003,.001,0)
    lettres(k,'rougep','LAISSE-LES VENIR',(x,y-.235,z-.012),n,.040,.002);[k.cyl('acierc',(x+a*.49,y+b*.275,z-.022),(x+a*.49,y+b*.275,z-.008),.011,n=6) for a in(-1,1) for b in(-1,1)]
def volet(k,c,a,x,y,z,e):
    """volet de bouclier : tôle découpée à pans coupés, cadre, nervures soudées, épiscope et poignée côté servant"""
    ca,sa=np.cos(e*.24),np.sin(e*.24);cr,sr=np.cos(-.10),np.sin(-.10)
    def q(u,v,w): vv=v*cr-w*sr;ww=v*sr+w*cr;return np.array([x+u*ca+ww*sa,y+vv,z-u*sa+ww*ca])
    F=[(-.46*e,-.58),(.30*e,-.58),(.46*e,-.34),(.46*e,.22),(.20*e,.58),(-.46*e,.58),(-.46*e,.40),(-.38*e,.30),(-.38*e,-.12),(-.46*e,-.22)]
    import bmesh
    b=bmesh.new();A=[b.verts.new(q(u,v,-.018).tolist()) for u,v in F];B=[b.verts.new(q(u,v,.018).tolist()) for u,v in F];b.faces.new(A);b.faces.new(B[::-1]);[b.faces.new((A[i],A[(i+1)%10],B[(i+1)%10],B[i])) for i in range(10)];bmesh.ops.recalc_face_normals(b,faces=b.faces);bmesh.ops.bevel(b,geom=list(b.edges),offset=.004,segments=1,affect='EDGES');k.bm(c,b,None,35)
    C=[q(u*.93,v*.95,-.026) for u,v in F];[k.cyl(a,tuple(C[i]),tuple(C[(i+1)%10]),.011,n=6,bouts=False) for i in range(10)]
    [k.cyl(a,tuple(q(-.34*e,v,-.024)),tuple(q(.40*e,v-.06,-.024)),.013,n=6,bouts=False) for v in(-.26,.12)]
    p=q(.08*e,.34,0);k.boite(a,*p,.24,.11,.07,.010,seg=2,ry=e*.24,rx=-.10);k.tuyau(a,[tuple(q(.30*e,-.44,-.02)),tuple(q(.30*e,-.44,-.08)),tuple(q(.30*e,-.24,-.08)),tuple(q(.30*e,-.24,-.02))],.011,7,.02,3)
def admt(k,rg):
    """tourelle : socle scellé (fixe), affût qui tourne (admt-az), pièce double qui monte et descend (admt-el) ; la bouche regarde +z"""
    x,yp,z=PIV;M=k.mat
    k.cyl('betonm',(x,Y0-.05,z),(x,Y0+.30,z),.98,n=40,ch=.03);k.cyl('acierb',(x,Y0+.30,z),(x,Y0+.36,z),.70,n=40,ch=.008);[k.cyl('acierc',(x+.60*np.cos(a),Y0+.36,z+.60*np.sin(a)),(x+.60*np.cos(a),Y0+.395,z+.60*np.sin(a)),.026,n=6) for a in np.arange(12)*np.pi/6];k.cyl('kaki',(x,Y0+.36,z),(x,Y0+.72,z),.44,.36,n=36);[k.boite('kaki',x+.46*np.cos(a),Y0+.46,z+.46*np.sin(a),.24,.22,.03,.004,ry=-float(a)) for a in np.arange(8)*np.pi/4]
    lettres(k,'jaunep','ADMT-1',(x,Y0+.16,z-.985),(0,0,-1),.12,.004)
    def pal(n):
        q=lambda b,c,r,ro,m=.4,**p:(b+n,M(b+n,c,r,ro,m,part='admt-'+n,**p))[0];return dict(c=q('t_corps','4d5546','metal',.55,.45),a=q('t_acier','30353a','metal',.42,.85),n=q('t_noir','17191c','metal',.6,.4),j=q('t_jaune','a8842c','peint',.75,0.),l=q('t_laiton','b08a45','metal',.35,.9),r=q('t_rose','a94672','peint',.7,0.),g=q('t_grip','202020','caout',.85,0.),v=q('t_verre','3a5c6a','metal',.08,.6))
    p=pal('az');c,a,n,j=p['c'],p['a'],p['n'],p['j']
    k.cyl(a,(x,Y0+.72,z),(x,Y0+.80,z),.52,n=44,ch=.006);[k.boite(n,x+.525*np.cos(t),Y0+.76,z+.525*np.sin(t),.024,.05,.022,0,ry=-float(t)) for t in np.arange(44)*2*np.pi/44];k.boite(c,x,Y0+.88,z-.05,.98,.16,.70,.02,seg=2)
    for e in(-1,1):
        k.boite(c,x+e*.44,Y0+1.20,z,.09,.62,.46,.02,seg=2);k.cyl(a,(x+e*.36,yp,z),(x+e*.55,yp,z),.12,n=28,ch=.008);[k.cyl(n,(x+e*.55,yp+.08*np.cos(t),z+.08*np.sin(t)),(x+e*.562,yp+.08*np.cos(t),z+.08*np.sin(t)),.013,n=6) for t in np.arange(6)*np.pi/3]
        # bouclier en deux volets inclinés, fente au centre pour les tubes et la visée
        volet(k,c,a,x+e*.86,Y0+1.33,z+.46,e);k.boite(c,x+e*.86,Y0+.70,z+.53,.86,.22,.03,.008,seg=2,ry=e*.24,rx=.25);k.boite(p['r'],x+e*.98,Y0+1.40,z+.466,.12,.86,.012,0,ry=e*.24,rx=-.10);[k.cyl(a,(x+e*(.50+.24*i),Y0+.88+w,z+.48-.05*i),(x+e*(.50+.24*i),Y0+.88+w,z+.535-.05*i),.015,n=6) for i in range(4) for w in(0,.82)];k.tuyau(a,[(x+e*.46,Y0+.98,z+.12),(x+e*.76,Y0+1.02,z+.40)],.022,8,.03,3)
    # commandes : guidon à deux poignées, détente, pupitre
    k.boite(c,x,Y0+1.03,z-.44,.10,.30,.10,.012,seg=2);k.boite(c,x+.62,Y0+1.06,z-.10,.34,.44,.50,.02,seg=2);k.boite(j,x+.62,Y0+1.20,z-.352,.26,.05,.004,0);lettres(k,p['j'],'STAHLNEST',(x+.794,Y0+1.08,z-.10),(1,0,0),.055,.003)
    p=pal('el');c,a,n,j=p['c'],p['a'],p['n'],p['j']
    k.boite(c,x,yp,z-.05,.50,.26,.78,.02,seg=2);k.boite(a,x,yp+.15,z-.10,.40,.05,.56,.010,seg=2);[k.boite(n,x,yp+.18,z-.34+i*.06,.36,.012,.03,.002) for i in range(8)]
    for e in(-1,1):
        u=x+e*.135;k.cyl(a,(u,yp,z+.30),(u,yp,z+.62),.075,.062,n=22,ch=.004);k.cyl(a,(u,yp,z+.62),(u,yp,z+1.98),.036,.032,n=20);[k.cyl(n,(u,yp,z+.68+i*.055),(u,yp,z+.70+i*.055),.058,n=18) for i in range(13)];k.cyl(n,(u,yp,z+1.90),(u,yp,z+2.14),.052,n=20,ch=.006);[k.boite(a,u,yp,z+1.95+i*.055,.112,.030,.024,.003) for i in range(3)];k.cyl(n,(u,yp,z+2.139),(u,yp,z+2.143),.026,n=16)
        k.tuyau(a,[(x+e*.20,yp-.02,z-.44),(x+e*.27,yp-.02,z-.60),(x+e*.27,yp+.10,z-.64)],.018,9,.04,4);k.cyl(p['g'],(x+e*.27,yp-.02,z-.63),(x+e*.27,yp+.13,z-.645),.027,n=14);k.boite(j,x+e*.27,yp+.145,z-.645,.03,.02,.03,.004)
    k.boite(c,x,yp-.02,z+.52,.42,.05,.30,.010,seg=2)
    # lunette et œilleton, bande qui entre à droite
    k.cyl(n,(x,yp+.33,z-.34),(x,yp+.33,z+.22),.050,n=22,ch=.004);k.cyl(n,(x,yp+.33,z+.22),(x,yp+.33,z+.36),.050,.074,n=24);k.cyl(p['v'],(x,yp+.33,z+.352),(x,yp+.33,z+.358),.066,n=24);k.cyl(p['g'],(x,yp+.33,z-.42),(x,yp+.33,z-.34),.062,.052,n=22);[k.boite(a,x,yp+.24,z+w,.06,.13,.05,.006) for w in(-.22,.10)]
    for i in range(12): t=i/11;u,w=x+.27+.26*t,yp+.05-.22*t**2;k.cyl(p['l'],(u,w,z-.14),(u,w,z+.03),.015,n=8);k.cyl(a,(u,w,z+.03),(u,w,z+.085),.012,.003,n=8)
def matieres_(k):
    V.matieres_(k);M=k.mat;M('gyro','ff2a1c','lueur',em=30,vif=1);M('alerte_','ff3a26','lueur',em=5,vif=1);M('laiton','b08a45','metal',.35,.9)
def geometrie():
    k=Kit();matieres_(k);rg=np.random.default_rng(311);crete_(k,rg);parapet(k,rg);abri(k,rg);trappe(k,rg);materiel(k,rg);admt(k,rg);return fin(k)
def contexte():
    k=Kit();V.matieres_(k);rg=np.random.default_rng(3);V.falaise(k,rg);X,Z=np.meshgrid(np.linspace(-60,60,81),np.linspace(-6,90,67),indexing='ij');T,N=grille_(X,Z,sol(X,Z),k,'');k.tri('therbe',T,N);return fin(k)
def observateurs():
    P=[(float(x),Y0+h,float(z)) for h in(.7,1.65,2.9) for x in(-6.4,-3.4,-.4,2.8,5.0,8.6) for z in(-19.4,-17.4,-15.2,-12.2)];return P+[(7.4,Y0+h,-18.4) for h in(.6,1.6)]+[(0,40,-4),(-12,34,-6),(14,34,-6),(1,3,30),(1,2,50),(-8,2,20),(8,2,20)]+[(float(x),float(y),float(z)) for x in(-30,-12,1,14,34) for y,z in((6,24),(22,14),(38,8),(34,34))]
def lumieres(g):
    g['monde']('vallee.hdr',1.0);soleil((1.,.62,.47),2.6,nom='soleil',vers=tuple(SOLEIL),ang=.02);lampe(g,(7.3,Y0+1.86,-18.45),30,(1,.72,.42),.05)
    for x,z,v in((-6.55,-12.6,(-4,0,14)),(8.95,-12.2,(6,0,16))): g['projecteur']((x,Y0+2.0,z+.3),v,420,(.86,.92,1.),50)
    x,z=TRAPPE;lampe(g,(x-.72,Y0+1.47,z+.62),26,(1,.10,.05),.05,vif=True);g['surface']((.4,Y0+2.45,-18.2),(.4,Y0,-18.2),22,(1,.78,.55),1.2,.2)
