from zones.commun import *
CENTRE=(0,1.9,13.);DMAX=70;EXPO=DEHORS;MOUILLE=1.
R0=2.70
def loin(c): return (c[:,1]>9.5)|(np.abs(c[:,0])>19.2)
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(101)
    Reprise(k)(boite(-19.4,19.4,R0,27.5,-1,14))
    # portail coulissant fermé, dans l'axe de l'engin : cadre, traverses, barreaudage, rail
    x0,x1,z,h=-15.4,-8.6,25.60,2.55
    for x in(x0-.16,x1+.16): k.boite('betonf',x,1.42,z-.02,.3,2.84,.34,.02);k.boite('betons',x,2.88,z-.02,.38,.1,.42,.02)
    k.boite('sombre',(x0+x1)/2,.012,z-.06,x1-x0+.5,.024,.07,.004)
    for y in(.16,1.3,h): k.boite('gris',(x0+x1)/2,y,z-.05,x1-x0,.1,.08,.008)
    for x in np.linspace(x0+.05,x1-.05,5): k.boite('gris',x,(h+.1)/2+.05,z-.05,.1,h-.05,.08,.008)
    for a,b in zip(np.linspace(x0,x1,5)[:-1],np.linspace(x0,x1,5)[1:]): k.boite('tole',(a+b)/2,.73,z-.03,b-a-.1,1.06,.02,0)
    for x in np.arange(x0+.17,x1-.1,.13): k.cyl('gris',(x,1.34,z-.05),(x,h-.04,z-.05),.011,n=6,bouts=False)
    k.coffret('gris','noir',x1+.62,1.35,25.68,.3,.42,.14,(0,0,-1),['vVert'])
    # caniveau à grille en travers de la cour, tampons de fonte
    for a in np.arange(-17.6,17.6,.5): 
        if -14.2<a<-10.2: pass
        k.boite('sombre',a+.25,.004,3.72,.49,.014,.2,0)
        for i in range(8): k.boite('noir',a+.05+i*.058,.0125,3.72,.018,.003,.16,0)
    for x,zz in((-5.4,14.2),(6.7,9.6)):
        k.cyl('sombre',(x,-.01,zz),(x,.010,zz),.42,n=36);k.cyl('gris',(x,0,zz),(x,.013,zz),.35,n=36)
        for i in range(-3,4): k.boite('sombre',x+i*.09,.0145,zz,.022,.004,.5*np.sqrt(1-(i/4)**2),0)
    # toiture et façade : évacuations, unités de ventilation, mât radio, paraboles, éclairage
    k.cyl('gris',(-9.5,6.4,1.9),(-9.5,13.6,1.9),.055,n=10)
    for y,L in((9.2,1.1),(10.3,.9),(11.4,.7)): k.boite('gris',-9.5,y,1.9,L,.035,.035,0);[k.cyl('acier',(-9.5+q*L/2,y-.3,1.9),(-9.5+q*L/2,y+.3,1.9),.012,n=6) for q in(-1,1)]
    k.cyl('vRouge',(-9.5,13.6,1.9),(-9.5,13.72,1.9),.05,n=10)
    for a in(0,2.1,4.2): k.cyl('cable',(-9.5,12.6,1.9),(-9.5+2.6*np.cos(a+.4),6.5,1.9-1.2*abs(np.sin(a+.4))),.006,n=4,bouts=False)
    for x in(8.2,10.4): k.boite('grisc',x,7.35,1.6,1.5,1.1,1.1,.03);k.cyl('sombre',(x,7.9,1.6),(x,7.96,1.6),.42,n=20);[k.boite('sombre',x,7.05+i*.1,2.16,1.2,.05,.02,0) for i in range(7)]
    # végétation : lierre des façades et des murs, herbes des joints, arbrisseau du fond
    for x,L,y,H in((-17.6,2.6,.0,6.2),(15.2,2.7,.1,6.0),(-8.9,1.3,3.6,2.8),(6.0,1.2,3.9,2.5)): lierre(k,(x,y,3.28),(1,0,0),(0,1,0),(0,0,1),L,H,rg,8.5,(.42,.72))
    for zz,L,H in((17.8,5.5,2.9),(4.2,2.2,2.7),(24.0,1.6,2.2)): lierre(k,(17.86,0,zz),(0,0,1),(0,1,0),(-1,0,0),min(L,25.5-zz),H,rg,8,(.42,.7))
    for zz,L,H in((20.6,4.6,2.7),): lierre(k,(-17.86,0,zz),(0,0,1),(0,1,0),(1,0,0),L,H,rg,8,(.42,.7))
    for x,L,H in((-6.8,5.2,2.6),(4.5,7.5,2.9),(14.2,3.4,2.5)): lierre(k,(x,0,25.62),(1,0,0),(0,1,0),(0,0,-1),L,H,rg,7.5,(.42,.72))
    for x,zz,r,h in((17.1,24.9,.75,1.5),(16.2,25.1,.5,.8),(-17.2,25.0,.7,1.2),(17.3,3.9,.5,.9),(-17.4,3.7,.45,.7),(3.2,25.2,.5,.7),(-7.4,25.25,.45,.6)): buisson(k,x,0,zz,r,h,rg,26)
    n=5200;c=rg.random(n);X=np.where(c<.27,-17.85+np.abs(rg.normal(0,.16,n)),np.where(c<.54,17.85-np.abs(rg.normal(0,.16,n)),rg.uniform(-17.7,17.7,n)));Z=np.where(c<.54,rg.uniform(3.4,25.5,n),np.where(c<.8,25.6-np.abs(rg.normal(0,.17,n)),3.3+np.abs(rg.normal(0,.07,n))));q=(np.sin(X*1.9+Z*1.3)+np.sin(Z*2.7+X*.6)+rg.normal(0,.5,n)>-.1)&(np.abs(X)>2.2)
    touffes(k,X[q],Z[q],0,rg,(.05,.24))
    n=1500;a=rg.integers(0,9,n);X=rg.uniform(-16,16,n);Z=np.array([6.8,10.1,13.6,17.3,21.2,23.8,6.8,17.3,23.8])[a]+rg.normal(0,.02,n);q=np.sin(X*1.1+Z*3.)+rg.normal(0,.3,n)>.75;touffes(k,X[q],Z[q],0,rg,(.03,.1))
    # dépôt de veille contre les murs : palettes, fûts, sacs, pneus ; la voie centrale reste libre
    for i in range(3): palette_bois(k,15.9,i*.146,11.2,.06*i-.05)
    caisse(k,15.75,.44,11.05,.6,.42,.45,.2);caisse(k,16.35,.44,11.35,.45,.32,.4,-.15,'cartonf');caisse(k,15.8,.86,11.1,.42,.3,.36,.35)
    for x,zz,m in((16.9,8.6,'rouges'),(16.95,9.25,'bleu'),(16.3,8.75,'rouille')): bidon(k,x,0,zz,m)
    sacs(k,3.6,25.05,0,6,4,rg);sacs(k,-3.6,25.05,0,5,3,rg)
    for x,zz,nb in((-16.9,22.1,4),(-16.3,22.6,2)):
        for i in range(nb):
            t=np.arange(24)*2*np.pi/24
            import bmesh
            m=bmesh.new();R,r2=.33,.115;V=[[m.verts.new((x+(R+r2*np.cos(b)*.8)*np.cos(a),.115+i*.225+r2*np.sin(b)*.92,zz+(R+r2*np.cos(b)*.8)*np.sin(a))) for b in np.arange(8)*2*np.pi/8] for a in t]
            for u in range(24):
                for v in range(8): m.faces.new((V[u][v],V[u][(v+1)%8],V[(u+1)%24][(v+1)%8],V[(u+1)%24][v]))
            k.bm('caout',m,None,60)
    eclats(k,'betons',17.2,21.5,.5,2.2,34,rg,0,(.02,.13));eclats(k,'briques',-17.3,5.2,.4,1.2,20,rg,0,(.02,.09))
    # barrières de police près du portail
    for x,ry in((-1.4,.12),(1.1,-.08)):
        c,s=np.cos(ry),np.sin(ry);M=lambda u,y:(x+u*c,y,24.0-u*s)
        for u in(-.95,.95): k.cyl('acier',M(u,.04),M(u,1.08),.019,n=10);k.boite('acier',*M(u,.02),.05,.03,.55,.004,ry=ry)
        for y in(.22,1.08): k.cyl('acier',M(-.95,y),M(.95,y),.019,n=10)
        for u in np.arange(-.8,.85,.13): k.cyl('acier',M(u,.22),M(u,1.08),.008,n=6,bouts=False)
        k.boite('rouges',*M(0,.78),.9,.2,.02,.003,ry=ry)
    # flaques vraies aux points bas
    for x,zz,a,b,w in((-3.2,9.2,1.7,.8,.3),(5.4,14.6,2.1,.9,-.4),(-8.2,18.7,1.3,.7,.8),(11.6,19.8,1.8,.8,.2),(1.4,20.9,1.1,.5,-.2)): flaque(k,x,zz,a,b,rg,.005,w)
    # feuilles mortes
    T=[];n=420
    for i in range(n):
        x,zz=rg.uniform(-17.5,17.5),25.4-abs(rg.normal(0,7))
        if zz<3.5: continue
        a=rg.uniform(0,6.28);s=rg.uniform(.025,.055);u=np.array([np.cos(a),rg.uniform(-.2,.2),np.sin(a)])*s;v=np.array([-np.sin(a),rg.uniform(-.2,.2),np.cos(a)])*s*.6;p=np.array([x,.02,zz]);T+=[[p-u,p+v,p+u],[p-u,p+u,p-v]]
    k.tri('fane',T,np.tile(np.array([0,1,0],'f4'),(len(T),3,1)))
    return fin(k)
def contexte():
    k=Kit();palette(k);Reprise(k)(boite(-19.4,19.4,-14,R0,-1,14));vehicules(k,lambda c,q:c[:,2]>3);return fin(k)
def observateurs(): return [(x,y,z) for x in(-15.5,-9,-3,3,9,15.5) for y in(.6,1.7,3.2) for z in(4.2,8,13,18,23.5)]+[(0,1.7,-1),(0,1.7,-6)]
def lumieres(g): jour(g)
