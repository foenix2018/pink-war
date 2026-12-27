from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.rue import lettres
from zones.refuge import *
# Niveau de la cour (-4,60 m) : forum et accueil, cour pavée et cerisier, allée des services, terrasse du réfectoire, deux grands escaliers
Y=-4.6
CENTRE=(-5.6,-2.8,26.4);DMAX=40;SALE=.7;MOUILLE=.12;EXPO=3.2;COUPE=.8
AX,AZ=0.,29.7                      # pied du cerisier
G=[]
# Chaises de la terrasse du réfectoire : dossier côté allée, pas contre la table.
TOURNE=[(x+.72*np.cos(i*2.09+x),z+.72*np.sin(i*2.09+x),-4.603,-3.6,float(1.5*np.pi-(i*2.09+x)),.25,.29) for x,z in((13.0,33.6),(16.2,34.6),(22.6,33.9),(24.2,31.9)) for i in range(3)]
def branche(k,mat,P,R_,n=9):
    """tube effilé le long d'une ligne, écorce d'un seul tenant"""
    P=np.array(P,float);m=len(P);t=np.gradient(P,axis=0);t/=np.linalg.norm(t,axis=1,keepdims=True);u=np.cross(t[0],[.3,.1,.9]);A=np.arange(n+1)/n*2*np.pi;V=np.zeros((m,n+1,3));N=V.copy()
    for i in range(m):
        u=u-t[i]*(u@t[i]);u/=np.linalg.norm(u);v=np.cross(t[i],u);d=np.cos(A)[:,None]*u+np.sin(A)[:,None]*v;N[i]=d;V[i]=P[i]+d*R_[i]*(1+.07*np.sin(A*3+i*.9))[:,None]
    a,b,c,d=V[:-1,:-1],V[1:,:-1],V[1:,1:],V[:-1,1:];na,nb,nc,nd=N[:-1,:-1],N[1:,:-1],N[1:,1:],N[:-1,1:]
    T=np.concatenate([np.stack([a,d,c],2).reshape(-1,3,3),np.stack([a,c,b],2).reshape(-1,3,3)]);M=np.concatenate([np.stack([na,nd,nc],2).reshape(-1,3,3),np.stack([na,nc,nb],2).reshape(-1,3,3)]);f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])
    s=(f*M.mean(1)).sum(1)<0;T[s]=T[s][:,[0,2,1]];M[s]=M[s][:,[0,2,1]];k.tri(mat,T,M)
