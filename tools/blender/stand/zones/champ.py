from zones.halle import *
# Champ de tir : de la ligne de feu à la butte, z −64 → 17,4. Tout est vu depuis le pas de tir, jamais parcouru.
PLAN=(.35,1.2);DENS=lambda c:float(np.clip(20/(22-c[2]),.22,1.3))*(.6 if c[1]>3.5 else 1.);CENTRE=(0,1.6,4.0);DMAX=40;SALE=.9;MOUILLE=.85;EXPO=2.6;COUPE=1.2;KVU=2;Z0,Z1=-64.,17.4;TROU=(-6.6,5.4,-53.5,-42.5);LAMPES=((9.9,3.72,(-9.2,-4.6,0.,4.6,9.2),520),(2.2,3.72,(-6.9,0.,6.9),520),(-7.9,4.0,(-9.2,-4.6,0.,4.6,9.2),560),(-16.,4.0,(-6.9,0.,6.9),560),(-26.,4.3,(-9.2,0.,9.2),640),(-35.,4.3,(-6.9,6.9),520))
def bosse(x,z,g=0): return .5*np.sin(x*.9+g)*np.cos(z*.7+g*2)+.3*np.sin(x*2.3+z*1.7+g)+.2*np.sin(x*4.1-z*3.3+g*3)
def terre(k,mat,X,Z,H):
    """nappe de terre : grille déformée, normales lissées"""
    G=np.stack([X,H,Z],-1);du=np.gradient(G,axis=0);dv=np.gradient(G,axis=1);N=np.cross(dv,du);N/=np.maximum(np.linalg.norm(N,axis=2,keepdims=True),1e-9)
    if N[...,1].mean()<0: N=-N
    a,b,c,d=[(slice(None,-1),slice(None,-1)),(slice(1,None),slice(None,-1)),(slice(1,None),slice(1,None)),(slice(None,-1),slice(1,None))];T=np.concatenate([np.stack([G[a],G[b],G[c]],2).reshape(-1,3,3),np.stack([G[a],G[c],G[d]],2).reshape(-1,3,3)]);M=np.concatenate([np.stack([N[a],N[b],N[c]],2).reshape(-1,3,3),np.stack([N[a],N[c],N[d]],2).reshape(-1,3,3)])
    f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);q=(f*M.mean(1)).sum(1)<0;T[q]=T[q][:,[0,2,1]];M[q]=M[q][:,[0,2,1]];k.tri(mat,T,M)
def coque_(k,rg):
    # dalle : panneaux coulés, quelques-uns repris ou effondrés sur les bords ; plate sous les rails et les cibles
    for i in range(6):
        for j in range(19):
            a,b=19.2/6,(Z1+46.)/19;x,z=-9.6+a*(i+.5),-46+b*(j+.5);bord=i in(0,5);r=rg.random()
            if bord and r<.16: eclats(k,'betmur',x,z,.9,1.2,12,rg,-.05,(.06,.26));continue
            k.boite('betsolc' if r>.86 else 'betsol',x,-.06+(-.012 if bord and r<.4 else 0),z,a-.018,.12,b-.018,.005,rx=float(rg.normal(0,.002)) if bord else 0,rz=float(rg.normal(0,.004)) if bord else 0)
    for s in(-1,1):
        X,Z=np.meshgrid(np.linspace(9.3,LX+.05,9)*s,np.linspace(Z1,-52,96),indexing='ij');u=np.clip((np.abs(X)-9.4)/4,0,1);terre(k,'gravh',X,Z,-.09+u*.34+bosse(X,Z,s+3)*.10*np.clip(u*4,0,1))
        mur_long(k,s,Z0,17.86,rg)
        for z in np.arange(16.86,Z0+1,-6.): poteau(k,s*(LX-.17),float(z),det=z>0)
    k.boite('gravh',0,-.16,(Z0+Z1)/2,2*LX,.06,Z1-Z0,0)
    for i,z in enumerate(np.arange(16.86,Z0+1,-6.)): ferme(k,float(z),z>-2)
    couverture(k,Z0,Z1,rg,TROU)
    z=Z0-.10;k.boite('betmur',0,2.8,z,2*LX,5.6,.3,0);k.tri('briqh',[[(LX,EAVE-.05,Z0+.06),(-LX,EAVE-.05,Z0+.06),(0,FAITE,Z0+.06)][::-1]])
    for i in range(9):
        for j in range(3): k.boite(str(rg.choice(['blind','blindr','toler','blind'])),-LX+2*LX*(i+.5)/9,3.3+j*.95-.4,Z0+.10+.012*((i+j)%2),2*LX/9+.04,.99,.03,.004);[k.cyl('acier',(-LX+2*LX*(i+.5)/9+e*1.3,3.3+j*.95-.4+f*.40,Z0+.1),(-LX+2*LX*(i+.5)/9+e*1.3,3.3+j*.95-.4+f*.40,Z0+.15),.024,n=6) for e in(-1,1) for f in(-1,1)]
    k.gaine('galva',(9.9,4.72,-20.),(9.9,4.72,Z1),.26,2.6,'acierb',EAVE-.1);k.boite('galva',9.7,3.6,-21.2,.5,.5,2.6,.02,rx=-.75);k.chemin('galva',(-9.7,4.92,-40),(-9.7,4.92,Z1),.34,.07,[('noir',.014),('noir',.018),('bordl',.010)],EAVE-.1,3.0);k.cyl('toler',(-LX+.10,3.02,Z0),(-LX+.10,3.02,Z1),.04,n=10,bouts=False)
