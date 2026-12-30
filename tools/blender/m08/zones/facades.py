# immeubles des Bas-Niveaux : travées, fenêtres en feuillure, balcons, commerces, enseignes au néon
from zones.commun import *
LUM=[]   # (position, puissance, couleur) des néons et vitrines, relu par lumieres()
COUL={'neonr':(1,.10,.42),'neonc':(.12,.85,1),'neona':(1,.58,.16),'neonv':(.55,.25,1),'neonj':(.25,1,.55),'neonb':(.85,.92,1),'neonx':(1,.20,.12)}
class Face:
    """repère d'une façade : u le long de la rue (z), h hauteur, p sortie vers la rue ; s=+1 façade est, −1 façade ouest"""
    def __init__(f,k,s,x=14.0): f.k=k;f.s=s;f.x=s*x;f.n=(-s,0,0)
    def P(f,u,h,p): return (f.x-f.s*p,h,u)
    def b(f,m,u,h,p,w,H,d,c=0,**r): X,Y,Z=f.P(u,h,p);f.k.boite(m,X,Y,Z,d,H,w,c,**r)
    def q(f,m,u0,u1,h0,h1,p):
        a,b,c,d=f.P(u0,h0,p),f.P(u1,h0,p),f.P(u1,h1,p),f.P(u0,h1,p);f.k.quad(m,*((a,b,c,d) if f.s<0 else (b,a,d,c)))
def fenetre(f,u,h,w,H,st,rg,etage):
    """baie en retrait de 22 cm : tableau, appui, châssis, vitrage, rideaux, volet, climatiseur, bac"""
    k=f.k;l=rg.random();lum='fena' if l<.16 else 'fenb' if l<.23 else 'fenr' if l<.28 else 'vitre';hs=st['cadre']
    f.b(lum if lum!='vitre' else 'vitre',u,h,-.24,w,H,.02)
    if lum!='vitre': # rideaux et silhouette d'intérieur
        r=rg.random()
        if r<.45: q=w*rg.uniform(.18,.34);[f.b('drapb' if rg.random()<.5 else 'drapr',u+e*(w/2-q/2),h,-.215,q,H,.012) for e in(-1,1)]
        elif r<.7: f.b('drap',u,h+H*.28,-.215,w,H*.44,.012)
    for e in(-1,1): f.b(hs,u+e*(w/2-.03),h,-.19,.06,H,.07)
    for y in(-H/2+.03,H/2-.03,H*.16): f.b(hs,u,h+y,-.19,w,.055,.07)
    f.b(hs,u,h,-.19,.055,H,.07);f.b(st['pierre'],u,h-H/2-.05,.02,w+.22,.10,.26,.012)
    if st['linteau']: f.b(st['pierre'],u,h+H/2+.11,.0,w+.24,.20,.10,.01)
    r=rg.random();s=f.s
    if r<.13: climatiseur(k,*f.P(u+.1*w,h-H/2-.45,.0),f.n,rg)
    elif r<.24: # volet métallique à moitié tiré
        t=rg.uniform(.3,.85);n=int(H*t/.09);[f.b('grisc',u,h+H/2-.045-i*.09,-.10,w-.02,.078,.03) for i in range(n)]
    elif r<.32: # bac de plantes
        f.b('gris',u,h-H/2+.10,.13,w*.8,.2,.2,.01);X,Y,Z=f.P(u,h-H/2+.18,.13);[buisson(k,X,Y,Z+e*w*.24,.22,.34,rg,5) for e in(-1,1)]
    elif r<.38: # parabole
        X,Y,Z=f.P(u+w*.62,h+.2,.38);k.cyl('gris',f.P(u+w*.62,h+.2,.0),(X,Y,Z),.018,n=6);k.cyl('blanc',(X,Y,Z),(X-s*.10,Y+.06,Z),.05,.30,n=20)
