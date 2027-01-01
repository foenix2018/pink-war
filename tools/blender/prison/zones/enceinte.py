# la prison vue du dehors : route de la frontière, socle, façade, ailes de détention, miradors, toit technique
from zones.prison import *
from zones.falaise import LUNE,soleil
PLAN=(.10,1.0);CENTRE=(0.,9.6,118.);DMAX=70;SALE=.75;MOUILLE=.12;EXPO=2.6;COUPE=1.2;POSE=0;KVU=2
def loin(c): return (np.abs(c[:,0])>15)|(c[:,1]>17)
def grille_b(k,F,u,h,w,H,d=.10,n=4,m='rou'):
    for i in range(n): F.cyl(m,(u-w/2+w*(i+.5)/n,h-H/2-.03,d),(u-w/2+w*(i+.5)/n,h+H/2+.03,d),.016,6)
def meurtriere(k,F,u,h,w,H,lum_=None,barre=True,prof=.34):
    """fenêtre de cellule : ébrasement de béton, châssis, barreaux, appui qui coule"""
    F.e('noir' if lum_ is None else lum_,u-w/2,u+w/2,h-H/2,h+H/2,-prof,-prof+.02,0)
    for a,b in((-w/2-.14,-w/2),(w/2,w/2+.14)): F.e('bprisons',u+a,u+b,h-H/2-.1,h+H/2+.12,-prof,.05,.02)
    F.e('bprisons',u-w/2-.14,u+w/2+.14,h+H/2,h+H/2+.16,-prof,.09,.02);F.e('bprisons',u-w/2-.18,u+w/2+.18,h-H/2-.14,h-H/2,-prof,.13,.02)
    if barre: grille_b(k,F,u,h,w,H,-.06,3)
def mur_baies(k,F,a,b,h0,rangs,pas,w,H,rg,m='bprison',ep=.36,allumees=.14,niveau=3.3,tete=1.1,pil=True):
    """aile de détention : trumeaux pleins entre les baies, bandeaux, contreforts, descentes d'eau"""
    n=max(1,int(round((b-a)/pas)));p=(b-a)/n;top=h0+rangs*niveau+tete
    F.e(m,a,b,h0-.6,h0+.9,-ep,0,.03);F.e('bprisons',a-.05,b+.05,h0-.6,h0+.55,-.1,.16,.04)
    for r in range(rangs):
        y=h0+.9+r*niveau;c=y+.55+H/2;F.e(m,a,b,c+H/2+.16,y+niveau,-ep,0,.02);F.e(m,a,b,y,c-H/2-.14,-ep,0,.02);F.e('bprisons',a,b,y+niveau-.16,y+niveau,0,.07,.02)
        for i in range(n+1): F.e(m,max(a,a+i*p-(p-w)/2+.14),min(b,a+i*p+(p-w)/2-.14),c-H/2-.15,c+H/2+.17,-ep,-.002,.01)
        for i in range(n):
            u=a+(i+.5)*p;q=rg.random();meurtriere(k,F,u,c,w,H,'fenj' if q<allumees else 'fenb' if q<allumees*1.7 else None)
            if rg.random()<.30: F.img(('coul-r','coul-n','coul-r2')[int(rg.integers(3))],u+rg.uniform(-.1,.1),c-H/2-1.05,w*2.0,1.8,d=.008,alpha=True)
    F.e(m,a,b,h0+.9+rangs*niveau,top,-ep,.10,.03);F.e('bprisons',a-.06,b+.06,top,top+.16,-ep-.05,.20,.03)
    if pil:
        for i in range(0,n+1,2): u=min(b-.28,max(a+.28,a+i*p));F.e(m,u-.26,u+.26,h0-.6,top-.5,0,.34,.05);F.e(m,u-.30,u+.30,h0-.6,h0+2.2,0,.50,.06)
        for i in range(1,n,4): u=a+i*p;F.cyl('rou',(u,h0,.12),(u,top-.1,.12),.055,9);[F.e('rouf',u-.09,u+.09,h0+q,h0+q+.05,0,.19,.004) for q in np.arange(1.,top-h0-.4,2.2)]
    return top
