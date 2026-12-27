# Intérieurs du refuge : béton peint usé, tôle au plafond, planches de récupération, documents de garde aux murs, paquetages à la place des plantes en pot.
# À importer EN DERNIER dans une pièce, après commun, mobilier et meubles.
from zones.refuge import *
from zones.commun import marquer_degagement
import zones.refuge as F_
import zones.meubles as U_
def abri(k,sol='resine',mur=True,**plus):
    """matières d'intérieur : planches grisées, toile kaki, peinture d'atelier ; `plus` change ou garde (None) une matière"""
    M=k.mat;M('boisu','7c705e','planche',.88);M('boisd','564c40','planche',.9);M('solu',{'resine':'4d5550','gris':'53555a','ocre':'5c5548'}.get(sol,sol),'sol',.5);M('tolu','50555a','metal',.5,.4)
    d=dict(noyer='boisu',noyerf='boisd',chene='boisu',cheneb='boisu',parq='boisu',parqf='boisd',planche='boisu',lainec='toile',cuirn='toilek',laine='couv')
    if mur: d.update(endb='betons',endg='betonm')
    refuge(k,**{**d,**plus})
    for a,b in plus.items(): b is None and k.T.update({a:_propre(k,a)})
def _propre(k,a): return next(i for i,m in enumerate(k.mt) if m['n']==a)
def lames(k,x0,x1,z0,z1,rg,mats=None,p=None,l=None,y=0.,axe='x',L=None):
    """sol de béton peint : dalles coulées, joints secs, reprises de peinture et filet jaune d'atelier"""
    k.boite('solu',(x0+x1)/2,y-.012,(z0+z1)/2,x1-x0,.024,z1-z0,0);n=max(1,round((x1-x0)/2.4));m=max(1,round((z1-z0)/2.4))
    [k.boite('joint',x0+(x1-x0)*i/n,y+.0005,(z0+z1)/2,.010,.003,z1-z0,0) for i in range(1,n)];[k.boite('joint',(x0+x1)/2,y+.0005,z0+(z1-z0)*j/m,x1-x0,.003,.010,0) for j in range(1,m)]
    for i in range(max(1,int((x1-x0)*(z1-z0)/38))):
        w,d=float(rg.uniform(.5,.9)),float(rg.uniform(.4,.7));a,b=float(rg.uniform(x0+w,x1-w)),float(rg.uniform(z0+d,z1-d));k.boite('tolu',a,y+.003,b,w,.006,d,.002);[k.cyl('acier',(a+e*(w/2-.04),y+.006,b+f*(d/2-.04)),(a+e*(w/2-.04),y+.010,b+f*(d/2-.04)),.011,n=6) for e in(-1,1) for f in(-1,1)]
def lattes(k,x0,x1,z0,z1,y,axe='z',pas=None,l=None,h=None,mat=None,traverse=None):
    if h and h<.04: k.boite('caill',(x0+x1)/2,y+.02,(z0+z1)/2,x1-x0,.02,z1-z0,0);return
    F_.lattes(k,x0,x1,z0,z1,y,axe)
def bougie(k,x,y,z,h=.2,mat=None,rg=None,n=0):
    """à la place des vases : boîte de conserve et bougie entamée"""
    k.cyl('galva',(x,y,z),(x,y+.085,z),.036,n=18);[k.cyl('galva',(x,y+q,z),(x,y+q+.006,z),.0375,n=18) for q in(.02,.04,.06)];k.cyl('passp',(x,y+.085,z),(x,y+.125,z),.020,.017,n=12);k.cyl('chaud',(x,y+.128,z),(x,y+.158,z),.008,.001,n=8)
vase=bougie;U_.vase=bougie;M_.vase=bougie
def lampadaire(k,x,z,vers,h=1.8,mat=None,lum=None,y=0.): projecteur(k,x,y,z,float(np.arctan2(vers[0]-x,vers[2]-z)),1.45)
def cachepot(k,x,y,z,r,rg,h=.30,mat=None,plante=None):
    if r>.15: barda(k,x,y,z,rg,int(rg.integers(4)))
    else: M_.cachepot(k,x,y,z,r,rg,h,'galva',plante or 'touffe')
