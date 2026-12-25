# 04 · La Forge d'ORDRE : fonderie de la citadelle. Tablier du jeu à −3,03 m au-dessus d'une halle de coulée profonde de sept mètres.
from zones.citadelle import *
CENTRE=(11.5,-.8,-217);DMAX=46;SALE=1.15;EXPO=5.;VIF=.5;MOUILLE=.35;POSE=0;COUPE=1.1
X0,X1,Z0,Z1=-18.,33.,-246.4,-194.7;S=-9.94;Y=-3.03;EA=13.6;FA=19.4;CX=(X0+X1)/2
D=(7.85,17.15,-245.8,-193.8);BV=(2.69,7.85,-212.6,-207.4);QZ=-201.2
VATS=((-6.7,-212.4,3.3,8.05),(-8.5,-228.6,2.6,6.1));PB=S+2.10+.15                         # surface des bassins sous les poches
TR=[Z1-.7-6.33*i for i in range(9)]
def poche(k,x,z,r,y):
    """poche de coulée à fond percé, cerclée, portée par un étrier et un portique"""
    b=y-1.68
    for (a,ra),(c,rc),m in(((b+.10,r*.70),(b+.9,r*.80),'toler'),((b+.9,r*.80),(y+2.9,r*.97),'toler')): k.cyl(m,(x,a,z),(x,c,z),ra,rc,n=48,bouts=False)
    k.cyl('fonte',(x,b,z),(x,b+.10,z),r*.60,r*.70,n=48);k.cyl('ferc',(x,y+2.9,z),(x,y+3.15,z),r*1.03,n=48);k.cyl('refractf',(x,y+3.15,z),(x,y+3.3,z),r*.96,r*.90,n=48);k.cyl('laveb',(x,y+3.12,z),(x,y+3.305,z),r*.80,n=40)
    for h in(b+.35,b+1.4,y+.75,y+2.1):
        q=np.interp(h,[b+.1,b+.9,y+2.9],[r*.70,r*.80,r*.97]);k.cyl('rouillef',(x,h-.13,z),(x,h+.13,z),q+.07,n=48)
        for a in np.arange(16)*math.pi/8: k.cyl('acier',(x+(q+.05)*math.cos(a),h,z+(q+.05)*math.sin(a)),(x+(q+.11)*math.cos(a),h,z+(q+.11)*math.sin(a)),.035,n=6)
    for i in range(14):
        a=i*2*math.pi/14+.1;c,s=math.cos(a),math.sin(a);k.profil('ferc',[(-.05,-.06),(.05,-.06),(.05,.06),(-.05,.06)],(x+c*(r*.80+.05),b+.95,z+s*(r*.80+.05)),(x+c*(r*.97+.05),y+2.9,z+s*(r*.97+.05)),haut=(c,0,s))
    # busette rougie, plaque de fermeture, vérin du tiroir
    k.cyl('refract',(x,b-.42,z),(x,b,z),.46,.62,n=30);k.cyl('braise',(x,b-.46,z),(x,b-.42,z),.40,n=30);k.boite('fer',x,b-.16,z,1.9,.16,1.3,.02);k.cyl('acier',(x+.95,b-.16,z),(x+2.0,b-.16,z),.07,n=12);k.cyl('jaune',(x+1.7,b-.16,z),(x+2.7,b-.16,z),.15,n=16);[k.boite('ferc',x+u,b+.05,z,.12,.5,.5,.01) for u in(1.85,2.5)]
    # tourillons et étrier
    w=r+1.15
    for s in(-1,1):
        k.cyl('acier',(x+s*(r*.88),y+.75,z),(x+s*(w+.22),y+.75,z),.34,n=28);k.cyl('ferc',(x+s*(w-.16),y+.75,z),(x+s*(w+.16),y+.75,z),.66,n=32);k.boite('jaune',x+s*w,y+2.7,z,.30,4.4,.72,.04);[k.boite('jauneu',x+s*w,y+h,z,.36,.12,.80,.01) for h in(1.6,3.0,4.3)]
    k.boite('jaune',x,y+5.0,z,2*w+.9,.75,.9,.05);k.boite('fer',x,y+5.0,z,2*w+.4,.30,.96,.02);k.image('charge',(x-1.5,y+4.86,z+.462),(3.,0,0),(0,.34,0),.45)
    for u in(-1.1,1.1): [chaine(k,(x+u,y+5.35,z+t*.18),(x+u,13.3,z+t*.18),.20,'acier') for t in(-1,1)]