def barbele(k,a,b,r=.26,m='acpc',pas=.30):
    """rouleau de barbelé posé en tête de mur"""
    a,b=np.array(a,float),np.array(b,float);d=b-a;L=np.linalg.norm(d);d/=L;u=np.cross(d,[0,1,0]);n=int(L/pas*7);t=np.arange(n+1)/7*2*np.pi;k.tuyau(m,[tuple(a+d*(L*i/n)+u*r*float(np.cos(q))+np.array([0,r+r*float(np.sin(q)),0])) for i,q in enumerate(t)],.0075,3,.01,1)
def mirador(k,x,z,h,ry,rg):
    """tour de guet : fût évasé, cabine vitrée en porte-à-faux, projecteur, échelle"""
    R=repere(x,0,z,ry);B=lambda m,u,y,v,w,H,d,b=.02,rx=0:k.boite(m,*R(u,y,v),w,H,d,b,ry=ry,rx=rx)
    for i in range(int(h/2.4)+1): y=min(h-1.2,1.2+i*2.4);B('bprison',0,y,0,2.5-.02*i,2.38,2.5-.02*i,.03)
    B('bprisons',0,.3,0,3.1,1.4,3.1,.08);[B('bprisons',0,h-.45+i*.16,0,2.7+.36*i,.17,2.7+.36*i,.02) for i in range(4)]
    B('bprisonc',0,h+.26,0,4.0,.16,4.0,.03)
    for s in(-1,1):
        for u,v,w,d in((0,s*1.72,3.5,.12),(s*1.72,0,.12,3.5)): B('acps',u,h+.80,v,w,.92,d,.01);B('vitrep' if 'vitrep' in k.T else 'noir',u*.99,h+1.72,v*.99,w-.1,.92,.03 if d<w else d-.1,0) if d<w else B('noir',u*.99,h+1.72,v*.99,.03,.92,d-.1,0);B('acps',u,h+2.24,v,w,.14,d,.008)
    for a in(-1,1):
        for b in(-1,1): B('acps',a*1.72,h+1.3,b*1.72,.13,2.0,.13,.008)
    B('acp',0,h+2.44,0,4.5,.16,4.5,.03);B('acps',0,h+2.58,0,3.6,.14,3.6,.03);k.cyl('acps',R(.9,h+2.6,-.9),R(.9,h+5.4,-.9),.035,.014,n=7);k.cyl('lampr',R(.9,h+5.4,-.9),R(.9,h+5.5,-.9),.05,n=9)
    k.cyl('acps',R(0,h+2.6,1.3),R(0,h+2.95,1.3),.09,n=12);p=np.array(R(0,h+3.2,1.35));q=np.array(R(0,h+2.75,2.05));k.cyl('acp',tuple(p),tuple(q),.34,.42,n=20,ch=.02);e=(q-p)/np.linalg.norm(q-p);k.cyl('lampf',tuple(q+e*.005),tuple(q+e*.02),.37,n=20)
    for v in np.arange(.5,h,.34): k.cyl('rou',R(-.20,v,-1.42),R(.20,v,-1.42),.013,n=5)
    for s in(-1,1): k.cyl('rou',R(s*.22,.2,-1.42),R(s*.22,h,-1.42),.02,n=6)
def echelle(k,x,z0,y0,y1,rg,dz=.0):
    """échelle de service, montants plats, pattes scellées"""
    for s in(-1,1): k.boite('rou',x+s*.25,(y0+y1)/2+.12,z0,.014,y1-y0+.24,.065,.003)
    for y in np.arange(y0+.22,y1+.1,.30): k.cyl('rou',(x-.25,y,z0),(x+.25,y,z0),.014,n=8)
    for y in np.arange(y0+.6,y1,1.15): [k.boite('rouf',x+s*.25,y,z0-.14,.05,.05,.28,.006) for s in(-1,1)]
