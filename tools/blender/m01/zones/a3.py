from zones.commun import *
CENTRE=(114,6.6,-91.5);DMAX=55;EXPO=DEHORS;MOUILLE=.8;SALE=1.
def loin(c): return (c[:,1]>12.5)|(c[:,1]<-.05)
def test(c,q): return np.ones(len(c),bool) if q['top'].startswith('Terrasse') and 'Horizon08' not in q['chemin'] and q['i'] not in(531,532,533) else False
def piece(q): return 'sas9' if 'Sas09_' in q['chemin'] else None
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(19)
    Reprise(k)(test,force={536:'dalle'},part=piece)
    # sol sous la terrasse et la montée
    k.quad('asphs',(85.4,-.10,-85),(127,-.10,-85),(127,-.10,-101),(85.4,-.10,-101))
    for x,z,n,L,H in((108,-86.22,1,8,5.4),(118.6,-86.22,1,6,5.2),(107.6,-99.4,-1,8,5)): lierre(k,(x,0,z),(1,0,0),(0,1,0),(0,0,n),L,H,rg,5,(.5,.9))
    # la terrasse : mousse et herbes des joints, bacs, bâche, câbles, caisses d'écoute
    n=3400;c=rg.random(n);X=np.where(c<.3,125.2-np.abs(rg.normal(0,.12,n)),np.where(c<.6,rg.uniform(107.4,125.4,n),rg.uniform(107.4,125.4,n)));Z=np.where(c<.3,rg.uniform(-98.5,-86.6,n),np.where(c<.6,-86.62-np.abs(rg.normal(0,.12,n)),rg.choice([-88.4,-90.6,-92.8],n)+rg.normal(0,.015,n)));q=(np.sin(X*1.4+Z)+np.sin(X*3.1)+rg.normal(0,.4,n)>np.where(c<.6,.2,.9))&~((X>116.5)&(X<120.6)&(Z>-88));touffes(k,X[q],Z[q],4.80,rg,(.03,.16))
    for x,z,r,h in((124.8,-98.2,.5,.9),(124.9,-87.2,.45,.7),(107.9,-87.1,.45,.7)): buisson(k,x,4.8,z,r,h,rg,22)
    for x,z,a,b,w in((111.4,-90.2,1.5,.6,.2),(121.6,-90.6,1.3,.6,-.3),(115.6,-88.6,1.1,.45,.1)): flaque(k,x,z,a,b,rg,4.806,w)
    eclats(k,'betons',124.4,-89.8,.6,1.2,24,rg,4.8,(.02,.09))
    return fin(k)
def contexte():
    k=Kit();palette(k);Reprise(k)(lambda c,q:c[:,0]>80 if q['top'].startswith('Carrefour') and 'Viaduc07' in q['chemin'] else False);Reprise(k)(lambda c,q:c[:,2]<-60 if q['top'].startswith('Archives') else False);return fin(k)
def observateurs(): return [(x,4.8+y,z) for x in(108.6,112,116,120,124) for y in(.6,1.7,3.4) for z in(-87.2,-91,-94.5)]+[(112,6.5,-97.4),(115.7,6.5,-97),(119,6.5,-97.4),(115.7,5.4,-97)]+[(x,1.7+max(0,(x-86.4)*.239),-92.3) for x in(87,91,95,99,103,106)]+[(83,1.7,-92),(78,1.7,-88),(118.5,5.6,-82),(118.5,3.4,-74),(118.5,1.9,-68),(124,1.7,-88)]
def lumieres(g): jour(g)