def garnir(k,rg,x0,x1,z0,z1,y,n,eviter=(),types=None,r=.42,pres=1.15,porte=1.6,marge=1.0):
    """pose du barda le long des murs restés libres : jamais devant une ouverture, un poste du jeu, ni dans un passage de moins de `marge` mètre"""
    import json,os
    from scipy import ndimage
    J=json.load(open(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/postes.json'));p=.06;W,H_=int((x1-x0)/p),int((z1-z0)/p);O=np.zeros((H_,W),bool)
    P=np.concatenate([np.asarray(q,'f8') for q in k.P]);P=P[(P[:,:,1].max(1)>y+.10)&(P[:,:,1].min(1)<y+1.5)&(P[:,:,0].max(1)>x0-.2)&(P[:,:,0].min(1)<x1+.2)&(P[:,:,2].max(1)>z0-.2)&(P[:,:,2].min(1)<z1+.2)]
    E=np.max([np.linalg.norm(P[:,a]-P[:,b],axis=1) for a,b in((0,1),(1,2),(2,0))],0)
    for lo,hi in((-1,.06),(.06,.3),(.3,1.2),(1.2,40)):
        q=P[(E>lo)&(E<=hi)]
        if not len(q): continue
        m=max(1,int(np.ceil(min(hi,16)/.05)));a,b=np.meshgrid(np.arange(m+1)/m,np.arange(m+1)/m);g=a+b<=1.0001;a,b=a[g],b[g];pas=max(1,1500000//len(a))
        for i in range(0,len(q),pas):
            t=q[i:i+pas];X=(t[:,0,None]+(t[:,1]-t[:,0])[:,None]*a[None,:,None]+(t[:,2]-t[:,0])[:,None]*b[None,:,None]).reshape(-1,3);X=X[(X[:,1]>y+.10)&(X[:,1]<y+1.5)];u=((X[:,0]-x0)/p).astype(int);v=((X[:,2]-z0)/p).astype(int);s=(u>=0)&(u<W)&(v>=0)&(v<H_);O[v[s],u[s]]=True
    B=np.pad(O,1,constant_values=False);D_=ndimage.distance_transform_edt(~O)*p;posés=[]
    bord=[]
    for s in np.arange(x0+.5,x1-.4,.25): bord+=[(s,z0+r+.06,0.,(0,-1)),(s,z1-r-.06,np.pi,(0,1))]
    for s in np.arange(z0+.5,z1-.4,.25): bord+=[(x0+r+.06,s,np.pi/2,(-1,0)),(x1-r-.06,s,-np.pi/2,(1,0))]
    rg.shuffle(bord)
    Q=[(a[1],a[3],pres) for a in J['postes'] if abs(a[2]-y)<1.2]+[(a[1],a[3],porte) for a in J['portes'] if abs(a[2]-y)<1.6]+[(*e,1.0) if len(e)==2 else e for e in eviter]
    for x,z,ry,(dx,dz) in bord:
        x,z=float(x),float(z)
        if len(posés)>=n: break
        if any((x-a)**2+(z-b)**2<c*c for a,b,c in Q) or any((x-a)**2+(z-b)**2<1.5**2 for a,b in posés): continue
        i,j=int((z-z0)/p),int((x-x0)/p)
        if D_[i,j]<r-.10: continue
        # mur continu derrière, sur 1,3 m de large
        ok=True
        for t in np.arange(-.65,.66,.13):
            a,b=(x+t if dx==0 else (x0+.02 if dx<0 else x1-.02)),(z+t if dz==0 else (z0+.02 if dz<0 else z1-.02));u,v=int((a-x0)/p),int((b-z0)/p);S=O[max(0,v-3):v+4,max(0,u-3):u+4]
            if not S.size or not S.any(): ok=False;break
        if not ok: continue
        # passage restant devant
        a,b=x-dx*(r+marge*.5),z-dz*(r+marge*.5);u,v=int((a-x0)/p),int((b-z0)/p)
        if not(0<=u<W and 0<=v<H_) or D_[v,u]<marge*.5: continue
        t=(types or (0,1,1,2,2,3,4))[len(posés)%len(types or (0,1,1,2,2,3,4))];q=k.P and len(k.P)
        if t in(1,2): (malle(k,x,y,z,ry,.78,.34,.44,('kaki','vertm','sable')[len(posés)%3]),malle(k,x,y+.35,z,ry+.08,.62,.27,.36,'sable')) if t==1 else paquetage(k,x,y,z,ry,rg)
        else: barda(k,x,y,z,rg,t)
        # Contrôle des ouvertures réellement jouables après les changements de plan.
        # On consomme le même tirage et ne remplit pas ce point ailleurs : le décor
        # voisin garde exactement son implantation et son éclairage.
        if len(k.P)>q:
            P_=np.concatenate(k.P[q:]);lo=P_.min((0,1));hi=P_.max((0,1))
            bloqué=any(abs(x-a)<.035 and abs(y-b)<.035 and abs(z-c)<.035 for a,b,c in J.get('approches_a_degager',()))
            if bloqué: marquer_degagement(k,q)
            for door in J.get('portes_actuelles',()):
                if bloqué: break
                if abs(door.get('y',0)-y)>.12: continue
                a,b=door['x'],door['z'];w=door['width']*.50
                u,v=(1.03,w+.02) if door['axis']=='x' else (w+.02,1.03)
                if lo[0]<a+u and hi[0]>a-u and lo[2]<b+v and hi[2]>b-v:
                    marquer_degagement(k,q)
                    break
        posés.append((x,z))
    print('barda',len(posés),[(round(a,1),round(b,1)) for a,b in posés]);return posés