def cerisier(k,rg):
    B=[]
    def pousse(p,d,L,r,niv):
        n=5+(niv==0)*3;Q=[p];q=np.array(p,float);d=np.array(d,float)
        for i in range(n): d=d+rg.normal(0,.13,3)+np.array([0,.05 if niv else .02,0]);d/=np.linalg.norm(d);q=q+d*L/n;Q.append(q.copy())
        branche(k,'ecorce',Q,np.linspace(r,r*(.62 if niv<2 else .35),n+1),[14,10,7,5][min(niv,3)])
        if niv>=2: B.extend([(Q[j],d,niv) for j in((2,4,5) if niv==2 else (2,3,4,5))])
        if niv==3: return
        m=(5,4,3)[niv]
        for i in range(m):
            a=2*np.pi*(i+rg.uniform(-.25,.25))/m;o=np.cross(d,[np.cos(a),.1,np.sin(a)]);o/=np.linalg.norm(o);e=(.95,.85,.8)[niv];b=d*np.cos(e)+o*np.sin(e);b[1]=max(b[1],.10+.12*niv);b/=np.linalg.norm(b);j=n if i<2 or niv==0 else n-1
            pousse(Q[j],b,(1.75,1.25,.80)[niv]*rg.uniform(.85,1.15),r*(.52,.56,.55)[niv],niv+1)
    # racines apparentes puis fût torsadé
    for i in range(7): a=i*.9+.2;c,s=np.cos(a),np.sin(a);branche(k,'ecorce',[(AX+c*.12,Y+1.05,AZ+s*.12),(AX+c*.30,Y+.76,AZ+s*.30),(AX+c*.62,Y+.63,AZ+s*.62),(AX+c*1.05,Y+.56,AZ+s*1.05)],[.17,.13,.08,.03],8)
    pousse((AX,Y+.52,AZ),(.10,1,.04),2.35,.30,0)
    T,N,U=[],[],[];centre=np.array([AX,Y+4.3,AZ])
    for p,d,niv in B:
        for i in range(4):
            q=np.array(p)+rg.normal(0,.20,3);o=q-centre;o/=np.linalg.norm(o)+1e-6;h=o*.7+np.array(d)*.4+rg.normal(0,.55,3)+np.array([0,.15,0]);h/=np.linalg.norm(h);g=np.cross(h,o+rg.normal(0,.3,3));g/=np.linalg.norm(g);S=float(rg.uniform(.62,1.02));n_=o*.8+np.array([0,.45,0]);n_/=np.linalg.norm(n_)
            A,C=q-g*S/2,q+g*S/2;D,E=C+h*S,A+h*S;t=[[A,C,D],[A,D,E]]
            if max(D[1],E[1])>2.7 or (min(A[0],C[0],D[0],E[0])>4.35) or (max(D[0],E[0],A[0],C[0])>4.5 and min(D[1],E[1],A[1])<-.9): continue
            T+=t;N+=[[n_]*3]*2;U+=[[(0,0),(1,0),(1,1)],[(0,0),(1,1),(0,1)]]
    k.tri('fleur',T,N,U);print('cerisier : bouts',len(B),'rameaux',len(T)//2)
    # pétales tombés
    n=620;a=rg.uniform(0,6.283,n);r=np.abs(rg.normal(0,1,n))*2.6+.6;x=AX+r*np.cos(a);z=AZ+r*np.sin(a);o=np.maximum(np.abs(x-AX),np.maximum(np.abs(z-AZ),(np.abs(x-AX)+np.abs(z-AZ))/1.414))<2.60;y=np.where(o,Y+.600,Y+.010);b=rg.uniform(0,6.283,n);s=rg.uniform(.012,.024,n);c,q=np.cos(b)*s,np.sin(b)*s
    P=lambda i,j:np.stack([x+c*i-q*j,y+.004*(i==1),z+q*i+c*j],1)
    k.tri('petale',np.concatenate([np.stack([P(-1,0),P(0,.8),P(1,0)],1),np.stack([P(-1,0),P(1,0),P(0,-.8)],1)]),np.tile(np.array([0,1,.01],'f4'),(2*n,3,1)))
def bac(k,rg):
    """bac octogonal du cerisier : béton ciré, assise de noyer, lumière rasante, couvre-sol"""
    R0=2.62/np.cos(np.pi/8);pt=lambda r,i:(AX+r*np.cos(np.pi/8+i*np.pi/4),AZ+r*np.sin(np.pi/8+i*np.pi/4))
    for i in range(8):
        a,b=pt(R0-.12,i),pt(R0-.12,i+1);m=((a[0]+b[0])/2,(a[1]+b[1])/2);L=float(np.hypot(a[0]-b[0],a[1]-b[1]));an=np.arctan2(-(b[1]-a[1]),b[0]-a[0]);k.boite('betcirc',m[0],Y+.29,m[1],L+.10,.56,.20,.012,seg=2,ry=an)
        for j,e in enumerate((-.13,.0,.13)): c=pt(R0-.17-e,i);d=pt(R0-.17-e,i+1);k.boite('noyer',(c[0]+d[0])/2,Y+.595,(c[1]+d[1])/2,float(np.hypot(c[0]-d[0],c[1]-d[1]))-.02,.045,.115,.010,seg=2,ry=an)
        c=pt(R0+.01,i);d=pt(R0+.01,i+1);k.boite('led',(c[0]+d[0])/2,Y+.548,(c[1]+d[1])/2,L-.1,.014,.020,0,ry=an);k.boite('acierb',(c[0]+d[0])/2,Y+.04,(c[1]+d[1])/2,L,.08,.02,.003,ry=an)
    k.cyl('terre',(AX,Y+.40,AZ),(AX,Y+.52,AZ),R0-.24,n=8)
    n=1500;a=rg.uniform(0,6.283,n);r=np.sqrt(rg.uniform(.02,1,n))*2.22;touffes(k,AX+r*np.cos(a),AZ+r*np.sin(a),Y+.52,rg,(.06,.20),.12)
    for i in range(20): a=i*2.399;r=1.0+1.1*((i*.618)%1);buisson(k,AX+r*np.cos(a),Y+.60,AZ+r*np.sin(a),.16,.34,rg,15)
def dallage(k,x0,x1,z0,z1,pas,y):
    """béton ciré coulé d'un seul tenant, joints de laiton patiné"""
    k.boite('betcirc',(x0+x1)/2,y-.02,(z0+z1)/2,x1-x0,.04,z1-z0,0);n=max(1,round((x1-x0)/pas));m=max(1,round((z1-z0)/pas))
    [k.boite('joint',x0+(x1-x0)*i/n,y+.0005,(z0+z1)/2,.012,.003,z1-z0,0) for i in range(1,n)];[k.boite('joint',(x0+x1)/2,y+.0005,z0+(z1-z0)*j/m,x1-x0,.003,.012,0) for j in range(1,m)]
def lattis_(k,x0,x1,z,y0=1.1,y1=3.0): bardage(k,x0,x1,Y+y0,Y+y1,z,1,np.random.default_rng(int(abs(x0*10))))
LATTIS=((-2.8,3.0),(3.7,9.5),(11.0,16.4),(17.2,22.6))
def sols(k,rg):
    k.boite('betonf',0,Y-.075,25,53.7,.10,24,0);k.boite('betonf',-3.45,Y-.075,40,46.8,.10,6.2,0)
    dallage(k,-26.71,-9.1,13.14,28.36,2.2,Y);dallage(k,-9.0,10.66,13.14,23.9,2.2,Y);dallage(k,10.76,26.71,13.14,16.16,2.2,Y);k.boite('betcirc',26.35,Y-.02,22.3,.72,.04,12.3,0);k.boite('betcirc',-26.32,Y-.02,32.4,.76,.04,8.1,0)
    # cour : pavés, caniveau, couronne de dalles autour de l'arbre
    k.boite('pave',.83,Y-.02,30.4,19.66,.04,12.9,0);k.boite('betcirc',-9.95,Y-.02,32.4,1.78,.04,8.1,0)
    for x0,x1,z in((-9,10.66,23.95),(-9,10.66,36.88)): k.boite('grille',(x0+x1)/2,Y+.004,z,x1-x0,.012,.18,0)
    for x in(-9.05,): k.boite('acierb',x,Y+.004,30.4,.06,.012,12.9,0)
    for r0,r1,n in((2.98,3.62,28),(3.66,4.30,34)):
        for i in range(n):
            a0,a1=[2*np.pi*(i+e)/n for e in(.02,.98)];A,B,C,D=[(AX+r*np.cos(a),Y+.012,AZ+r*np.sin(a)) for r,a in((r0,a0),(r1,a0),(r1,a1),(r0,a1))];k.tri(('dalle','solp')[(i*7+n)%3==0],[[A,C,B],[A,D,C]]);k.tri('joint',[[B,C,(C[0],Y,C[2])],[B,(C[0],Y,C[2]),(B[0],Y,B[2])]])
    k.boite('petaleb',-4.6,Y+.003,34.4,0,0,0,0) if 0 else None
    # allée et terrasse du réfectoire
    dallage(k,-26.71,19.82,36.98,42.96,2.0,Y);k.boite('grille',-3.4,Y+.004,39.95,46.4,.012,.20,0);tolee(k,10.72,26.68,28.46,36.95,Y,rg,.10);danger(k,10.9,26.5,36.70,36.84,Y)
    k.boite('acierb',19.86,Y-.17,40,.03,.34,6.1,.004);k.boite('acierb',23.3,Y-.17,37.0,7.0,.34,.03,.004)
    rampe(k,(23.62,36.98),(26.7,36.98),Y);rampe(k,(19.80,37.35),(19.80,42.9),Y)
def murs(k,rg):
    H=-.62;top=lambda x,z,w,d:k.boite('acierb',x,H+.03,z,w,.06,d,.004)
    mur(k,'endb',(-26.85,13.0),(-12.95,13.0),Y,H,.28,[],bas='betcirc',hb=1.0,plinthe='acierb');mur(k,'endg',(-12.95,13.13),(-3.25,13.13),Y,H,.05,[(5.48,7.98,Y,Y+2.65)],bas='betcirc',hb=1.0,plinthe='acierb');mur(k,'endb',(-3.25,13.0),(26.85,13.0),Y,H,.28,[],bas='betcirc',hb=1.0,plinthe='acierb')
    mur(k,'briquea',(-26.85,13.0),(-26.85,43.0),Y,H,.28,[],bas='betcirc',hb=1.0,plinthe='acierb');mur(k,'briquea',(26.85,13.0),(26.85,37.1),Y,H,.28,[],bas='betcirc',hb=1.0,plinthe='acierb');top(-26.85,35.,.36,16.2);top(26.85,31.2,.36,11.9)
    for x in np.arange(-25.4,26.5,2.95):
        if not -8.2<x<-4.2: k.boite('acierb',float(x),(Y+1+H)/2,13.155,.035,H-Y-1,.03,.004)
    for z in np.arange(14.6,42.5,3.1): [k.boite('acierb',e*26.70,(Y+H)/2,float(z),.05,H-Y,.12,.005) for e in(-1,1) if e<0 or z<36.8]
    for x0,x1 in LATTIS: lattis_(k,x0,x1,13.16)
    for x,n,w,h in((-1.4,'affaegis',.8,1.14),(1.4,'affrefuge',.8,1.14),(6.6,'cartemur',1.9,1.25),(13.7,'photo1',1.3,.92),(19.9,'photo4',1.3,.92)): cadre(k,n,(x,Y+2.0,13.215),(0,0,1),w,h,'noir',.0,False)
    for x in(-1.4,5.2,8.2): banc(k,x,13.72,2.2,-1)
    # porte du dortoir
    [k.boite('noyerf',x,Y+1.34,13.18,.10,2.70,.10,.006,seg=2) for x in(-7.52,-4.92)];k.boite('acierb',-6.22,Y+2.80,13.19,3.0,.30,.09,.008,seg=2);lettres(k,'laiton','DORTOIR',(-6.22,Y+2.82,13.24),(0,0,1),.15,.014);k.boite('led',-6.22,Y+2.645,13.20,2.4,.010,.03,0)
def poteau_(k,x,z,h):
    k.ipe('acierb',(x,Y,z),(x,Y+h,z),.16,.16,.010,(0,0,1));[k.boite('noyer',x+e*.085,Y+h/2,z,.022,h-.5,.145,.006,seg=2) for e in(-1,1)];k.boite('acierb',x,Y+.01,z,.34,.02,.34,.004);k.boite('acierb',x,Y+h-.02,z,.34,.03,.34,.004);k.boite('led',x,Y+1.75,z+.086,.016,1.5,.008,0)
POTEAUX=[(x,16.72,4.16) for x in(-26.3,-21.9,-13.2,-8.8,-4.4,0.,4.2,8.9)]+[(x,26.78,4.20) for x in(-26.3,-22.2,-15.8,-9.2)]+[(14.4,28.75,3.9),(22.6,28.75,3.9)][:0]
def banniere(k,x,z,n,mat='bordt',mot='AEGIS'):
    e=n[2];k.cyl('laiton',(x-.42,Y+3.72,z),(x+.42,Y+3.72,z),.014,n=10);mou(k,mat,x,Y+2.76,z,.74,1.88,.012,12,5,plis=.012,graine=int(abs(x)*7));lettres(k,'passp',mot,(x,Y+2.42,z+e*.020),(0,0,e),.13,.004)
    for s in(-1,1): k.tri('passp',[[(x+s*.0,Y+3.32,z+e*.022),(x+s*.20,Y+2.82,z+e*.022),(x+s*.11,Y+2.82,z+e*.022)],[(x+s*.0,Y+3.32,z+e*.022),(x+s*.11,Y+2.82,z+e*.022),(x+s*.20,Y+2.82,z+e*.022)]])
def banc(k,x,z,L,s,h=.87):
    """banc à dossier : lames de noyer, piètements d'acier plié ; s : côté du dossier"""
    for j in range(3): k.boite('noyer',x,Y+.44,z-s*(.17-j*.125),L,.036,.11,.010,seg=2)
    for j in range(2): k.boite('noyer',x,Y+.62+j*.17,z+s*(.235+j*.022),L,.13,.028,.010,seg=2)
    for u in np.linspace(-L/2+.25,L/2-.25,3 if L>3 else 2): k.tuyau('acierb',[(x+u,Y+.02,z-s*.24),(x+u,Y+.41,z-s*.22),(x+u,Y+.41,z+s*.20),(x+u,Y+h,z+s*.30)],.018,8,.04,3);k.tuyau('acierb',[(x+u,Y+.40,z+s*.18),(x+u,Y+.02,z+s*.27)],.018,8,.02,2);k.boite('acierb',x+u,Y+.008,z,.07,.012,.62,.003)
def forum(k,rg):
    # plafond : poutres, lattes de noyer au-dessus de la scène, réglettes
    for x in np.arange(-25.9,-9.2,2.75): k.ipe('acierb',(float(x),-.44,17.0),(float(x),-.44,27.0),.20,.10,.009)
    [k.ipe('acierb',(-26.6,-.62,z),(-9.05,-.62,z),.16,.09,.008) for z in(17.2,21.9,26.7)];lattes(k,-24.8,-14.6,18.3,25.9,-.80,'x');[reglette(k,x,z,2.6,-.72,'x','tubec') for x,z in((-22.2,20.2),(-17.6,20.2),(-22.2,24.0),(-17.6,24.0))]
    k.gaine('galva',(-26.4,-.98,15.4),(-9.4,-.98,15.4),.19,2.2,'acierb')
    # table noire du briefing : le plan lumineux du jeu s'y encastre
    x,z,h=-18.,22.4,Y+1.095
    for a,b,w,d in((0,-.96,4.2,.18),(0,.96,4.2,.18),(-1.865,0,.47,1.76),(1.865,0,.47,1.76)): k.boite('noyer',x+a,h-.035,z+b,w,.07,d,.012,seg=3)
    k.boite('noir',x,h-.055,z,3.36,.03,1.80,.003);k.boite('acierb',x,h-.11,z,3.9,.06,1.8,.006);[k.tuyau('acierb',[(x+e*1.55,Y+.02,z-.80),(x+e*1.42,h-.13,z-.52),(x+e*1.42,h-.13,z+.52),(x+e*1.55,Y+.02,z+.80)],.036,10,.05,3) for e in(-1,1)];k.cyl('acierb',(x-1.48,Y+.34,z),(x+1.48,Y+.34,z),.026,n=12);k.boite('led',x,h-.146,z,3.2,.010,.03,0)
    y=h+.002;[tasse(k,x+u,y,z+v,m,a) for u,v,m,a in((-1.95,-.55,'ocrel',.4),(1.92,.42,'bleul',2.),(1.80,-.60,'bordl',1.))];k.boite('papier',x-1.88,y+.004,z+.35,.21,.006,.30,.001,ry=.2);k.boite('bordl',x+1.86,y+.012,z-.12,.20,.022,.28,.004,ry=-.15)
    for zz,s in((18.0,-1),(19.3,-1),(24.5,1)): banc(k,-21.5,zz,4.6,s)
    r=R(k,-26.61,Y,22.64,np.pi/2);r.b('acierb',0,.78,0,.64,1.54,.50,.010,2);r.b('noir',0,1.15,.255,.52,.60,.012,.004);[r.b('ledv' if i%3 else 'ambre',-.20+i*.08,1.38,.264,.018,.018,.006,0) for i in range(6)];[r.b('grisc',0,.30+i*.17,.256,.52,.13,.010,.004) for i in range(3)]
    # accueil : comptoir cannelé, casiers, enseigne
    x,z=-16.72,15.72;k.boite('noyerf',x,Y+.55,z,3.74,1.06,.86,.012,seg=2);[k.cyl('noyer',(float(a),Y+.08,z+.445),(float(a),Y+1.06,z+.445),.026,n=10) for a in np.arange(x-1.84,x+1.86,.058)];k.boite('noir',x,Y+1.105,z+.02,3.88,.045,1.0,.012,seg=3);k.boite('led',x,Y+1.076,z+.49,3.6,.010,.02,0);k.boite('laiton',x,Y+.05,z+.46,3.76,.09,.012,.003);lettres(k,'laiton','ACCUEIL',(x,Y+.62,z+.474),(0,0,1),.20,.014)
    y=Y+1.128;ecran(k,'ecransys',x-.95,y,z-.20,np.pi,.54,.32);clavier(k,x-.95,y,z-.42,np.pi);lampebureau(k,x+1.45,y,z-.1,np.pi);vase(k,x+.95,y,z+.12,.22,'terrec',rg,9);k.boite('papier',x+.2,y+.006,z,.30,.010,.21,.001,ry=.1);[k.boite(('bordl','vertl','ocrel')[i],x+.35,y+.015+i*.028,z-.30,.22,.026,.30,.004,ry=.08*i) for i in range(3)];[suspension(k,x+u,Y+2.25,z+.1,-.55,'noir',.17) for u in(-1.2,0,1.2)]
    r=R(k,-12.96,Y,13.62,0);r.b('noyerf',0,1.08,-.40,1.82,2.16,.03,.004)
    for i in range(6): r.b('noyer',-.90+i*.36,1.08,0,.028,2.16,.84,.005,2)
    for j in range(7):
        r.b('noyer',0,.02+j*.353,0,1.82,.028,.84,.005,2)
        if j<6:
            for i in range(5):
                q=rg.random();c=str(rg.choice(['kraft','bordl','bleul','vertl','laineb' if 0 else 'grisl']))
                if q<.45: r.b(c,-.72+i*.36,.15+j*.353,.12,.27,.22,.50,.006)
                elif q<.8: [r.b(c if e%2 else 'papier',-.80+i*.36+e*.05,.16+j*.353,.18,.036,.26,.34,.003) for e in range(4)]
    k.boite('noir',-19.5,Y+2.95,13.19,4.6,.62,.06,.010,seg=2);lettres(k,'laiton','REFUGE AEGIS',(-19.5,Y+3.02,13.225),(0,0,1),.24,.018);lettres(k,'passp','EAU  ·  LUMIÈRE  ·  ENTRAIDE',(-19.5,Y+2.76,13.225),(0,0,1),.085,.008);k.boite('led',-19.5,Y+3.29,13.24,4.4,.010,.03,0)
    cadre(k,'cartemur',(-26.705,Y+1.95,18.8),(1,0,0),2.4,1.5,'acierb',.012,False);cadre(k,'tableau',(-26.705,Y+1.9,25.2),(1,0,0),2.0,1.25,'noyer',.0,False);k.boite('acierb',-26.62,Y+2.82,18.8,.10,.04,2.4,.006);k.boite('led',-26.60,Y+2.795,18.8,.02,.012,2.2,0)
    for x in(-24.2,-11.0): banniere(k,x,26.98,(0,0,1));banniere(k,x,26.96,(0,0,-1)) if 0 else None
    # refuge : couchages d'urgence, réserves d'eau, malles, filet au-dessus des couchages
    [lit_camp(k,-25.6,Y,zz,np.pi/2,rg,o) for zz,o in((15.2,True),(16.6,True))];filet(k,-26.6,-23.4,14.0,17.6,-1.75,rg,.30)
    citerne(k,-13.4,Y,26.0);jerrycan(k,-12.5,Y,26.2,.1);jerrycan(k,-12.3,Y,26.2,-.05,'sable');jerrycan(k,-12.1,Y,26.25,.05);malle(k,-25.9,Y,26.2,.03);malle(k,-25.9,Y+.35,26.2,-.08,.66,.28,.40,'sable');malle(k,-24.9,Y,26.25,.05,.80,.34,.46,'vertm');paquetage(k,-24.9,Y+.36,26.2,.2,rg);[(paquetage(k,x_,Y,26.35,.15*i,rg,i%2==0) if x_==-20.6 else hors_degagement(k,paquetage,k,x_,Y,26.35,.15*i,rg,i%2==0)) for i,x_ in enumerate((-20.6,-19.9,-17.4))]
    affiche(k,'garde',-15.1,Y+1.95,13.16,1,1.7,1.17);affiche(k,'rations',-10.55,Y+1.75,13.16,1,.80,1.12);affiche(k,'consignes',-9.55,Y+1.75,13.16,1,.80,1.12)
    # enseigne de la salle de repos
    k.boite('noir',-18.5,Y+2.92,28.30,3.4,.34,.07,.010,seg=2);lettres(k,'laiton','SALLE DE REPOS',(-18.5,Y+2.93,28.262),(0,0,-1),.17,.014);k.boite('led',-18.5,Y+2.735,28.28,3.1,.010,.03,0)
def devanture(k,x,mot,sous):
    z=42.90;k.boite('noir',x,Y+3.02,z,3.5,.42,.07,.010,seg=2);lettres(k,'laiton',mot,(x,Y+3.07,z-.038),(0,0,-1),.17,.014);lettres(k,'passp',sous,(x,Y+2.88,z-.038),(0,0,-1),.060,.008);k.boite('led',x,Y+2.79,z-.02,3.2,.010,.03,0)
    for e in(-1,1): k.boite('noyerf',x+e*1.44,Y+1.38,z-.01,.12,2.76,.09,.006,seg=2);k.boite('laiton',x+e*1.62,Y+1.92,z+.02,.10,.20,.02,.005,seg=2);k.cyl('noir',(x+e*1.62,Y+1.94,z-.08),(x+e*1.62,Y+2.08,z-.08),.06,.045,n=16);k.cyl('guirl',(x+e*1.62,Y+1.89,z-.08),(x+e*1.62,Y+1.94,z-.08),.045,n=16);k.boite('laiton',x+e*1.62,Y+1.98,z-.03,.02,.02,.09,.003)
    k.boite('bordt',x,Y+.012,z-.62,1.5,.018,.72,.006,seg=2)
DEV=((-20.75,'ÉCOLE','APPRENDRE  ·  TRANSMETTRE'),(-8.98,'BUREAU AEGIS','LIAISONS  ·  DOSSIERS'),(2.26,'ARCHIVES','MÉMOIRE DE LA RÉSISTANCE'),(14.10,'ATELIER DE SURVIE','EAU  ·  ÉNERGIE  ·  OUTILS'))
MATS=((-8.55,24.7),(-8.55,36.1),(10.0,31.0),(10.0,36.1),(-16.,37.35),(4.4,37.35),(16.4,36.6),(26.2,29.3),(26.2,36.4),(11.2,29.1))
def lampadaire_(k,x,z): k.cyl('acierb',(x,Y,z),(x,Y+.05,z),.13,n=20,ch=.008);k.cyl('acierb',(x,Y+.05,z),(x,Y+3.75,z),.042,.032,n=14);k.cyl('acierb',(x,Y+2.86,z),(x,Y+2.90,z),.17,n=22,ch=.006);k.cyl('guirl',(x,Y+2.62,z),(x,Y+2.86,z),.085,.105,n=20);[k.cyl('acierb',(x+.13*np.cos(a),Y+2.58,z+.13*np.sin(a)),(x+.13*np.cos(a),Y+2.88,z+.13*np.sin(a)),.007,n=6) for a in np.arange(4)*np.pi/2];k.cyl('acierb',(x,Y+2.56,z),(x,Y+2.60,z),.14,n=22,ch=.006)
def cour(k,rg):
    bac(k,rg);cerisier(k,rg);escalier(k,'z',6.5,3.65,29.2,17.0,Y,0,27);k.boite('acierb',6.5,-2.42,23.1,.014,.27,13.0,.003,rx=float(np.arctan2(4.6,12.2)))
    for x,z in MATS: lampadaire_(k,x,z)
    for a,b in(((-8.55,-.95,24.7),(-8.55,-.95,36.1)),((-8.55,-.95,36.1),(10.,-.95,36.1)),((10.,-.95,36.1),(10.,-.95,31.)),((-16.,-.95,37.35),(-20.75,-1.05,42.8)),((-16.,-.95,37.35),(-8.98,-1.05,42.8)),((4.4,-.95,37.35),(2.26,-1.05,42.8)),((4.4,-.95,37.35),(14.1,-1.05,42.8)),((4.4,-.95,37.35),(-8.98,-1.05,42.8)),((16.4,-.95,36.6),(26.2,-.95,29.3)),((11.2,-.95,29.1),(26.2,-.95,36.4)),((16.4,-.95,36.6),(14.1,-1.05,42.8))): G.extend(guirlande(k,a,b,.42,.60,'guirl',.06,rg))
    # mobilier de la cour
    for x,z,L,s in((-7.3,27.6,2.4,-1),(-7.3,32.4,2.4,1)):
        r=R(k,x,Y,z,np.pi/2 if 1 else 0);[r.b('noyer',0,.44,-.17+j*.125,L,.036,.11,.010,2) for j in range(4)];[r.t('acierb',[(e*L*.38,.01,-.18),(e*L*.38,.41,-.18),(e*L*.38,.41,.22),(e*L*.38,.01,.22)],.018,8,.04,3) for e in(-1,1)]
    for x,z in((-8.35,30.0),(9.6,33.4),(-8.35,23.0),(3.6,23.2)): cachepot(k,x,Y,z,.26,rg,.48,'terrec' if x<0 else 'terren');buisson(k,x,Y+.82,z,.36,1.25,rg,26)
    # poste de garde au pied du grand escalier, lessive entre les mâts, groupe, projecteurs
    sans_sacs(3,6,rg);sans_sacs(2,6,rg);malle(k,9.2,Y,29.7,1.5);malle(k,9.2,Y+.35,29.7,1.62,.66,.28,.40,'sable');projecteur(k,9.7,Y,27.9,-2.2);projecteur(k,-8.5,Y,26.2,.9);groupe(k,9.5,Y,35.2,1.57)
    linge(k,(-8.55,Y+2.35,24.9),(-8.55,Y+2.35,35.9),rg,.16,('toile','toilek','drapb','couv','drap'),.5)
    danger(k,4.7,8.3,29.45,29.60,Y)
    # dessous de l'escalier : réserve
    for x,z,w,d in((6.5,18.6,2.6,.8),(6.5,20.2,2.6,.8)): [malle(k,x+u_,Y+v_*.35,z,.04*(-1)**v_,.80,.34,.46,m_) for u_,v_,m_ in((-.88,0,'kaki'),(0,0,'vertm'),(.88,0,'sable'),(-.44,1,'sable'),(.44,1,'kaki'))]
    k.boite('led',6.5,Y+.02,19.4,2.4,.014,.03,0)
def allee(k,rg):
    for x,a,b in DEV: devanture(k,x,a,b)
    # marquise de lattes entre les devantures
    for x0,x1 in((-26.6,-22.7),(-18.8,-10.9),(-7.0,.3),(4.2,12.1),(16.1,19.7)): lattes(k,x0,x1,41.75,42.88,Y+2.92,'x');k.boite('acierb',(x0+x1)/2,Y+2.98,41.72,x1-x0,.14,.03,.004);k.boite('led',(x0+x1)/2,Y+2.90,41.74,x1-x0-.1,.010,.02,0);[liane(k,float(x),Y+2.92,41.82,float(rg.uniform(.3,.9)),rg) for x in np.arange(x0+.3,x1-.2,.62) if rg.random()<.7]
    for x0,x1 in((-24.9,-23.2),(-16.8,-12.6),(-5.4,-1.6),(5.6,10.4),(16.9,19.1)):
        n_=int((x1-x0)/.95)
        for i in range(n_):
            u=x0+.48+i*.95;e=int(rg.integers(5))
            if e<2: malle(k,u,Y,42.58,.03,.80,.34,.46,('kaki','vertm')[e]);e==1 and malle(k,u,Y+.35,42.58,-.06,.62,.27,.38,'sable')
            elif e==2: jerrycan(k,u-.2,Y,42.62,.1);jerrycan(k,u+.18,Y,42.62,-.05,'sable')
            elif e==3: paquetage(k,u,Y,42.60,3.1,rg)
            else: bidon(k,u,Y,42.58,'orangem',.88,.29)
    for x in(-24.6,-12.6,8.6): banc(k,x,37.55,2.2,-1)
    for x in(-26.2,-3.4,12.4): cachepot(k,x,Y,37.5,.25,rg,.46,'terren');buisson(k,x,Y+.80,37.5,.34,1.15,rg,24)
    cadre(k,'affrefuge',(-26.705,Y+1.9,39.0),(1,0,0),.9,1.28,'noir',.0,False);[lit_camp(k,-24.4 if 0 else -26.2,Y,40.9,0,rg,True) for _ in(0,)];herisson(k,18.9,Y,38.2,.60);cadre(k,'affaegis',(-26.705,Y+1.9,40.6),(1,0,0),.9,1.28,'noir',.0,False)
def terrasse(k,rg):
    k.boite('noir',18.4,Y+2.92,28.52,4.0,.36,.07,.010,seg=2);lettres(k,'laiton','RÉFECTOIRE',(18.4,Y+2.93,28.558),(0,0,1),.19,.014);k.boite('led',18.4,Y+2.735,28.54,3.7,.010,.03,0)
    for x,z in((13.0,33.6),(16.2,34.6),(22.6,33.9),(24.2,31.9)):
        k.cyl('noyer',(x,Y+.715,z),(x,Y+.755,z),.46,n=36,ch=.012);k.cyl('acierb',(x,Y+.02,z),(x,Y+.715,z),.028,n=14);k.cyl('acierb',(x,Y,z),(x,Y+.02,z),.26,n=28,ch=.006);k.cyl('guirl',(x,Y+.757,z),(x,Y+.84,z),.035,.042,n=14)
        for i in range(3): a=i*2.09+x;chaise(k,x+.72*np.cos(a),z+.72*np.sin(a),float(np.arctan2(np.cos(a),np.sin(a))) if 0 else float(np.pi/2-a+np.pi),'noyer',None,Y)
    A=[(11.2,Y+2.75,29.4),(19.0,Y+2.55,29.4),(19.0,Y+2.45,36.2),(11.2,Y+2.65,36.2)];bache(k,*A,'bachev',.32);[k.cyl('alub',(a_[0],Y,a_[2]),tuple(a_),.026,n=10) for a_ in A];[baladeuse(k,x_,Y+1.95,z_) or k.cyl('noir',(x_,Y+2.15,z_),(x_,Y+2.42,z_),.008,n=6) for x_,z_ in((13.0,33.0),(16.6,33.4))]
    for z_ in(29.9,31.7,33.5): k.boite('galva',26.0,Y+.28,z_,.80,.56,1.5,.010,seg=2);k.boite('terre',26.0,Y+.555,z_,.74,.02,1.44,0);[C_.buisson(k,25.8+.36*(i%2),Y+.72,z_-.58+i*.23,.16,.36,rg,16) for i in range(6)]
    k.cyl('orangem',(12.72,Y,35.3),(12.72,Y+.88,35.3),.29,n=28,ch=.01);citerne(k,11.6,Y,35.3)
    for x,z in((13.17,30.7),(24.6,30.4),(24.9,36.0)): cachepot(k,x,Y,z,.27,rg,.50,'terrec');buisson(k,x,Y+.86,z,.36,1.25,rg,26)
    # couloir nord : réserves du réfectoire
    for i,x in enumerate((13.4,17.6,21.8)): r=R(k,x,Y,13.52,0);rayonbacs(r,2.4,.60,1.9,rg)
    [reglette(k,float(x),14.7,1.8,-.62,'x','tubec') for x in(-4.6,1.4,13.4,18.6,24.0)]
def geometrie():
    k=Kit();palette(k);k.mat('fleur','e6dadf','fleur',.8);refuge(k,betcirc='betonm',endb='betons',endg='parp');rg=np.random.default_rng(229);G.clear();sols(k,rg);murs(k,rg);[poteau_(k,*p) for p in POTEAUX];forum(k,rg);cour(k,rg);allee(k,rg);terrasse(k,rg)
    escalier(k,'z',21.7,3.65,49.2,37.0,-9.2,Y,27);k.boite('acierb',21.7,-7.02,43.1,.014,.27,13.0,.003,rx=float(np.arctan2(4.6,12.2)))
    F=[]
    for a in((-26.7,-9.1,13.1,28.3),(-10.9,-9.0,28.3,37.),(9.,10.7,16.,28.4),(-9.,9.,13.1,24.)): F+=pose(k,rg,*a,Y,sauf=('forum-welcome','tactics','bench','briefing-service','refuge-planter','planter','refuge-staff'))
    print('non modélisés',sorted({f[0] for f in F if not f[2]}));return fin(k)
def contexte():
    k=Kit();palette(k);B=k.boite;B('betonf',0,14.5,28,70,.5,80,0);[B('betonf',e*31.5,2,28,.5,26,80,0) for e in(-1,1)];B('betonf',0,2,-13.5,64,26,.5,0);B('betonf',0,2,57,64,26,.5,0);B('betcirc',21.,-9.25,44,14,.1,16,0)
    B('coffs',0,-.26,14.2,53.7,.36,5.6,0);B('coffs',-17.8,-.20,22,17.6,.24,10,0);B('coffs',18.6,-.24,21,16.4,.4,8,0)          # rue, terrasse et bibliothèque au-dessus
    for x0,x1,z0,z1 in((-25.94,-10.86,28.36,36.44),(10.66,26.04,16.16,28.44)):                                                      # salle de repos et réfectoire
        B('endg',(x0+x1)/2,-2.65,z0+.14,x1-x0,3.9,.28,0);B('endg',(x0+x1)/2,-2.65,z1-.14,x1-x0,3.9,.28,0);B('endg',x0+.14,-2.65,(z0+z1)/2,.28,3.9,z1-z0,0);B('endg',x1-.14,-2.65,(z0+z1)/2,.28,3.9,z1-z0,0);B('toitg',(x0+x1)/2,-.66,(z0+z1)/2,x1-x0,.1,z1-z0,0)
    B('endc',-3.4,-2.65,43.1,47,3.9,.28,0);B('endc',-8,-2.65,12.9,9.6,3.9,.1,0);return fin(k)
def observateurs():
    O=[(x,Y+y,z) for y in(.6,1.7,2.7) for x,z in((-25.8,14.6),(-22,14.6),(-19.6,17.0),(-16.7,17.6),(-12.6,15.2),(-10.4,19),(-14,20),(-14.6,24),(-18,24.6),(-21.4,20.6),(-24.6,21),(-25.2,25.6),(-21,26.4),(-12,26.4),(-7,15),(-6.4,20),(-2,15),(0,20),(3,15),(3,20),(7,15),(9.2,20),(9.4,26),(-6.4,25.4),(-4.4,24.8),(0,25),(3.4,25.4),(-5.2,29.7),(-8,30),(-5,34),(0,35),(4.6,33),(5.4,30.6),(8.8,31.6),(8,35.4),(-9.8,34),(-9.6,29.4),(12.6,14.8),(16,14.8),(20,14.8),(25,14.8),(26.3,20),(26.3,26),(12.4,31.6),(16,31),(18.4,30.2),(21,31.4),(25.4,33),(19.6,35),(14.4,36),(-25.4,38.6),(-20,40),(-14,40),(-9,40.8),(-4,39),(2,40.6),(8,39.6),(14,40.8),(18.6,39.4),(18,37.8),(-26.3,33))]
    return O+[(x,y,z) for x,y,z in((6.5,1.7,17.6),(6.5,.2,21),(6.5,-1.3,25),(-6,1.7,16.4),(0,1.7,16.4),(3,1.7,16.4),(12,1.7,16.4),(-10,1.7,18),(-9.6,1.7,26),(-12,1.7,31),(-8,1.6,35.6),(0,5.9,10),(6.6,6.6,13),(22.4,-5,40),(21.7,-7,45),(21,-3.4,38))]
def lumieres(g):
    g['nuit'](.16,(.46,.44,.60))
    for x,z in((-22.2,20.2),(-17.6,20.2),(-22.2,24.0),(-17.6,24.0)): g['surface']((x,-1.02,z),(x,Y,z),95,(1,.84,.64),2.6,.14)
    for x in(-4.6,1.4,13.4,18.6,24.0): g['surface']((x,-.92,14.7),(x,Y,14.7),55,(1,.84,.64),1.8,.12)
    for x,z,h in POTEAUX: g['surface']((x,Y+1.75,z+.12),(x,Y+1.2,z+1.4),2.2,(1,.76,.50),.05,1.5)
    for u in(-1.2,0,1.2): lampe(g,(-16.72+u,Y+2.20,15.82),20,(1,.70,.40),.05)
    lampe(g,(-15.27,Y+1.50,15.5),5,(1,.74,.46),.05);g['surface']((-19.5,Y+3.27,13.30),(-19.5,Y+2.4,13.2),6,(1,.76,.5),4.2,.04);g['surface']((-26.50,Y+2.77,18.8),(-26.7,Y+1.8,18.8),6,(1,.80,.58),.04,2.2);g['surface']((-6.22,Y+2.63,13.26),(-6.22,Y,13.6),6,(1,.76,.5),2.3,.04)
    for x0,x1 in LATTIS: g['surface'](((x0+x1)/2,Y+3.01,13.24),((x0+x1)/2,Y+1.6,13.2),2.4*(x1-x0),(1,.78,.54),x1-x0-.2,.03)
    g['surface']((-18.5,Y+2.72,28.22),(-18.5,Y,27.8),6,(1,.76,.5),3.0,.04);g['surface']((18.4,Y+2.72,28.60),(18.4,Y,29),7,(1,.76,.5),3.6,.04)
    for x,z in MATS: lampe(g,(x,Y+2.72,z),22,(1,.72,.42),.10)
    for x,y,z in G: lampe(g,(x,y,z),20,(1,.72,.42),.05)
    [lampe(g,(x,Y+1.95,z),20,(1,.72,.42),.05) for x,z in((13.0,33.0),(16.6,33.4))];g['surface']((9.6,Y+1.84,27.8),(6.8,Y+1.0,30.),24,(.86,.92,1),.28,.2);g['surface']((-8.42,Y+1.84,26.28),(-4,Y+1.0,30.),24,(.86,.92,1),.28,.2)
    for x,_,_ in DEV: g['surface']((x,Y+2.77,42.84),(x,Y,42.3),9,(1,.76,.5),3.0,.04);[lampe(g,(x+e*1.62,Y+1.86,42.78),7,(1,.72,.42),.05) for e in(-1,1)]
    for x0,x1 in((-26.6,-22.7),(-18.8,-10.9),(-7.0,.3),(4.2,12.1),(16.1,19.7)): g['surface'](((x0+x1)/2,Y+2.88,41.76),((x0+x1)/2,Y,41.9),2.6*(x1-x0),(1,.78,.54),x1-x0-.2,.04)
    for x,z in((13.0,33.6),(16.2,34.6),(22.6,33.9),(24.2,31.9)): lampe(g,(x,Y+.90,z),3,(1,.62,.30),.04)
    # cerisier : lune par le puits, projecteurs au pied, liseré du bac
    g['surface']((0,12.5,29.7),(0,-4,29.7),1500,(.66,.62,.84),6,6)
    for i in range(6): a=i*np.pi/3+.3;g['surface']((AX+2.0*np.cos(a),Y+.66,AZ+2.0*np.sin(a)),(AX+1.2*np.cos(a),Y+5,AZ+1.2*np.sin(a)),26,(1,.80,.70),.22,.22)
    for i in range(8): a=np.pi/4+i*np.pi/4;g['surface']((AX+2.72*np.cos(a),Y+.53,AZ+2.72*np.sin(a)),(AX+2.95*np.cos(a),Y,AZ+2.95*np.sin(a)),3.2,(1,.76,.5),1.7,.04)
    for e in(-1,1):
        for t in(.12,.5,.88): lampe(g,(6.5+e*1.74,Y+4.6*t+.93,29.2-12.2*t),6,(1,.62,.28),.03);lampe(g,(21.7+e*1.74,-9.2+4.6*t+.93,49.2-12.2*t),6,(1,.62,.28),.03)
    g['surface']((6.5,Y+.05,19.4),(6.5,Y+2,19.4),5,(1,.80,.58),2.4,.06)
