from zones.commun import *
# Marché couvert des Épars : halle de brique et de fonte, étals, guirlandes ; la pluie et les néons passent par la verrière
CENTRE=(-9,2.2,89);DMAX=52;SALE=1.1;MOUILLE=.42;EXPO=3.4;COUPE=.75
AJOUT=[('acier',(-3.0,-.03,79.68,3.0,.007,80.03))]   # sol manquant entre deux secteurs, posé à l'emballage
GARDE=set(range(567,571))|set(range(593,608))       # manivelle, table de pesée, point d'eau
VOL={573,574,575}
X0,X1,Z0,Z1,Y1=-30.,12.,80.,98.,9.0
FERMES=(-29.6,-23.7,-17.8,-11.9,-6.0,-.1,5.8,11.6)
def objets(c,q): return np.ones(len(c),bool) if q['i'] in GARDE|VOL else False
def legumes(k,m,x,y,z,w,d,rg,s=.05,n=60):
    import bmesh;from mathutils import Matrix
    for i in range(n):
        b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=1,radius=s*rg.uniform(.8,1.15));k.bm(m,b,Matrix.Translation((x+rg.uniform(-.5,.5)*(w-2*s),y+s*.7+(.9*s if rg.random()<.4 else 0),z+rg.uniform(-.5,.5)*(d-2*s)))@Matrix.Rotation(rg.uniform(0,6),4,'Y')@Matrix.Diagonal((1,rg.uniform(.75,1.),1,1)),80)
def cageot(k,x,y,z,ry=0,w=.52,d=.36,h=.17,m='planche'):
    c,s=np.cos(ry),np.sin(ry);M=lambda u,v:(x+u*c+v*s,z-u*s+v*c)
    for e in(-1,1):
        for q in(.05,.125):
            a,b=M(0,e*d/2);k.boite(m,a,y+q,b,w,.055,.010,.002,ry=ry);a,b=M(e*w/2,0);k.boite(m,a,y+q,b,.010,.055,d,.002,ry=ry)
        for f in(-1,1): a,b=M(e*(w/2-.02),f*(d/2-.02));k.boite(m,a,y+h/2,b,.03,h,.03,.002,ry=ry)
    for v in np.linspace(-d/2+.04,d/2-.04,4): a,b=M(0,v);k.boite(m,a,y+.012,b,w,.010,.07,.001,ry=ry)
