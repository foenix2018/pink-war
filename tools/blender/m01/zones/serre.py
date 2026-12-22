from zones.commun import *
CENTRE=(119,2.4,-29);DMAX=60;CIBLE=.24;SALE=.95;MOUILLE=.6
def test(c,q): return np.ones(len(c),bool) if q['top'].startswith('Grande') and q['i'] not in(661,662,663,664,665,666,667,680,681,685,686,687) else False
def piece(q):
    for a,b in(('Cabine10','cabine'),('accessoires de cabine','cabine'),('Lift10G','liftG'),('Lift10D','liftD')):
        if a in q['chemin']: return b
def loin(c): return c[:,1]<-1.5
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(21)
    Reprise(k)(test,force={675:'solh',660:'betons'},part=piece)
    for i,(x0,x1,y,z0,z1) in enumerate(bacs(678)):
        w,d=x1-x0,z1-z0
        if max(w,d)<.3: continue
        n=int(170*w*d);touffes(k,rg.uniform(x0+.05,x1-.05,n),rg.uniform(z0+.05,z1-.05,n),y-.01,rg,(.10,.38))
        nx,nz=max(2,int(w/.55)),max(2,int(d/.55))
        for a in range(nx):
            for b in range(nz):
                if rg.random()<.14: continue
                buisson(k,x0+(a+.5)*w/nx+rg.normal(0,.05),y-.02,z0+(b+.5)*d/nz+rg.normal(0,.05),rg.uniform(.32,.5),rg.uniform(.42,.95),rg,13)
        for _ in range(int(w*d*5)):
            x,z=rg.uniform(x0+.1,x1-.1),rg.uniform(z0+.1,z1-.1);h=y+rg.uniform(.5,.95);r=rg.uniform(.035,.06);m='petale' if rg.random()<.6 else 'petaleb'
            for q in range(5): a=q*1.257+x;k.tri(m,[[(x,h,z),(x+r*np.cos(a-.5),h+r*.5,z+r*np.sin(a-.5)),(x+r*np.cos(a+.5),h+r*.5,z+r*np.sin(a+.5))],[(x,h,z),(x+r*np.cos(a+.5),h+r*.5,z+r*np.sin(a+.5)),(x+r*np.cos(a-.5),h+r*.5,z+r*np.sin(a-.5))]],np.tile(np.array([0,1,.05],'f4'),(2,3,1)))
    for z in(-38.2,-34.2,-30.2,-26.2,-22.4):
        for x in(111.8,113.6,115.6,122.6,124.8,126.8):
            if rg.random()<.66: h=3.6+6.0*np.sqrt(max(0,1-((x-119.5)/9.6)**2));liane(k,x+rg.uniform(-.5,.5),h-.15,z+rg.uniform(-.1,.1),rg.uniform(1.,2.9),rg)
    for x,s in((110.75,1),(128.35,-1)):
        for z,L in((-40.6,4.),(-31.6,3.2),(-23.6,3.6)): lierre(k,(x,1.0,z),(0,0,1),(0,1,0),(s,0,0),L,2.6,rg,6.5,(.38,.65))
    n=2600;X=np.where(rg.random(n)<.5,rg.uniform(111,128.2,n),rg.choice([116.0,121.4],n)+rg.normal(0,.05,n));Z=rg.uniform(-41,-20,n);q=np.sin(X*1.7+Z*.9)+rg.normal(0,.3,n)>1.0;touffes(k,X[q],Z[q],.018,rg,(.03,.14))
    for x,z,a,b,w in((118.6,-35.4,1.5,.6,.2),(119.8,-26.8,1.3,.55,-.3),(117.4,-22.0,.9,.4,.1)): flaque(k,x,z,a,b,rg,.028,w)
    T=[]
    for i in range(460):
        x,z=rg.uniform(111.4,128),rg.uniform(-41.2,-19.6);a=rg.uniform(0,6.28);s=rg.uniform(.025,.055);u=np.array([np.cos(a),rg.uniform(-.2,.2),np.sin(a)])*s;v=np.array([-np.sin(a),rg.uniform(-.2,.2),np.cos(a)])*s*.6;p=np.array([x,.034,z]);T+=[[p-u,p+v,p+u],[p-u,p+u,p-v]]
    k.tri('fane',T,np.tile(np.array([0,1,0],'f4'),(len(T),3,1)));return fin(k)
def contexte():
    k=Kit();palette(k);Reprise(k)(lambda c,q:(c[:,2]>-50) if q['top'].startswith('Archives') and q['i'] not in(582,583,584,585,586) else False);return fin(k)
def observateurs(): return [(x,y,z) for x in(112,115,118.6,122,125,127.6) for y in(.5,1.7,3.8) for z in(-40.4,-36,-31.5,-27,-23,-20)]+[(118.5,1.7,-44),(118.5,1.7,-50),(116.5,1.7,-16.6),(115.2,1.7,-15.8),(117.8,1.7,-17.6),(116.5,-1.,-16.6),(116.5,-3.5,-16.6),(116.5,-6,-16.6)]
def lumieres(g): jour(g);lampes(g,2)