def butte(k,rg):
    """butte de terre et de sable, retenue par des pneus ; gravats tombés du toit ouvert"""
    X,Z=np.meshgrid(np.linspace(-LX,LX,46),np.linspace(-46.8,-63.9,34),indexing='ij');u=np.clip((-Z-47.8)/12.5,0,1);H=-.10+4.1*u**1.25*(1-.10*np.cos(X*.35))+bosse(X*.7,Z*.8,1)*.42*np.clip(u*5,0,1)+bosse(X*2.1,Z*2.3,4)*.09*np.clip(u*5,0,1);terre(k,'terreb',X,Z,H)
    mur_pneus(k,-LX+.1,LX-.1,-48.0,3,rg,.38,.26,0.,16)
    for x in(-9.8,-3.1,3.4,10.4): sacs(k,x,-47.4,0,4,3,rg,0.,'jute')
    eclats(k,'betmur',-1.0,-50.5,4.,2.2,46,rg,1.0,(.08,.42));eclats(k,'briqhs',1.2,-46.2,3.6,.8,40,rg,0.,(.05,.16))
    # tôles et pannes tombées, câbles, verdure de l'ouverture
    for i in range(6): x,z=float(rg.uniform(-5.5,4.5)),float(rg.uniform(-55,-50));k.boite(('toitr','toit')[i%2],x,1.1+(-z-50)*.33,z,1.5,.012,2.1,.002,ry=float(rg.uniform(0,3)),rx=.42+float(rg.normal(0,.12)),rz=float(rg.normal(0,.2)))
    for i in range(5): x=float(rg.uniform(-5.6,4.6));z=float(rg.uniform(-52.5,-44));L=float(rg.uniform(1.1,3.2));k.tuyau('noir',[(x,toit(x),z),(x+.05,toit(x)-L*.6,z),(x+.25,toit(x)-L,z+.1)],.012,6,.2,3)
    for x,z,L in((-6.4,-46.5,2.6),(-6.1,-50,1.9),(5.2,-45.2,2.2),(4.9,-49.5,3.0),(-2.6,-42.7,1.7),(1.9,-42.8,2.3)): liane(k,x,toit(x)-.05,z,L,rg,(.30,.5))
    for i in range(9): buisson(k,float(rg.uniform(-9,9)),1.2+float(rg.uniform(.4,2.0)),float(rg.uniform(-58,-53)),.42,.5,rg,12)