def etal(k,x,z,s,genre,bache,rg):
    """étal : s = côté du client (+1 : z croissant). Emprise 2,76 × 1,32 m, comptoir à 1,02 m, auvent rayé"""
    for a in(-1.32,1.32):
        for b in(-.60,.60): h=2.62 if b*s<0 else 2.34;k.boite('gris',x+a,h/2,z+b,.05,h,.05,.006);k.boite('gris',x+a,.015,z+b,.12,.03,.12,.004)
    for a in(-1.32,1.32): k.boite('gris',x+a,.30,z,.04,.04,1.2,.005);k.boite('gris',x+a,2.48,z,.04,.04,1.22,.005,rx=(.23*s))
    for b in(-.6,.6): k.boite('gris',x,(2.62 if b*s<0 else 2.34),z+b,2.68,.045,.045,.005)
    # comptoir : planches, devanture en tôle peinte ou en lattes, tablette basse
    for i in range(6): k.boite('planches',x,1.0,z-.55+i*.22,2.74,.038,.212,.005)
    m={'legume':'vert','pain':'boisf','conserve':'gris','tissu':'bord','piece':'grisc','herbe':'vertc','soupe':'rouges','livre':'bleu','outil':'gris'}[genre]
    for i in range(12): k.boite(m,x-1.265+i*.23,.52,z+s*.615,.222,.90,.022,.005)
    k.boite(m,x-1.345,.52,z,.022,.9,1.2,.004);k.boite(m,x+1.345,.52,z,.022,.9,1.2,.004);k.boite('planches',x,.32,z-.06*s,2.6,.03,.95,.005)
    # auvent : toile rayée tendue, lambrequin festonné
    B={'r':('bacher','bachec'),'b':('bacheb','bachec'),'j':('bachej','bachec'),'v':('bachev','bachec')}[bache];n=14;ym,yb=2.66,2.36
    for i in range(n):
        a,b=x-1.48+2.96*i/n,x-1.48+2.96*(i+1)/n;t=B[i%2];g=[]
        for j in range(5):
            f=j/4;g.append((ym+(yb-ym)*f-.055*np.sin(np.pi*f)*(1+.3*np.sin(i*1.7)),z-s*.70+s*1.52*f))
        for (y0,z0),(y1,z1) in zip(g,g[1:]): T=[[(a,y0,z0),(b,y0,z0),(b,y1,z1)],[(a,y0,z0),(b,y1,z1),(a,y1,z1)]];k.tri(t,T+[[p[0],p[2],p[1]] for p in T])
        y1,z1=g[-1];c=(a+b)/2;T=[[(a,y1,z1),(b,y1,z1),(b,y1-.13,z1+s*.01)],[(a,y1,z1),(b,y1-.13,z1+s*.01),(a,y1-.13,z1+s*.01)],[(a,y1-.13,z1+s*.01),(b,y1-.13,z1+s*.01),(c,y1-.20,z1+s*.012)]];k.tri(t,T+[[p[0],p[2],p[1]] for p in T])
    k.cyl('noir',(x,2.36,z),(x,2.56,z),.006,n=6);k.cyl('noir',(x,2.305,z),(x,2.372,z),.053,.022,n=12);k.cyl('gris',(x,2.27,z),(x,2.36,z),.15,.05,n=22,bouts=False);k.cyl('guirl',(x,2.25,z),(x,2.31,z),.038,n=12)
    # étagère du fond
    for y in(1.42,1.80): k.boite('planches',x,y,z-s*.52,2.6,.026,.22,.004)
    fond=lambda y,mats,w=(.07,.16),h=(.10,.24):[k.boite(str(rg.choice(mats)),u,y+(hh:=float(rg.uniform(*h)))/2,z-s*.52,float(rg.uniform(*w)),hh,.15,.008) for u in np.arange(x-1.2,x+1.2,.19) if rg.random()<.82]
    y=1.022
    if genre=='legume':
        for i,(mm,ss) in enumerate((('fruitr',.045),('fruito',.05),('fruitv',.055),('pain',.05))): u=x-1.0+i*.66;cageot(k,u,y,z+s*.22,float(rg.normal(0,.05)));legumes(k,mm,u,y+.07,z+s*.22,.5,.34,rg,ss,34)
        for i,mm in enumerate(('fruitv','fruitr')): u=x-.7+i*1.3;cageot(k,u,y,z-s*.22,0);legumes(k,mm,u,y+.06,z-s*.22,.5,.34,rg,.05,24)
        fond(1.435,('carton','kraft','vertc'));fond(1.815,('kraft','carton'))
        for i in range(3): cageot(k,x-.8+i*.75,.335,z,0)
    elif genre=='pain':
        for i in range(4):
            u=x-1.0+i*.66;k.boite('toile',u,y+.02,z+s*.2,.54,.03,.40,.01)
            for j in range(5): k.boite('pain',u-.2+j*.10,y+.075,z+s*.2,.075,.07,.30,.032,seg=2,ry=float(rg.normal(0,.08)))
        for j in range(9): k.boite('pain',x-1.1+j*.27,1.435+.06,z-s*.52,.2,.11,.16,.05,seg=2)
        for j in range(5): k.boite('toile',x-1.0+j*.5,1.815+.12,z-s*.52,.3,.24,.17,.05,seg=2)
    elif genre in('conserve','soupe'):
        for i in range(26): u,v=x-1.2+(i%13)*.10+(1.2 if genre=='soupe' and 0 else 0),z+s*(.36-.12*(i//13));k.cyl(str(rg.choice(['rouges','jauneu','vertc','acier','bleu'])),(u,y,v),(u,y+.115,v),.042,n=14);k.cyl('acier',(u,y+.115,v),(u,y+.119,v),.039,n=14)
        for i in range(7): u=x-1.15+i*.10;k.cyl(str(rg.choice(['rouges','jauneu','vertc'])),(u,y+.12,z+s*.36),(u,y+.235,z+s*.36),.042,n=14)
        for j,yy in((0,1.435),(1,1.815)):
            for i in range(20): u=x-1.2+i*.125;k.cyl(str(rg.choice(['acier','rouges','kraft','vertc','jauneu'])),(u,yy,z-s*.52),(u,yy+.13,z-s*.52),.046,n=12) if rg.random()<.85 else None
        if genre=='soupe':
            for u,r in((x+.45,.21),(x+.98,.17)): k.cyl('acier',(u,y+.06,z),(u,y+.36,z),r,n=28,ch=.01);k.cyl('huile',(u,y+.33,z),(u,y+.335,z),r-.015,n=26);k.cyl('sombre',(u,y,z),(u,y+.06,z),r*.8,n=20);[k.boite('acier',u+e*(r+.02),y+.28,z,.05,.02,.10,.006) for e in(-1,1)];k.cyl('acier',(u+.05,y+.2,z+.05),(u+.16,y+.56,z+.12),.007,n=6)
            for i in range(6): k.cyl('ivoire',(x+.25+(i%3)*.13,y+.0,z+s*(.45-.13*(i//3))),(x+.25+(i%3)*.13,y+.06,z+s*(.45-.13*(i//3))),.032,.055,n=16)
    elif genre=='tissu':
        M_=['drapb','drapr','drapv','drap','toile','couv','bacher','bacheb']
        for i in range(8):
            for j in range(int(rg.integers(2,6))): k.boite(str(rg.choice(M_)),x-1.12+i*.32,y+.025+j*.05,z+s*float(rg.normal(.12,.02)),.29,.048,.44,.018,seg=2)
        for yy in(1.435,1.815):
            for i in range(9):
                for j in range(int(rg.integers(2,5))): k.boite(str(rg.choice(M_)),x-1.15+i*.285,yy+.022+j*.044,z-s*.52,.25,.042,.19,.014)
        linge(k,(x-1.25,2.30,z+s*.55),(x+1.25,2.30,z+s*.55),rg,.03,('drapb','drapr','couv'),.55)
    elif genre in('piece','outil'):
        for i in range(8): u=x-1.12+i*.32;k.boite(str(rg.choice(['bleu','rouges','gris','jauneu'])),u,y+.05,z+s*.30,.28,.10,.22,.008);[k.cyl(str(rg.choice(['acier','laiton','rouille'])),(u+float(rg.uniform(-.1,.1)),y+.09,z+s*.3+float(rg.uniform(-.07,.07))),(u+float(rg.uniform(-.1,.1)),y+.13,z+s*.3+float(rg.uniform(-.07,.07))),.012,n=8) for _ in range(6)]
        for u,m in((x-.85,'grisc'),(x-.2,'noir'),(x+.55,'vertc')): k.boite(m,u,y+.11,z-s*.12,.36,.22,.24,.015);k.cyl('acier',(u-.09,y+.12,z-s*.12+s*.12),(u-.09,y+.12,z-s*.12+s*.135),.05,n=20);k.boite('vitre',u+.08,y+.13,z-s*.12+s*.122,.14,.09,.006,.002)
        for i in range(5): u=x-1.0+i*.42;k.tuyau('cable',[(u+.11*np.cos(t),2.02+.11*np.sin(t),z-s*.42) for t in np.linspace(0,6.1,13)],.011,6,.02,2)
        fond(1.435,('gris','bleu','acier','jauneu'));fond(1.815,('gris','carton'),(.09,.17),(.08,.16))
    elif genre=='herbe':
        for i in range(9):
            u,v=x-1.1+(i%5)*.53,z+s*(.34-.42*(i//5));k.cyl('briquea',(u,y,v),(u,y+.13,v),.065,.085,n=16);buisson(k,u,y+.12,v,.16,.22,rg,7)
        for i in range(12): u=x-1.15+i*.2;k.cyl('verreb',(u,1.435,z-s*.52),(u,1.58,z-s*.52),.038,n=12);k.cyl('laiton',(u,1.58,z-s*.52),(u,1.605,z-s*.52),.036,n=12)
        for i in range(9): u=x-1.1+i*.27;k.boite('fane',u,2.08,z-s*.50,.07,.30,.07,.03,rz=float(rg.normal(0,.1)))
    elif genre=='livre':
        for i in range(3): livres(k,z+s*(.40-.3*i),y,x-1.2,x+1.2,.2,-s,rg,.24,'x')
        for yy in(1.435,1.815): livres(k,z-s*.62,yy,x-1.2,x+1.2,.18,s,rg,.26,'x')
CARREAUX=dict(cr0=('b56a86',.20),cr1=('7d3f58',.09),cr2=('d98aa4',.32),cb0=('7f9fc0',.17),cb1=('49617d',.08),cb2=('a9c4dc',.28),ca0=('c98d4c',.24),ca1=('7c4f28',.10),ca2=('f0b878',.38),cn0=('2a3140',.035),cn1=('1a1e28',.02))
def carreaux(k,c,w,z,s,lum,rg):
    """baie en plein cintre : carreaux sales, chacun sa teinte ; quelques-uns cassés ou murés de carton"""
    f={'fenr':'cr','fenb':'cb','fena':'ca'}.get(lum);U=np.linspace(-w,w,7);V=[5.05,5.55,6.08,6.6,7.15,6.6+w*.62];haut=lambda u:6.6+w*.62*np.sqrt(max(0,1-(u/w)**2))
    for a,b in zip(U,U[1:]):
        for y0,y1 in zip(V,V[1:]):
            q=rg.random();m='sombre' if q<.05 else 'cn%d'%rg.integers(0,2) if not f or q<.24 else f+str(rg.choice(['0','0','1','1','2']));X=np.linspace(a,b,5)
            for u0,u1 in zip(X,X[1:]):
                h0,h1=min(y1,haut(u0)),min(y1,haut(u1));P=[]
                if h0>y0 or h1>y0: h0,h1=max(h0,y0),max(h1,y0);P=[[(c+u0,y0,z),(c+u1,y0,z),(c+u1,h1,z)],[(c+u0,y0,z),(c+u1,h1,z),(c+u0,h0,z)]]
                P=[t for t in P if np.linalg.norm(np.cross(np.subtract(t[1],t[0]),np.subtract(t[2],t[0])))>1e-6]
                if P: k.tri(m,P if s>0 else [[p[0],p[2],p[1]] for p in P])
OMBRE=[((-.62,5.10,80.33,.42,5.99,80.34),0)]
# cuisson du 23 décembre : le bas de ce poteau est relevé à l'emballage, sans recuire
BORNE=[((-.21,4.7,80.25,.01,6.0,80.47),1,6.0),((-.25,5.33,80.38,.05,5.47,80.55),1,6.3)]   # … et les guirlandes s'y accrochent au-dessus de l'enseigne
def geometrie():
    k=Kit();palette(k);rg=np.random.default_rng(51);k.mat('pavs','5b5853','pave',.62)
    for n,(c,e) in CARREAUX.items(): k.mat(n,c,'lueur',em=e)
    Reprise(k)(objets,part=lambda q:'volant' if q['i'] in VOL else None)
    # ---- sol : grandes dalles de pierre, rigoles de fonte
    k.boite('pavs',-9,-.08,89,42,.16,18,0)
    for z in(84.05,93.95):
        k.boite('noir',-9,.002,z,41.4,.004,.30,0)
        for x in np.arange(-29.4,11.6,.75): k.boite('fonte',x+.375,.006,z,.72,.012,.27,.003);[k.boite('noir',x+.375+e,.0125,z,.03,.001,.2,0) for e in np.linspace(-.28,.28,8)]
    # ---- murs de brique, pilastres, arcatures aveugles, bandeau de pierre
    H=8.95;N=[(-2.98+30,2.98+30,0,4.35)]
    mur(k,'briquea',(X0,Z0),(X1,Z0),0,H,.36,N,bas='briqpr',hb=1.25);mur(k,'briquea',(X0,Z1),(X1,Z1),0,H,.36,(),bas='briqpr',hb=1.25);mur(k,'briquea',(X0,Z0),(X0,Z1),0,H,.36,(),bas='briqpr',hb=1.25)
    mur(k,'briquea',(X1,Z0),(X1,Z1),0,H,.30,[(90.3-80,93.7-80,0,2.86)],bas='briqpr',hb=1.25)
    for z,s in((80.18,1),(97.82,-1)):
        for a,b in(((-29.8,-3.3),(3.3,11.8)) if s>0 else ((-29.8,11.8),)): k.boite('pierre',(a+b)/2,1.28,z+s*.02,b-a,.10,.09,.015);k.boite('pierre',(a+b)/2,4.72,z+s*.02,b-a,.16,.12,.02)
        k.boite('pierre',-9,8.55,z+s*.03,41.6,.22,.14,.02)
        for x in FERMES:
            if s>0 and abs(x)<3.2: continue
            k.boite('brique',x,4.2,z+s*.07,.62,8.4,.20,.01);k.boite('pierre',x,.32,z+s*.10,.74,.64,.28,.02);k.boite('pierre',x,5.70,z+s*.12,.76,.22,.32,.02)
        for a,b in zip(FERMES,FERMES[1:]):
            c=(a+b)/2;w=(b-a)/2-.62
            if s>0 and abs(c)<4: continue
            # fenêtre haute en plein cintre, petits bois de fonte, lueur de la ville derrière les carreaux sales
            lum=('fenr','fenb','fenr','fena','fenb','fenr','fena')[FERMES.index(a)] if s>0 else ('fenb','fena','vitre','fenb','fenb','vitre','fena')[FERMES.index(a)]
            A=[(c-w,5.05),(c+w,5.05),(c+w,6.6)]+[(c+w*np.cos(t),6.6+w*.62*np.sin(t)) for t in np.linspace(0,np.pi,17)[1:-1]]+[(c-w,6.6)];zz=z+s*.012;P=[[(c,6.2,zz),(A[i][0],A[i][1],zz),(A[(i+1)%len(A)][0],A[(i+1)%len(A)][1],zz)] for i in range(len(A))];carreaux(k,c,w,zz,s,lum,rg)
            for i in range(len(A)): p,q=A[i],A[(i+1)%len(A)];d=np.hypot(q[0]-p[0],q[1]-p[1]);k.boite('pierre',(p[0]+q[0])/2,(p[1]+q[1])/2,z+s*.05,d+.10,.16,.14,.012,rz=float(np.arctan2(q[1]-p[1],q[0]-p[0])))
            for u in np.linspace(-w,w,7)[1:-1]: k.boite('fonte',c+u,(5.05+6.6+w*.62*np.sqrt(max(0,1-(u/w)**2)))/2,z+s*.035,.035,1.55+w*.62*np.sqrt(max(0,1-(u/w)**2)),.05,.004)
            for y in(5.55,6.08,6.6,7.15): ww=w if y<=6.6 else w*np.sqrt(max(0,1-((y-6.6)/(w*.62))**2));k.boite('fonte',c,y,z+s*.035,2*ww,.03,.05,.004)
            # arcature basse : enduit peint, restes d'affiches
            k.boite(('enduitv','enduitj','enduitr','enduitb')[FERMES.index(a)%4],c,3.0,z+s*.01,2*w,3.2,.03,.004)
    for a,b,x,s in((80.4,97.6,-29.82,1),(80.4,89.9,11.85,-1),(94.1,97.6,11.85,-1)): k.boite('pierre',x,1.28,(a+b)/2,.09,.10,b-a,.015)
    k.boite('pierre',-29.80,4.72,89,.12,.16,17.4,.02);k.boite('pierre',11.83,4.72,89,.12,.16,17.4,.02)
    # boutiques fermées du fond ouest : rideaux, enseignes mortes
    for z,m,t in((83.4,'grisc','PRIMEURS'),(89.0,'bleu','CORDIER'),(94.6,'rouges','ÉPICIER')):
        rideau(k,-29.80,.02,3.0,z,3.3,(1,0,0),m);k.boite('pierre',-29.76,1.7,z-1.85,.18,3.4,.28,.02);k.boite('pierre',-29.76,1.7,z+1.85,.18,3.4,.28,.02);k.boite('boisf',-29.72,3.75,z,.12,.62,3.9,.02);image(k,'bout'+t[:3].lower(),(-29.66,3.75,z),(1,0,0),3.4,.52,alpha=True,d=.006)
    # ---- charpente : fermes en fonte rivetée, pannes, toiture en bac acier, grande verrière centrale
    for x in FERMES:
        for z,s in((80.36,1),(97.64,-1)):
            # au-dessus du portail, le poteau s'arrête sur un corbeau : il ne coupe plus l'enseigne
            if s>0 and abs(x)<3.2: k.boite('fonte',x,7.6,z,.2,2.8,.2,.02);k.boite('pierre',x,6.12,z-.04,.34,.16,.30,.025);k.boite('pierre',x,5.99,z-.10,.24,.12,.18,.025);continue
            k.cyl('fonte',(x,.62,z),(x,5.8,z),.11,.095,n=18);k.cyl('fonte',(x,.55,z),(x,.72,z),.17,n=18,ch=.02);k.cyl('fonte',(x,5.66,z),(x,5.86,z),.10,.19,n=18);k.boite('fonte',x,7.3,z,.2,2.9,.16,.015)
            P=[(z+s*(.1+2.6*(1-np.cos(t))),6.0+2.6*np.sin(t)) for t in np.linspace(0,np.pi/2,8)]
            for (a,b),(c,d) in zip(P,P[1:]): L=np.hypot(c-a,d-b);k.boite('fonte',x,(b+d)/2,(a+c)/2,.10,.11,L+.03,.008,rx=float(-np.arctan2(d-b,c-a)))
            for t in(.35,.7,1.05): a,b=z+s*(.1+2.6*(1-np.cos(t))),6.0+2.6*np.sin(t);k.cyl('fonte',(x,b,a),(x,8.5,a),.022,n=8);k.cyl('fonte',(x,b,a),(x,b,z),.018,n=8)
        for y,h in((8.62,.14),(7.72,.10)): k.ipe('fonte',(x,y,80.3),(x,y,97.7),h,.16,.012)
        q=np.arange(80.9,97.5,1.18)
        for i,(a,b) in enumerate(zip(q,q[1:])): k.boite('fonte',x,8.17,(a+b)/2,.045,.05,float(np.hypot(b-a,.8)),.004,rx=float(np.arctan2(.8,b-a)*(1 if i%2 else -1)));k.boite('fonte',x,8.17,a,.05,.84,.05,.004)
    for z in np.arange(81.4,97.5,1.72): k.ipe('gris',(-29.83,8.89,z),(11.86,8.89,z),.12,.06,.006)
    V=(85.6,92.4)
    for a,b in((80.0,V[0]),(V[1],98.0)): k.quad('tole',(-30,8.95,b),(12,8.95,b),(12,8.95,a),(-30,8.95,a))
    for a,b in((-30,-28.4),(10.4,12)): k.quad('tole',(a,8.95,V[1]),(b,8.95,V[1]),(b,8.95,V[0]),(a,8.95,V[0]))
    k.quad('verres',(-28.4,9.12,V[1]),(10.4,9.12,V[1]),(10.4,9.12,V[0]),(-28.4,9.12,V[0]))
    for z in(*V,87.3,89.0,90.7): k.boite('fonte',-9,9.03,z,38.8,.18,.07,.006)
    for x in np.arange(-28.4,10.5,.97): k.boite('fonte',x,9.06,89,.035,.09,6.8,.004)
    # ---- grille de l'enclave (pièce mobile), tableau de fonte, linteau
    for q in('fonte','gris','jauneu','acier'): k.mt.append(dict(k.mt[k.T[q]],n=q+'@grille',part='grille'));k.T[q+'@grille']=len(k.mt)-1
    for y in(.10,1.05,2.1,3.15,4.12): k.boite('gris@grille',0,y,80.04,5.86,.10,.07,.008)
    for x in np.arange(-2.82,2.83,.188): k.cyl('fonte@grille',(x,.05,80.04),(x,4.2,80.04),.017,n=8)
    for x in(-2.9,0,2.9): k.boite('gris@grille',x,2.12,80.04,.10,4.2,.09,.008)
    k.boite('jauneu@grille',0,.24,80.085,5.7,.12,.008,0)
    for x in np.arange(-2.7,2.7,.55): k.boite('acier@grille',x,2.55,80.035,.5,.8,.012,.003) if abs(x)>1.0 else None
    for x in(-3.14,3.14): k.boite('fonte',x,2.2,80.0,.30,4.4,.52,.02);k.boite('jauneu',x,.5,80.27,.30,1.0,.012,0);[k.boite('noir',x,.12+i*.24,80.278,.30,.10,.004,0,rz=.0) for i in range(4)]
    k.boite('fonte',0,4.54,80.0,6.58,.36,.52,.02)
    for x in(-3.02,3.02): k.boite('acier',x,6.2,80.24,.09,3.4,.08,.008)
    for x in(-2.4,2.4): k.tuyau('cable',[(x,4.1,80.22),(x,7.9,80.22)],.009,6);k.cyl('gris',(x-.05,7.95,80.26),(x+.05,7.95,80.26),.14,n=22)
    k.tuyau('cable',[(2.4,8.05,80.28),(4.6,8.05,80.28),(4.6,1.5,80.45)],.009,6,.1)
    # enseigne peinte et néon de l'entrée
    k.boite('boisf',0,5.55,80.30,5.4,.86,.07,.015);image(k,'marche',(0,5.55,80.335),(0,0,1),5.1,.70,alpha=True,d=.008)
    neon(k,'neonr','OUVERT',(-4.6,3.55,80.20),(0,0,1),.34,.012,fond='laque');neon(k,'neonc','SOUPE',(4.1,3.35,97.80),(0,0,-1),.42,.013,fond='laque');neon(k,'neona','PAIN',(-12.2,3.35,97.80),(0,0,-1),.42,.013,fond='laque')
    # ---- étals (mêmes emprises)
    for (x,z),g,b in zip(((-26.4,82.51),(-20.1,82.51),(-13.81,82.51),(-7.3,82.51),(-25.5,95.43),(-18.9,95.43),(-12.2,95.43),(-5.3,95.43),(4.1,95.43)),('piece','livre','tissu','legume','outil','herbe','pain','conserve','soupe'),'bjrvjbrvr'): etal(k,x,z,1 if z<90 else -1,g,b,rg)
    # caisses de réserve (mêmes emprises, 0,82 m)
    for i,(x,z) in enumerate(((-25.4,88.95),(-19.1,87.82),(-12.55,91.89),(-6.60,87.61),(2.81,89.41),(-23.19,85.04),(-15.27,94.08),(-4.37,93.59),(6.09,96.34))):
        for j in range(5):
            for s in(-1,1): k.boite('planche',x,.09+j*.152,z+s*.405,1.24,.142,.022,.004);k.boite('planche',x+s*.615,.09+j*.152,z,.022,.142,.78,.004)
        for a in(-.56,.56):
            for b in(-.425,.425): k.boite('planches',x+a,.40,z+b,.09,.80,.022,.004)
        for j in range(5): k.boite('planche',x,.795,z-.33+j*.165,1.27,.024,.158,.004)
        image(k,('epcaisse','dircaisse')[i%3==1],(x,.45,z+(.437 if z<90 else -.437)),(0,0,1 if z<90 else -1),.62,.30,alpha=True,d=.003)
    # table des enfants (école du marché)
    k.boite('planches',-27.45,.70,85.45,1.7,.045,.76,.008)
    for a in(-.76,.76):
        for b in(-.31,.31): k.boite('boisf',-27.45+a,.34,85.45+b,.06,.68,.06,.006)
    for i in range(5): k.boite('papier',-28.05+i*.3,.726,85.45+.12*(-1)**i,.21,.004,.297,0,ry=.2*(-1)**i)
    k.cyl('fruitr',(-26.85,.723,85.3),(-26.85,.82,85.3),.04,n=14);[k.cyl(m,(-26.85+e,.80,85.3+f),(-26.85+e*2,.92,85.3+f*2),.004,n=6) for m,e,f in(('jaune',.01,.01),('bleu',-.012,.008),('rouge',.0,-.014))]
    image(k,'ecole',(-29.80,1.95,86.25),(1,0,0),1.3,.86,d=.02) if 0 else None
    # tableau de l'entrée et banc de repos (comptoir 7.8, 84.27)
    k.boite('planches',7.8,.90,84.27,1.72,.05,.76,.008);[k.boite('boisf',7.8+a,.44,84.27+b,.07,.88,.07,.006) for a in(-.76,.76) for b in(-.31,.31)];k.boite('gris',7.55,1.03,84.2,.42,.2,.3,.015);k.boite('ecran',7.55,1.05,84.355,.3,.12,.006,.002);k.boite('papier',8.2,.93,84.3,.3,.012,.4,.002,ry=.15)
    # lits et couvertures contre le mur nord-ouest, dortoir des familles : cloisons de draps
    # guirlandes entre les fermes, lampions, câbles
    pts=[]
    for i,(a,b) in enumerate(zip(FERMES,FERMES[1:])): pts+=guirlande(k,(a,5.6,80.42 if i%2 else 97.58),(b,5.6,97.58 if i%2 else 80.42),1.15,.95,'guirl',.12,rg)
    for z in(86.2,91.8): pts+=guirlande(k,(-29.99,5.5,z),(11.84,5.5,z),.85,1.15,'guirl',.15,rg)
    geometrie.pts=pts
    for x,z in((-26.6,89.0),(-14.8,89.0),(-3.0,89.0),(8.8,89.0)):
        k.cyl('noir',(x,5.3,z),(x,9.02,z),.008,n=6);k.cyl('gris',(x,5.292,z),(x,5.312,z),.107,n=28);k.cyl('noir',(x,5.115,z),(x,5.30,z),.032,n=12);k.cyl('gris',(x,5.02,z),(x,5.3,z),.34,.10,n=28,bouts=False);k.cyl('chaud' if x!=-14.8 else 'opale',(x,5.04,z),(x,5.12,z),.09,.05,n=16)
    # bannières de tissu cousues par les habitants
    for x,m,t in((-20.7,'bacher','b1'),(-8.9,'bacheb','b2'),(2.9,'bachej','b3')):
        N_=10;g=[[np.array([x-1.1+2.2*i/N_,7.45-j*.36,89+.05*np.sin(i*1.3+j*.5)*(j/6)]) for i in range(N_+1)] for j in range(7)];T=[]
        for j in range(6):
            for i in range(N_): T+=[[g[j][i],g[j+1][i],g[j+1][i+1]],[g[j][i],g[j+1][i+1],g[j][i+1]]]
        T=np.array(T);k.tri(m,np.concatenate([T,T[:,[0,2,1]]]));k.cyl('planche',(x-1.2,7.47,89),(x+1.2,7.47,89),.02,n=8);[k.cyl('cable',(x+e,7.47,89),(x+e,9.02,89),.005,n=5) for e in(-1.1,1.1)]
        for s in(-1,1): image(k,t,(x,6.45,89+s*.07),(0,0,s),1.5,1.1,alpha=True,d=.004)
    # affiches, plaques d'eau, gravats sous la verrière
    for x,z,s,a in((-9.6,80.2,1,'recens'),(-22.6,97.8,-1,'recens'),(8.6,80.2,1,'epcouvre'),(-15.4,97.8,-1,'epcouvre'),(1.4,97.8,-1,'ration')): image(k,a,(x,2.35,z),(0,0,s),.80,1.14,d=.022)
    for x,z,a,b in((-9.8,89.3,1.6,.8),(-20.6,90.2,1.1,.6),(-1.6,86.9,.9,.5),(6.2,90.6,1.2,.55),(-27.3,92.2,.9,.5)): flaque(k,x,z,a,b,rg,.004,rg.uniform(0,3))
    for x,m in((-29.3,'bleu'),): bidon(k,x,0,81.0,m);bidon(k,x+.62,0,80.62,'rouges')
    for i,(x,z) in enumerate(((11.35,97.3),(10.75,97.35))): caisse(k,x,0,z,.56,.44,.46,.05,'carton','papier')
    caisse(k,11.3,.44,97.3,.44,.34,.4,-.1,'cartonf','papier');k.extincteur('rouge','noir',11.85,.95,89.4,(-1,0,0))
    for q,z in((-1,90.25),(1,93.75)): k.boite('gris',11.85,1.46,z,.10,2.92,.12,.012)
    k.boite('gris',11.85,2.95,92,.10,.14,3.74,.012);image(k,'versserv',(11.85,3.35,92),(-1,0,0),1.7,.42,alpha=True,d=.004)
    return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('asph',0,-.05,73,28,.1,13,0);k.boite('solh',19,-.05,92,14,.1,4,0);k.boite('platre',19,1.5,90,14,3,.2,0);k.boite('platre',19,1.5,94,14,3,.2,0);k.boite('betonm',19,3.05,92,14,.1,4,0);k.boite('tubec',14.9,2.86,91.75,1.3,.03,.1,0)
    for x in(-14,14): k.boite('briquea',x,6,72,1,12,14,0)
    return fin(k)
def observateurs(): return [(x,y,z) for x in(-28.8,-24,-19,-14.5,-9.5,-4,1.5,6.5,10.8) for y in(.5,1.7,3.2) for z in(81.0,85.5,89,92.5,96.8)]+[(x,8.0,z) for x in(-24,-12,0,9) for z in(86,92)]+[(0,1.7,76),(2,1.7,72),(-2,1.7,72),(15,1.7,92),(20,1.7,92)]
def lumieres(g):
    g['nuit'](.10,(.42,.36,.66));lampes(g,2.2)
    for p in geometrie.pts[::2]: lampe(g,p,11,(1,.66,.36),.05)
    for x,z in((-26.6,89.0),(-3.0,89.0),(8.8,89.0)): g['projecteur']((x,4.98,z),(x,0,z),240,(1,.72,.45),118,.10,.7)
    for (x,z) in ((-26.4,82.51),(-20.1,82.51),(-13.81,82.51),(-7.3,82.51),(-25.5,95.43),(-18.9,95.43),(-12.2,95.43),(-5.3,95.43),(4.1,95.43)): lampe(g,(x,2.2,z),24,(1,.70,.42),.05)
    g['surface']((-9,9.6,89),(-9,0,89),260,(.52,.42,1),38,6.4);lampe(g,(-4.6,3.5,80.5),10,(1,.12,.45),.25);lampe(g,(4.1,3.3,97.5),12,(.15,.85,1),.25);lampe(g,(-12.2,3.3,97.5),12,(1,.6,.2),.25)