def balcon(f,u0,u1,h,rg,st):
    k=f.k;L=u1-u0;c=(u0+u1)/2;f.b('betonm',c,h-.06,.48,L,.13,.98,.012)
    for y in(.12,.98): f.b('fonte',c,h+y,.93,L,.04,.04);[f.b('fonte',u,h+y,.48,.04,.04,.92) for u in(u0+.03,u1-.03)]
    for u in np.arange(u0+.03,u1,.135): f.b('fonte',float(u),h+.55,.93,.016,.86,.016)
    for q in np.arange(.12,.9,.16): [f.b('fonte',u,h+.55,float(q),.016,.86,.016) for u in(u0+.03,u1-.03)]
    for u in(u0+.3,u1-.3): k.tuyau('fonte',[f.P(u,h-.75,.02),f.P(u,h-.14,.80)],.024,6)
    r=rg.random()
    if r<.55: linge(k,f.P(u0+.055,h+1.55,.72),f.P(u1-.055,h+1.57,.72),rg,.10,rempli=.7);[f.b('fonte',u,h+1.28,.72,.025,.62,.025) for u in(u0+.06,u1-.06)]
    if r>.35: u=float(rg.uniform(u0+.4,u1-.4));X,Y,Z=f.P(u,h,.6);k.cyl('briquea',(X,Y,Z),(X,Y+.28,Z),.12,.16,n=14);buisson(k,X,Y+.26,Z,.26,.5,rg,8)
    if r>.8: f.b('bleu',u0+.45,h+.22,.45,.5,.44,.4,.03)
def commerce(f,u0,u1,genre,rg,st,nom=None,neo=None):
    """rez-de-chaussée : hauteur 4 m"""
    k=f.k;c=(u0+u1)/2;w=u1-u0-.5;m=st['mur'];h=3.0
    if genre=='vide': return   # rez-de-chaussée modelé par une autre zone
    f.b(st['soubas'],u0+.125,2.0,-.175,.25,4.0,.35);f.b(st['soubas'],u1-.125,2.0,-.175,.25,4.0,.35);f.b(st['soubas'],c,3.55,-.175,w,.9,.35)
    if genre=='mur': f.b(st['soubas'],c,1.55,-.175,w,3.1,.35);f.b(st['pierre'],c,.28,.02,w+.5,.56,.08,.01);return
    if genre=='rideau':
        X,_,Z=f.P(c,0,-.20);rideau(k,X,.02,2.72,Z,w,f.n,str(rg.choice(['grisc','vertc','bleu','rouges','gris'])))
        f.b(st['pierre'],c,.012,-.05,w,.024,.5)
        if nom: image(k,'tag%d'%rg.integers(4),f.P(c+rg.uniform(-.3,.3),1.4,-.165),f.n,min(w*.8,2.3),1.15,alpha=True,d=.012)
    elif genre=='porte':
        f.b(st['soubas'],c-w/2+(w-1.25)/4,1.55,-.175,(w-1.25)/2,3.1,.35);f.b(st['soubas'],c+w/2-(w-1.25)/4,1.55,-.175,(w-1.25)/2,3.1,.35);f.b(st['soubas'],c,2.85,-.175,1.25,.5,.35)
        f.b(str(rg.choice(['vert','bord','bleu','boisf'])),c,1.28,-.24,1.2,2.5,.07,.01);[f.b('gris',c,y,-.20,1.0,.05,.03) for y in(.5,1.5)];f.b('vitre',c,1.95,-.20,.8,.6,.012);f.b('laiton',c+.45,1.15,-.18,.04,.18,.05,.01);f.b(st['pierre'],c,.03,.14,1.5,.06,.55,.01)
        f.b('gris',c+.95,1.5,.02,.26,.36,.05,.008);[f.b('laiton',c+.95,1.4+i*.06,.05,.16,.03,.01) for i in range(4)]
        k.cyl('gris',f.P(c,2.78,.0),f.P(c,2.78,.22),.02,n=8);X,Y,Z=f.P(c,2.72,.22);k.cyl('ambre',(X,Y-.12,Z),(X,Y,Z),.07,.05,n=14);LUM.append(((X,Y-.16,Z),14,(1,.62,.28)))
    else: # vitrine éclairée : profondeur, étagères, comptoir
        lum={'vitrine':'tubec','bar':'neonr','laverie':'tube','pharma':'tube'}[genre];D=1.5
        f.b(st['pierre'],c,.22,-.10,w,.44,.24,.012);f.b('gris',c,.47,-.10,w,.06,.14,.008);f.b('gris',c,3.02,-.10,w,.10,.14,.008)
        for e in(-w/2+.04,-w*.12,w*.24,w/2-.04): f.b('gris',c+e,1.74,-.10,.07,2.52,.10,.006)
        f.q('verre',c-w/2,c+w/2,.48,2.98,-.10)
        f.b('dalle',c,.40,-D/2-.2,w,.05,D);f.b('enduitj' if genre!='laverie' else 'faience',c,1.75,-D-.2,w,2.8,.06);[f.b('enduitj',c+e*(w/2+.02),1.75,-D/2-.2,.06,2.8,D) for e in(-1,1)];f.b('platre',c,3.08,-D/2-.2,w,.06,D)
        f.b(lum if lum!='neonr' else 'tubec',c,3.02,-D/2-.2,w*.7,.03,.10)
        if genre=='laverie':
            for i in range(max(2,int(w/.75))): u=c-w/2+.45+i*.72;f.b('blanc',u,.92,-1.25,.66,.98,.6,.02);X,Y,Z=f.P(u,.95,-.95);k.cyl('acier',(X,Y,Z),f.P(u,.95,-.90),.22,n=22);k.cyl('vitre',f.P(u,.95,-.90),f.P(u,.95,-.89),.17,n=20);f.b('ecranb',u-.15,1.32,-.945,.16,.06,.006)
        elif genre=='pharma':
            for y in(.9,1.35,1.8,2.25): f.b('blanc',c,y,-1.45,w*.92,.025,.3);[f.b(str(rg.choice(['blanc','vertc','drapb','papier','bleu'])),float(u),y+.10,-1.42,.09,.17,.12) for u in np.arange(c-w*.43,c+w*.43,.12) if rg.random()<.75]
        else:
            for y in(1.0,1.5,2.0): f.b('boisf',c,y,-1.45,w*.92,.03,.32);[k.cyl(str(rg.choice(['vertc','laiton','rouges','verreb','kraft'])),f.P(float(u),y+.015,-1.42),f.P(float(u),y+.015+rg.uniform(.16,.30),-1.42),.04,n=8) for u in np.arange(c-w*.43,c+w*.43,.15) if rg.random()<.8]
            f.b('boisf',c,.92,-.85,w*.8,1.0,.45,.02);[k.cyl('rouges',f.P(c+e*w*.25,.42,-.45),f.P(c+e*w*.25,.98,-.45),.13,.15,n=14) for e in(-1,1)]
        X,Y,Z=f.P(c,2.7,-.7);LUM.append(((X,Y,Z),90 if genre!='bar' else 60,(1,.80,.56) if lum=='tubec' else (.82,.93,1) if lum=='tube' else (1,.30,.5)))
        # auvent de toile
        if genre in('vitrine','bar'):
            t=('bacher','bachec') if rg.random()<.5 else ('bacheb','bachec');n=max(4,int(w/.42))
            for i in range(n):
                a,b=c-w/2+w*i/n,c-w/2+w*(i+1)/n;Q=[f.P(a,3.30,.02),f.P(b,3.30,.02),f.P(b,2.78,1.05),f.P(a,2.78,1.05)];V=[f.P(a,2.78,1.05),f.P(b,2.78,1.05),f.P(b,2.60,1.06),f.P(a,2.60,1.06)]
                for q in(Q,V): T=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]];k.tri(t[i%2],T+[[p[0],p[2],p[1]] for p in T])
            for e in(-1,1): k.tuyau('gris',[f.P(c+e*w/2,2.75,.02),f.P(c+e*w/2,2.77,1.04)],.014,6)
    if nom and neo:
        f.b('laque',c,3.60,.05,min(w,len(nom)*.44+.5),.68,.10,.012);L=neon(k,neo,nom,f.P(c,3.60,.10),f.n,.40,.013,pose=.05);X,Y,Z=f.P(c,3.55,.45);LUM.append(((X,Y,Z),26,COUL[neo]))
    elif nom: f.b('boisf',c,3.60,.04,min(w,3.4),.62,.08,.012)
