# 11 · Hall des sentinelles : nef de garde bétonnée, six portiques, sept couverts blindés, tribune d'observation, herse du noyau.
from zones.citadelle import *
Y=46.89;ZC=-344.7;X0,X1=303.75,344.85;W=15.36;CENTRE=(325.,Y+2.,ZC);DMAX=24;SALE=1.3;EXPO=5.6;MOUILLE=.5;POSE=0;KVU=2;COUPE=1.1;PLAN=(.08,.9)
RIBS=(304.75,311.67,319.61,327.67,335.64,343.4);HT=18.6;PX=345.7;PH=6.6;TV=7.6;PD=4.18
COUV=((306.3,-5.05,1.04,1.74,2.12),(309.9,5.36,1.4,1.83,2.40),(317.6,-4.80,1.05,1.68,2.29),(321.8,6.14,1.40,1.64,2.55),(329.2,-6.38,1.22,1.62,2.39),(332.4,4.96,1.20,1.74,2.18),(337.6,-8.63,1.17,2.34,2.21))
def couvert(k,x,z,hx,hz,h,i,rg):
    """merlon mobile : socle béton, bouclier d'acier incliné sur les deux faces, bande jaune, anneaux de levage, impacts"""
    k.boite('betonc',x,Y+.16,z,hx*1.96,.32,hz*1.96,.05,2);b=[(-hx*.93,.32),(hx*.93,.32),(hx*.93,h*.62),(hx*.55,h-.09),(-hx*.55,h-.09),(-hx*.93,h*.62)]
    k.profil('betonf' if i%3==1 else 'beton',b,(x,Y,z-hz*.90),(x,Y,z+hz*.90))
    for s in(-1,1):
        n=max(2,round(hz*2/.85))
        for j in range(n):
            u=z-hz*.9+hz*1.8*(j+.5)/n;w=hz*1.8/n-.03;k.boite(('ferc','gris','ferc')[j%3],x+s*hx*.955,Y+.32+(h*.60-.32)/2,u,.07,h*.60-.36,w,.012);[k.cyl('acier',(x+s*hx*.985,Y+q,u+t*w*.40),(x+s*(hx*.985+.02),Y+q,u+t*w*.40),.024,n=6) for q in(.46,h*.54) for t in(-1,1)]
            a=(x+s*hx*.95,Y+h*.62);c=(x+s*hx*.57,Y+h-.08);k.quad('ferc',*( [(a[0],a[1],u-w/2),(a[0],a[1],u+w/2),(c[0],c[1],u+w/2),(c[0],c[1],u-w/2)] if s<0 else [(a[0],a[1],u+w/2),(a[0],a[1],u-w/2),(c[0],c[1],u-w/2),(c[0],c[1],u+w/2)] ))
        k.boite('jauneu',x+s*hx*.995,Y+.50,z,.012,.20,hz*1.7,.002);[k.boite('noir',x+s*(hx*.995+.007),Y+.50,z-hz*.78+q*.42,.006,.20,.18,0) for q in range(int(hz*1.6/.42)+1)]
        for q in range(5): u,v=rg.uniform(-hz*.8,hz*.8),rg.uniform(.6,h*.55);k.cyl('fer',(x+s*(hx*.99),Y+v,z+u),(x+s*(hx*.99+.012),Y+v,z+u),rg.uniform(.03,.06),n=9)
    k.boite('ferc',x,Y+h-.05,z,hx*1.12,.08,hz*1.84,.02);[k.tuyau('acier',[(x-.12,Y+h-.02,z+t*hz*.6),(x-.10,Y+h+.10,z+t*hz*.6),(x+.10,Y+h+.10,z+t*hz*.6),(x+.12,Y+h-.02,z+t*hz*.6)],.02,7,.05,4) for t in(-1,1)]
    k.boite('blanc',x-hx*.995 if 0 else x-hx*1.0,Y+h*.46,z,.008,.34,.5,0)
