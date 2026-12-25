# 07 · Ascension : puits circulaire de soixante-treize mètres, conduit d'énergie, nacelle de levage, passerelle haute.
from zones.citadelle import *
CX,CZ,R,F,TOP=53.3,-342.4,17.3,-12.5,60.5;B0,B1=-3.11,46.89;CENTRE=(48.,12.,-344.);DMAX=16;SALE=1.2;EXPO=4.2;MOUILLE=.5;POSE=0;KVU=2;COUPE=1.4;PLAN=(.5,2.);VIF=.55
C=(43.15,-344.8,2.79,2.29);PX,PZ=CX+1.8,CZ+2.75;N=36
at=lambda a,r,y:(CX+r*math.cos(a),y,CZ+r*math.sin(a))
# ouvertures : quai bas (ouest) et passerelle haute (est), en coordonnées du monde
BAS=lambda x,y,z:x<CX and -347.4<z<-342.0 and y<2.35;HAUT=lambda x,y,z:x>CX and -348.1<z<-341.3 and B1-.45<y<B1+5.3
def paroi(k,mat,r,Y0,Y1,trous,joint=None):
    """viroles de béton vues de l'intérieur, percées exactement aux ouvertures"""
    A=sorted({*[2*math.pi*i/N for i in range(N+1)]});lim=[]
    for s,z0,z1 in((-1,-347.4,-342.0),(1,-348.1,-341.3)):
        for z in(z0,z1): t=math.asin((z-CZ)/r);lim.append((math.pi-t if s<0 else t)%(2*math.pi))
    A=sorted({*A,*lim});Ys=sorted({Y0,Y1,*[y for y in(2.35,B1-.45,B1+5.3) if Y0<y<Y1]});T=[];Nn=[]
    for a,b in zip(A,A[1:]):
        if b-a<1e-4: continue
        for c,d in zip(Ys,Ys[1:]):
            m=at((a+b)/2,r,(c+d)/2)
            if trous and(BAS(*m) or HAUT(*m)): continue
            p=[at(a,r,c),at(b,r,c),at(b,r,d),at(a,r,d)];T+=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]]
    k.tri(mat,T)