STYLES={ # mur, soubassement, pierre, châssis
 'brique':dict(mur='brique',soubas='briqpr',pierre='pierre',cadre='grisc',linteau=True,corniche='pierre'),
 'sombre':dict(mur='briquea',soubas='betons',pierre='beton',cadre='gris',linteau=True,corniche='beton'),
 'ocre':dict(mur='enduitj',soubas='beton',pierre='pierre',cadre='blancm',linteau=False,corniche='pierre'),
 'rose':dict(mur='enduitr',soubas='betons',pierre='pierre',cadre='blancm',linteau=True,corniche='pierre'),
 'bleu':dict(mur='enduitb',soubas='betonf',pierre='beton',cadre='gris',linteau=False,corniche='betonf'),
 'vert':dict(mur='enduitg',soubas='betons',pierre='pierre',cadre='blancm',linteau=True,corniche='pierre'),
 'beton':dict(mur='betonm',soubas='betonf',pierre='beton',cadre='gris',linteau=False,corniche='betonm')}
def immeuble(k,s,z0,z1,style,etages,rdc,rg,x=14.0,vert=None,he=3.15,ds=()):
    """rdc : liste de (genre, nom, néon) par travée ; vert : (mot, néon, travée) enseigne verticale en drapeau"""
    f=Face(k,s,x);st=STYLES[style];n=len(rdc);w=(z1-z0)/n;H0=4.0
    for i,(g,nom,neo) in enumerate(rdc): commerce(f,z0+i*w,z0+(i+1)*w,g,np.random.default_rng(int(abs(z0)*10)+i*7+(3 if s>0 else 0)),st,nom,neo)   # tirage à part : les étages restent les mêmes quand une boutique rouvre
    f.b(st['pierre'],(z0+z1)/2,H0+.06,.06,z1-z0,.26,.28,.015)
    fw=min(1.5,w*.46);fh=1.75
    for e in range(etages):
        y0=H0+.18+e*he;yc=y0+.62+fh/2;m=st['mur'] if not(style=='brique' and e==etages-1) else 'briques'
        f.b(m,(z0+z1)/2,y0+.31,-.175,z1-z0,.62,.35);f.b(m,(z0+z1)/2,(y0+.62+fh+y0+he)/2,-.175,z1-z0,he-.62-fh,.35)
        for i in range(n+1):
            a=z0 if i==0 else z0+i*w-(w-fw)/2;b=z1 if i==n else z0+i*w+(w-fw)/2
            f.b(m,(a+b)/2,yc,-.175,b-a,fh,.35)
        for i in range(n): fenetre(f,z0+(i+.5)*w,yc,fw,fh,st,rg,e)
        if e and rg.random()<.75: i=int(rg.integers(0,n));balcon(f,z0+i*w+.12,z0+(i+1)*w-.12,y0+.10,rg,st)
        if e%2: f.b(st['pierre'],(z0+z1)/2,y0+.02,.03,z1-z0,.10,.12,.01)
    Y=H0+.18+etages*he;f.b(st['corniche'],(z0+z1)/2,Y+.10,.12,z1-z0,.30,.60,.03);f.b(st['corniche'],(z0+z1)/2,Y+.32,.20,z1-z0,.16,.76,.02);f.b(st['mur'],(z0+z1)/2,Y+.75,-.20,z1-z0,.75,.3)
    f.b('sombre',(z0+z1)/2,Y+.35,-3.2,z1-z0,.1,6.2)                     # toiture
    for z,q in((z0,-1),(z1,1)): f.b(st['mur'],z-q*.10,(Y+1.1)/2,-3.0,.2,Y+1.1,6.0)
    for z in(z0+.22,z1-.22): X,_,Z=f.P(z,0,0);descente(k,X,Z,.0,Y,f.n,'zinc' if rg.random()<.6 else 'rouille')
    # faisceau de câbles, coffrets
    for i,(y,r) in enumerate(((4.42,.020),(4.50,.014),(4.57,.017))): k.cyl('cable',f.P(z0,y,.07+.02*i),f.P(z1,y+rg.normal(0,.03),.07+.02*i),r,n=6,bouts=False)
    for _ in range(max(1,n//3)): u=float(rg.uniform(z0+.6,z1-.6));f.b('grisc',u,4.62,.12,.42,.34,.2,.012);X,Y_,Z=f.P(u,4.45,.10);k.cyl('gris',(X,4.45,Z),(X,H0-.2,Z),.016,n=6)
    # toits : citernes, cheminées, antennes
    for _ in range(max(1,int((z1-z0)/7))):
        u=float(rg.uniform(z0+1.2,z1-1.2));X,_,Z=f.P(u,0,-2.0);r=rg.random()
        if r<.45: k.cyl('planches',(X,Y+1.6,Z),(X,Y+3.4,Z),.95,.90,n=22);k.cyl('gris',(X,Y+3.4,Z),(X,Y+3.9,Z),1.0,.08,n=22);[k.cyl('fonte',(X+a*.7,Y+.4,Z+b*.7),(X+a*.7,Y+1.6,Z+b*.7),.05,n=8) for a in(-1,1) for b in(-1,1)];[k.cyl('fonte',(X,Y+q,Z),(X,Y+q+.05,Z),.965,n=22) for q in(1.9,2.5,3.1)]
        elif r<.75: k.cyl('zinc',(X,Y+.4,Z),(X,Y+2.6,Z),.22,n=14);k.cyl('zinc',(X,Y+2.6,Z),(X,Y+2.9,Z),.36,.10,n=14);f.b('grisc',u+1.0,Y+.9,-1.6,1.3,1.0,1.2,.03)
        else: k.cyl('gris',(X,Y+.4,Z),(X,Y+4.6,Z),.035,n=8);[k.cyl('gris',(X,Y+q,Z-.5),(X,Y+q,Z+.5),.012,n=5) for q in(3.0,3.5,4.0,4.4)];k.cyl('ledr',(X,Y+4.6,Z),(X,Y+4.7,Z),.05,n=10)
    if vert:
        mot,neo,i=vert;u=z0+i*w;y=4.9+len(mot)*.40;X,_,Z=f.P(u,0,.72);f.b('laque',u,y,.72,.22,len(mot)*.80+.5,.95,.02)
        for q in(-1,1): neon(k,neo,mot,(X,y,u+q*.11),(0,0,q),.62,.016,axe='v',pose=.05);cadreneon(k,neo if neo!='neonr' else 'neonb',(X,y,u+q*.14),(0,0,q),.86,len(mot)*.80+.38,.011)
        for q in(-.36,.36): k.cyl('gris',f.P(u,y+q*len(mot),.0),f.P(u,y+q*len(mot),.3),.03,n=8)
        LUM.append(((X,y,u+.7),60,COUL[neo]));LUM.append(((X,y,u-.7),60,COUL[neo]))
    return Y
def lampadaire(k,x,z,s,on=True):
    """mât de 4,9 m, crosse, vasque à sodium (même pied qu'avant)"""
    k.cyl('fonte',(x,0,z),(x,.55,z),.19,.12,n=16,ch=.012);k.cyl('fonte',(x,.55,z),(x,4.7,z),.075,.05,n=14);[k.cyl('fonte',(x,y,z),(x,y+.06,z),.095,n=14) for y in(.55,1.5,4.0)]
    k.tuyau('fonte',[(x,4.65,z),(x,5.05,z),(x-s*.75,5.12,z),(x-s*1.05,5.0,z)],.034,8,.25);X=x-s*1.12;k.cyl('fonte',(X,4.92,z),(X,5.06,z),.24,.10,n=20);k.cyl('sodium' if on else 'opale',(X,4.86,z),(X,4.92,z),.17,.20,n=18)
    k.boite('gris',x-s*.09,1.1,z,.03,.42,.13,.006)
    return (X,4.8,z) if on else None
def sol(k,z0,z1,rg,rails=True):
    """chaussée d'asphalte, rails du tramway arrêté, trottoirs dallés, bordures, avaloirs, plaques, passages"""
    L=z1-z0;zc=(z0+z1)/2
    if rails:
        k.boite('asph',0,-.06,zc,2.70,.12,L,0)
        for s in(-1,1): k.boite('asph',s*(1.44+8.6)/2+s*.03,-.06,zc,8.6-1.50,.12,L,0);k.boite('pave',s*1.41,-.062,zc,.13,.12,L,0) if 0 else k.boite('acier',s*1.40,-.055,zc,.07,.12,L,0);k.boite('noir',s*1.455,-.075,zc,.045,.12,L,0)
    else: k.boite('asph',0,-.06,zc,17.3,.12,L,0)
    for s in(-1,1):
        k.boite('pierre',s*8.74,-.04,zc,.22,.12,L,.008);k.boite('dallet',s*11.42,-.05,zc,5.14,.12,L,0);k.boite('noir',s*8.60,-.058,zc,.03,.12,L,0)
        for z in np.arange(z0+.6,z1,1.2): k.boite('noir',s*11.42,.0095,float(z),5.1,.002,.012,0)
        for x in(9.9,11.15,12.4): k.boite('noir',s*x,.0095,zc,.012,.002,L,0)
def avaloir(k,x,z):
    k.boite('noir',x,.004,z,.46,.004,.9,0);[k.boite('fonte',x,.010,z-.40+i*.10,.44,.014,.05,.003) for i in range(9)]
def plaque(k,x,z,r=.36): k.cyl('fonte',(x,-.02,z),(x,.008,z),r,n=30);k.cyl('noir',(x,.0,z),(x,.0095,z),r*.88,n=30);k.cyl('fonte',(x,.0,z),(x,.012,z),r*.80,n=30);[k.boite('noir',x+a*.09,.0128,z+b*.09,.05,.001,.05,0) for a in range(-2,3) for b in range(-2,3) if a*a+b*b<7]
def passage(k,z,x=8.3):
    for a in np.arange(-x+.35,x,.95): k.boite('passp',float(a),.0025,z,.48,.003,2.6,0)
def benne(k,x,z,ry,m,rg):
    c,s=np.cos(ry),np.sin(ry);M=lambda u,h,v:(x+u*c+v*s,h,z-u*s+v*c);k.boite(m,*M(0,.52,0),1.66,.80,.80,.02,ry=ry);k.boite(m,*M(0,.93,.0),1.72,.05,.86,.015,ry=ry)
    for u in np.linspace(-.66,.66,5): [k.boite(m,*M(u,.52,q*.42),.07,.76,.05,.006,ry=ry) for q in(-1,1)]
    for u in(-.6,.6): [k.cyl('caout',M(u-.03,.07,v),M(u+.03,.07,v),.07,n=12) for v in(-.3,.3)]
    for i in range(3): X,Y,Z=M(float(rg.uniform(-.5,.5)),1.02,float(rg.uniform(-.2,.2)));k.boite('noir',X,Y,Z,.42,.24,.36,.10,seg=2,ry=float(rg.uniform(0,3)))
def jersey(k,x,z,ry,w=1.7):
    k.profil('betons',[(-.30,0),(.30,0),(.30,.08),(.16,.32),(.09,.95),(-.09,.95),(-.16,.32),(-.30,.08)],(x-np.cos(ry)*w/2,0,z+np.sin(ry)*w/2),(x+np.cos(ry)*w/2,0,z-np.sin(ry)*w/2));k.profil('rouge',[(-.098,.86),(.098,.86),(.094,.955),(-.094,.955)],(x-np.cos(ry)*w/2.02,0,z+np.sin(ry)*w/2.02),(x+np.cos(ry)*w/2.02,0,z-np.sin(ry)*w/2.02))
def pilecaisses(k,x,z,rg):
    for i,(u,h,w,H,d,r) in enumerate(((-.42,0,.82,.56,.80,.02),(.42,0,.80,.62,.78,-.03),(-.30,.56,.66,.38,.6,.10),(.45,.62,.6,.33,.56,-.12))): caisse(k,x+u,h,z,w,H,d,r,'planche' if i%2==0 else 'grisc','gris' if i%2 else 'papier')
def distributeur(k,x,z,ry=0):
    """distributeur renversé servant d'abri"""
    k.boite('rouges',x,.43,z,1.7,.80,.80,.03,ry=ry);k.boite('vitre',x+.1,.838,z-.12,1.1,.012,.44,.004,ry=ry);k.boite('gris',x-.62,.84,z+.1,.3,.02,.5,.004,ry=ry);k.boite('ecranb',x-.62,.853,z+.24,.16,.006,.09,0,ry=ry);[k.boite('caout',x+e,.02,z,.12,.05,.7,.01,ry=ry) for e in(-.6,.6)]
def generateur(k,x,z):
    k.boite('jauneu',x,.50,z,1.62,.66,.78,.03);k.boite('gris',x,.10,z,1.70,.12,.86,.015);[k.boite('noir',x-.45+i*.09,.52,z+.392,.04,.42,.01,0) for i in range(8)];k.boite('gris',x+.52,.6,z+.40,.38,.3,.03,.006);[k.cyl(v,(x+.42+i*.08,.66,z+.415),(x+.42+i*.08,.66,z+.43),.014,n=8) for i,v in enumerate(('vVert','ambre'))];k.cyl('rouille',(x-.6,.82,z-.2),(x-.6,1.02,z-.2),.04,n=10)
def banderole(k,x,z,y,w,h,nom,s):
    """bannière du Directoire pendue en travers ou en façade"""
    N_=8;g=[[np.array([x+.04*np.sin(i*1.1+j*.6)*(j/6),y-j*h/6,z-w/2+w*i/N_]) for i in range(N_+1)] for j in range(7)];T=[]
    for j in range(6):
        for i in range(N_): T+=[[g[j][i],g[j+1][i],g[j+1][i+1]],[g[j][i],g[j+1][i+1],g[j][i+1]]]
    T=np.array(T);k.tri('laquer' if 0 else 'bord',np.concatenate([T,T[:,[0,2,1]]]));k.cyl('gris',(x,y+.02,z-w/2-.1),(x,y+.02,z+w/2+.1),.025,n=8);image(k,nom,(x,y-h*.48,z),(-s,0,0),w*.9,h*.86,alpha=True,d=.07)