def flancs(k,rg):
    """bas-côtés : glissières, pneus, fûts, conteneur, échafaudage ; rien dans les huit mètres et demi des cibles"""
    for d in(10,15,20,30,40,50,60):
        z=22.-d
        for s in(-1,1): panneau_m(k,s*(10.0 if d<=20 else 9.35),z,str(d),1.20,fond='kaki' if d%20 else 'vertm',col='blancp' if d-15 else 'jaunep')
        k.boite('jaunep' if d%20==0 else 'blancp',0,.0008,z,17.4,.0016,.10,0) if d in(10,20,30,40) else None
        if d in(10,20,30,40): [sol_mot(k,'jaunep' if d%20==0 else 'blancp',str(d),s*6.9,z+.62,.72) for s in(-1,1) if (d,s)!=(20,-1)]
    for s in(-1,1):
        for z in(14.4,4.6,-1.4,-11.4,-14.6): glissiere(k,s*10.25,z,0.,2.9,None,rg)
    sacs(k,-10.6,9.2,np.pi/2,5,4,rg,0.,'jute');sacs(k,10.6,-5.2,np.pi/2,5,4,rg,0.,'jute');sacs(k,10.7,11.4,np.pi/2,3,3,rg,0.,'jute')
    for x,z,n in((-11.6,13.6,5),(-12.3,13.2,4),(-11.9,12.6,3),(11.9,7.4,6),(12.4,6.7,4),(11.4,6.5,3),(-11.5,-6.2,5),(-12.1,-6.9,4),(12.2,-13.,5)): pile_pneus(k,x,z,n,rg,.36,.22,.05,18)
    for i in range(7): pneu(k,float(rg.uniform(10.3,12.4))*(1 if i%2 else -1),.20+.05*i%.12,float(rg.uniform(-14,15)),'y',.36,.22,18)
    for x,z,m in((11.2,1.4,'orangem'),(11.85,1.1,'kaki'),(11.5,2.05,'rouille'),(-11.4,2.2,'rouille'),(-12.0,1.7,'kaki'),(-11.0,-16.4,'orangem'),(-11.7,-16.9,'rouille')):
        bidon(k,x,.06,z,m,.88,.29)
        for _ in range(7): a,h=float(rg.uniform(-.9,.9)),float(rg.uniform(.12,.80));k.cyl('noir',(x+np.sin(a)*.27,.06+h,z+np.cos(a)*.27),(x+np.sin(a)*.293,.06+h,z+np.cos(a)*.293),.015,n=7)
    herisson(k,-11.4,.1,-10.8,.70,.3);herisson(k,11.6,.1,-9.4,.70,1.1);herisson(k,-10.9,.1,-38.5,.8,.9)
    # conteneur éventré, portes vers le tireur
    x,z0,z1=11.55,-31.6,-19.4;w,h=2.44,2.59
    for s in(-1,1): ondulee(k,(x+s*w/2,.16,z0),(0,0,1),(0,1,0),z1-z0,h-.2,rg,(s,0,0),('contr',),12.4,.278,.018)
    k.boite('contr',x,h,(z0+z1)/2,w,.03,z1-z0,.004);k.boite('contr',x,.10,(z0+z1)/2,w,.10,z1-z0,.004)
    for a in(-1,1):
        for b in(z0,z1): k.boite('contr',x+a*(w/2-.06),h/2+.02,b,.12,h,.12,.006)
        k.boite('contr',x+a*w/4,h/2+.05,z1+.02,w/2-.14,h-.30,.04,.006,ry=0);[k.cyl('acierc',(x+a*w/4+b*.22,.18,z1+.065),(x+a*w/4+b*.22,h-.12,z1+.065),.017,n=10) for b in(-1,1)];[k.boite('acierc',x+a*w/4+b*.22-.08,1.12,z1+.085,.20,.03,.022,.004) for b in(-1,1)];[k.boite('contr',x+a*w/4,.40+q*.62,z1+.045,w/2-.26,.04,.02,.004) for q in range(4)]
    k.boite('contr',x,h-.05,z1,w,.16,.10,.006);lettres(k,'blancp','ORDRE',(x-.55,1.86,z1+.045),(0,0,1),.17,.004);k.boite('noir',x-.55,1.86,z1+.052,.92,.05,.004,0,rz=.12)
    [k.cyl('noir',(x+float(rg.uniform(-1.05,1.05)),float(rg.uniform(.4,2.3)),z1+.035),(x+float(rg.uniform(-1.05,1.05))*0+x*0+0,0,0) if 0 else (x,1.2,z1+.03),.001,n=3) for _ in range(0)]
    sacs(k,x,z1+.55,0,4,3,rg,.02,'jute')
    # échafaudage et bâche à l'ouest
    X,Z=(-12.7,-10.7),(-27.6,-25.2,-22.8)
    for a in X:
        for b in Z: k.cyl('alub',(a,0,b),(a,4.6,b),.024,n=10);k.boite('acier',a,.02,b,.16,.03,.16,.003)
    for y in(.35,2.1,3.1,4.1):
        for a in X: k.cyl('alub',(a,y,Z[0]),(a,y,Z[-1]),.022,n=8)
        for b in Z: k.cyl('alub',(X[0],y,b),(X[1],y,b),.022,n=8)
    for a,b in zip(Z,Z[1:]): k.cyl('alub',(X[1],.35,a),(X[1],2.1,b),.018,n=8);k.cyl('alub',(X[1],2.1,b),(X[1],4.1,a),.018,n=8)
    tolee(k,X[0],X[1],Z[0],Z[-1],2.14,rg,.2,(1.0,1.2));bache(k,(X[0],4.35,Z[0]),(X[1]+.1,4.1,Z[0]),(X[1]+.1,4.1,Z[-1]),(X[0],4.35,Z[-1]),'bachev',.22,rg);[malle(k,-11.8,2.15+i*.35,-24.+i*.05,.3,.8,.34,.46,('kaki','sable')[i]) for i in range(2)]
    eclats(k,'betmur',-11.6,-33.,1.1,3.2,44,rg,.08,(.06,.34));eclats(k,'briqhs',11.7,-38.,1.0,3.,44,rg,.08,(.05,.18));eclats(k,'briqhs',-11.7,7.,.9,2.,26,rg,.08,(.04,.13));[k.boite('betmur',s*(11.2+float(rg.uniform(-.5,.6))),.32,z,1.1,.46,.8,.03,ry=float(rg.uniform(0,3)),rx=float(rg.normal(0,.12)),rz=float(rg.normal(0,.12))) for s,z in((-1,-31.5),(1,-35.6),(1,-37.2),(-1,-42.),(1,-43.),(-1,-19.6))]