def frontiere(k,rg):
    """route du littoral : dalles fendues, éboulis, bornes basses, garde-corps de béton"""
    dallage(k,('bdalle','bdalle'),[(-7.6,7.6,128.,152.2)],4.0,.02,.008);rochers(k,'galet',[(float(rg.uniform(-4.6,4.6)*rg.choice([1,1,.5])),.0,float(rg.uniform(129.5,151.5)),float(rg.uniform(.02,.07))) for _ in range(150)],rg)
    import json
    for b in json.load(open('/home/user/pink-war/dist/assets/prison/prison-v93-collisions.json'))['static']:
        if b['name']=='frontier_rocks': rochers(k,'blocf',[(b['x'],-.10,b['z'],max(.55,b['height']*.60)),(b['x']-np.sign(b['x'])*.42,-.05,b['z']+.55,.34),(b['x']+.3,-.05,b['z']-.5,.42)],rg)
        if b['name']=='ground_beacon': x,z=b['x'],b['z'];k.cyl('bprisons',(x,0,z),(x,.62,z),.235,.20,n=16,ch=.02);k.cyl('acps',(x,.62,z),(x,.80,z),.17,n=16,ch=.012);s=-np.sign(x);k.boite('lampa' if int(z)%8 else 'noir',x+s*.155,.70,z,.04,.07,.20,.004);(lum((x+s*.45,.66,z),9,CH,r=.06) if int(z)%8 else None)
    for s in(-1,1):
        for i in range(8): z=129.5+3*i;k.profil('bprisons',[(-.17,0),(.17,0),(.11,.94),(-.11,.94)],(s*7.41,0,z-1.47),(s*7.41,0,z+1.47))
    for a,b in((-7.6,-3.4),(3.4,7.6)): k.profil('bprisons',[(-.11,0),(.11,0),(.09,1.24),(-.09,1.24)],(a,0,152.1),(b,0,152.1))
    k.boite('bprisons',0,.02,152.0,6.8,.10,.34,.03)
    # ancienne guérite de contrôle et barrière levée, rouillées
    pose(k,'electrical-cabinet',6.1,0,127.2,ry=0) if 0 else None