def geometrie():
    k=K();rg=np.random.default_rng(1911);k.mob=[]
    k.boite('solf',(X0+X1)/2,Y-.12,ZC,X1-X0+1.4,.24,2*W+1,0)
    for x in np.arange(X0+3,X1,4.4): k.boite('joint',x,Y+.0015,ZC,.03,.003,2*W,0)
    for z in(-12.6,-8.4,-4.2,0,4.2,8.4,12.6): k.boite('joint',(X0+X1)/2,Y+.0015,ZC+z,X1-X0,.003,.03,0)
    for s in(-1,1): grillage(k,X0+1,X1-1,ZC+s*11.3-.3,ZC+s*11.3+.3,Y+.012,'caillebotisf');[k.boite('acier',(X0+X1)/2,Y+.008,ZC+s*11.3+t*.32,X1-X0-2,.014,.05,.002) for t in(-1,1)];k.boite('jauneu',(X0+X1)/2,Y+.003,ZC+s*2.6,X1-X0-2,.004,.12,0)
    for x,z,a,b in((313,-1.2,2.4,1.6),(326,2.0,3.2,1.8),(340,-3.,2.0,2.4),(319,10.,2.6,1.2)): flaque(k,x,ZC+z,a,b,rg,Y+.004)
    # ------- murs : voile banché, soubassement vert, blindages, niches de service
    for s in(-1,1):
        z=ZC+s*(W+.02);mur(k,'beton','z',z if s>0 else z-.6,.6,X0-.4,X1+.4,Y-.2,Y+HT+1.6,[],col=False);k.boite('vert',(X0+X1)/2,Y+.8,z-s*.02,X1-X0,1.6,.04,.01);k.boite('jauneu',(X0+X1)/2,Y+1.66,z-s*.02,X1-X0,.06,.05,.002)
        for h in(5.9,10.4,14.6): k.boite('joint',(X0+X1)/2,Y+h,z-s*.005,X1-X0,.05,.01,0)
        for x in np.arange(X0+2.7,X1,2.7): k.boite('joint',x,Y+10,z-s*.005,.04,17,.01,0);[k.cyl('fer',(x-.6,Y+h,z),(x-.6,Y+h,z-s*.01),.035,n=8) for h in(3.4,4.9,7.2,9.1,11.8,13.4,16)]
        for i,(a,b) in enumerate(zip(RIBS,RIBS[1:])):
            c=(a+b)/2;f=z-s*.02;k.boite('ferc',c,Y+4.0,f-s*.10,4.9,3.6,.20,.03);[k.boite('gris' if (i+j)%2 else 'ferc',c-1.62+j*1.62,Y+4.0,f-s*.23,1.5,3.2,.08,.02) for j in range(3)];[k.boite('fer',c-1.62+j*1.62,Y+2.8+q*.13,f-s*.28,1.1,.05,.03,.004) for j in range(3) for q in range(6)];[k.boite(('ambre','verts','roses')[(i+j)%3],c-1.62+j*1.62+.5,Y+5.3,f-s*.28,.10,.05,.02,.002) for j in range(3)]
            baie(k,'z',f-s*.1,c-2.2,c+2.2,Y+11.2,Y+15.6,4,3,'ferc','vitrailb' if i%2 else 'verref')
        conduite(k,[(X0+.2,Y+7.6,z-s*.55),(X1-.2,Y+7.6,z-s*.55)],.30,'gris',3.6,n=18);conduite(k,[(X0+.2,Y+6.9,z-s*.42),(X1-.2,Y+6.9,z-s*.42)],.14,'rouille',2.6,n=12);k.chemin('galva',(X0+.2,Y+8.5,z-s*.6),(X1-.2,Y+8.5,z-s*.6),.7,.1,[('cable',.05),('noir',.045),('bleu',.035),('cable',.05)])
        z0,z1=sorted((ZC+s*(W-1.1),ZC+s*(W-3.4)));grillage(k,X0+.3,X1-.3,z0,z1,Y+9.9);[k.ipe('ferc',(X0+.3,Y+9.73,ZC+s*q),(X1-.3,Y+9.73,ZC+s*q),.30,.14,.014) for q in(W-3.3,W-1.2)];garde_corps(k,[(X0+.4,Y+9.92,ZC+s*(W-3.35)),(X1-.4,Y+9.92,ZC+s*(W-3.35))],mat='jaune',pas=2.,col=False)
    # ------- six portiques de béton et de métal
    P=[(14.75,0),(14.35,7.6),(11.6,13.2),(7.1,17.2),(4.4,18.2)]
    for i,x in enumerate(RIBS):
        for s in(-1,1):
            for (a,h),(b,g_) in zip(P,P[1:]): k.profil('betonc',[(-.62,-.62),(.62,-.62),(.62,.62),(-.62,.62)],(x,Y+h,ZC+s*a),(x,Y+g_,ZC+s*b),haut=(1,0,0))
            k.boite('ferc',x,Y+.55,ZC+s*14.65,1.6,1.1,1.6,.04);k.boite('jauneu',x-.81,Y+.6,ZC+s*14.65,.012,.7,1.3,.002);k.boite('noir',x-.817,Y+.6,ZC+s*14.65,.008,.7,.3,0);[k.boite('ferc',x,Y+h,ZC+s*a,1.4,.22,1.45,.03) for a,h in((14.58,3.2),(14.45,5.8))];k.boite('chaud' if i%2 else 'froid',x-.66,Y+4.5,ZC+s*13.95,.05,1.5,.10,.004)
            k.profil('ferc',[(-.10,-.14),(.10,-.14),(.10,.14),(-.10,.14)],(x,Y+8.6,ZC+s*13.9),(x,Y+9.7,ZC+s*(W-3.3)))
        k.boite('betonc',x,Y+18.25,ZC,1.24,1.2,9.4,.05);k.boite('ferc',x,Y+17.55,ZC,.9,.22,8.4,.02)
    # ------- dalle haute, lanterneau, pont, gaines
    for s in(-1,1): k.boite('betonf',(X0+X1)/2,Y+HT+.7,ZC+s*9.8,X1-X0+1,.6,12.2,0)
    for a,b in zip(RIBS,RIBS[1:]):
        k.boite('verref',(a+b)/2,Y+HT+.95,ZC,b-a,.03,7.4,0);[k.ipe('ferc',(u,Y+HT+.75,ZC-3.8),(u,Y+HT+.75,ZC+3.8),.2,.1,.01) for u in np.linspace(a+.9,b-.9,4)];[k.ipe('ferc',(a,Y+HT+.7,ZC+v),(b,Y+HT+.7,ZC+v),.18,.1,.01) for v in(-2.4,0,2.4)]
    for s in(-1,1): k.gaine('galva',(X0+.5,Y+16.4,ZC+s*6.6),(X1-.5,Y+16.4,ZC+s*6.6),.52,1.4) ;k.ipe('jaune',(X0+.6,Y+15.2,ZC+s*9.3),(X1-.6,Y+15.2,ZC+s*9.3),.5,.26,.024)
    k.boite('jaune',322.4,Y+15.75,ZC,1.2,.7,19.2,.05);k.boite('vert',322.4,Y+16.3,ZC-3.2,1.6,.7,1.8,.06);k.boite('ordre',321.79,Y+15.75,ZC,.012,.34,4.,.002);k.cyl('cable',(322.4,Y+15.4,ZC-3.2),(322.4,Y+11.2,ZC-3.2),.03,n=6);k.boite('ferc',322.4,Y+11.0,ZC-3.2,.4,.55,.3,.05)
    # ------- pignons : avant-couloir côté pont, môle et tribune d'observation côté noyau
    def pignon(x0,x1,f,half,haut):
        k_=lambda a,b,h0,h1,m='beton':k.boite(m,(x0+x1)/2,(h0+h1)/2,(a+b)/2,x1-x0,h1-h0,b-a,0)
        for s in(-1,1): a,b=sorted((ZC+s*half,ZC+s*(W+.6)));k_(a,b,Y-.2,Y+HT+1.6)
        k_(ZC-half,ZC+half,Y+haut,Y+HT+1.6);x=x1 if f>0 else x0
        for s in(-1,1): k.boite('ferc',(x0+x1)/2,Y+haut/2,ZC+s*(half-.02),x1-x0+.5,haut,.44,.04);k.boite('jauneu',x+f*.255,Y+1.4,ZC+s*(half-.02),.012,2.8,.34,.002);[k.boite('noir',x+f*.263,Y+.4+j*.56,ZC+s*(half-.02),.008,.26,.34,0) for j in range(5)];k.boite('vert',x+f*.012,Y+.8,ZC+s*(half+W)/2,.03,1.6,W-half,.006)
        k.boite('ferc',(x0+x1)/2,Y+haut+.3,ZC,x1-x0+.5,.6,2*half+.5,.05)
    pignon(302.65,303.75,1,4.55,8.1);pignon(344.85,346.5,-1,4.15,PH+TV+.4)
    k.boite('ordre',303.98 if 0 else 304.02,Y+8.42,ZC,.02,.34,4.,.004);k.image('securite',(303.78,Y+12.3,ZC),(0,0,-5.2),(0,2.0,0),.55) if 0 else k.image('obeir',(303.79,Y+12.4,ZC),(0,0,-8.),(0,2.75,0),.5)
    for s in(-1,1):
        zz=ZC+s*9.9;x=344.85;k.boite('ferc',x-.6,Y+7.75,zz,1.2,.34,8.4,.04);k.boite('ferc',x-.6,Y+13.6,zz,1.3,.40,8.6,.04);[k.boite('ferc',x-1.1,Y+10.7,zz+u,.16,5.6,.16,.02) for u in(-4.1,-2.05,0,2.05,4.1)];k.boite('gris',x-1.1,Y+8.4,zz,.10,1.0,8.3,.02);[k.boite('verref',x-1.1,Y+11.1,zz+u,.02,4.2,1.9,0) for u in(-3.08,-1.03,1.03,3.08)];k.boite('noir',x-.05,Y+10.7,zz,.08,5.4,8.2,0)
        for u in(-3.,-1.,1.,3.): k.boite('gris',x-.45,Y+8.4,zz+u,.5,.95,1.4,.04);k.boite(('verts','ambre')[s>0],x-.72,Y+9.1,zz+u,.03,.34,.9,.004)
        for u in(-3.4,3.4): k.profil('ferc',[(-.12,-.16),(.12,-.16),(.12,.16),(-.12,.16)],(x-.05,Y+5.2,zz+u),(x-1.0,Y+7.6,zz+u))
        k.lum.append(('spot',(x-.5,Y+13.2,zz),(x-1.,Y+8.,zz),160,(.78,1.,.86) if s<0 else (1.,.78,.5),120,False))
    # ------- couverts, socles des défenses, câbles d'alimentation au sol
    for i,(x,dz,hx,hz,h) in enumerate(COUV): couvert(k,x,ZC+dz,hx,hz,h,i,rg)
    for x,dz in((315.7,-3.35),(319.75,4.75)): k.cyl('betonc',(x,Y,ZC+dz),(x,Y+.20,ZC+dz),.56,.50,n=32);k.cyl('ferc',(x,Y+.20,ZC+dz),(x,Y+.24,ZC+dz),.46,n=32)
    for R_ in([(344.6,6.,10.31),(342.6,.6,10.31),(342.6,.06,9.),(342.6,.06,6.85),(323.6,.06,6.85),(320.2,.06,5.1)],[(344.6,6.,-10.72),(341.1,.6,-10.72),(340.9,.06,-9.6),(340.9,.06,-11.2),(324.,.06,-9.0),(316.2,.06,-3.7)]):
        k.tuyau('cable',[(x,Y+h,ZC+z) for x,h,z in R_],.075,9,.4,5);k.tuyau('rouge',[(x,Y+h-.01,ZC+z+.17) for x,h,z in R_],.035,7,.4,5)
    # ------- armoires, caisses de munitions, projecteurs de chantier
    for x,s,m in((307.6,1,'gris'),(307.6,-1,'vert'),(323.4,1,'gris'),(331.4,-1,'gris'),(339.4,1,'vert')): armoire(k,x,ZC+s*14.2,math.pi if s>0 else 0,2.4,2.3,.7,m,Y)
    for x,z,n in((314.8,-13.6,3),(327.4,13.4,4),(338.9,-13.4,2)):
        for j in range(n): k.boite(('vert','gris')[j%2],x+(j%2)*1.25,Y+.36+.70*(j//2),ZC+z,1.15,.66,.8,.03,2,ry=rg.uniform(-.12,.12));k.boite('ferc',x+(j%2)*1.25,Y+.44+.70*(j//2),ZC+z-.41 if z>0 else ZC+z+.41,.22,.12,.03,.004)
    # ------- herse du noyau
    bandes(k,PX-.8,PX+.8,ZC-PD+.1,ZC+PD-.1,Y+.004,axe='x');M=('gris','ferc','jauneu','noir','ordre','roses','acier');piece(k,M,'herse');q=lambda m:m+'@herse';k.boite(q('ferc'),PX,Y+PH/2,ZC,.70,PH,2*PD-.1,.05)
    for j in range(6):
        for u in(-1,1): k.boite(q('gris' if j%2 else 'ferc'),PX-.38,Y+.56+j*1.09,ZC+u*2.05,.10,1.0,3.9,.05,2);[k.cyl(q('acier'),(PX-.42,Y+.56+j*1.09+v*.38,ZC+u*2.05+t*1.75),(PX-.46,Y+.56+j*1.09+v*.38,ZC+u*2.05+t*1.75),.045,n=8) for v in(-1,1) for t in(-1,1)]
    k.boite(q('ordre'),PX-.44,Y+3.8,ZC,.04,.9,5.2,.01);k.boite(q('roses'),PX-.45,Y+3.2,ZC,.04,.07,6.2,.006);k.boite(q('jauneu'),PX-.44,Y+.20,ZC,.02,.36,2*PD-.3,.002);[k.boite(q('noir'),PX-.452,Y+.20,ZC-PD+.5+i*.84,.008,.36,.4,0) for i in range(10)]
    k.boite('ferc',PX+.62,Y+PH+TV/2+.1,ZC,.14,TV+.6,2*PD,.01);[k.boite('fer',PX+.53,Y+PH+.5+j*1.05,ZC,.06,.10,2*PD-.2,.01) for j in range(8)]
    # ------- avant-couloir (depuis le pont) et vestibule du noyau
    for a,b,half,h in((292.2,302.65,4.46,7.9),(346.5,354.35,3.78,7.4)):
        k.boite('solf',(a+b)/2,Y-.1,ZC,b-a,.2,2*half+.6,0);k.boite('betonf',(a+b)/2,Y+h+.2,ZC,b-a,.4,2*half+1.2,0)
        for s in(-1,1): k.boite('beton',(a+b)/2,Y+h/2,ZC+s*(half+.3),b-a,h,.6,0);k.boite('vert',(a+b)/2,Y+.8,ZC+s*(half-.015),b-a,1.6,.03,.006);conduite(k,[(a+.1,Y+6.,ZC+s*(half-.4)),(b-.1,Y+6.,ZC+s*(half-.4))],.20,'gris',2.2,n=14);k.boite('jauneu',(a+b)/2,Y+.003,ZC+s*(half-.9),b-a,.004,.12,0)
        n=round((b-a)/2.6)
        for i in range(n):
            x=a+(b-a)*(i+.5)/n;k.boite('ferc',x,Y+h-.18,ZC,.34,.36,2*half,.02);[k.boite('ferc',x,Y+h/2,ZC+s*(half-.12),.34,h,.24,.02) for s in(-1,1)];reglette(k,x+.6,Y+h-.35,ZC,2.4,'z','froid' if a<300 else 'rosec',None);k.lum.append(('spot',(x+.6,Y+h-.5,ZC),(x+.6,Y,ZC),150,(.80,.90,1.) if a<300 else (1.,.52,.62),130,False))
    # ------- pupitres
    pupitre(k,dict(x=342.15,z=ZC+3.45,yaw=-math.pi/2),'gris','ordre',Y);pupitre(k,dict(x=351.35,z=ZC-1.6,yaw=-math.pi/2),'gris','ordre',Y)
    # ------- lampes
    for i,x in enumerate((307.9,315.6,323.6,331.6,339.6)):
        for s in(-1,1): suspension(k,x,Y+11.4,ZC+s*4.0,Y+17.4,'chaud' if (i+(s>0))%2 else 'froid',.46);k.lum.append(('spot',(x,Y+11.2,ZC+s*4.),(x+.4,Y,ZC+s*5.),620,(1.,.74,.48) if (i+(s>0))%2 else (.74,.87,1.),92,False));reglette(k,x,Y+9.55,ZC+s*(W-2.2),2.2,'x','froid',Y+9.75);k.lum.append(('spot',(x,Y+9.4,ZC+s*(W-2.2)),(x,Y,ZC+s*(W-3)),110,(.78,.88,1.),125,False))
    projo(k,(343.6,Y+7.2,ZC-5.6),(336,Y,ZC-2),260,(1.,.44,.50),'rouges' if 'rouges' in k.T else 'chaud',86)
    return fin(k,'hall')
def observateurs(): return [(x,y,ZC+z) for x in(305.2,308.2,314,320,326,330.8,335,341) for z in(-12.6,-9.6,-2.2,1.8,8.6,12.4) for y in(Y+1.7,Y+.6)]+[(x,Y+1.7,ZC+z) for x in(286,293,297.5,301.5,347.4,350.4,353.6) for z in(-2.6,2.6)]
def lumieres(g):
    g['nuit'](.08,(.55,.62,1.));allume(g,'hall');g['surface']((323.6,Y+HT+2.2,ZC),(323.6,Y,ZC),1500,(.62,.74,1.),36,7)
