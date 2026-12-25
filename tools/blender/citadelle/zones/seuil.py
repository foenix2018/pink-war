# 10 · Dernier seuil : pont de béton au-dessus de la faille de l'île, façade de l'usine, forteresse du noyau et sa herse.
from zones.citadelle import *
from zones.roche import rocher,rochers,lisse_n
Y=46.89;ZC=-344.7;XA,XB=199.4,294.;HW=4.65;CENTRE=(246.,Y+2.4,ZC);DMAX=46;SALE=1.2;EXPO=3.;MOUILLE=.45;POSE=0;KVU=2;COUPE=1.4;PLAN=(.25,1.4);GX=280.5;PH=8.8;TV=12.
FOND=-28.;GARDE=('falaise',);GROS=('falaise',);COUPELOIN=5
def lisere(k,m,x,y0,y1,z): k.boite(m,x,(y0+y1)/2,z,.05,y1-y0,.10,.004)
def tour(k,x,z,w,d,y0,y1,rg,m='beton',cote=-1,retrait=.12,lum='rouges'):
    """tour de la forteresse : fruit léger, nervures, meurtrières éclairées, couronnement technique"""
    b=[(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)];t=1-retrait;H=y1-y0;S=[[(x+u,y0,z+v) for u,v in b],[(x+u*t,y1,z+v*t) for u,v in b]]
    for i in range(4): j=(i+1)%4;k.quad(m,S[0][j],S[0][i],S[1][i],S[1][j])
    k.tri(m,[[S[1][0],S[1][2],S[1][1]],[S[1][0],S[1][3],S[1][2]]])
    for h in np.arange(y0+4,y1-1,4.2): q=1-retrait*(h-y0)/H;k.boite('joint',x,h,z,w*q+.03,.06,d*q+.03,0)
    n=max(2,int(d/2.4));f=lambda h:x+cote*(w/2*(1-retrait*(h-y0)/H))
    for i in range(n):
        v=z+(i-(n-1)/2)*d/n*.86
        for h in np.arange(max(y0,Y-6)+5,y1-3,5.2):
            if rg.random()<.62: k.boite('ferc',f(h)+cote*.02,h,v,.22,1.9,.62,.02);k.boite(('vitrailb','rouges','chaudf')[int(rg.integers(3))] if 'chaudf' in k.T else ('vitrailb','vitrailr')[int(rg.integers(2))],f(h)+cote*.12,h,v,.03,1.5,.28,0)
    k.boite('ferc',x,y1+.25,z,w*t+.5,.5,d*t+.5,.05);k.boite('gris',x,y1+1.2,z,w*t*.6,1.5,d*t*.6,.06)
    for u in(-.25,.2): k.cyl('ferc',(x+u*w,y1+.5,z+u*d),(x+u*w,y1+rg.uniform(4,8),z+u*d),.10,.03,n=8)
    k.cyl(lum,(x-.25*w,y1+2.,z+.1*d),(x-.25*w,y1+2.3,z+.1*d),.12,n=10)
def pile(k,x,rg):
    """pile du pont : fût évidé en H, chevêtre, contrefiches, échelle, embase dans la faille"""
    for s in(-1,1):
        P=[(-1.9,-1.4),(1.9,-1.4),(1.9,1.4),(-1.9,1.4)];y1=Y-4.2;y0=FOND-3;A=[(x+a*1.5,y0,ZC+s*5.4+b*1.5) for a,b in P];B_=[(x+a,y1,ZC+s*3.7+b) for a,b in P]
        for i in range(4): j=(i+1)%4;k.quad('beton',A[j],A[i],B_[i],B_[j])
        for h in np.arange(FOND+6,Y-8,6.): q=(h-y0)/(y1-y0);k.boite('joint',x,h,ZC+s*(5.4-1.7*q),3.82*(1.5-.5*q),.08,2.82*(1.5-.5*q),0)
    for h in(Y-16,Y-34,Y-52): k.boite('beton',x,h,ZC,2.6,2.2,9.6,.12,2)
    k.boite('betonc',x,Y-3.55,ZC,5.0,1.5,11.4,.15,2);[k.boite('ferc',x+u,Y-2.62,ZC+s*3.3,1.1,.42,1.1,.03) for u in(-1.4,1.4) for s in(-1,1)]