def socle(k,rg):
    """socle fortifié et palier à 3,55 m, façade haute, ancrages"""
    F=Face(k,'x',128.1,1)
    for a,b in((-8,-4.9),(-4.9,-1.6),(-1.6,1.6),(1.6,4.9),(4.9,8)):
        F.e('bprison',a+.012,b-.012,-.3,3.30,-.5,0,.03);F.cyl('noir',(a+.5,2.6,-.01),(a+.5,2.6,.004),.03,8);F.cyl('noir',(b-.5,2.6,-.01),(b-.5,2.6,.004),.03,8);F.cyl('noir',(a+.5,.8,-.01),(a+.5,.8,.004),.03,8);F.cyl('noir',(b-.5,.8,-.01),(b-.5,.8,.004),.03,8)
    F.e('bprisons',-8.1,8.1,3.28,3.55,-.7,.06,.03);F.e('bprisons',-8.05,8.05,-.3,.42,0,.10,.05);coulures(F,[(-6.4,3.3,1.2,2.6,'n'),(-3.2,3.3,1.5,2.2,'s'),(-2.2,2.6,.6,1.7,'r'),(1.35,3.3,.9,2.9,'r'),(3.4,3.3,1.5,2.4,'n'),(6.3,3.3,1.3,2.8,'s')],rg,.008)
    dallage(k,('bdalle','bdalle'),[(-8,8,122.2,128.08)],2.9,.014,.006,y=3.55)
    for s in(-1,1): k.boite('bprison',s*6.2,4.3,127.9,3.5,1.5,.32,.04);k.boite('bprisons',s*6.2,5.1,127.9,3.7,.12,.46,.03);barbele(k,(s*4.5,5.1,127.9),(s*7.9,5.1,127.9))
    for s in(-1,1): gardecorps(k,[(s*1.34,127.94),(s*4.28,127.94),(s*4.28,122.3)],3.55,1.08,'rou',1.3)
    echelle(k,0,128.42,0,3.62,rg);echelle(k,0,122.58,3.55,8.06,rg)
    G=Face(k,'x',122.33,1)
    for a,b in((-7.1,-3.6),(-3.6,0),(0,3.6),(3.6,7.1)):
        G.e('bprison',a+.012,b-.012,3.4,7.72,-.34,0,.03);[G.cyl('noir',(u,h,-.01),(u,h,.004),.03,8) for u in(a+.5,b-.5) for h in(4.5,6.9)]
    G.e('bprisons',-7.15,7.15,7.70,8.02,-.4,.07,.03)
    # porte condamnée du palier : tôle soudée, scellés
    G.e('acps',-3.95,-2.55,3.55,5.85,0,.06,.01);G.e('tolep',-3.85,-2.65,3.62,5.75,.06,.085,.006);[G.e('rouf',-4.0,-2.5,h,h+.09,.085,.10,.004) for h in(4.1,5.2)];G.img('coul-r',-3.2,4.75,1.2,2.,d=.102,alpha=True);coulures(G,[(-5.6,7.7,1.3,2.9,'n'),(1.35,7.7,.8,3.4,'r'),(-.6,7.7,1.,2.4,'s'),(3.,5.1,.7,1.5,'r'),(5.1,5.1,.7,1.3,'q'),(6.2,7.7,1.1,3.,'n')],rg,.008)
    for u in(3.0,5.1): meurtriere(k,G,u,5.7,.5,1.1,None,True,.28) if 0 else G.e('noir',u-.3,u+.3,5.2,6.3,0,.004,0) or grille_b(k,G,u,5.75,.6,1.1,.05,4) or G.e('bprisons',u-.45,u+.45,6.3,6.44,0,.14,.02) or G.e('bprisons',u-.45,u+.45,5.06,5.2,0,.16,.02)
    hublot(k,-1.25,6.6,122.34,(0,0,1),30);hublot(k,-2.2,2.75,128.11,(0,0,1),26);G.coffret if 0 else None
    for y,z in((4.35,128.05),(8.75,122.05)):
        w=np.arange(17)*np.pi/8;k.boite('rou',1.35,y-.34,z-.0,.44,.07,.30,.01);k.boite('acps',1.35,y-.20,z,.07,.30,.10,.01);k.tuyau('peintj',[(1.35+.15*float(np.cos(t)),y+.12+.15*float(np.sin(t)),z) for t in w],.026,9,.02,1)
        [k.boite('rou',1.35+s*.18,y-.55 if y<5 else y-.5,z-.05,.05,.40,.08,.006) for s in(-1,1)];k.cyl('lampa',(1.62,y-.30,z+.05),(1.62,y-.20,z+.05),.045,n=10);lum((1.62,y,z+.35),10,(1.,.68,.36),r=.06)
def cta(k,x,z,w,d,h,rg,ry=0.):
    """centrale de traitement d'air sur longrines : panneaux, ventelles, ventilateurs, gaine"""
    for s in(-1,1): k.ipe('rou',(x+s*w*.36,8.09,z-d/2),(x+s*w*.36,8.09,z+d/2),.18,.12,.012)
    k.boite('tolep',x,8.18+(h-.2)/2,z,w,h-.22,d,.02);n=3
    for i in range(n): u=x-w/2+w*(i+.5)/n;[k.boite('galv',u,8.2+(h-.22)*.52,z+s*(d/2+.012),w/n-.06,h-.42,.022,.006) for s in(-1,1)]
    for s in(-1,1):
        for j in range(8): k.boite('acps',x+s*(w/2+.02),8.40+j*.13,z,.05,.02,d-.24,.002,rz=s*.5)
        k.boite('acp',x+s*(w/2+.005),8.16+(h-.22)*.5,z,.02,h-.45,d-.16,.004)
    for s in(-1,1): k.cyl('acps',(x+s*w*.24,8+h-.03,z),(x+s*w*.24,8+h+.10,z),.44,n=26,bouts=False);k.cyl('noir',(x+s*w*.24,8+h-.02,z),(x+s*w*.24,8+h+.0,z),.43,n=26);[k.boite('acpc',x+s*w*.24,8+h+.04,z,.84,.012,.13,.002,ry=a,rx=.3) for a in(0,1.05,2.1)];[k.tuyau('acps',[(x+s*w*.24+r*float(np.cos(t)),8+h+.11,z+r*float(np.sin(t))) for t in np.linspace(0,2*np.pi,17)],.006,4,.01,1) for r in(.14,.28,.42)]