def plafonds(k,rg):
    """écrans pare-balles et éclairage : chaque lampe est cachée derrière un écran"""
    for z,y in((11.4,3.42),(-6.6,4.15),(-24.6,4.6)): ecran_tir(k,z,y,EAVE-.16,rg)
    for z,y,X,w in LAMPES:
        for x in X: lampe_ind(k,x,y,z,toit(x)-.1,'emailv' if abs(x)<8 else 'emailr',.28)
    for s in(-1,1): projo(k,s*8.6,5.1,-33.4,(s*3.,0,-41)) ;projo(k,s*8.6,5.1,-10.4,(s*2,1.,-19))
def traces(k,rg):
    """éclats de balles dans la dalle, cartons de cible crevés, gravats, douilles sous la ligne de feu"""
    for i in range(170):
        x,z=float(rg.uniform(-8.8,8.8)),float(rg.uniform(-44,14));r=float(rg.uniform(.018,.060));n=9;t=np.arange(n)*2*np.pi/n+rg.uniform(0,1);q=r*rg.uniform(.6,1.2,n);X,Z=x+np.cos(t)*q,z+np.sin(t)*q*1.3
        for m,e,h in(('dallec',1.7,.0012),('jointb',.8,.0022)): k.tri(m,[[(x,h,z),(x+(X[(j+1)%n]-x)*e,h,z+(Z[(j+1)%n]-z)*e),(x+(X[j]-x)*e,h,z+(Z[j]-z)*e)] for j in range(n)])
    for i in range(26): s=1 if i%2 else -1;eclats(k,('betmur','briqhs')[i%3==0],s*float(rg.uniform(7.6,9.5)),float(rg.uniform(-44,15)),.5,.9,7,rg,0.,(.02,.09))
    for i in range(9): k.boite('kraft',float(rg.uniform(-8.6,8.6)),.006,float(rg.uniform(-40,12)),.44,.006,.62,0,ry=float(rg.uniform(0,3)))
    douilles(k,0,17.0,7.,.45,160,rg)
