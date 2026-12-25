# Le porteur AEGIS « Goéland » : quatre soufflantes carénées, poutre centrale, harnais de largage. Origine : point d'attache du soldat (épaules), nez vers −z.
from zones.ile import *
PLAN=(.06,.9);CENTRE=(0,-1.2,0);DMAX=9;SALE=.5;MOUILLE=0;EXPO=2.4;COUPE=.8;POSE=0;KVU=2
def loin(c): return np.zeros(len(c),bool)
ROT={'rotor-1':(-3.1,1.35,-2.7),'rotor-2':(3.1,1.35,-2.7),'rotor-3':(-3.1,1.35,2.9),'rotor-4':(3.1,1.35,2.9)}
def matieres_d(k):
    matieres_(k);M=k.mat;M('coqued','3c434b','metal',.42,.5);M('coquec','767d84','metal',.45,.45);M('roseA','d8437c','peint',.5);M('feux','ff3a2a','lueur',em=28);M('feuv','4dffa0','lueur',em=22);M('bleuA','7fd0ff','lueur',em=14);M('sanglek','23262a','tissu',.9);M('optique','0a0d12','verre' if 0 else 'metal',.08,.2);M('pale','1b1d21','metal',.35,.4)
def tore(k,m,c,R,r,n=40,s=12,ry=0):
    P=np.array([[(c[0]+(R+r*np.cos(b))*np.cos(a),c[1]+r*1.5*np.sin(b),c[2]+(R+r*np.cos(b))*np.sin(a)) for b in np.linspace(0,2*np.pi,s+1)] for a in np.linspace(0,2*np.pi,n+1)]);O=np.array([[(np.cos(b)*np.cos(a),np.sin(b),np.cos(b)*np.sin(a)) for b in np.linspace(0,2*np.pi,s+1)] for a in np.linspace(0,2*np.pi,n+1)])
    q=lambda A:np.concatenate([np.stack([A[:-1,:-1],A[1:,1:],A[1:,:-1]],2).reshape(-1,3,3),np.stack([A[:-1,:-1],A[:-1,1:],A[1:,1:]],2).reshape(-1,3,3)]);T,N=q(P),q(O);f=(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])*N.mean(1)).sum(1)<0;T[f]=T[f][:,[0,2,1]];N[f]=N[f][:,[0,2,1]];k.tri(m,T,N)
