from zones.commun import *
from zones.arbres import arbre
CENTRE=(119,2.4,-54);DMAX=60;CIBLE=.19;SALE=1.
def test(c,q): return np.ones(len(c),bool) if q['top'].startswith('Archives') and q['i'] not in(582,583,584,585,586,577,578,579,580,624) else False
def piece(q):
    for a,b in(('Porte09G','arcG'),('Porte09D','arcD'),('Sas10G','serG'),('Sas10D','serD')):
        if a in q['chemin']: return b
def loin(c): return (c[:,2]<-66.4)&(np.abs(c[:,0]-118.5)>3)|(c[:,1]<-.3)
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(20)
    Reprise(k)(test,force={600:'ecranb',601:'ecran',643:'betons',574:'ambre'},part=piece)
    k.quad('asphs',(109.8,-.10,-65.9),(127.8,-.10,-65.9),(127.8,-.10,-86.5),(109.8,-.10,-86.5))
    # jardins des bacs : arbustes, fougères, fleurs ; un arbre traverse la verrière crevée
    for i,(x0,x1,y,z0,z1) in enumerate(bacs(587)):
        cx,cz=(x0+x1)/2,(z0+z1)/2;w,d=x1-x0,z1-z0
        if max(w,d)<.25: continue
        n=int(220*max(.4,w*d));touffes(k,rg.uniform(x0+.03,x1-.03,n),rg.uniform(z0+.03,z1-.03,n),y-.01,rg,(.08,.34))
        for _ in range(max(1,int(w*d*1.6))): buisson(k,rg.uniform(x0+.1,x1-.1),y-.02,rg.uniform(z0+.1,z1-.1),min(.62,.42*max(w,d)),rg.uniform(.6,1.15),rg,20)
    # lianes des arcs et lierre des murs
    for z in(-61.4,-57.6,-53.7,-49.9,-46.2):
        for x in(112.2,114.6,117.0,120.4,122.8,125.4):
            if rg.random()<.62: h=5.35+2.6*np.sqrt(max(0,1-((x-119)/8.6)**2));liane(k,x+rg.uniform(-.4,.4),h-.12,z+rg.uniform(-.08,.08),rg.uniform(.9,2.7) if abs(x-119)>3 else rg.uniform(.6,1.5),rg)
    for x,s in((111.35,1),(127.0,-1)):
        for z,L in((-64.6,3.0),(-56.4,2.4),(-48.0,2.6)): lierre(k,(x,2.7,z),(0,0,1),(0,1,0),(s,0,0),L,2.5,rg,7,(.36,.62))
    for x,z,n,L in((111.4,-66.55,-1,5.2),(121.6,-66.55,-1,5.4)): lierre(k,(x,0,z),(1,0,0),(0,1,0),(0,0,n),L,4.6,rg,6.5,(.48,.85))
    # herbes des joints, feuilles tombées, flaque sous la verrière
    n=1500;X=rg.uniform(111.8,126.6,n);Z=np.round(rg.uniform(-64.5,-43,n)/1.9)*1.9+rg.normal(0,.02,n);q=np.sin(X*1.7+Z*.9)+rg.normal(0,.3,n)>.8;touffes(k,X[q],Z[q],.018,rg,(.03,.13))
    for x,z,a,b,w in((118.4,-53.2,1.4,.6,.2),(121.8,-61.9,1.,.45,.6)): flaque(k,x,z,a,b,rg,.026,w)
    T=[]
    for i in range(560):
        x,z=rg.uniform(111.8,126.6),rg.uniform(-64.6,-42.6);a=rg.uniform(0,6.28);s=rg.uniform(.025,.055);u=np.array([np.cos(a),rg.uniform(-.2,.2),np.sin(a)])*s;v=np.array([-np.sin(a),rg.uniform(-.2,.2),np.cos(a)])*s*.6;p=np.array([x,.034,z]);T+=[[p-u,p+v,p+u],[p-u,p+u,p-v]]
    k.tri('fane',T,np.tile(np.array([0,1,0],'f4'),(len(T),3,1)));return fin(k)
def observateurs(): return [(x,y,z) for x in(112.8,115.6,118.6,121.6,124.6) for y in(.5,1.7,3.6) for z in(-64,-59.5,-55,-50.5,-46,-42.8)]+[(118.5,1.7+max(0,(-66-z)*.24),z) for z in(-67.2,-71,-76,-81,-85)]+[(112,6.5,-88),(124,6.5,-88),(118.5,1.7,-38),(118.5,1.7,-30)]
def lumieres(g): jour(g);lampes(g,4)