def leger(tout=False):
    """version simple pour l'autre zone : volumes qui font ombre et rebond"""
    k=Kit();matieres(k);rg=np.random.default_rng(5);k.boite('betsol',0,-.06,-14.3,2*LX,.12,63.4,0)
    for s in(-1,1): k.boite('betmur',s*(LX+.14),2.8,-23.3,.3,5.6,81.4,0);k.boite('toit',s*LX/2,(EAVE+FAITE)/2+.06,-23.3,LX*1.01,.02,81.4,0,rz=-s*float(np.arctan2(FAITE-EAVE,LX)))
    for z,y in((11.4,3.42),(-6.6,4.15)): k.boite('kaki',0,(y+5.2)/2,z,2*LX,5.2-y,.05,0)
    k.boite('terreb',0,2,-54,2*LX,4,12,0);return fin(k)
def geometrie():
    k=Kit();matieres(k);rg=np.random.default_rng(311);coque_(k,rg);butte(k,rg);flancs(k,rg);plafonds(k,rg);traces(k,rg);eteint(k);[k.mt[k.T['braise']].pop('vif',None)];return fin(k)
def contexte():
    k=Kit();matieres(k);rg=np.random.default_rng(5);k.boite('betsol',0,-.06,26.6,2*LX,.12,18.4,0);k.boite('jute',0,.40,19.12,25.5,.80,.3,.02);k.boite('alub',0,1.1,19.12,25.5,.045,.4,0);k.boite('briqh',0,3,36,2*LX,6,.3,0)
    for s in(-1,1): k.boite('briqh',s*(LX+.14),2.8,26.6,.3,5.6,18.5,0);k.boite('toit',s*LX/2,(EAVE+FAITE)/2+.06,26.6,LX*1.01,.02,18.5,0,rz=-s*float(np.arctan2(FAITE-EAVE,LX)))
    for x in(-6.9,-2.3,2.3,6.9): k.boite('blind',x,.75,21.3,.10,1.5,3.2,0)
    return fin(k)
def observateurs(): return [(float(x),y,float(z)) for y in(1.0,1.75,3.2) for x in(-11.6,-7,-2.4,2.4,7,11.6) for z in(19.9,23.0,29.0)]+[(float(x),1.7,19.7) for x in(-9.2,-4.6,0,4.6,9.2)]
def lumieres(g):
    g['nuit'](.055,(.40,.54,.86));A=(1,.72,.42);B=(1,.80,.56)
    for z,y,X,w in LAMPES:
        for x in X: g['projecteur']((x,y+.06,z),(x,0,z),w*.72,A,112,.07,.6);lampe(g,(x,y-.12,z),w*.05,A,.10)
    for x in(-9.2,0.,9.2): g['projecteur']((x,4.15,18.9),(x*.95,3.6,11.4),240,A,96,.06,.6)
    for s in(-1,1): [g['surface']((s*(LX-.30),4.52,z),(s*4,1.0,z),34,(.42,.58,1),4.8,.8) for z in np.arange(13.9,-42,-6.)]
    # clair de lune par l'ouverture du toit
    g['surface']((-1.6,9.6,-44.6),(-.4,1.2,-52.),5600,(.52,.70,1),8.5,6.5);g['surface']((-.6,8.4,-48),(-.6,0,-47),2200,(.50,.68,1),11,9)
    for s in(-1,1): g['projecteur']((s*8.6,5.1,-33.4),(s*3.,0,-41),420,(.86,.93,1),62,.06,.5);g['projecteur']((s*8.6,5.1,-10.4),(s*2,1.,-19),420,(.86,.93,1),58,.06,.5)
    lampe(g,(-9.6,1.0,29.9),30,(1,.36,.10),.16)
