from zones.commun import *
from zones.roche import rocher,rochers
# La caverne : parois et voûte de roche, cintres d'acier, puits de lune au-dessus du cerisier
CENTRE=(0,6.,22);DMAX=90;SALE=.3;MOUILLE=.0;EXPO=3.2;COUPE=.9;PX,PZ,PR=0.,29.7,3.9
X0,X1,Z0,Z1,RA=-30.6,30.6,-13.8,54.4,8.
# tout est éclairé par sommet, sauf le linteau de béton (petite carte de lumière)
loin=lambda c:~((np.abs(c[:,1]+.35)<.4)&(np.abs(c[:,2]-43.2)<.5))
def contour(n,marge=0.):
    """rectangle arrondi parcouru dans le sens trigonométrique, n points à pas régulier"""
    a,b,c,d,r=X0+marge,X1-marge,Z0+marge,Z1-marge,RA;P=[]
    for cx,cz,t in((b-r,d-r,0),(a+r,d-r,1),(a+r,c+r,2),(b-r,c+r,3)): P+=[(cx+r*np.cos(t*np.pi/2+q),cz+r*np.sin(t*np.pi/2+q)) for q in np.linspace(0,np.pi/2,9)]
    P=np.array(P+P[:1]);L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];s=np.linspace(0,L[-1],n+1);return np.stack([np.interp(s,L,P[:,0]),np.interp(s,L,P[:,1])],1)
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(233);n=132;C=contour(n);k.mt[k.T['roche']]['detail']=1
    c=np.array([0,20.])
    # une seule nappe : du pied des parois (-12 m) à la lèvre du puits
    V=[(y,0.) for y in np.linspace(-12.5,6.5,15)]+[(6.5+9.5*np.sin(t*np.pi/2),t) for t in np.linspace(.07,1,17)];A=np.zeros((n+1,len(V),3))
    for j,(y,t) in enumerate(V):
        an=np.arctan2(C[:,1]-PZ,C[:,0]-PX);E=np.stack([PX+PR*np.cos(an),PZ+PR*np.sin(an)],1);q=C*(1-t)+E*t;A[:,j,0]=q[:,0];A[:,j,1]=y;A[:,j,2]=q[:,1]
    def sens(p):
        d=np.array([0-p[0]*.9,0,20-p[2]]);h=np.clip((p[1]-5)/9,0,1);r=np.hypot(p[0]-PX,p[2]-PZ);d/=np.linalg.norm(d)+1e-6;v=d*(1-h)+np.array([0,-1.,0])*h;f=np.clip((r-PR)/3.,0,1);return v*f*(1. if p[1]>-11 else .4)
    G_=rocher(k,'roche',A[:,::-1],2.3,sens,.42,1.0,3.)
    # la roche ne mord jamais sur les pièces : on la repousse hors de leur emprise, puis on recalcule ses normales
    def borne(P):
        Q=P.reshape(-1,3);b=Q[:,1]<9.9;h=(np.abs(Q[:,0])<27.6)&(Q[:,2]>-12.0)&(Q[:,2]<51.6)&b
        for ax,v,sg in((0,27.7,1),(0,-27.7,-1),(2,-12.1,-1),(2,51.7,1)):
            c=Q[h];d=np.stack([27.6-Q[:,0],Q[:,0]+27.6,Q[:,2]+12.,51.6-Q[:,2]],1).argmin(1);i={(0,1):0,(0,-1):1,(2,-1):2,(2,1):3}[(ax,sg)];m_=h&(d==i);Q[m_,ax]=v
        Q[:,1]=np.where((np.abs(Q[:,0])<27)&(Q[:,2]>-11)&(Q[:,2]<51)&(Q[:,1]>6),np.maximum(Q[:,1],10.4),Q[:,1]);return Q.reshape(P.shape)
    from zones.roche import lisse_n
    P=borne(np.array(k.P[-1],float));k.P[-1]=P.astype('f4');k.N[-1]=lisse_n(P,38).astype('f4')
    # normales vers l'intérieur
    P,N=k.P[-1],k.N[-1];ce=np.array([0,1.,20.]);s=((P.mean(1)-ce)*np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0])).sum(1)>0
    if s.mean()>.5: k.P[-1]=P[:,[0,2,1]];k.N[-1]=-N[:,[0,2,1]]
    # recousu au départ du contour
    # épaulement rocheux au-dessus des salles de service, linteau de béton et plantes rampantes
    U=np.linspace(-29.6,30.2,58);W=[(43.35,-.34,0),(44.0,.35,.5),(45.1,1.35,1.),(46.6,2.4,1.3),(48.2,3.9,1.3),(49.9,5.8,1.1),(51.6,8.2,.6),(53.4,11.2,.1)];E=np.array([[(u,y,z) for z,y,f in W] for u in U]);F={round(z,2):f for z,y,f in W}
    rocher(k,'roche',E,1.5,lambda p:np.array([0,.55,-.75])*min(1.,max(0.,(p[2]-43.35)*.8)),.75,1.1,17.);P=np.array(k.P[-1],float);P[...,2]=np.maximum(P[...,2],43.3);P[...,1]=np.maximum(P[...,1],-.40);k.P[-1]=P.astype('f4');k.N[-1]=lisse_n(P,38).astype('f4')
    if np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0])[:,1].mean()<0: k.P[-1]=k.P[-1][:,[0,2,1]];k.N[-1]=-k.N[-1][:,[0,2,1]]
    k.boite('betcirc',-3.4,-.42,43.28,47.0,.34,.46,.012,seg=2);k.boite('acierb',-3.4,-.235,43.06,47.0,.03,.05,.004);[liane(k,float(x),-.26,43.02,float(rg.uniform(.25,.8)),rg) for x in np.arange(-26.4,19.6,.62) if rg.random()<.55]
    [buisson(k,float(x),.25+.3*float(rg.random()),44.2,.34,.9,rg,16) for x in np.arange(-25,19,2.3)]
    # puits : cheminée de roche, couronne d'acier, verrière
    m=28;a=np.linspace(0,2*np.pi,m+1);H=np.linspace(15.6,24,6);B=np.stack([np.stack([PX+(PR+.1)*np.cos(a),np.full(m+1,y),PZ+(PR+.1)*np.sin(a)],1) for y in H],1);g=rocher(k,'roche',B,.7,lambda p:np.array([PX-p[0],0,PZ-p[2]])/PR*(0 if p[1]<16 else 1),.8,.5,9.);P=k.P[-1];s=((P.mean(1)-np.array([PX,20,PZ]))*np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]))[:,[0,2]].sum(1)>0
    if s.mean()>.5: k.P[-1]=P[:,[0,2,1]];k.N[-1]=-k.N[-1][:,[0,2,1]]
    k.tuyau('acierb',[(PX+(PR-.35)*np.cos(q),15.75,PZ+(PR-.35)*np.sin(q)) for q in a],.11,10,.02,2);k.tuyau('acierc',[(PX+(PR-.50)*np.cos(q),15.62,PZ+(PR-.50)*np.sin(q)) for q in a],.035,8,.02,2)
    for i in range(12): q=i*np.pi/6;k.ipe('acierb',(PX+(PR-.35)*np.cos(q),15.8,PZ+(PR-.35)*np.sin(q)),(PX+(PR+1.5)*np.cos(q),15.2,PZ+(PR+1.5)*np.sin(q)),.16,.09,.008);k.boite('led',PX+(PR-.52)*np.cos(q),15.52,PZ+(PR-.52)*np.sin(q),.40,.02,.05,0,ry=-q+np.pi/2)
    k.cyl('ciels',(PX,24,PZ),(PX,24.05,PZ),PR+.6,n=28);[k.boite('acierb',PX+u,23.6,PZ,.09,.14,2*PR,.004) for u in(-2.4,-.8,.8,2.4)];[k.boite('acierb',PX,23.6,PZ+u,2*PR,.14,.09,.004) for u in(-2.4,-.8,.8,2.4)]
    # cintres : arcs à treillis tous les onze mètres, tirants d'ancrage, chemins de câbles et projecteurs
    for z in(-8.,3.2,14.4,41.2,49.6):
        X=np.linspace(-1,1,25);Q=[(29.2*x,(-9.2 if abs(x)>.999 else 0)+7.2+7.4*np.sqrt(max(0,1-abs(x)**2.6)),z) for x in X];Q[0]=(-29.2,7.2,z);Q[-1]=(29.2,7.2,z)
        for u in(-.22,.22):
            for a_,b_ in zip(Q,Q[1:]): k.cyl('acierb',(a_[0],a_[1],a_[2]+u),(b_[0],b_[1],b_[2]+u),.055,n=8,bouts=False)
        for a_,b_ in zip(Q,Q[1:]): k.cyl('acierb',(a_[0]*.985,a_[1]-.42,z),(b_[0]*.985,b_[1]-.42,z),.045,n=8,bouts=False);k.cyl('acierb',(a_[0],a_[1],z-.22),(b_[0]*.985,b_[1]-.42,z),.022,n=6,bouts=False);k.cyl('acierb',(b_[0],b_[1],z+.22),(b_[0]*.985,b_[1]-.42,z),.022,n=6,bouts=False)
        for e in(-1,1): k.ipe('acierb',(e*29.2,-11,z),(e*29.2,7.2,z),.30,.24,.014,(0,0,1));[k.boite('acierc',e*29.45,y,z,.06,.5,.5,.006) for y in(-3,1.,5.)]
        for x in(-20,-9,9,20): y=7.2+7.4*np.sqrt(1-abs(x/29.2)**2.6)-.55;k.boite('acierb',x,y-.18,z,.34,.22,.26,.012,seg=2);k.boite('tubec',x,y-.295,z,.28,.012,.20,0)
    for e in(-1,1): [k.cyl('acierb',(e*28.6,3.0+j*.22,-9),(e*28.6,3.0+j*.22,50),.035,n=8,bouts=False) for j in range(3)]
    # éboulis au pied, franges de lierre qui descendent du puits
    rochers(k,'roche',[(float(rg.uniform(27.6,29.4))*e,-11.6,float(z),float(rg.uniform(.7,1.7))) for e in(-1,1) for z in np.arange(-8,51,6.5)],rg)
    [liane(k,PX+(PR-.25)*np.cos(q),15.9,PZ+(PR-.25)*np.sin(q),float(rg.uniform(1.2,3.6)),rg,(.7,1.15)) for q in np.arange(0,6.28,.30)]
    return fin(k)