def bassin(k,x,z,r):
    """bassin réfractaire maçonné sous la poche, surface en fusion, bec vers la rigole"""
    cx,cz=x+.27,z+.81;R=r*.95;n=int(R*11);h=PB-S
    k.cyl('refractf',(cx,S,cz),(cx,PB-.55,cz),R+.95,R+.82,n=52,bouts=False);k.cyl('rouillef',(cx,S+.35,cz),(cx,S+.6,cz),R+1.0,n=52);k.cyl('rouillef',(cx,PB-.75,cz),(cx,PB-.55,cz),R+.92,n=52)
    for i in range(n):
        a,b=i*2*math.pi/n,(i+1)*2*math.pi/n;m=(a+b)/2;c,s=math.cos(m),math.sin(m)
        if abs(math.atan2(s,c))<.30: continue
        k.boite('refract' if i%5 else 'refractf',cx+c*(R+.44),PB-.18,cz+s*(R+.44),.86,.72,2*(R+.44)*math.sin((b-a)/2)-.012,.03,ry=-m)
    nappe(k,'lave',cx,cz,R+.05,PB+.0,44)
    for i in range(10):
        a=i*.628+.2;c,s=math.cos(a),math.sin(a)
        if abs(math.atan2(s,c))<.35: continue
        k.profil('ferc',[(-.10,-.12),(.10,-.12),(.10,.12),(-.10,.12)],(cx+c*(R+1.45),S,cz+s*(R+1.45)),(cx+c*(R+.95),PB-.4,cz+s*(R+.95)),haut=(c,0,s))
def rigole(k,P,l,y,h):
    """chenal réfractaire porté sur piles, métal en fusion à l'intérieur"""
    P=[np.array(p,float) for p in P];ruban(k,'lave',P,l,y)
    for a,b in zip(P,P[1:]):
        d=b-a;L=np.linalg.norm(d);d/=L;n=np.array([-d[1],d[0]]);ry=math.atan2(d[0],d[1]);m=max(1,round(L/.62));c=(a+b)/2;k.boite('refractf',c[0],y-.24,c[1],2*l+.5,.30,L,.02,ry=ry)
        for i in range(m):
            for s in(-1,1): q=a+d*L*(i+.5)/m+n*s*(l+.15);k.boite('refract' if (i*3+s)%5 else 'refractf',q[0],y+.03,q[1],.28,.52,L/m-.012,.025,ry=ry)
        for t in np.arange(.8,L-.3,2.4): q=a+d*t;k.boite('betonc',q[0],(S+y-.4)/2,q[1],.55,y-.4-S,.45,.03,ry=ry);k.boite('ferc',q[0],y-.44,q[1],2*l+.7,.12,.5,.01,ry=ry)