def geometrie():
    k=K();rg=np.random.default_rng(1907);k.mob=[]
    # ------- cuvelage : anneaux de béton coffré, joints et ceintures
    H=[F]+[F+6.08*i for i in range(1,12)]+[TOP]
    for i,(a,b) in enumerate(zip(H,H[1:])):
        paroi(k,'beton' if i%2 else 'betonf',R,a,b,True)
        if i and not B1-1<a<B1+6.5 and not -4<a<2.6:
            k.tuyau('ferc',[at(t,R-.16,a) for t in np.linspace(0,2*math.pi,N*2+1)],.20,8,.02,1)
    for j in range(18):
        a=2*math.pi*j/18+.09;p=at(a,R-.22,0)
        if (BAS(p[0],0,p[2]) or HAUT(p[0],B1+1,p[2])): continue
        c,s=math.cos(a),math.sin(a);k.boite('betonc',p[0],(F+TOP)/2,p[2],.55,TOP-F,.9,.04,ry=-a)
        q=at(a+.07,R-.30,0);k.cyl(('gris','rouille','vert')[j%3],(q[0],F+.2,q[2]),(q[0],TOP-1,q[2]),(.20,.14,.26)[j%3],n=14);[k.boite('ferc',*at(a+.07,R-.2,h),.5,.10,.62,.01,ry=-a) for h in np.arange(F+2,TOP-2,6.08)]
    # ------- cinq galeries annulaires de service
    for g,y in enumerate((1.5,13.5,26.5,39.5,53.35)):
        A=np.linspace(0,2*math.pi,37);r0,r1=R-2.9,R-.05
        for a,b in zip(A,A[1:]):
            m=(a+b)/2;p=at(m,R-1.5,y)
            if (g==0 and p[0]<CX-9 and abs(p[2]+344.8)<7.4) or (g==4 and 0): continue
            q=[at(a,r0,y),at(a,r1,y),at(b,r1,y),at(b,r0,y)];U=[(v[0]/.264,v[2]/.264) for v in q];k.tri('caillebotis',[[q[0],q[2],q[1]],[q[0],q[3],q[2]]],None,[[U[0],U[2],U[1]],[U[0],U[3],U[2]]])
            for r_ in(r0,r0+1.4): k.ipe('ferc',at(a,r_,y-.13),at(b,r_,y-.13),.22,.10,.012)
            k.ipe('ferc',at(a,r0,y-.13),at(a,r1,y-.13),.20,.10,.012);k.profil('ferc',[(-.06,-.06),(.06,-.06),(.06,.06),(-.06,.06)],at(a,R-.1,y-2.3),at(a,r0+.3,y-.25))
            k.cyl('jaune',at(a,r0+.05,y),at(a,r0+.05,y+1.08),.022,n=8,bouts=False);[k.tuyau('jaune' if h>1 else 'ferc',[at(a,r0+.05,y+h),at(b,r0+.05,y+h)],.022 if h>1 else .016,7,.02,1) for h in(.55,1.08)];k.quad('ferc',at(a,r0+.04,y),at(b,r0+.04,y),at(b,r0+.04,y+.14),at(a,r0+.04,y+.14))
        for a in(.9,2.3,4.1,5.4):
            p=at(a,R-.35,y+2.3);n=(-math.cos(a),0,-math.sin(a));applique(k,*p,n,'chaud' if g%2 else 'froid',.14);k.lum.append(('spot',tuple(np.add(p,np.multiply(n,.4))),at(a,R-6,y-6),260,(1.,.80,.58) if g%2 else (.76,.88,1.),140,False))
        for a in(1.5,3.9,5.9): q=at(a,R-.55,y);armoire(k,q[0],q[2],math.atan2(-math.cos(a),-math.sin(a)),1.6,1.9,.5,'gris' if g%2 else 'vert',y)
    # ------- fond du puits
    n=48;k.tri('solf',[[(CX,F,CZ),at(2*math.pi*(i+1)/n,R,F),at(2*math.pi*i/n,R,F)] for i in range(n)]);flaque(k,CX-7,CZ+6,3,2,rg,F+.01);flaque(k,CX+6,CZ-8,2.4,3.2,rg,F+.01);k.cyl('betonc',(PX,F,PZ),(PX,F+1.3,PZ),4.0,3.8,n=48);k.cyl('ferc',(PX,F+1.3,PZ),(PX,F+1.6,PZ),3.7,n=48)
    for a in np.arange(10)*.628: k.profil('ferc',[(-.12,-.2),(.12,-.2),(.12,.2),(-.12,.2)],(PX+5.2*math.cos(a),F,PZ+5.2*math.sin(a)),(PX+3.2*math.cos(a),F+3.6,PZ+3.2*math.sin(a)),haut=(math.cos(a),0,math.sin(a)))
    for a,m in((2.0,'vert'),(2.5,'gris'),(5.1,'gris'),(5.6,'vert')): q=at(a,R-3.4,F);k.boite('betonc',q[0],F+.2,q[2],2.6,.4,2.0,.04,ry=-a);k.boite(m,q[0],F+1.3,q[2],2.2,1.8,1.6,.06,ry=-a);[k.boite('fer',*at(a,R-3.4-1.12,F+.8+i*.2),.03,.06,1.2,.004,ry=-a) for i in range(5)]
    # ------- conduit d'énergie : tubes de plasma sous cage, bagues d'isolement
    k.cyl('noir',(PX,F+1.5,PZ),(PX,TOP,PZ),1.05,.95,n=32,bouts=False)
    for i in range(6):
        a=i*math.pi/3;c,s=math.cos(a),math.sin(a);k.cyl('plasmarose' if i%2 else 'plasmav',(PX+1.32*c,F+1.6,PZ+1.32*s),(PX+1.32*c,TOP-.6,PZ+1.32*s),.13,n=12,bouts=False);k.cyl('verre',(PX+1.32*c,F+1.6,PZ+1.32*s),(PX+1.32*c,TOP-.6,PZ+1.32*s),.22,n=14,bouts=False)
    for i in range(10): a=i*.628+.3;k.profil('ferc',[(-.10,-.16),(.10,-.16),(.10,.16),(-.10,.16)],(PX+2.7*math.cos(a),F+1.6,PZ+2.7*math.sin(a)),(PX+2.6*math.cos(a),TOP,PZ+2.6*math.sin(a)),haut=(math.cos(a),0,math.sin(a)))
    for i in range(14):
        y=F+3.6+i*4.9
        for r0,r1,h,m in((1.6,2.5,.34,'gris'),(2.45,2.95,.18,'ferc'),(1.0,1.6,.6,'fonte')): k.cyl(m,(PX,y-h/2,PZ),(PX,y+h/2,PZ),r1,n=40)
        k.cyl('roses',(PX,y-.24,PZ),(PX,y-.18,PZ),2.36,n=40)
        for j in range(5): a=j*1.2566+i*.3;k.profil('fer',[(-.05,-.05),(.05,-.05),(.05,.05),(-.05,.05)],(PX+2.7*math.cos(a),y+.2,PZ+2.7*math.sin(a)),(PX+2.7*math.cos(a+.6),y+4.6,PZ+2.7*math.sin(a+.6)))
        if i%2==0: k.lum.append(('spot',(PX-3.3,y+2.4,PZ-1.),(CX-15,y+1.,CZ-3),420,(1.,.36,.62),150,False));k.lum.append(('spot',(PX+3.3,y+2.4,PZ-1.),(CX+15,y+1.,CZ-6),300,(.80,.45,1.),150,False))
    # ------- guidage de la nacelle : rails, câbles, entretoises
    for s in(-1,1):
        z=C[1]+s*(C[3]+.42)
        k.ipe('ferc',(C[0],F+1,z+s*.18),(C[0],TOP-2.5,z+s*.18),.42,.30,.024,haut=(1,0,0));k.boite('acier',C[0],(F+TOP)/2-.7,z-s*.06,.10,TOP-F-3.5,.16,.008)
        for y in np.arange(F+3,TOP-3,4.9): k.ipe('ferc',(C[0],y,z+s*.3),(C[0]-3.2,y,z+s*(2.4 if s>0 else 3.0)),.24,.14,.014);k.boite('ferc',C[0],y,z+s*.20,.8,.36,.20,.02)
        for u in(-.22,.22): k.cyl('acier',(C[0]+u+1.4*0,F+1,z+s*.52),(C[0]+u,TOP-2,z+s*.52),.024,n=6,bouts=False)
    k.boite('jaune',C[0],TOP-2.,C[1],3.4,1.2,7.0,.08);[k.cyl('ferc',(C[0]-1.75,TOP-1.2,C[1]+s*2.7),(C[0]+1.75,TOP-1.2,C[1]+s*2.7),.7,n=32) for s in(-1,1)];k.cyl('vert',(C[0]-.8,TOP-1.1,C[1]),(C[0]+.8,TOP-1.1,C[1]),.62,n=30)
    # ------- quai bas
    def quai(x0,x1,z0,z1,y): tablier(k,x0,x1,z0,z1,y,rg,ep=.39,pas=1.5)
    quai(33.95,40.40,-346.84,-342.60,B0)
    for z in(C[1]+2.10,C[1]-2.10): garde_corps(k,[(34.4,B0,z),(40.3,B0,z)],1.18,mat='acier')
    pilecroix(k,37.0,39.6,-346.2,F,B0-.45);pilecroix(k,37.0,39.6,-343.2,F,B0-.45);bandes(k,39.6,40.36,-346.6,-342.9,B0+.006,axe='z')
    for z in(-347.35,-342.05): k.boite('ferc',35.6,(B0+2.35)/2,z,2.2,2.35-B0+.4,.5,.04)
    k.boite('ferc',35.6,2.6,-344.7,2.2,.6,5.8,.05);k.boite('ordre',36.72,2.6,-344.7,.02,.36,3.6,.004);k.boite('roses',36.74,2.24,-344.7,.05,.05,4.6,.006);[k.boite('beton',34.8,y,z,1.6,h,w,.02) for y,h,z,w in((3.9,2.6,-344.7,6.4),)]
    # ------- passerelle haute, seuil de la cathédrale
    quai(45.95,62.1,-346.86,-342.58,B1);quai(62.1,65.75,-347.99,-341.41,B1);tablier(k,58.85,62.1,-347.99,-346.86,B1,rg);tablier(k,58.85,62.1,-342.58,-341.41,B1,rg)
    for z in(C[1]+.08+2.08,C[1]+.08-2.08): treillis(k,(46.,B1-1.25,z),(65.7,B1-1.25,z),1.5,.3,'ferc',.12,1.8)
    for s in(-1,1): k.profil('ferc',[(-.16,-.22),(.16,-.22),(.16,.22),(-.16,.22)],(49.5,B1-1.8,C[1]+s*2.),(CX+(-1 if s<0 else 1)*.0+14.6,B1-11,C[1]+s*5.)) if 0 else None
    for u in(48.6,55.,61.): [k.cyl('acier',(u,B1+1.1,-344.72+s*2.1),(CX+(u-CX)*.6,TOP-1,-344.72+s*6.),.045,n=8,bouts=False) for s in(-1,1)]
    for z in(-342.64,-346.80): garde_corps(k,[(45.98,B1,z),(58.9,B1,z)],1.18,mat='acier')
    for z,z2 in((-341.38,-342.64),(-348.02,-346.80)): garde_corps(k,[(58.9,B1,z2),(59.92,B1,z),(65.7,B1,z)],1.18,mat='acier')
    bandes(k,45.98,46.7,-346.6,-342.9,B1+.006,axe='z');pupitre(k,dict(x=64.0,z=-342.2,yaw=math.pi),'gris','ordre',B1)
    for x in np.arange(47,62,3.): [k.boite('roses',x,B1+.10,-344.72+s*2.02,.5,.04,.03,.004) for s in(-1,1)]
    # ------- nacelle mobile (groupe « cabine » au quai bas) et ses deux portillons
    M=('toler','larmee','ferc','fer','acier','jauneu','jaune','noir','ordre','gris','froid','roses','rouge','blanc','vertc','cable')
    piece(k,M,'cabine');q=lambda m:m+'@cabine';x,z,hx,hz=C;k.boite(q('ferc'),x,B0-.16,z,2*hx,.26,2*hz,.02);[k.boite(q('larmee'),x-hx+hx*(i+.5)*.5,B0-.012,z,hx*.5-.012,.024,2*hz-.02,.003) for i in range(4)];[k.boite(q('fer'),x,B0-.42,z+s*(hz-.2),2*hx-.3,.32,.3,.03) for s in(-1,0,1)]
    for s in(-1,1):
        w=z+s*(hz-.07)
        for h in(.55,1.18): k.tuyau(q('acier'),[(x-hx+.1,B0+h,w),(x+hx-.1,B0+h,w)],.028,8,.02,1)
        k.boite(q('gris'),x,B0+.29,w,2*hx-.3,.5,.05,.01);[k.boite(q('ferc'),x+u,B0+.6,w,.07,1.2,.07,.006) for u in np.linspace(-hx+.12,hx-.12,5)]
        for t in(-1,1): k.boite(q('ferc'),x+t*(hx-.09),B0+2.15,w,.20,4.3,.20,.02);k.boite(q('jauneu'),x+t*(hx-.09),B0+1.0,w-s*.105,.12,1.5,.01,.002)
        k.boite(q('ferc'),x,B0+4.3,w,2*hx,.24,.24,.02);k.boite(q('fer'),x,B0+4.05,w+s*.32,.9,.5,.5,.04);k.boite(q('acier'),x,B0+4.05,w+s*.30,.34,.7,.34,.02);k.boite(q('fer'),x,B0+.1,w+s*.32,.9,.5,.5,.04)
    for t in(-1,0,1): k.boite(q('ferc'),x+t*(hx-.09),B0+4.3,z,.2,.24,2*hz-.2,.02)
    for u in(-1.2,1.2): k.boite(q('gris'),x+u,B0+4.22,z,.24,.07,2.4,.01);k.boite(q('froid'),x+u,B0+4.175,z,.16,.02,2.3,.004);k.lum.append(('spot',(x+u,B0+4.1,z),(x+u,B0,z),70,(.84,.93,1.),130,False))
    # pupitre de bord : mêmes formes que les autres, dans le groupe de la nacelle
    import types
    old=k.T.copy()
    for m in('fer','gris','acier','rouge','jaune','blanc','vertc','noir','ordre','cable'): k.T[m]=k.T[m+'@cabine']
    pupitre(k,dict(x=x+.22,z=z+1.52,yaw=math.pi),'gris','ordre',B0);[k.T.__setitem__(m,old[m]) for m in('fer','gris','acier','rouge','jaune','blanc','vertc','noir','ordre','cable')]
    for t,n_ in((-1,'portillonO'),(1,'portillonE')):
        piece(k,('jaune','ferc','jauneu','noir'),n_);w=x+t*(hx-.086);u=lambda m:m+'@'+n_
        for h in(.35,.75,1.14): k.tuyau(u('jaune'),[(w,B0+h,z-hz+.2),(w,B0+h,z+hz-.2)],.028,8,.02,1)
        [k.boite(u('ferc'),w,B0+.62,z+a,.05,1.1,.05,.005) for a in(-1.9,-.65,.65,1.9)];[k.boite(u('jauneu' if i%2 else 'noir'),w,B0+.95,z-.75+i*.25,.012,.18,.24,0) for i in range(7)]
    # ------- couronne : verrière nervurée
    for j in range(12):
        a=j*math.pi/6+.2;k.ipe('ferc',at(a,R-.1,TOP-.3),at(a,2.9,TOP+2.6),.6,.24,.02)
    for r,y in((13.,TOP+.55),(8.5,TOP+1.4),(4.2,TOP+2.3)): k.tuyau('ferc',[at(t,r,y+.1) for t in np.linspace(0,2*math.pi,49)],.12,8,.02,1)
    T=[];S_=[]
    for r0,y0,r1,y1,m in((R,TOP,13.,TOP+.75,'toler'),(13.,TOP+.75,4.2,TOP+2.5,'verref'),(4.2,TOP+2.5,.01,TOP+3.,'ferc')):
        T=[]
        for i in range(48):
            a,b=2*math.pi*i/48,2*math.pi*(i+1)/48;p=[at(a,r0,y0),at(b,r0,y0),at(b,r1,y1),at(a,r1,y1)];T+=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]]
        k.tri(m,T)
    return fin(k,'ascension')
def observateurs(): return [(x,y,-344.7) for x in(31,35.5,38.5) for y in(B0+1.7,)]+[(x,y,z) for y in np.arange(B0+1.6,B1+2,4.8) for x,z in((41.5,-344.7),(44.8,-343.4),(44.8,-346.2))]+[(x,B1+1.7,z) for x in(47,51,55,59,63) for z in(-345.8,-343.6)]+[(68.,B1+1.7,-344.7),(74.,B1+1.7,-344.7)]
def lumieres(g):
    g['nuit'](.05,(.5,.5,.8));allume(g,'ascension');g['surface']((CX-2,TOP+5,CZ),(CX,0,CZ),5200,(.70,.78,1.),16,16)
