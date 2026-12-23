# La Remontée : rampe de béton, puits rocheux et monte-charge des Archives
from zones.commun import *
CENTRE=(0,3.6,361);DMAX=60;SALE=1.05;EXPO=7.;MOUILLE=.3
def geometrie():
    k=K();rg=np.random.default_rng(75);S=lambda z:H(0,z);k.mob=[]
    for a,b in((352.2,356),(356,366),(366,371.8)): k.quad('sol' if a!=356 else 'beton',(-5.6,S(b),b),(5.6,S(b),b),(5.6,S(a),a),(-5.6,S(a),a))
    for z in np.arange(356.5,366,.62): k.boite('betonf',0,S(z)+.004,z,8.6,.012,.07,.003,rx=-math.atan(.4))
    mur(k,'beton','z',352.2,.5,-6,6,-.5,6.4,[(-3.02,3.02,0,4.9)]);porte(k,6,1)
    # galerie bétonnée jusqu'à mi-rampe, puis la roche et le puits
    for s in(-1,1):
        mur(k,'beton','x',5.35 if s>0 else -5.85,.5,352.2,360.4,-.5,6.4);k.boite('enduitv',s*5.33,1.1,356.2,.05,3.2,8.0,.01)
        for z in(354.4,357.4,360.2): k.boite('betonc',s*5.12,3.2+.2,z,.5,6.8,.6,.03);k.solide(s*5.12,z,.5,.6,6.6,0,'concrete')
    k.quad('betonf',(-5.6,6.4,352.4),(5.6,6.4,352.4),(5.6,6.4,360.4),(-5.6,6.4,360.4));[k.boite('beton',0,6.15,z,10.6,.5,.45,.02) for z in(354.4,357.4,360.2)]
    P=[(-5.75,1.2),(-5.95,3),(-6.1,5),(-6.0,7.5),(-5.6,10),(-5.4,14),(-5.3,19)];Q=[(-x,y) for x,y in P[::-1]]
    Zr=np.arange(360.2,372.6,.62)
    for s in(-1,1): g=np.array([[(s*np.interp(y,[p[1] for p in P],[-p[0] for p in P]),y,z) for z in Zr] for y in np.arange(.4,20,.62)]);rocher(k,'roche',g if s<0 else g[::-1],.62,lambda p,s=s:np.array([s*1.,0,0]),1.3,1.,81.)
    g=np.array([[(x,y,372.05) for x in np.arange(-6.4,6.5,.62)] for y in np.arange(.4,20,.62)]);rocher(k,'rochef',g,.6,lambda p:np.array([0,0,1.]),1.3,1.,91.)
    k.boite('beton',0,12.6,360.15,13,12.6,.5,.03);k.boite('ombre',0,19.8,366.4,13.4,.2,13,0)
    # monte-charge : pylône à treillis, cabine grillagée, contrepoids, vantaux coulissants
    y=4.;x0=2.35;za,zb=367.35,371.55
    for x in(-x0,x0):
        for z in(za,zb): k.profil('ferc',[(-.1,-.1),(.1,-.1),(.1,.1),(-.1,.1)],(x,y,z),(x,19.6,z));k.boite('betonc',x,y+.12,z,.5,.24,.5,.02);k.solide(x,z,.24,.24,9,y,'metal')
    for h in np.arange(y+3.3,19,2.7):
        for z in(za,zb): k.boite('ferc',0,h,z,2*x0,.16,.12,.01)
        for x in(-x0,x0): k.boite('ferc',x,h,(za+zb)/2,.12,.16,zb-za,.01);k.profil('fer',[(-.04,-.04),(.04,-.04),(.04,.04),(-.04,.04)],(x,h,za),(x,h+2.7,zb))
    k.entre('larmee',(-2.1,y-.12,za+.06),(2.1,y+.012,zb-.05),.006);k.boite('jauneu',0,y+.016,za+.16,4.2,.008,.16,0)
    for x in(-2.12,2.12): k.quad('caillebotis',(x,y,za+.1),(x,y,zb-.1),(x,y+2.7,zb-.1),(x,y+2.7,za+.1));k.U[-1][:]=np.array([[(p[2]/.264,p[1]/.264) for p in t] for t in k.P[-1]]);k.solide(x,(za+zb)/2,.06,zb-za,2.8,y,'metal');[k.boite('jaune',x,y+h,(za+zb)/2,.07,.08,zb-za-.1,.01) for h in(.05,1.1,2.72)]
    k.quad('caillebotis',(-2.1,y,zb-.08),(2.1,y,zb-.08),(2.1,y+2.7,zb-.08),(-2.1,y+2.7,zb-.08));k.U[-1][:]=np.array([[(p[0]/.264,p[1]/.264) for p in t] for t in k.P[-1]]);k.solide(0,zb-.08,4.2,.08,2.8,y,'metal');[k.boite('jaune',0,y+h,zb-.08,4.2,.08,.08,.01) for h in(.05,1.1,2.72)]
    k.boite('gris',0,y+2.86,(za+zb)/2,4.4,.18,zb-za,.02);k.boite('froid',0,y+2.755,(za+zb)/2,1.6,.02,.3,0);k.boite('gris',1.86,y+1.3,zb-.5,.12,.5,.34,.02);k.cyl('verts',(1.79,y+1.42,zb-.5),(1.77,y+1.42,zb-.5),.035,n=14)
    for q in(-.5,.5): k.cyl('acier',(q,y+2.9,(za+zb)/2),(q,19.6,(za+zb)/2),.022,n=6,bouts=False)
    k.boite('jaune',0,y+3.25,(za+zb)/2,2.6,.26,.3,.02);k.boite('fonte',0,y+9.5,zb+.0,1.6,2.4,.3,.03)
    for n,s in(('grilleG',-1),('grilleD',1)):
        piece(k,('jaune','ferc','acier'),n);q=lambda m,n=n:m+'@'+n;k.mob.append(dict(n=n,x=s,z=za))
        for u in(0,1.0,2.02): k.boite(q('jaune'),s*(.05+u),y+1.35,za-.10,.07,2.66,.06,.008)
        for h in(.06,1.1,2.66): k.boite(q('jaune'),s*1.06,y+h,za-.10,2.1,.08,.06,.008)
        for u in np.arange(.2,2.0,.2): k.boite(q('ferc'),s*u,y+1.35,za-.10,.018,2.6,.018,0)
        for h in np.arange(.35,2.6,.35): k.boite(q('ferc'),s*1.05,y+h,za-.10,2.0,.016,.016,0)
        k.boite(q('acier'),s*.16,y+1.2,za-.16,.05,.34,.05,.01)
    # garde-corps, poste d'appel, équipements
    [garde_corps(k,[(s*2.5,4,367.2),(s*4.7,4,367.2)]) for s in(-1,1)];pupitre(k,PUP[14],y=4.);k.boite('ordre',0,y+3.75,za-.22,3.6,.72,.05,.012);k.image('archives',(1.5,y+3.42,za-.25),(-3.0,0,0),(0,.66,0),.34)
    None;caissep(k,-3.7,354.8,1.5,1.05,1.1,.15);caissep(k,3.9,355.2,1.3,.9,1.,-.1,'vert');fut(k,-4.4,4.,366.4,'rouille');fut(k,-3.75,4.,366.7,'bleu')
    None;conduite(k,[(-4.7,5.4,352.8),(-4.7,5.4,360.0)],.11,'vert',2.6);k.chemin('galva',(4.6,5.5,352.8),(4.6,5.5,360.0),.35,.07,[('cable',.024),('noir',.02),('rouge',.012)],6.4)
    B=[(s*(5.0+rg.uniform(-.1,.3)),S(z)-.1,z,rg.uniform(.25,.55)) for z in np.arange(361,371,.9) for s in(-1,1)];rochers(k,'rochec',B,rg)
    # lumière : veilleuses, puis le jour froid qui tombe du puits
    for s,z,on in((-1,355.6,1),(1,358.8,1)):
        reglette(k,s*2.4,5.75,z,1.6,'z','froidb' if on else 'papier',6.4);k.lum.append(('spot',(s*2.4,5.6,z),(s*2.0,S(z),z),46,(.84,.92,1),124,False))
    k.lum.append(('spot',(0,19.2,369.4),(0,4,366.6),900,(.62,.78,1),40,False));k.lum.append(('spot',(0,y+2.7,369.4),(0,y,369.4),22,(.86,.93,1),130,False));applique(k,-2.95,5.3,352.78,(0,0,1),'rouges',.10);applique(k,2.95,5.3,352.78,(0,0,1),'rouges',.10)
    flaque(k,-1.6,354.2,1.2,.6,rg,.005,.3);flaque(k,1.4,366.6,1.0,.4,rg,4.005,.1)
    return fin(k,'sortie')
def observateurs(): return grilleobs(-4.4,4.4,353.2,367,5,12,(.9,1.75))+grilleobs(-1.5,1.5,368,371,3,3,(1.75,))
def lumieres(g): g['nuit'](.0);allume(g,'sortie')
