# Les Passerelles : gorge de basalte, fleuve de lave vingt mètres plus bas, trois ponts à trois hauteurs
from zones.commun import *
CENTRE=(0,4.5,233);DMAX=34;SALE=1.05;EXPO=7.;VIF=.5;MOUILLE=0.;COUPE=1.3
Y0=-19.5
def geometrie():
    k=K();rg=np.random.default_rng(55)
    # caverne : berceau rocheux extrudé d'ouest en est, puis les deux bouts
    X=np.arange(-34.,34.1,1.45);prof=[(208.95,-21+i*1.5) for i in range(25)]+[(233.2-24.3*math.cos(a),16.+8.5*math.sin(a)) for a in np.linspace(.0,math.pi,34)][1:-1]+[(257.45,15-i*1.5) for i in range(25)]
    G=np.array([[(x,y,z) for x in X] for z,y in prof])
    def sens(p):
        bas=min(1.,max(0.,(p[1]-9)/7));return np.array([0,.25+bas*.9,(-1 if p[2]<233 else 1)*(.34+.9*bas)])*(.35+.65*bas if p[1]<9 else 1)
    def coupe_portes(c): return (np.abs(c[:,0])<3.5)&(c[:,1]>-.6)&(c[:,1]<6.2)&((c[:,2]<211)|(c[:,2]>255))
    rocher(k,'roche',G[::-1],1.9,sens,.6,1.1,41.);P,N,U,m=k.P.pop(),k.N.pop(),k.U.pop(),k.m.pop();t=~coupe_portes(P.mean(1));k.P.append(P[t]);k.N.append(N[t]);k.U.append(U[t]);k.m.append(m[t])
    for s in(-1,1):
        Y=np.arange(-21,26,1.6);Zz=np.arange(207.,260,1.6);g=np.array([[(s*31.6,y,z) for y in Y] for z in Zz]);rocher(k,'rochef',g if s>0 else g[::-1],2.0,lambda p,s=s:np.array([s*1.,0,0]),.6,1.4,51.)
    # falaises sous les deux rives
    for z0,d,gr in((218.7,1,61.),(247.3,-1,71.)):
        XX=np.arange(-33,33.1,1.2);n=26;g=np.array([[(x,-21.5+(H(x,216)-.42+21.5)*v,z0+d*(1-v)*2.2) for v in np.linspace(0,1,n)] for x in XX]);rocher(k,'rochef',g if d>0 else g[::-1],1.5,lambda p,d=d:np.array([0,0,d*min(1.,max(.12,(H(p[0],216)-p[1])/3))]),.8,1.3,gr)
    # fleuve, îlots, croûtes
    ruban(k,'lave',[(-34,233),(34,233)],13.,Y0,.085)
    rochers(k,'rochef',[(rg.uniform(-30,30),Y0-.7,233+s*rg.uniform(8.8,12.2),rg.uniform(1.0,2.6)) for s in(-1,1) for _ in range(15)]+[(-9,Y0-.5,231,1.5),(12,Y0-.6,236,1.7),(-17,Y0-.5,237,1.3),(16.5,Y0-.4,229.5,1.2)],rg)
    # rives : dalle centrale, escaliers monumentaux, paliers haut et bas
    for z0,z1 in((208.9,218.25),(247.75,257.6)):
        k.entre('beton',(-6,-.42,z0),(6,0,z1),.012);k.entre('beton',(18,5.58,z0),(33,6,z1),.012);k.entre('beton',(-33,-6.42,z0),(-18,-6,z1),.012);zc=(z0+z1)/2
        for s in(-1,1):
            n=35
            for i in range(n):
                x=6+12*(i+.5)/n;y=6*(i+.5)/n*s;k.boite('betonc',s*x,y-.18,zc,12/n+.012,.36,z1-z0,.008);k.boite('acier',s*(x-s*.0)-s*(12/n/2-.03)*(1 if s>0 else -1),y+.002,zc,.045,.012,z1-z0-.3,.002)
            e=z1-.14 if z0<230 else z0+.14   # rive côté gorge
            for v in(e,): k.profil('beton',[(-.14,-.5),(.14,-.5),(.14,.12),(-.14,.12)],(s*6,-.02,v),(s*18,6*s-.02,v))
        ez=218.12 if z0<230 else 247.88
        for a,b in((-27.9,-24.75),(-21.25,-18),(18,21.25),(24.75,27.9)): garde_corps(k,[(a,H(a,216),ez),(b,H(b,216),ez)])
        garde_corps(k,[(-18,-6,ez),(-6,0,ez)]);garde_corps(k,[(-6,0,ez),(-1.75,0,ez)]);garde_corps(k,[(1.75,0,ez),(6,0,ez)]);garde_corps(k,[(6,0,ez),(18,6,ez)])
        zm=213.6 if z0<230 else 252.4;[garde_corps(k,[(s*6.2,.0 if s>0 else -.05,zm),(s*17.8,6*s,zm)],plinthe=False) for s in(-1,1)]
        # murs latéraux de soutènement contre la roche
        for s in(-1,1): k.boite('betonf',s*28.5,H(s*28,216)+.6,zc,.5,1.2,z1-z0,.03);k.solide(s*28.5,zc,.5,z1-z0,1.2,H(s*28,216),'concrete')
    # portails de béton dans la roche
    for z,d in((208.2,1),(258.2,-1)):
        w=2.72 if d>0 else 3.22;hh=5.1 if d>0 else 5.9
        for s in(-1,1): k.entre('betonc',(s*w,-.4,z+d*.02),(s*(w+1.25),hh+1.0,z+d*1.75),.04);k.solide(s*(w+.62),z+d*.88,1.25,1.72,hh+1,0,'concrete')
        k.entre('betonc',(-w-1.25,hh,z+d*.02),(w+1.25,hh+1.25,z+d*1.75),.04);k.quad('beton',(-3.4,.0,max(z,z+d*1.6)),(3.4,.0,max(z,z+d*1.6)),(3.4,.0,min(z,z+d*1.6)),(-3.4,.0,min(z,z+d*1.6)))
    porte(k,4,1);porte(k,5,-1)
    # les trois ponts
    for i,p in enumerate(PL['ponts']):
        x,y=p['x'],p['y'];w=1.55 if i==1 else 1.55;wp=3.2
        grillage(k,x-w,x+w,218.1,229.5,y,'caillebotis');grillage(k,x-w,x+w,236.5,247.9,y,'caillebotis');grillage(k,x-wp,x+wp,229.5,236.5,y,'caillebotis')
        for e in(-1,1):
            k.ipe('ferc',(x+e*(w-.05),y-.30,217.9),(x+e*(w-.05),y-.30,248.1),.52,.22,.018)
            for a,b in((218.3,229.5),(236.5,247.7)): garde_corps(k,[(x+e*(w+.02),y,a),(x+e*(w+.02),y,b)])
            garde_corps(k,[(x+e*(w+.02),y,229.5),(x+e*wp,y,229.5),(x+e*wp,y,236.5),(x+e*(w+.02),y,236.5)]);k.ipe('ferc',(x+e*(wp-.05),y-.26,229.3),(x+e*(wp-.05),y-.26,236.7),.44,.2,.016)
        for z in np.arange(218.9,247.6,1.9): k.boite('fer',x,y-.22,z,2*w,.16,.10,.004)
        for z in(229.6,236.4): k.boite('ferc',x,y-.28,z,2*wp,.44,.2,.01)
        # appuis : piles de béton (bas et milieu), suspentes (haut)
        if y<=0:
            for e in(-1,1): k.cyl('betonf',(x+e*2.1,Y0-1.5,233),(x+e*2.1,y-.55,233),.75,.62,n=24);k.cyl('fer',(x+e*2.1,y-.62,233),(x+e*2.1,y-.42,233),.72,n=24)
            k.boite('betonf',x,y-1.35,233,5.6,.9,1.5,.06);k.boite('betonf',x,Y0+3.6,233,5.2,.8,1.1,.06)
        else:
            for e in(-1,1):
                for z in(229.7,233,236.3): k.cyl('acier',(x+e*(wp+.06),y+.0,z),(x+e*(wp-.8),23.5,z+(z-233)*.4),.045,n=8,bouts=False);k.boite('fer',x+e*(wp+.05),y-.05,z,.16,.34,.16,.02)
        for e in(-1,1): [k.profil('ferc',[(-.07,-.07),(.07,-.07),(.07,.07),(-.07,.07)],(x+e*(w-.1),y-.5,z),(x+e*(w-.1),y-3.6,z2)) for z,z2 in((222.4,218.2),(243.6,247.8))]
        pupitre(k,PUP[10+i],y=y);None
        # écrans pare-balles sur le palier du milieu
        for e,z in((-1,230.4),(1,235.6)):
            q=x+e*1.7;k.boite('gris',q,y+.66,z,1.5,1.28,.10,.02);k.boite('ferc',q,y+.66,z+.07*e,.12,1.2,.06,.01);k.boite('jauneu',q,y+1.24,z,1.5,.10,.115,.006);[k.boite('fer',q+u*.6,y+.10,z,.10,.2,.5,.01) for u in(-1,1)];k.solide(q,z,1.5,.14,1.30,y,'metal')
    # panneaux de hauteur sur les rives
    for x,y,n in((-23,-6,'bas'),(0,0,'median'),(23,6,'haut')):
        for ez,d in((217.4,-1),(248.6,1)): xx=x+2.35;k.cyl('fer',(xx,y,ez),(xx,y+1.86,ez),.035,n=8);k.boite('noir',xx,y+2.1,ez,1.0,.5,.03,.006);k.image(n,(xx+.45*(1 if d<0 else -1),y+1.89,ez+d*.022),(-.9*(1 if d<0 else -1),0,0),(0,.42,0),.6)
    # couverts sur les rives
    for x,z,ry in((-3.6,213.0,.1),(3.8,252.6,-.06),(22.0,213.6,0.),(-22.6,213.4,.05),(22.4,252.2,.04),(-21.0,251.0,-.05)): muret(k,x,z,2.4,ry=ry,y=H(x,z))
    for x,z,m in((4.6,212.0,'gris'),(-4.4,251.6,'vert'),(26.4,250.6,'gris'),(-26.6,216.0,'gris'),(26.2,212.0,'vert'),(-26.4,249.4,'vert')): caissep(k,x,z,1.5,1.05,1.1,.1,m,y=H(x,z))
    [fut(k,x,H(x,z),z,m) for x,z,m in((-27.2,211.6,'rouille'),(27.2,255.4,'bleu'),(5.6,216.8,'rouille'))];reserve(k,RES[5][0],RES[5][1]+.0,(0,0,-1),y=H(-6.8,256));armoire(k,5.2,256.4,math.pi,1.2,2.0,.5,'gris',.0)
    # conduites qui traversent la gorge
    conduite(k,[(-12,3.4,209.4),(-12,3.4,257.2)],.42,'rouille',4.2,n=20);conduite(k,[(12.6,-3.6,217.),(12.6,-3.6,249.)],.34,'vert',4.2,n=18);k.chemin('galva',(-13.2,3.0,209.4),(-13.2,3.0,257.2),.5,.08,[('cable',.03),('noir',.024),('cable',.03)])
    for z in(222.,233.,244.): k.cyl('acier',(-12,3.8,z),(-12,22.,z),.03,n=6,bouts=False)
    # lampes : une par pont et par rive, le reste vient du fleuve
    def mat(x,y,z,on,h=3.4,d=0):
        k.cyl('fer',(x,y,z),(x,y+h,z),.05,n=10);k.boite('fer',x,y+.02,z,.26,.04,.26,.006);k.cyl('ferc',(x,y+h-.1,z),(x,y+h+.12,z),.17,.05,n=16);k.cyl('sodiumb' if on else 'papier',(x,y+h-.13,z),(x,y+h-.09,z),.14,n=16)
        if on: k.lum.append(('spot',(x,y+h-.18,z),(x,y,z),64,(1,.70,.40),136,False))
    for x,y in((-23,-6),(0,0),(23,6)): mat(x-1.45,y,224.2,1);mat(x+1.45,y,241.8,x!=0);mat(x-3.1,y,233.4 if x<=0 else 230.0,1) if x!=-23 else mat(x+3.1,y,233.,1)
    for x,z,on in((-5.4,216.9,1),(5.4,249.2,1),(19.4,216.9,1),(-19.4,249.2,1),(19.4,249.2,0),(-19.4,216.9,0)): mat(x,H(x,z),z,on)
    for z,d in((208.2,1),(258.2,-1)): applique(k,0,6.7 if d>0 else 7.5,z+d*1.78,(0,-.1,d),'sodiumb',.15);k.lum.append(('spot',(0,6.4 if d>0 else 7.2,z+d*2.2),(0,0,z+d*5),70,(1,.72,.42),128,False))
    k.image('cerbere',(2.2,5.98,256.42),(-4.4,0,0),(0,1.1,0),.42)
    return fin(k,'passerelles')
def observateurs(): return grilleobs(-27,27,210.6,217.4,10,3)+grilleobs(-27,27,248.6,256,10,3)+[(x+u,y+1.75,z) for x,y in((-23,-6),(0,0),(23,6)) for z in range(220,247,3) for u in(-1.1,1.1)]+[(x,9.,z) for x in(-20,0,20) for z in(214,233,252)]
def lumieres(g): g['nuit'](.0);allume(g,'passerelles')