def geometrie():
    k=Kit();matieres_d(k);rg=np.random.default_rng(5)
    # fuselage : sections superelliptiques
    Z=np.array([-4.6,-4.2,-3.4,-2.2,-.6,1.,2.4,3.6,4.4]);W=np.array([.25,.62,.92,1.10,1.15,1.15,1.05,.78,.42]);H=np.array([.16,.40,.60,.72,.75,.75,.70,.52,.30]);Y=np.array([1.20,1.28,1.38,1.45,1.48,1.48,1.50,1.55,1.60]);t=np.linspace(0,2*np.pi,37);sp=lambda v,p=.62:np.sign(v)*np.abs(v)**p
    z=np.linspace(-4.6,4.4,46);w,h,y=[np.interp(z,Z,a) for a in(W,H,Y)];from scipy.ndimage import gaussian_filter1d as gf;w,h,y=[gf(a,1.6,mode='nearest') for a in(w,h,y)]
    P=np.array([[(w[i]*sp(np.cos(a)),y[i]+h[i]*sp(np.sin(a)),z[i]) for a in t] for i in range(len(z))]);T=np.concatenate([np.stack([P[:-1,:-1],P[1:,1:],P[1:,:-1]],2).reshape(-1,3,3),np.stack([P[:-1,:-1],P[:-1,1:],P[1:,1:]],2).reshape(-1,3,3)]);c=T.mean(1);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);f=(n[:,0]*c[:,0]+n[:,1]*(c[:,1]-1.48))<0;T[f]=T[f][:,[0,2,1]]
    from zones.roche import lisse_n;c=T.mean(1);bande=(np.abs(c[:,2]-1.6)<.22);k.tri('coqued',T[~bande],lisse_n(T[~bande],50));k.tri('roseA',T[bande],lisse_n(T[bande],50))
    for zz in(-3.0,-1.4,.4,2.9): k.boite('coquec',0,1.48+.73,zz,1.0,.05,.10,.01);[k.boite('coquec',e*1.13,1.5,zz,.05,.8,.09,.01) for e in(-1,1)]
    k.cyl('optique',(0,1.0,-4.1),(0,.62,-4.1),.24,.20,n=24,ch=.02);k.cyl('bleuA',(0,.80,-4.31),(0,.80,-4.33),.07,n=16);lettres(k,'blancp','AEGIS',(1.17,1.55,-.5),(1,0,0),.36,.01);lettres(k,'blancp','AEGIS',(-1.17,1.55,-.5),(-1,0,0),.36,.01);lettres(k,'blancp','07',(1.17,1.2,2.2),(1,0,0),.3,.01)
    for nom,(x,yy,zz) in ROT.items():
        s=1 if x>0 else -1;tore(k,'coqued',(x,yy,zz),1.42,.17);tore(k,'coquec',(x,yy+.24,zz),1.42,.05,40,8);k.cyl('coqued',(x,yy-.30,zz),(x,yy+.10,zz),.26,.20,n=22,ch=.02);[k.boite('coquec',x+.7*np.cos(a),yy-.22,zz+.7*np.sin(a),1.3,.06,.13,.01,ry=-a) for a in np.arange(0,6.28,2*np.pi/3)]
        a=np.array([s*.85,1.5,zz*.82]);b=np.array([x-s*1.35,yy,zz*.98]);k.cyl('coquec',tuple(a),tuple(b),.20,.15,n=16);k.cyl('noir',tuple(a+[0,-.2,.12]),tuple(b+[0,-.12,.12]),.04,n=8);k.cyl('acierc',tuple(a+[0,.12,-.25]),tuple(b+[0,.02,-.2]),.05,n=8)
        k.boite('feux' if s<0 else 'feuv',x+s*1.62,yy,zz,.08,.07,.16,0)
        piece(k,('pale','coquec'),nom)
        for j in range(5):
            a=j*2*np.pi/5;L=[(r*np.cos(a),r*np.sin(a)) for r in(.18,1.22)];d=np.array([-np.sin(a),0,np.cos(a)]);A,B_=[np.array([x+u,yy+.16,zz+v]) for u,v in L];up=np.array([0,1,0]);v0=[A+d*.13+up*.07,A-d*.13-up*.07,B_-d*.09-up*.02,B_+d*.09+up*.02];k.quad('pale@'+nom,*map(tuple,v0));k.quad('pale@'+nom,*map(tuple,v0[::-1]))
        k.cyl('coquec@'+nom,(x,yy+.08,zz),(x,yy+.30,zz),.20,.08,n=20)
    # trappe ventrale ouverte, rail et harnais ; les sangles et crochets s'ouvrent au largage
    k.boite('noir',0,.73,0,1.3,.06,2.2,.01);[k.boite('coqued',e*.92,.52,0,.05,.62,2.3,.02,rz=e*.35) for e in(-1,1)];[k.boite('acierc',e*.42,.68,0,.07,.10,2.0,.01) for e in(-1,1)];k.boite('acierb',0,.62,0,1.05,.10,.22,.02)
    k.boite('feux',.55,.66,-.95,.10,.04,.10,0);k.boite('feuv',-.55,.66,-.95,.10,.04,.10,0);piece(k,('sanglek','acierc','roseA'),'harnais')
    for e in(-1,1): k.boite('sanglek@harnais',e*.24,.31,.06,.05,.62,.012,.002,rz=e*-.06);k.cyl('acierc@harnais',(e*.24,.60,.06),(e*.24,.68,.06),.045,n=12);k.boite('acierc@harnais',e*.22,.02,.08,.07,.09,.03,.008);k.boite('roseA@harnais',e*.235,.14,.066,.054,.03,.016,0)
    for e in(-1,1): [k.cyl('coquec',(e*.75,.75,zz),(e*1.25,-.05,zz),.05,n=10) for zz in(-1.6,1.8)];k.cyl('coquec',(e*1.25,-.05,-2.3),(e*1.25,-.05,2.5),.055,n=12)
    return fin(k)
def observateurs(): return [(float(3*np.cos(a)*r),h,float(3.5*np.sin(a)*r)) for a in np.arange(0,6.28,.6) for r in(.15,1.2,2.6) for h in(-4,-1.6,-.4,1.4,4.5)]
def lumieres(g):
    g['monde']('ile.hdr',1.0);soleil((1.,.60,.44),1.8,nom='soleil',vers=tuple(SOLEIL),ang=.03);lampe(g,(.55,.5,-.95),14,(1,.2,.14),.05);lampe(g,(0,.4,.9),10,(1,.75,.6),.08)
