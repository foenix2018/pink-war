from zones.commun import *
CENTRE=(28,1.8,-71);DMAX=80;CIBLE=.15;SALE=1.25
TR=((24.4,27.3,-73.6,-70.6),)   # plancher haut tombé
def dedans(c,q): return (c[:,2]>-76.3)&(c[:,2]<-63.95+.25) if ('Boutique06' in q['chemin'] or q['top'].startswith('Boutique') and q['i'] in(387,388,389,447,448)) else (c[:,2]<=-63.95) if q['top'].startswith('Annexe') else False
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(16)
    Reprise(k)(dedans,force={322:'briqp',335:'granit',325:'platrev'});bandeau(k,'briqp','briqpv',1.1)
    # dalle haute et brèche : le ciel entre
    P=[(21.2,24.4,-76.3,-66),(27.3,34.8,-76.3,-66),(24.4,27.3,-76.3,-73.6),(24.4,27.3,-70.6,-66)]
    for a,b,c,d in P: k.quad('betons',(a,3.70,c),(b,3.70,c),(b,3.70,d),(a,3.70,d))
    q=[(i,j) for i,j in enumerate(k.mt) if j['n']=='platrev'][0][0]
    for i in range(len(k.P)): # faux plafond d'origine ouvert à l'aplomb de la brèche
        c=k.P[i].mean(1);s=(k.m[i]==q)&(c[:,0]>24.5)&(c[:,0]<27.2)&(c[:,2]>-73.5)&(c[:,2]<-70.7)&(c[:,1]>3)
        if s.any(): k.P[i],k.N[i],k.U[i],k.m[i]=[x[~s] for x in(k.P[i],k.N[i],k.U[i],k.m[i])]
    for i in range(30):
        s=i%4;u=rg.random();x,z=[(24.4+u*2.9,-73.6),(24.4+u*2.9,-70.6),(24.4,-73.6+u*3),(27.3,-73.6+u*3)][s];k.boite('betons',x,3.82,z,rg.uniform(.2,.6),.26,rg.uniform(.2,.6),.03,ry=rg.uniform(0,3));dx,dz=[(0,1),(0,-1),(1,0),(-1,0)][s];k.tuyau('rouille',[(x,3.78,z),(x+dx*.3,3.72,z+dz*.3),(x+dx*.5,rg.uniform(3.1,3.7),z+dz*.5)],.009,5,.08)
    for z0,L in((-73.4,2.6),): lierre(k,(24.5,1.9,z0),(0,0,1),(0,1,0),(1,0,0),L,1.8,rg,9,(.36,.6))
    lierre(k,(24.7,2.1,-73.5),(1,0,0),(0,1,0),(0,0,1),2.4,1.6,rg,9,(.36,.6))
    eclats(k,'betons',25.8,-72.1,1.,1.,50,rg,.02,(.012,.06));eclats(k,'platrev',25.9,-72.2,1.1,1.1,40,rg,.02,(.012,.05));n=420;touffes(k,25.9+rg.normal(0,.55,n),-72.1+rg.normal(0,.5,n),.02,rg,(.04,.2));flaque(k,26.6,-71.5,.8,.5,rg,.026,.5)
    for x,z,on in((31.2,-68.2,1),(31.2,-73.0,0),(23.0,-68.2,0),(28.2,-65.0,1)): plafonnier(k,x,3.22,z,1.4,'x','neutre' if on else 'opale')
    # horloge arrêtée : le cercle d'origine n'avait pas de cadran
    X,Y,Z=25.32,2.515,-65.88;k.cyl('ivoire',(X,Y,Z+.03),(X,Y,Z),.375,n=48)
    for i in range(12): a=i*np.pi/6;k.boite('noir',X+.31*np.sin(a),Y+.31*np.cos(a),Z-.004,.012 if i%3 else .022,.05 if i%3 else .075,.004,0,rz=-a)
    for a,l,e in((-2.55,.17,.022),(-.84,.27,.014)): k.boite('noir',X+l*.42*np.sin(a),Y+l*.42*np.cos(a),Z-.010,e,l,.004,0,rz=-a if a else 0)
    k.cyl('noir',(X,Y,Z),(X,Y,Z-.018),.018,n=16)
    return fin(k)
def contexte():
    k=Kit();palette(k);Reprise(k)(lambda c,q:(c[:,2]<=-76.3)&(c[:,2]>-82) if q['top'].startswith('Boutique') else False);k.quad('asph',(15,0,-76),(53,0,-76),(53,0,-98),(15,0,-98));k.quad('beton',(21,3.7,-66),(35,3.7,-66),(35,3.7,-50),(21,3.7,-50));return fin(k)
def observateurs(): return [(x,y,z) for x in(23,25.5,28,30.5,32.6) for y in(.5,1.7,2.7) for z in(-67,-69.5,-72,-75)]+[(28,1.7,-64.6),(28,1.7,-61),(28,1.7,-80),(24,1.7,-83),(33,1.7,-82)]
def lumieres(g): jour(g);lampes(g,3)