def toit(k,rg):
    k.boite('toit',0,7.9,117.,14.2,.22,10.4,.01);rochers(k,'galet',[(float(rg.uniform(-6.5,6.5)),8.0,float(rg.uniform(112.6,121.6)),float(rg.uniform(.012,.03))) for _ in range(160)],rg)
    for s in(-1,1):
        for i in range(4): z=113.3+2.5*i;k.boite('bprison',s*6.91,8.45,z,.32,.92,2.47,.03);k.boite('bprisons',s*6.91,8.93,z,.42,.07,2.49,.015)
        barbele(k,(s*6.91,8.95,112.2),(s*6.91,8.95,121.9))
    for a,b in((-7.1,-1.45),(1.45,7.1)): k.boite('bprison',(a+b)/2,8.45,122.08,b-a,.94,.24,.03);k.boite('bprisons',(a+b)/2,8.94,122.08,b-a+.04,.07,.34,.015)
    cta(k,-4.75,119.,2.6,2.1,1.62,rg);cta(k,4.9,117.,2.6,2.1,1.62,rg);cta(k,-4.8,114.,2.6,2.1,1.62,rg)
    gaine8(k,(-4.75,8.5,117.9),(-4.75,8.5,115.1),.7,.5) ;k.boite('peintg',4.1,8.30,119.55,.56,.56,.42,.02);k.boite('acps',4.1,8.60,119.55,.60,.05,.46,.01);k.boite('peintg',-4.05,8.30,116.1,.56,.56,.42,.02);k.boite('acps',-4.05,8.60,116.1,.60,.05,.46,.01)
    k.tuyau('cablen',[(3.6,8.03,119.5),(1.9,8.03,119.),(1.7,8.03,115.),(2.6,8.03,112.5)],.022,6,.4,4);k.tuyau('rou',[(6.4,8.05,121.),(6.4,8.12,113.),(6.4,10.2,112.5)],.05,8,.2,4)
    F=Face(k,'x',112.22,1)     # édicule de la gaine, et au-dessus le bloc de surveillance
    for a,b in((-7.1,-5.0),(-5.0,-1.27),(1.27,5.0),(5.0,7.1)): F.e('bprison',a+.01,b-.01,7.9,11.4,-.44,0,.03)
    F.e('bprison',-1.27,1.27,9.93,11.4,-.44,0,.02);F.e('bprisons',-7.2,7.2,11.38,11.62,-.6,.16,.03);F.e('acps',-1.33,-1.15,8,9.93,-.3,.03,.01);F.e('acps',1.15,1.33,8,9.93,-.3,.03,.01);F.e('acps',-1.33,1.33,9.29,9.42,-.3,.03,.01);F.e('tolep',-1.15,1.15,9.42,9.88,-.06,.01,.008);[F.e('acps',-1.05,1.05,9.47+j*.09,9.50+j*.09,0,.03,.002) for j in range(4)]
    coulures(F,[(-6.,11.4,1.2,2.8,'n'),(-3.2,11.4,1.3,2.3,'s'),(3.6,11.4,1.2,2.6,'n'),(6.5,11.4,.7,3.,'r')],rg,.008);hublot(k,-1.9,10.35,112.24,(0,0,1),26);cables(F,-6.6,-1.6,10.9,rg,.2,4,.16);F.cyl('rou',(6.5,8,.12),(6.5,11.4,.12),.06,9)
    # boîtier où la sphère se branche
    voyant_boite(k,1.44,9.10,112.30,(0,0,1),'ind-vent',.30,.38)
    G=Face(k,'x',104.1+7.6,1);k.boite('bprison',0,12.3,108.,14.4,1.5,7.4,.05);k.boite('bprisons',0,13.1,108.,14.8,.2,7.8,.04)
    k.cyl('acps',(3.6,13.1,109.),(3.6,19.4,109.),.07,.035,n=9);[k.cyl('acps',(3.6-.7+.1*i,15+1.1*i,109.),(3.6+.7-.1*i,15+1.1*i,109.),.014,n=5) for i in range(4)];k.cyl('lampr',(3.6,19.4,109.),(3.6,19.5,109.),.06,n=9);parabole(k,-3.8,13.2,109.,ry=.6,site=.5,R=1.1,f=.8,n=28)