def contexte():
    k=Kit();palette(k);B=k.boite;B('betcirc',0,-4.7,28,54,.2,30,0);B('toitg',0,3.6,0,54,.3,23,0);B('betcirc',0,-.2,14.2,54,.4,5.6,0);B('betcirc',-17.8,-.2,22,17.6,.3,10,0);B('toitg',18.6,3.9,21,16.4,.3,8,0);B('betcirc',0,-9.3,30,54,.2,40,0);B('toitg',-3.5,-.6,47.2,47,.2,8.4,0);return fin(k)
def observateurs(): return [(x,y,z) for x,y,z in((0,1.7,14.5),(-20,1.7,14.5),(20,1.7,14.5),(-24,1.7,20),(-14,1.7,22),(-20,1.7,32),(-9,1.7,35),(0,-2.9,25),(-6,-2.9,33),(8,-2.9,33),(20,-2.9,33),(-24,-2.9,40),(0,-2.9,40),(18,-2.9,40),(25,-2.9,30),(0,6.6,9),(7,6.6,5),(-7,6.6,4),(17,5.8,17),(25,8.6,19),(19,8.6,21),(26,8.6,24),(0,10,24),(0,3,-13),(-29,2,10),(29,2,10),(29,-6,30),(-29,-6,30),(0,2,52),(22,-7.5,46),(0,6.6,3))]
def lumieres(g):
    g['nuit'](.10,(.46,.44,.60));g['surface']((PX,23.5,PZ),(PX,0,PZ),5200,(.66,.62,.84),6.4,6.4)
    for z in(-8.,3.2,14.4,41.2,49.6):
        for x in(-20,-9,9,20): y=7.2+7.4*np.sqrt(1-abs(x/29.2)**2.6)-.95;g['surface']((x,y,z),(x*1.25,y-9,z),150,(1,.80,.58),.28,.20)
    for i in range(6): q=i*np.pi/3;lampe(g,(PX+(PR-.7)*np.cos(q),15.3,PZ+(PR-.7)*np.sin(q)),60,(1,.78,.55),.12)
    # rasants chauds au pied des parois : la roche garde du relief dans l'ombre
    for e in(-1,1):
        for z in(-5,8,21,34,47): g['surface']((e*27.8,-3.6,z),(e*31.,4,z),130,(1,.66,.40),1.6,.3)
    for x in(-20,-7,7,20): g['surface']((x,-3.0,52.4),(x,4,55),130,(1,.66,.40),1.6,.3);g['surface']((x,4.1,-12.),(x,9,-14.5),90,(1,.66,.40),1.6,.3)
