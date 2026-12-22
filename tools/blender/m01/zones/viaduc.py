from zones.commun import *
from zones.arbres import arbre
CENTRE=(65,2.4,-84.5);DMAX=40;EXPO=DEHORS*1.5;MOUILLE=1.;SALE=1.15
def loin(c): return (c[:,1]>12)|(c[:,0]<51)|(c[:,0]>88)|(c[:,2]<-101)|(c[:,2]>-72)
def test(c,q): return np.ones(len(c),bool) if q['top'].startswith('Carrefour') and q['i'] not in(469,482,483,484,508) else False
def piece(q): return 'sas8' if 'Sas08_' in q['chemin'] else 'relais' if q['i'] in(474,475) else None
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(18);k.mat('rosex','ff4f9c','lueur',em=.02)
    Reprise(k)(test,force={474:'rosex',475:'rosex',459:'asph',513:'betonf',514:'acier',515:'gris'},part=piece)
    for x,z in((58.6,-86.6),(70.8,-80.4),(80.6,-91.8)):
        k.cyl('sombre',(x,-.01,z),(x,.010,z),.42,n=36);k.cyl('gris',(x,0,z),(x,.013,z),.35,n=36)
        for i in range(-3,4): k.boite('sombre',x+i*.09,.0145,z,.022,.004,.5*np.sqrt(1-(i/4)**2),0)
    # lierre des piles et des façades, herbes, arbrisseaux
    for x,z in((58.19,-75.2),(67.8,-76.9),(76.7,-79.0),(60.3,-94.9),(68.5,-93.4),(76.7,-91.8)):
        for a in rg.permutation(4)[:2]: c,s=np.cos(a*1.571+.4),np.sin(a*1.571+.4);lierre(k,(x+c*.75+s*.7,0,z+s*.75-c*.7),(-s,0,c),(0,1,0),(c,0,s),1.4,rg.uniform(3.5,6),rg,7,(.42,.75))
    for x,z,n,L,H in((56,-98.0,1,6,7),(70,-98.0,1,5.5,6),(80,-98.0,1,5,7),(57.4,-74.3,-1,6,6),(69,-74.3,-1,6.5,7.5),(79.6,-74.3,-1,5.2,6)): lierre(k,(x,0,z),(1,0,0),(0,1,0),(0,0,n),L,H,rg,5.5,(.48,.85))
    for x,z,r,h in((55.7,-97.3,.8,1.4),(84.3,-97,.8,1.5),(84.6,-75.4,.8,1.4),(55.8,-75.3,.7,1.2),(64.6,-75.1,.6,.9),(74.2,-75.1,.6,1.),(66.2,-97.4,.6,1.),(79.4,-97.4,.7,1.2)): buisson(k,x,0,z,r,h,rg,24)
    for x,z,h in((84.0,-94.6,7.4),(56.6,-78.2,6.6)):
        arbre(k,x,-.05,z,h,rg,1);eclats(k,'asphs',x,z,.7,.7,16,rg,0,(.05,.18))
    n=8000;c=rg.random(n);X=np.where(c<.2,55.2+np.abs(rg.normal(0,.25,n)),np.where(c<.4,85.1-np.abs(rg.normal(0,.25,n)),rg.uniform(55.3,85,n)));Z=np.where(c<.4,rg.uniform(-97.4,-74.8,n),np.where(c<.65,-74.75-np.abs(rg.normal(0,.2,n)),np.where(c<.9,-97.5+np.abs(rg.normal(0,.2,n)),rg.uniform(-97,-75.5,n))));d=np.hypot(X-74.4,Z+86.1);q=(np.sin(X*.8+Z*.7)+np.sin(X*2.1-Z*1.1)+rg.normal(0,.45,n)>np.where(c<.9,.05,1.2))&(d>5.4)&~((X<56.4)&(Z>-89)&(Z<-85.4))&~((X>84)&(Z>-93.8)&(Z<-90.8));touffes(k,X[q],Z[q],0,rg,(.05,.28))
    for x,z,n_ in((56.3,-94.6,30),(83.8,-77.4,34),(63.6,-97.0,30)): eclats(k,'betons',x,z,1.,1.,n_,rg,.0,(.04,.26))
    for x,z,a,b,w in((61.5,-84.2,2.2,.9,.2),(66.4,-79.8,1.8,.8,-.2),(80.4,-85.4,1.6,.8,.6),(70.2,-94.6,1.9,.7,0),(62.4,-90.3,1.5,.7,.4)): flaque(k,x,z,a,b,rg,.005,w)
    T=[]
    for i in range(420):
        x,z=rg.uniform(55.6,84.8),rg.uniform(-97.2,-75);a=rg.uniform(0,6.28);s=rg.uniform(.025,.055);u=np.array([np.cos(a),rg.uniform(-.2,.2),np.sin(a)])*s;v=np.array([-np.sin(a),rg.uniform(-.2,.2),np.cos(a)])*s*.6;p=np.array([x,.02,z]);T+=[[p-u,p+v,p+u],[p-u,p+u,p-v]]
    k.tri('fane',T,np.tile(np.array([0,1,0],'f4'),(len(T),3,1)))
    return fin(k)
def contexte():
    k=Kit();palette(k);vehicules(k,lambda c,q:(c[:,0]>60)&(c[:,2]<-90));return fin(k)
def observateurs(): return [(x,y,z) for x in(56.5,62,67.5,72,78,83.5) for y in(.6,1.7,3.2) for z in(-76,-80.5,-87,-91.5,-96)]+[(48,1.7,-87),(40,1.7,-86),(90,2.6,-92.3),(100,5,-92.3),(108,6.5,-88),(124,6.5,-94)]
def lumieres(g): jour(g)