def ailes(k,rg):
    """ailes de détention, de part et d'autre : cinq niveaux de cellules, pignons, courette"""
    for s in(-1,1):
        x0,x1=(-44.,-9.2) if s<0 else (9.2,44.);F=Face(k,'x',121.,1);t=mur_baies(k,F,x0,x1,0.,5,2.9,.50,1.15,rg,allumees=.12)
        k.boite('bprison',(x0+x1)/2,t/2,112.,x1-x0-.1,t-.1,17.2,.05);k.boite('bprisons',(x0+x1)/2,t+.30,112.,x1-x0+.4,.3,18.2,.05)
        P=Face(k,'z',s*9.2,-s);mur_baies(k,P,103.6,120.6,0.,5,2.9,.50,1.15,rg,allumees=.20,pil=False)
        # aile avancée vers la mer
        a,b=(-44.,-24.) if s<0 else (24.,44.);Q=Face(k,'x',143.,1);t2=mur_baies(k,Q,a,b,0.,4,2.9,.50,1.15,rg,allumees=.16);R_=Face(k,'z',b if s<0 else a,-s*1.);mur_baies(k,R_,121.4,142.6,0.,4,2.9,.50,1.15,rg,allumees=.16);k.boite('bprison',(a+b)/2,t2/2,132.,b-a-.1,t2-.1,21.6,.05);k.boite('bprisons',(a+b)/2,t2+.25,132.,b-a+.4,.26,22.6,.05)
        # mur d'enceinte entre la route et l'aile
        for i in range(3): x=s*(10.4+4.5*i);k.boite('bprison',x,2.1,150.6,4.46,4.6,.42,.04);k.boite('bprisons',x,4.45,150.6,4.6,.14,.60,.03)
        barbele(k,(s*8.3,4.5,150.6),(s*23.8,4.5,150.6));k.boite('bprison',s*8.2,2.1,139.4,.42,4.6,22.6,.04);k.boite('bprisons',s*8.2,4.45,139.4,.60,.14,22.7,.03);barbele(k,(s*8.2,4.5,128.4),(s*8.2,4.5,150.4))
        for z in(133.,140.,147.): hublot(k,s*7.98,3.6,z,(-s,0,0),22 if z!=140 else 30,FD if z==140 else CH,'lampf' if z==140 else 'lampc')
        k.boite('bdalle',s*16.,-.2,136.5,15.8,.3,28.,.02)
    mirador(k,-15.6,145.6,10.4,.0,rg);mirador(k,15.9,145.2,10.4,.0,rg);mirador(k,-13.2,106.,19.6,.3,rg);mirador(k,34.,149.,9.,.2,rg)
    lum((-15.6,13.0,149.2),900,FD,38,(-3.,-6.,186.),r=.3);lum((15.9,13.0,148.8),900,FD,34,(4.,0.,138.),r=.3);lum((-12.6,22.4,109.6),700,FD,40,(1.5,8.,117.),r=.3)
def geometrie():
    k=debutp();rg=np.random.default_rng(1402);frontiere(k,rg);socle(k,rg);toit(k,rg);ailes(k,rg);geometrie.lum=list(LUM);return k.fin()
def observateurs(): return [(x,h,z) for x in(-3.5,0,3.5) for z in(129.5,134,140,146,151) for h in(1.1,2.6)]+[(x,y,z) for x in(-3.5,0,3.5) for z in(123.4,127.) for y in(4.7,6.2)]+[(x,y,z) for x in(-5.8,-2.,0,2.,5.8) for z in(112.9,115.3,118.,121.) for y in(9.,10.8)]+[(-8,-26.3,224),(3,-24.7,207),(9,-17.3,195),(-5,-15.5,186),(-3,-6.3,171),(0,-4.5,162.6),(0,-2.7,160),(0,2,149)]
def contexte():
    import zones.falaise as f
    return f.geometrie()
def lumieres(g): g['nuit'](.16,(.40,.46,.74));soleil(g);lampes8(g,geometrie.lum)