def geometrie():
    k=K();rg=np.random.default_rng(1904);k.mob=[];M=k.mat
    # ------- sol de coulée, fosses, quai
    k.boite('sol',CX,S-.1,(Z0+QZ)/2,X1-X0,.2,QZ-Z0,0)
    k.boite('dalle',CX,Y-.13,(Z1+QZ)/2,X1-X0,.2,Z1-QZ,0);k.boite('betonc',CX,Y-.22,QZ+.12,X1-X0,.40,.5,.03)
    k.boite('beton',CX,(S+Y-.4)/2,QZ+.22,X1-X0,Y-.4-S,.4,0)
    for x in np.arange(X0+2.2,X1,4.6): k.boite('betonc',x,(S+Y-.4)/2,QZ-.05,.7,Y-.4-S,.7,.04)
    bandes(k,X0+.4,D[0]-.2,QZ+.02,QZ+.32,Y-.02);bandes(k,D[1]+.2,X1-.4,QZ+.02,QZ+.32,Y-.02)
    garde_corps(k,[(X0+.5,Y-.03,QZ+.1),(D[0]-.05,Y-.03,QZ+.1)],col=False);garde_corps(k,[(D[1]+.05,Y-.03,QZ+.1),(X1-.5,Y-.03,QZ+.1)],col=False)
    # ------- murs : soubassement béton, brique, baies d'atelier, poteaux
    def long_(x,s):
        k.boite('betonf',x+s*.35,(S+Y)/2+1.2,(Z0+Z1)/2,.7,Y-S+2.4,Z1-Z0,0);k.boite('betonc',x+s*.20,Y+2.45,(Z0+Z1)/2,1.1,.28,Z1-Z0,.03)
        for i in range(8):
            z1,z0=TR[i],TR[i+1];b0,b1=z0+.95,z1-.95;h0,h1=3.4,9.4
            mur(k,'brique','x',x if s>0 else x-.5,.5,z0,z1,Y+2.4,EA,[(b0,b1,h0,h1)],col=False);baie(k,'x',x+s*.25,b0,b1,h0,h1,5,5,rg=rg);k.boite('betonc',x+s*.12,h0-.08,(b0+b1)/2,.75,.16,b1-b0+.3,.02)
            k.boite('ferc',x+s*.05,h1+.18,(b0+b1)/2,.5,.36,b1-b0+.5,.02)
        for z in TR: poteau(k,x-s*.35,z,S,EA+.2,.56,'ferc',col=False)
        k.ipe('ferc',(x-s*.95,11.3,Z0+.4),(x-s*.95,11.3,Z1-.4),.8,.36,.028);k.boite('acier',x-s*.95,11.76,(Z0+Z1)/2,.10,.12,Z1-Z0-1,.008);[k.boite('ferc',x-s*.7,10.6,z,.9,.5,.3,.02) for z in TR]
    long_(X0,-1);long_(X1,1)
    # pignon d'entrée (nord) et de sortie (sud), portails ouverts
    P0,P1=7.0,18.0
    for zz,ep in((Z1,.6),(Z0-.6,.6)):
        mur(k,'betonf','z',zz,ep,X0-.5,X1+.5,S if zz<-240 else Y-3,Y+2.4,[(P0,P1,Y-.35,Y+2.4)],col=False)
        mur(k,'brique','z',zz,ep,X0-.5,X1+.5,Y+2.4,EA,[(P0,P1,Y+2.4,Y+6.2),(-13.5,-3.5,3.4,9.4),(23.,30.5,3.4,9.4)],col=False)
        for a,b in((-13.5,-3.5),(23.,30.5)): baie(k,'z',zz+ep/2,a,b,3.4,9.4,8,5,rg=rg)
        f=1 if zz<-240 else -1;zf=zz+(ep if f>0 else 0)
        for s,x in((-1,P0),(1,P1)): k.boite('ferc',x-s*.0,Y+2.9,zz+ep/2,.55,6.6,ep+.5,.04);k.boite('jauneu',x-s*.29,Y+1.2,zz+ep/2,.03,2.4,ep+.3,.004)
        k.boite('ferc',(P0+P1)/2,Y+6.4,zz+ep/2,P1-P0+1.1,.6,ep+.5,.04)
        for g in(-1,1):
            zg=zz+ep/2+g*(ep/2+.26);k.boite('ordre',(P0+P1)/2,Y+6.4,zg,6.4,.42,.02,.004);k.boite('roses',(P0+P1)/2,Y+6.78,zg,P1-P0-.6,.05,.05,.006);[k.boite('ambre',x,Y+5.95,zg-g*.06,.26,.14,.12,.03) for x in(P0+.7,P1-.7)]
        n=24;T=[]
        for i in range(n):
            a,b=X0-.5+(X1-X0+1)*i/n,X0-.5+(X1-X0+1)*(i+1)/n;ya,yb=[EA+(FA-EA)*(1-abs(u-CX)/((X1-X0)/2+.5)) for u in(a,b)]
            for z_,fl in((zz,1),(zz+ep,0)):
                q=[(a,EA,z_),(b,EA,z_),(b,yb,z_),(a,ya,z_)];q=q if not fl else q[::-1];T+=[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]
        k.tri('brique',T)
    k.image('danger',(9.1,4.0,Z1-.02),(6.8,0,0),(0,1.05,0),.40);k.image('fonderie',(8.2,Y+7.2,Z0+.02),(8.6,0,0),(0,1.5,0),.0) if 0 else None
    # ------- charpente : fermes, pannes, couverture crevée, lanterneau
    yt=lambda x:EA+(FA-EA)*(1-abs(x-CX)/((X1-X0)/2))
    for z in TR[1:-1]:
        for s in(-1,1): treillis(k,(CX+s*25.2,EA+.1,z),(CX,FA-.6,z),1.0,.4,'fer',.10,2.4)
        k.profil('ferc',[(-.06,-.06),(.06,-.06),(.06,.06),(-.06,.06)],(X0+.4,EA-.1,z),(X1-.4,EA-.1,z));[k.cyl('fer',(CX+u,EA-.1,z),(CX+u,yt(CX+u)-.9,z),.035,n=8,bouts=False) for u in(-12.6,-6.3,0,6.3,12.6)]
    for u in np.arange(-24.,24.1,3.0): k.ipe('fer',(CX+u,yt(CX+u)+.05,Z0),(CX+u,yt(CX+u)+.05,Z1),.20,.09,.010)
    for s in(-1,1):
        N=17;H0=(X1-X0)/2
        for i in range(8):
            for j in range(9):
                a,b=H0*j/9,H0*(j+1)/9
                if j==0 or ((i,j,s) in((2,3,1),(2,4,1),(3,3,1),(3,4,1),(3,5,1),(5,6,-1),(5,5,-1),(1,6,-1),(6,2,1))): continue
                z1,z0=TR[i],TR[i+1];xa,xb=CX+s*a,CX+s*(b+.05);m='toler' if rg.random()<.4 else 'tole'
                for q in range(int(6.33/.42)):
                    za,zb=z0+q*.42,z0+q*.42+.21
                    for (u,v,h0,h1) in((za,zb,.10,.17),(zb,zb+.21,.17,.10)):
                        p=[(xa,yt(xa)+h0,u),(xb,yt(xb)+h0-.02,u),(xb,yt(xb)+h1-.02,v),(xa,yt(xa)+h1,v)];t=[[p[0],p[1],p[2]],[p[0],p[2],p[3]]]
                        if s>0: t=[x[::-1] for x in t]
                        k.tri(m,t);k.tri(m,[x[::-1] for x in t])
        k.boite('ferc',CX+s*2.85,FA+.75,(Z0+Z1)/2,.10,.9,Z1-Z0,.01)
    k.boite('tole',CX,FA+1.35,(Z0+Z1)/2,6.6,.12,Z1-Z0,.02)
    # ------- tablier et belvédère du jeu
    tablier(k,D[0],D[1],D[2],D[3],Y,rg);tablier(k,BV[0],BV[1],BV[2],BV[3],Y,rg,pas=1.75)
    for z in np.arange(-206.,-245.,-6.4): pilecroix(k,D[0]+.9,D[1]-.9,z,S,Y-.45)
    for z in(BV[2]+.8,BV[3]-.8): k.profil('ferc',[(-.09,-.09),(.09,-.09),(.09,.09),(-.09,.09)],(BV[0]+.4,Y-.45,z),(D[0]+.4,Y-3.4,z));k.ipe('ferc',(BV[0]+.1,Y-.42,z),(D[0]+.3,Y-.42,z),.36,.16,.014)
    e=D[1]-.095;w=D[0]+.085
    garde_corps(k,[(e,Y,-193.95),(e,Y,-243.75)],1.12);garde_corps(k,[(w,Y,-194.8),(w,Y,-207.36)],1.12);garde_corps(k,[(w,Y,-212.98),(w,Y,-243.85)],1.12)
    garde_corps(k,[(w,Y,BV[3]-.055),(BV[0]+.065,Y,BV[3]-.055),(BV[0]+.065,Y,BV[2]+.055),(w,Y,BV[2]+.055)],1.12)
    for x in(D[0]+.42,D[1]-.42): k.boite('jauneu',x,Y+.004,-219.8,.12,.007,51.6,0)
    bandes(k,D[0]+.3,D[1]-.3,-195.4,-194.9,Y+.006);bandes(k,D[0]+.3,D[1]-.3,-244.6,-244.1,Y+.006)
    # ------- poches, bassins, rigoles, lingotières
    for x,z,r,y in VATS: poche(k,x,z,r,y);bassin(k,x,z,r)
    for x,z,r,y in VATS: rigole(k,[(x+.27+r*.95-.2,z+.81),(1.7,z+.81)],.42,PB-.06,0)
    rigole(k,[(1.7,-207.4),(1.7,-240.6)],.55,PB-.10,0);rigole(k,[(1.7,-240.1),(-7.6,-240.1)],.42,PB-.12,0)
    for i in range(6):
        x,z=-2.56-(i%3)*3.76,-218.9-(i//3)*4.96;h=1.84-.21
        if abs(x+8.5)<3.6 and z<-222: continue
        k.boite('betonc',x,S+.25,z,3.2,.5,3.7,.05);k.boite('fonte',x,S+.95,z,2.9,.9,3.4,.12,2);k.boite('rouillef',x,S+1.45,z,3.1,.16,3.6,.03);nappe(k,'lave' if i%2 else 'laveb',x,z,1.03,S+1.545,30);[k.boite('refract',x+1.15*math.cos(a),S+1.56,z+1.15*math.sin(a),.26,.12,.60,.02,ry=-a) for a in np.arange(12)*.5236]
        for s in(-1,1): k.tuyau('fer',[(x+s*1.45,S+1.0,z-.6),(x+s*1.8,S+1.0,z-.6),(x+s*1.8,S+1.0,z+.6),(x+s*1.45,S+1.0,z+.6)],.06,8,.08)
    # haut fourneau, au fond à gauche
    fx,fz=-12.2,-239.6
    for (a,ra),(b,rb),m in(((0,3.3),(3.4,3.3),'refractf'),((3.4,3.3),(5.6,3.9),'refract'),((5.6,3.9),(15.,2.8),'brique'),((15.,2.8),(17.,1.5),'toler'),((17.,1.5),(24.5,1.3),'toler')): k.cyl(m,(fx,S+a,fz),(fx,S+b,fz),ra,rb,n=48,bouts=False)
    for y,r in((.12,3.42),(1.7,3.40),(3.4,3.44),(5.6,4.02),(7.9,3.76),(10.2,3.50),(12.5,3.25),(15.,2.95)): k.cyl('rouille',(fx,S+y-.12,fz),(fx,S+y+.12,fz),r,n=48)
    k.tuyau('rouille',[(fx+4.75*math.cos(a),S+4.55,fz+4.75*math.sin(a)) for a in np.linspace(0,2*math.pi,41)],.34,14,.05,1)
    for i,a in enumerate(np.arange(8)*math.pi/4+math.pi/8):
        c,s=math.cos(a),math.sin(a);k.tuyau('rouille',[(fx+4.7*c,S+4.4,fz+4.7*s),(fx+4.6*c,S+3.2,fz+4.6*s),(fx+3.2*c,S+2.7,fz+3.2*s)],.14,10,.3);o=np.array([fx+3.33*c,S+1.95,fz+3.33*s]);k.cyl('fer',o,o+[c*.10,0,s*.10],.20,n=18);k.cyl('braise',o+[c*.10,0,s*.10],o+[c*.115,0,s*.115],.13,n=16)
    k.boite('laveb',fx+3.45,S+2.1,fz-.5,.3,.7,1.1,.02);[k.boite('refract',fx+3.6,S+2.1,fz-.5+s*.85,.8,1.1,.5,.04) for s in(-1,1)]
    conduite(k,[(fx,S+24.,fz),(fx,S+25.4,fz),(fx+7,S+25.4,fz)],.8,'toler',3.,n=24)
    # tours de fumées derrière chaque poche
    for x,z,r,y in VATS:
        t=(-15.8,z-1.5);k.boite('betonc',t[0],S+.3,t[1],1.9,.6,1.8,.05);k.cyl('toler',(t[0],S+.6,t[1]),(t[0],y+4.8,t[1]),.62,n=30);[k.cyl('rouillef',(t[0],h-.08,t[1]),(t[0],h+.08,t[1]),.72,n=30) for h in np.arange(S+2.,y+4.,2.6)]
        conduite(k,[(t[0],y+4.2,t[1]),(t[0],y+5.4,t[1]),(x-1.2,y+5.4,t[1])],.52,'toler',2.6,n=24);k.cyl('toler',(x-1.2,y+5.4,t[1]),(x-.4,y+4.0,z-.4),.55,1.5,n=30,bouts=False)
    # ------- est : deux lignes de moulage, voie des chariots (animés par le jeu), bras robotisés
    for x in(22.45,27.15):
        k.boite('betonc',x,S+.30,-221.3,3.9,.6,43.6,.04);k.boite('fer',x,S+1.05,-221.3,3.1,.9,43.4,.03);k.boite('larmeef',x,S+1.66,-221.3,3.6,.06,43.5,.006)
        for z in np.arange(-201.,-243.,-1.9):
            for s in(-1,1): k.boite('ferc',x+s*1.62,S+1.08,z,.16,1.05,.30,.02)
        for s in(-1,1): k.profil('acier',[(-.07,-.12),(.07,-.12),(.07,-.09),(.02,-.07),(.02,.05),(.045,.07),(.045,.148),(-.045,.148),(-.045,.07),(-.02,.05),(-.02,-.07),(-.07,-.09)],(x+s*1.52,-10.15+2.02,-199.7),(x+s*1.52,-10.15+2.02,-243.0));k.boite('jauneu',x+s*1.86,S+1.64,-221.3,.05,.12,43.5,.004)
        for z in(-199.9,-242.8): k.boite('ferc',x,S+2.2,z,3.6,1.0,.35,.04);[k.cyl('caout',(x+s*1.0,S+2.3,z+(-.17 if z>-220 else .17)),(x+s*1.0,S+2.3,z+(-.42 if z>-220 else .42)),.16,n=18) for s in(-1,1)]
        for z in(-207.,-221.,-235.):
            for s in(-1,1): poteau(k,x+s*2.05,z,S,S+5.4,.24,'jaune',riv=False,col=False)
            k.boite('jaune',x,S+5.5,z,4.5,.34,.5,.03);k.boite('fer',x,S+5.1,z,2.6,.5,1.3,.04);[k.cyl('acier',(x+u,S+4.2,z),(x+u,S+5.,z),.08,n=12) for u in(-.8,0,.8)];k.boite('ambre',x,S+4.82,z+.66,1.2,.06,.03,.004)
    for i in range(4): bras3(k,31.0,-204.4-i*8.95,-math.pi/2+.21,'robot%d'%i,S+1.75,a1=.42,a2=1.28);k.boite('betonc',31.0,S+.87,-204.4-i*8.95,2.2,1.75,2.2,.05)
    for z in(-208.9,-217.8,-226.8): armoire(k,32.2,z,-math.pi/2,2.4,2.2,.6,('gris','vert')[int(z)%2],S)
    # ------- pont roulant, passerelle haute
    for d in(-1.25,1.25): k.boite('jaune',CX,12.35,-217.7+d,X1-X0-1.6,1.1,.55,.03);[k.boite('jauneu',x,12.35,-217.7+d,.07,1.0,.62,.004) for x in np.arange(X0+2,X1-1,2.4)]
    for s in(-1,1): k.boite('fer',CX+s*24.4,12.0,-217.7,.9,.6,4.2,.05)
    k.boite('fer',21.5,13.1,-217.7,2.8,.8,3.3,.06);[k.cyl('acier',(21.5+u,12.8,-217.7),(21.5+u,5.2,-217.7),.03,n=8,bouts=False) for u in(-.35,.35)];k.boite('jaune',21.5,4.9,-217.7,1.1,.9,.6,.05);k.tuyau('acier',[(21.5,4.5,-217.7),(21.5,3.9,-217.7),(21.1,3.6,-217.7),(21.1,3.3,-217.7),(21.5,3.05,-217.7),(21.9,3.3,-217.7)],.09,12,.25,5)
    treillis(k,(X0+.7,6.75,-232.1),(X1-.7,6.75,-232.1),1.2,.2,'ferc',.10,2.2);treillis(k,(X0+.7,6.75,-234.3),(X1-.7,6.75,-234.3),1.2,.2,'ferc',.10,2.2);grillage(k,X0+.7,X1-.7,-234.25,-232.15,7.38);[garde_corps(k,[(X0+.8,7.4,z),(X1-.8,7.4,z)],pas=2.4,col=False) for z in(-232.1,-234.3)]
    echelle(k,X1-1.2,-232.9,S,7.4,(-1,0,0))
    k.ipe('ferc',(-2.3,12.6,Z0+.5),(-2.3,12.6,Z1-.5),.5,.24,.02);piece(k,('jaune','fer','ferc','acier','fonte','laveb','rouillef'),'navette');q=lambda m:m+'@navette';z=-210.
    k.boite(q('jaune'),-2.3,12.05,z,1.5,.62,2.2,.05);[k.cyl(q('ferc'),(-2.3+s*.10,12.42,z+t),(-2.3+s*.22,12.42,z+t),.17,n=18) for s in(-1,1) for t in(-.7,.7)]
    for s in(-1,1):
        for t in(-.8,.8): chaine(k,(-2.3+s*.6,11.75,z+t),(-2.3+s*1.2,9.75,z+t*1.1),.16,q('acier'))
    k.boite(q('fonte'),-2.3,9.1,z,2.9,1.2,2.4,.12,2);k.boite(q('rouillef'),-2.3,9.68,z,3.1,.16,2.6,.03);k.boite(q('laveb'),-2.3,9.70,z,2.3,.09,1.8,.01)
    # ------- réseaux, équipements de quai
    conduite(k,[(X0+1.5,1.8,Z0+.6),(X0+1.5,1.8,Z1-.6)],.30,'rouille',3.4,n=18);conduite(k,[(X1-1.5,1.6,Z0+.6),(X1-1.5,1.6,Z1-.6)],.24,'gris',3.4,n=16);gaine(k,(18.6,14.6,Z0+.6),(18.6,14.6,Z1-.6),.75,haut=17.4,pas=2.6);k.chemin('galva',(6.6,Y-1.0,Z0+.6),(6.6,Y-1.0,QZ-.2),.4,.08,[('cable',.024),('noir',.02),('cable',.02)])
    for x,m in((-14.,'gris'),(-9.5,'vert'),(24.5,'gris')): armoire(k,x,Z1-.45,math.pi,2.4,2.1,.6,m,Y-.03)
    caissep(k,-4.6,-197.2,1.8,1.2,1.2,.08,y=Y-.03,col=False);caissep(k,-2.4,-196.6,1.5,1.,1.,-.1,'vert',y=Y-.03,col=False);caissep(k,20.6,-197.0,1.8,1.2,1.2,.1,y=Y-.03,col=False);bobine(k,29.4,-197.4,y=Y-.03);[fut(k,x,Y-.03,z,m,col=False) for x,z,m in((3.4,-196.4,'rouille'),(4.1,-196.9,'bleu'),(22.8,-196.4,'bleu'))]
    for x,z,a in((4.6,-203.6,.2),(4.4,-243.6,.0),(19.4,-244.2,.1),(-15.2,-204.4,.0)):
        MM=pose(a,x,S,z);[k.boite('bois',*MM(u,.06,0),.14,.12,1.3,.008,ry=a) for u in(-.6,0,.6)];[k.boite(('refract','refractf')[(i+j*3)%5==0],*MM(-.55+(i%3)*.55,.21+j*.18,-.45+(i//3)*.45),.535,.172,.435,.01,ry=a) for j in range(5) for i in range(9) if not(j==4 and i in(0,1,2,5))]
    eclats(k,'refractf',3.6,-215,1.4,7.,60,rg,S,(.04,.20));eclats(k,'refractf',-3.,-206,3.,2.,40,rg,S,(.04,.18));eclats(k,'cendre',19.,-222,1.2,14.,50,rg,S,(.03,.14))
    for x,z,rx,rz in((12.,-208.,3.4,2.2),(18.9,-228.,1.1,4.),(4.4,-229.,1.4,3.6)): flaque(k,x,z,rx,rz,rg,S+.006)
    # ------- pupitre de dérivation et poste de sortie (écrans animés posés par le jeu)
    pupitre(k,dict(x=15.62,z=-213.65,yaw=-math.pi/2),'gris','ordre',Y);armoire(k,16.55,-214.45,-math.pi/2,.7,1.1,.4,'gris',Y,grille=False);pupitre(k,dict(x=15.05,z=-242.,yaw=-math.pi/2),'gris','ordre',Y)
    k.boite('fer',2.35,Y+.55,-209.5,.45,.25,.5,.04);k.cyl('ferc',(2.15,Y+.75,-209.5),(1.7,Y+.75,-209.5),.13,n=18);k.cyl('ecran',(1.7,Y+.75,-209.5),(1.69,Y+.75,-209.5),.09,n=16)
    # ------- lampes : la lumière vient d'abord du métal
    for x,z,on in((3.6,-199.,1),(21.8,-199.,1),(12.5,-204.,1),(12.5,-223.,1),(12.5,-240.,1),(24.8,-208.,1),(24.8,-223.,1),(24.8,-238.,1)):
        suspension(k,x,6.2,z,EA-.1,'sodiumb' if on else 'papier',.55)
        if on: k.lum.append(('spot',(x,6.0,z),(x,S,z),900,(1,.78,.52),100,False))
    for s,x in((-1,P0+.2),(1,P1-.2)):
        for z in(Z1-.35,Z0+.35): applique(k,x-s*.35,Y+4.4,z,(0,0,-1 if z>-220 else 1),'rouges',.12);k.lum.append(('spot',(x-s*.6,Y+4.4,z+(-.5 if z>-220 else .5)),(x-s*3,Y,z+(-3 if z>-220 else 3)),45,(1,.30,.22),120,False))
    projo(k,(17.6,4.8,-210.5),(15.4,-2.6,-213.6),110,(1,.86,.68),'chaud',44);projo(k,(17.6,4.8,-239.),(14.8,-2.6,-242.),110,(1,.86,.68),'chaud',44)
    return fin(k,'forge')
def contexte():
    """filets de métal du jeu : absents du modèle, mais ils éclairent la halle"""
    k=K()
    for x,z,r,y in VATS: k.cyl('laveb',(x,PB,z+.19),(x,y-1.7,z+.19),.34,n=14)
    return k.fin()
def observateurs(): return [(x,y,z) for x in(8.6,12.5,16.4) for z in np.linspace(-245,-194.4,13) for y in(Y+1.7,Y+.5)]+[(x,Y+1.7,z) for x in(3.4,5.8) for z in(-212,-208)]+[(x,1.5,z) for x in(8,17) for z in(-186.,-190.)]+[(12.5,1.,-250.),(12.5,3.,-240),(12.5,3.,-205)]
def lumieres(g):
    g['nuit'](.30,(.50,.44,.72));allume(g,'forge')
    # clarté froide de la nuit de Vesper : baies est et couverture crevée
    for z in(-203,-216,-229,-241): g['surface']((36.5,9.5,z),(8,-6,z),900,(.62,.70,1.),7,6)
    g['surface']((14,24,-216),(12,-3,-217),1500,(.66,.66,1.),12,12)