def geometrie():
    k=K();rg=np.random.default_rng(1910);k.mob=[];M=k.mat;M('falaise','4c4543','roche',.95,detail=1);M('bloc','57504b','roche',.93,detail=1)
    # ------- tablier : dalles à joints, caniveaux, bandes, joints de dilatation, traces de brûlure
    N=20;L=(XB-XA)/N
    for i in range(N):
        x=XA+L*(i+.5);k.boite('solf',x,Y-.20,ZC,L-.02,.40,8.8,.015);k.boite('joint',x-L/2,Y-.04,ZC,.03,.07,8.8,0)
        for s in(-1,1): k.boite('jauneu',x,Y+.004,ZC+s*3.45,L-.5,.004,.12,0);grillage(k,x-L/2+.1,x+L/2-.1,ZC+s*4.05-.16,ZC+s*4.05+.16,Y+.008,'caillebotisf')
    for x in(222.9,246.6,270.3): k.boite('ferc',x,Y+.006,ZC,.42,.014,8.6,.002);[k.boite('acier',x+t*.16,Y+.012,ZC,.05,.014,8.6,.002) for t in(-1,1)]
    for x,z,a,b in((208,1.6,2.2,1.4),(229,-1.8,3.0,1.6),(252,1.2,2.6,1.8),(266,-2.2,2.,1.2)): flaque(k,x,ZC+z,a,b,rg,Y+.008)
    # ------- garde-corps blindés, lisses, feux
    for s in(-1,1):
        z=ZC+s*HW
        for i in range(N):
            x=XA+L*(i+.5);b=[(-.20,0),(.20,0),(.15,.86),(-.15,.86)];k.profil('betonc',b,(x-L/2+.03,Y,z),(x+L/2-.03,Y,z));k.boite('ferc',x,Y+.52,z-s*.20,1.6,.42,.05,.01);[k.cyl('acier',(x+u,Y+.52,z-s*.22),(x+u,Y+.52,z-s*.25),.03,n=6) for u in(-.6,.6)]
            for u in(-L/3,0,L/3): k.boite('ferc',x+u,Y+1.08,z,.10,.46,.14,.01)
            k.tuyau('acier',[(x-L/2,Y+1.30,z),(x+L/2,Y+1.30,z)],.055,10,.02,1)
            if i%2: k.boite('ferc',x,Y+1.44,z,.30,.24,.24,.02);k.boite('rouges' if i>13 else 'froid',x,Y+1.44,z-s*.13,.22,.13,.02,.002);k.lum.append(('spot',(x,Y+1.44,z-s*.2),(x,Y,z-s*2.4),46,(1.,.25,.22) if i>13 else (.78,.9,1.),130,False))
        k.chemin('galva',(XA+.3,Y-.7,ZC+s*4.95),(XB-.3,Y-.7,ZC+s*4.95),.5,.1,[('cable',.06),('noir',.05),('rouge',.04)]);conduite(k,[(XA+.3,Y-1.5,ZC+s*5.0),(XB-.3,Y-1.5,ZC+s*5.0)],.28,'gris',4.,n=16)
        # poutres maîtresses en treillis sous le tablier
        treillis(k,(XA+.2,Y-2.7,ZC+s*3.6),(XB-3,Y-2.7,ZC+s*3.6),2.3,.55,'ferc',.17,3.95);k.ipe('ferc',(XA,Y-.62,ZC+s*3.6),(XB-3,Y-.62,ZC+s*3.6),.5,.4,.03)
    for x in np.arange(XA+2.,XB-4,3.95): k.ipe('ferc',(x,Y-.66,ZC-4.4),(x,Y-.66,ZC+4.4),.44,.2,.02)
    for x in(214,236,258,): pile(k,x,rg)
    # ------- la faille : deux parois de basalte, éperon sous chaque façade, eau noire au fond
    def paroi(x0,s,g):
        nu,nv=64,34;G=np.zeros((nu,nv,3))
        for i in range(nu):
            z=ZC-150+300*i/(nu-1)
            for j in range(nv):
                t=j/(nv-1);h=FOND-4+(Y+6-FOND)*t;bas=1-t;G[i,j]=(x0+s*(-16*bas**1.6+(3.5 if h>Y-1 else 0)*min(1,(h-Y+1)/4))+s*6*math.sin(z*.033+g)+s*.0,h if abs(z-ZC)>17 or h<Y-1.4 else Y-1.4,z)
        o=lambda p:(-s*max(.0,min(1.,(Y+1.5-p[1])/6+.5 if abs(p[2]-ZC)<20 else 1.)),0,.25);rocher(k,'falaise',G if s>0 else G[::-1],7.,o,1.1,1.1,g)
    paroi(289.,1,.4);paroi(203.,-1,2.1)
    # plateau derrière chaque bord : rejoint le ciel sans trou
    for x0,x1 in((286.,360.),(130.,206.)):
        nu,nv=26,46;X,Z=np.meshgrid(np.linspace(x0,x1,nu),np.linspace(ZC-150,ZC+150,nv),indexing='ij');d=np.abs(Z-ZC);from_=np.vectorize(lambda a,b:noise_(a,b));H=Y+2.5+5*from_(X*.05,Z*.05)+np.where(d<34,-9.,0)+np.clip(d-60,0,90)*.12;P=np.stack([X,H,Z],-1);T=[]
        for i in range(nu-1):
            for j in range(nv-1): a,b,c,e=P[i,j],P[i,j+1],P[i+1,j+1],P[i+1,j];T+=[[a,b,c],[a,c,e]]
        T=np.array(T,'f4');k.tri('falaise',T,lisse_n(T,40))
    k.boite('eau',246,FOND-1.6,ZC,140,.1,300,0);rochers(k,'bloc',[(float(rg.uniform(222,266)),FOND-2.2,ZC+float(rg.uniform(-70,70)),float(rg.uniform(1.4,4.6))) for _ in range(46)],rg)
    # ------- façade de l'usine (côté ouest du pont)
    x=200.75
    for s in(-1,1): a,b=sorted((ZC+s*4.9,ZC+s*21));k.boite('brique',x-.35,Y+9.4,(a+b)/2,.7,21.6,b-a,0);k.boite('betonc',x,Y+.4,(a+b)/2,1.0,3.6,b-a,.05);[k.boite('betonc',x+.1,Y+9.4,ZC+s*u,1.1,21.8,1.3,.08) for u in(5.7,10.8,15.9,20.6)];k.boite('ferc',x+.15,Y+3.7,ZC+s*4.95,1.5,7.4,.5,.05);[baie(k,'x',x+.02,min(ZC+s*u,ZC+s*(u+3.6)),max(ZC+s*u,ZC+s*(u+3.6)),Y+8.6,Y+16.4,4,5,'ferc','vitrailr' if u>11 else 'vitrailb') for u in(6.5,11.55,16.65)];conduite(k,[(x+.55,Y+7.6,ZC+s*5.6),(x+.55,Y+7.6,ZC+s*20.8)],.3,'rouille',3.,n=16)
    k.boite('brique',x-.35,Y+13.9,ZC,.7,12.6,9.9,0);k.boite('ferc',x+.15,Y+7.65,ZC,1.6,.7,10.4,.05);k.boite('ordre',x+.97,Y+7.65,ZC,.02,.4,5.4,.004);k.boite('roses',x+.97,Y+8.12,ZC,.05,.06,8.8,.006);k.boite('betonc',x+.1,Y+20.4,ZC,1.4,.8,42.5,.06)
    for z in(-15,15): k.cyl('brique',(x-4,Y+16,ZC+z),(x-4,Y+38,ZC+z),1.9,1.4,n=28);k.cyl('ferc',(x-4,Y+37.6,ZC+z),(x-4,Y+38.4,ZC+z),1.62,n=28);[k.cyl('ferc',(x-4,Y+h,ZC+z),(x-4,Y+h+.24,ZC+z),1.92-(h-16)*.0227,n=28) for h in(20,26,32)];k.cyl('rouges',(x-2.5,Y+37,ZC+z),(x-2.3,Y+37,ZC+z),.14,n=10)
    # ------- forteresse du noyau : porche en arc, tours, courtine
    n=22;arc=lambda r,h,t:(ZC+r*math.cos(t),Y+h+r*1.15*math.sin(t))
    for (r0,r1,x0,ep,m) in((4.95,8.4,GX+1.3,4.6,'betonc'),(5.15,7.4,GX-1.5,1.4,'ferc'),(5.5,5.9,GX-2.4,.5,'gris')):
        for i in range(n):
            a,b=math.pi*i/n,math.pi*(i+1)/n;A0,A1,B0,B1=arc(r0,21.2,a),arc(r1,21.2,a),arc(r0,21.2,b),arc(r1,21.2,b);F=lambda p,u:(u,p[1],p[0]);u,v=x0-ep/2,x0+ep/2
            k.quad(m,F(A0,u),F(A1,u),F(B1,u),F(B0,u));k.quad(m,F(A0,v),F(B0,v),F(B1,v),F(A1,v));k.quad(m,F(A1,u),F(A1,v),F(B1,v),F(B1,u));k.quad(m,F(A0,u),F(B0,u),F(B0,v),F(A0,v))
        for s in(-1,1): k.boite(m,x0,Y+10.6,ZC+s*(r0+r1)/2,ep,21.2,r1-r0,.06)
    k.tuyau('rouges',[(GX-2.72,arc(5.6,21.2,t)[1],arc(5.6,21.2,t)[0]) for t in np.linspace(0,math.pi,25)],.06,7,.02,1);[lisere(k,'rouges',GX-2.72,Y+1.8,Y+21.2,ZC+s*5.6) for s in(-1,1)]
    # remplage au-dessus du vantail ouvert
    k.boite('ferc',GX+1.6,Y+(PH+27.2)/2+.1,ZC,.5,27.2-PH,10.2,0);[k.boite('gris',GX+1.3,Y+PH+.9+j*1.8,ZC,.14,1.6,9.6,.03) for j in range(7)]
    for s in(-1,1):
        z=ZC+s*4.98;k.boite('ferc',GX,Y+10.6,z,1.9,21.2,.62,.05);k.boite('acier',GX-.95,Y+10.6,z-s*.24,.06,21,.10,.004);k.boite('jauneu',GX-.96,Y+1.5,z+s*.05,.012,3.,.4,.002);[k.boite('noir',GX-.967,Y+.35+j*.56,z+s*.05,.008,.26,.4,0) for j in range(5)];k.boite('ferc',GX-1.02,Y+2.35,z,.10,.5,.5,.02)
        k.boite('betonc',GX-3.4,Y+3.,ZC+s*7.9,3.4,8.4,4.6,.18,2);k.boite('vert' if 0 else 'ferc',GX-5.12,Y+3.,ZC+s*7.9,.10,6.6,3.4,.03);k.boite('rouges',GX-5.2,Y+4.6,ZC+s*7.9,.03,.12,2.6,.004)
        for (dx,dz,w,d,h) in((6.,12.4,9.,8.,31.),(8.5,21.,10.,9.,24.),(11.,30.6,11.,10.,34.),(13.5,41.,11.,10.5,21.),(17.,52.5,13.,12.,28.),(22.,67.,15.,15.,19.)): tour(k,GX+dx,ZC+s*dz,w,d,FOND+40,Y+h,rg,'beton' if int(dz)%2 else 'betonf')
        for dz in(16.6,25.8,35.8,46.6,59.): k.boite('betonf',GX+9.+dz*.2,Y+4,ZC+s*dz,5.,30.,5.,0);k.boite('ferc',GX+6.6+dz*.2,Y+19.2,ZC+s*dz,.6,.5,5.,.04)
        projo(k,(GX-3.4,Y+7.5,ZC+s*7.2),(GX-22,Y,ZC+s*1.5),1500,(.82,.90,1.),'froid',46);projo(k,(XA+2.6,Y+9.5,ZC+s*5.6),(XA+18,Y,ZC),900,(1.,.82,.60),'chaud',60)
        k.lum.append(('spot',(GX-12,Y+2,ZC+s*9.5),(GX+2,Y+16,ZC+s*10),2600,(1.,.26,.24),80,False));k.lum.append(('spot',(GX-3.2,Y+19,ZC+s*3.4),(GX-5,Y,ZC),520,(1.,.24,.24),110,False))
    k.boite('betonc',GX+4.,Y+31.5,ZC,8.,9.,17.,.3,2);k.boite('ferc',GX-.1,Y+32.,ZC,.3,6.6,8.,.05);r=2.2;H=[(GX-.32,Y+32.+r*math.sin(t),ZC+r*math.cos(t)) for t in np.arange(7)*math.pi/3+math.pi/6];k.tuyau('rouges',H,.10,8,.02,1);k.cyl('ferc',(GX+4,Y+36,ZC),(GX+4,Y+54,ZC),.5,.12,n=14);k.cyl('rouges',(GX+4,Y+54,ZC),(GX+4,Y+54.5,ZC),.2,n=10);[k.boite('ferc',GX+4,Y+h,ZC,.3,.3,5.5-i*1.2,.03) for i,h in enumerate((40,44,48))]
    # ------- passage voûté jusqu'au hall
    a,b=GX+2.,292.2
    k.boite('betonf',(a+b)/2,Y+9.3,ZC,b-a,.6,11,0)
    for s in(-1,1): k.boite('beton',(a+b)/2,Y+4.4,ZC+s*5.2,b-a,9.6,.7,0);k.boite('ferc',(a+b)/2,Y+3.,ZC+s*4.83,b-a-1,2.6,.08,.02);k.boite('rouges',(a+b)/2,Y+4.6,ZC+s*4.80,b-a-1,.06,.04,.004)
    for x in(284.6,288.6): reglette(k,x,Y+8.7,ZC,3.,'z','froid',Y+9.);k.lum.append(('spot',(x,Y+8.5,ZC),(x,Y,ZC),240,(.82,.9,1.),120,False))
    k.boite('betonf',292.4,Y+8.6,ZC,.6,1.6,11,0)
    # ------- vantail : dix lames d'acier, bandeau d'ORDRE
    bandes(k,GX-.9,GX+.9,ZC-4.6,ZC+4.6,Y+.006,axe='x');MT=('gris','ferc','jauneu','noir','ordre','rouges','acier');piece(k,MT,'herse');q=lambda m:m+'@herse';k.boite(q('ferc'),GX,Y+PH/2,ZC,.66,PH,9.26,.05)
    for j in range(8):
        for u in(-1,1): k.boite(q('gris' if j%2 else 'ferc'),GX-.36,Y+.60+j*1.08,ZC+u*2.28,.10,.98,4.4,.05,2);[k.cyl(q('acier'),(GX-.40,Y+.60+j*1.08+v*.36,ZC+u*2.28+t*2.),(GX-.44,Y+.60+j*1.08+v*.36,ZC+u*2.28+t*2.),.045,n=8) for v in(-1,1) for t in(-1,1)]
    k.boite(q('ordre'),GX-.42,Y+5.0,ZC,.04,1.5,6.2,.01);[k.boite(q('rouges'),GX-.43,Y+4.4,ZC+s*3.9,.04,7.4,.09,.006) for s in(-1,1)];k.boite(q('jauneu'),GX-.42,Y+.22,ZC,.02,.40,9.0,.002);[k.boite(q('noir'),GX-.432,Y+.22,ZC-4.2+i*.84,.008,.40,.4,0) for i in range(11)]
    # ------- pupitres
    pupitre(k,dict(x=274.35,z=ZC-3.18,yaw=-math.pi/2),'gris','ordre',Y);pupitre(k,dict(x=288.15,z=ZC+1.72,yaw=-math.pi/2),'gris','ordre',Y)
    return fin(k,'seuil')
def noise_(a,b):
    from mathutils import noise,Vector
    return noise.fractal(Vector((a,b,.3)),1.,2.,4)
def observateurs(): return [(x,y,ZC+z) for x in np.linspace(196,279,15) for z in(-3.6,3.6) for y in(Y+1.7,Y+2.6)]+[(x,Y+1.7,ZC+z) for x in(283,287,291,296) for z in(-2.4,2.4)]
def lumieres(g): g['monde']('ile.hdr',3.2);allume(g,'seuil')
