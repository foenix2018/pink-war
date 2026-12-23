from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.abri import *
# Dortoir collectif, sanitaires, casiers et accès aux logements du refuge (niveau -4,60)
CENTRE=(-8,-2.9,4);DMAX=22;SALE=.55;MOUILLE=.0;EXPO=3.0;COUPE=.7
Y=-4.60;H=-.72;X0=-12.61;X1=-3.59
def cadreporte(k,x,z,l,axe,h=2.65,ep=.30):
    """huisserie d'acier et filet lumineux d'un passage"""
    b=lambda m,u,y,w,hh,d,r=.006:k.boite(m,x+(u if axe=='x' else 0),Y+y,z+(0 if axe=='x' else u),w if axe=='x' else d,hh,d if axe=='x' else w,r)
    for e in(-1,1): b('acierb',e*(l/2-.004),h/2,.06,h,ep)
    b('acierb',0,h+.03,l+.1,.07,ep);b('acierc',0,.003,l,.008,ep,.001)
    for e in(-1,1): k.boite('led',x+(0 if axe=='x' else e*(ep/2+.004)),Y+h-.012,z+(e*(ep/2+.004) if axe=='x' else 0),l-.2 if axe=='x' else .006,.014,.006 if axe=='x' else l-.2,0)
def superpose(k,x,z,rg,c1,c2,rid,i):
    """lits superposés : montants tubulaires, sommiers, matelas, couvertures, rideau de couchette, échelle, liseuses"""
    r=R(k,x,Y,z,0);w,L,h=1.02,2.22,2.10
    for u in(-w/2+.025,w/2-.025):
        for v in(-L/2+.025,L/2-.025): r.c('acierb',(u,0,v),(u,h,v),.024,n=12);r.c('caoutn',(u,0,v),(u,.03,v),.032,n=12)
        for y in(.34,1.38): r.b('acierb',u,y,0,.035,.09,L-.05,.006,2)
        r.c('acierb',(u,1.70,-L/2+.03),(u,1.70,L/2-.62),.016,n=10)
    for v in(-L/2+.025,L/2-.025): [r.c('acierb',(-w/2+.025,y,v),(w/2-.025,y,v),.016,n=10) for y in(.36,.72,1.40,1.76,h-.03)]
    for j,(y,c) in enumerate(((.34,c1),(1.38,c2))):
        [r.b('chene',0,y+.045,float(v),w-.08,.018,.07,.003) for v in np.arange(-L/2+.12,L/2-.08,.155)]
        r.m('drap',0,y+.135,0,w-.08,.15,L-.10,5.5,9,plis=.0012,graine=i+j);r.m(c,0,y+.185,.24,w-.05,.10,L-.62,5.5,10,plis=.006,graine=i*3+j);r.m('drapb',0,y+.222,-.36,w-.06,.045,.26,5,8,plis=.003,graine=i+7);r.m('drap',float(rg.uniform(-.05,.05)),y+.27,-L/2+.27,.60,.13,.36,3,8,plis=.004,graine=i*5+j,ry=float(rg.normal(0,.12)))
        r.b('acierb',w/2-.10,y+.62,-L/2+.06,.11,.05,.09,.012,2);r.b('chaud',w/2-.10,y+.593,-L/2+.065,.085,.004,.06,0);r.b('noyer',-w/2+.16,y+.60,-L/2+.10,.24,.022,.15,.004);[r.b(str(rg.choice(['bleul','bordl','ocrel','vertl'])),-w/2+.08+q*.032,y+.68,-L/2+.10,.026,.14,.105,.002) for q in range(int(rg.integers(2,5)))]
    # rideau de la couchette basse, tiré à moitié ; échelle au pied
    n=18;a=.95;P=[(w/2+.012+.018*np.sin(q*2.1),-L/2+.06+a*q/(n-1)) for q in range(n)]
    for (p,q),(s,t) in zip(P,P[1:]): A,B,C_,D=r.M(p,.42,q),r.M(s,.42,t),r.M(s,1.32,t),r.M(p,1.32,q);k.quad(rid,A,B,C_,D);k.quad(rid,A,D,C_,B)
    r.c('acierc',(w/2+.012,1.33,-L/2+.03),(w/2+.012,1.33,L/2-.03),.007,n=8)
    for u in(.10,.42): r.c('acierc',(u,.0,L/2+.012),(u,1.78,L/2+.012),.014,n=10)
    [r.c('acierc',(.10,.30+q*.29,L/2+.012),(.42,.30+q*.29,L/2+.012),.013,n=10) for q in range(5)]
    r.b(str(rg.choice(['vertl','bleul','grisl'])),-.20,.155,L/2-.42,.52,.25,.62,.018,3);r.b('acierc',-.20,.20,L/2-.105,.14,.02,.012,.004);r.m(str(rg.choice(['bordt','bleut','laine'])),.27,.12,L/2-.35,.30,.20,.42,2.6,8,plis=.004,graine=i)
def casiers(r,w,d,h,n,rg,cols):
    """vestiaires de tôle : ouïes, poignées, étiquettes, un cadenas ; dessus incliné"""
    q=w/n
    for j in range(n):
        u=-w/2+(j+.5)*q;c=cols[j%len(cols)];r.b(c,u,h/2+.03,-.01,q-.006,h-.10,d-.05,.006,2);r.b(c,u,h/2+.03,d/2-.028,q-.026,h-.15,.022,.006,2)
        for y in(h-.26,.28): [r.b('noir',u,y+t*.035,d/2-.0165,q*.48,.010,.004,.001) for t in range(4)]
        r.b('acierc',u+q*.33,h*.52,d/2-.008,.022,.12,.020,.004,2);r.b('papier',u,h*.72,d/2-.0165,q*.42,.045,.003,0);r.b(('roset','bleuc','ocret','vertl')[j%4],u-q*.17,h*.72,d/2-.0145,.012,.045,.003,0)
        if rg.random()<.5: r.b('laiton',u+q*.33,h*.47,d/2+.004,.030,.032,.016,.004,2)
    r.b('noir',0,.04,-.02,w-.03,.08,d-.10,.004);r.b(cols[0],0,h-.010,0,w,.022,d-.02,.004)
def banc(r,w,d,h):
    [r.b('noyer',0,h-.02,v,w,.038,.13,.008,2) for v in(-d/2+.075,0,d/2-.075)]
    for u in(-w/2+.22,w/2-.22): r.t('acierb',[(u,.015,-d/2+.05),(u,h-.05,-d/2+.05),(u,h-.05,d/2-.05),(u,.015,d/2-.05)],.017,10,.03,3)
GB=[]
def geometrie():
    k=Kit();palette(k);abri(k);rg=np.random.default_rng(139)
    # ---- coques : dortoir en bois et béton chaud, sanitaires carrelés, couloir
    k.boite('coffs',(X0+X1)/2,H+.05,4.1,X1-X0,.10,17.5,0)
    lames(k,X0,X1,-4.66,4.48,rg,y=Y);dalles_sol(k,'betcirc',-8.08,X1,4.76,12.86,1.36,Y);dalles_sol(k,'betcirc',X0,-8.08,10.19,12.86,1.36,Y);dalles_sol(k,'resineg',X0,-8.36,4.76,9.91,.60,Y)
    for a,b,m,e,t in(((X0,-4.80),(X1,-4.80),'endg',.28,[]),((-12.75,-4.8),(-12.75,13.),'endg',.28,[]),((-3.45,-4.8),(-3.45,13.),'endg',.28,[])): mur(k,m,a,b,Y,H,e,t)
    mur(k,'endg',(X0,4.62),(X1,4.62),Y,H,.28,[(5.24,7.60,Y,Y+2.65)]);mur(k,'endc',(X0,10.05),(-8.22,10.05),Y,H,.28,[]);mur(k,'endc',(-8.22,4.76),(-8.22,10.19),Y,H,.28,[(1.79,3.75,Y,Y+2.65)])
    mur(k,'endg',(X0,13.0),(X1,13.0),Y,H,.28,[(5.14,7.64,Y,Y+2.65)])
    cadreporte(k,-6.19,4.62,2.36,'x');cadreporte(k,-8.22,7.53,1.96,'z');cadreporte(k,-6.22,13.,2.5,'x')
    poutres(k,X0,X1,np.arange(-3.6,12.6,2.2),H)
    # ---- dortoir : lambris de noyer derrière les lits, couchettes, casiers, banc, coin lecture
    k.boite('noyer',(X0+X1)/2,Y+1.15,-4.645,X1-X0,2.30,.03,.004);[k.boite('noyerf',float(x),Y+1.15,-4.628,.010,2.30,.004,0) for x in np.arange(X0+.6,X1,.6)];k.boite('led',(X0+X1)/2,Y+2.325,-4.615,X1-X0-.3,.012,.02,0)
    C=(('bleut','laine'),('bordt','lainef'),('lainef','bleut'),('laine','bordt'))
    for i,x in enumerate((-11.60,-9.37,-7.08,-4.81)): superpose(k,x,-2.92,rg,*C[i],('bleut','bordt','lainef','bordt')[i],i)
    for x in(-10.48,-8.22,-5.94): tapis(k,x,-2.6,.80,1.9,'lainef','noir',['bordt','laine','bleut'],Y,0,rg);k.boite('noyer',x,Y+.42,-4.36,.44,.03,.38,.006,seg=2);k.boite('noyerf',x,Y+.21,-4.38,.40,.40,.34,.008,seg=2);tasse(k,x-.10,Y+.435,-4.34,'ivoireu',1.);k.cyl('verre',(x+.11,Y+.435,-4.38),(x+.11,Y+.56,-4.38),.03,n=16)
    r=R(k,-12.23,Y,2.49,np.pi/2);casiers(r,3.04,.62,2.13,8,rg,('vertl','grisl','bleul'));[caisse(k,-12.3,Y+2.14,1.4+i*.9,.5,.3,.4,.1*(i-1),'cartonf') for i in range(3)]
    r=R(k,-5.05,Y,3.71,np.pi);banc(r,1.94,.46,.50);k.boite('endg',-5.05,Y+1.95,4.46,.02,.02,.02,0) if 0 else None
    k.boite('noyer',-4.35,Y+1.62,4.465,1.35,.10,.03,.006,seg=2);[(k.tuyau('acierc',[(-4.90+i*.28,Y+1.62,4.455),(-4.90+i*.28,Y+1.62,4.39),(-4.90+i*.28,Y+1.67,4.37)],.010,8,.02,2),mou(k,('bordt','lainef','bleut','laine')[i%4],-4.90+i*.28,Y+1.22,4.35,.25,.78,.14,3,9,plis=.010,graine=i)) for i in(0,1,3)]
    tapis(k,-8.1,.9,3.2,2.2,'bordt','lainef',['laine','ocrel','bleut'],Y,.04,rg);fauteuil(k,-7.0,1.6,np.pi*1.15,'bleut','noyer',Y) if 0 else None
    cadre(k,'affrefuge',(-10.2,Y+1.85,4.474),(0,0,-1),.70,1.0,'noir',.0,False);[cadre(k,n,(X1-.004,Y+1.75,z),(-1,0,0),1.1,.8,'noyerf',.05) for n,z in(('photo1',-1.2),('photo4',.5),('photo2',2.2))]
    for x in(-10.4,-5.8): k.gaine('galva',(x,H-.30,-4.5),(x,H-.30,4.4),.14,1.8,'acier')
    GB[:]=guirlande(k,(X0+.1,H-.42,-.6),(X1-.1,H-.42,-.6),.35,.62,'guirl',None,rg)
    for x in(-9.3,-6.9): reglette(k,x,1.4,1.9,H,'z','tubec')
    # ---- sanitaires : faïence à mi-hauteur, deux cabines, plan vasque, douche vitrée
    for x0,x1,z0,z1 in((X0,X0+.012,4.76,9.91),(-8.372,-8.36,4.76,6.55),(-8.372,-8.36,8.51,9.91)): k.boite('grisc',(x0+x1)/2,Y+1.05,(z0+z1)/2,.014,2.10,z1-z0,0);[k.boite('joint',(x0+x1)/2+(.0075 if x0<-10 else -.0075),Y+y,(z0+z1)/2,.001,.004,z1-z0,0) for y in np.arange(.15,2.1,.15)];[k.boite('joint',(x0+x1)/2+(.0075 if x0<-10 else -.0075),Y+1.05,float(z),.001,2.10,.004,0) for z in np.arange(z0+.3,z1,.30)]
    for z,s in((4.766,1),(9.904,-1)): k.boite('grisc',-10.485,Y+1.05,z,4.25,2.10,.014,0);[k.boite('joint',-10.485,Y+y,z+s*.0075,4.25,.004,.001,0) for y in np.arange(.15,2.1,.15)];[k.boite('joint',float(x),Y+1.05,z+s*.0075,.004,2.10,.001,0) for x in np.arange(-12.4,-8.4,.30)]
    k.boite('laiton',X0+.012,Y+2.11,7.33,.02,.02,5.14,.002)
    for x in(-11.85,-10.37):
        r=R(k,x,Y,5.34,0);r.b('laqueb',0,.58,-.40,.44,1.10,.18,.012,2);r.b('acierc',0,.98,-.306,.20,.13,.008,.004);r.m('laqueb',0,.30,-.02,.37,.30,.56,2.6,12);r.b('laqueb',0,.20,-.22,.24,.38,.20,.05,3);r.m('blancm',0,.455,.0,.38,.045,.50,2.8,12)
        r.c('acierc',(.40,.70,-.10),(.52,.70,-.10),.010,n=8);r.c('drap',(.41,.70,-.10),(.51,.70,-.10),.052,n=20);r.c('acierc',(-.44,.0,-.28),(-.44,.36,-.28),.045,n=16)
    k.boite('vertl',-11.13,Y+1.02,5.885,.045,1.90,2.42,.010,seg=2);k.boite('vertl',-9.55,Y+1.02,5.30,.045,1.90,1.05,.010,seg=2);[k.cyl('acierc',(x,Y,z),(x,Y+.09,z),.018,n=10) for x,z in((-11.13,4.95),(-11.13,7.0),(-9.55,5.75))]
    r=R(k,-11.94,Y,8.60,np.pi/2);w=2.12
    r.b('noyer',0,.46,-.06,w,.62,.90,.010,2);[r.b('noyerf',u,.46,.395,.008,.58,.004,0) for u in(-.53,0,.53)];[r.b('laiton',u,.62,.40,.16,.014,.014,.003) for u in(-.79,-.27,.27,.79)];r.b('laqueb',0,.80,0,w+.02,.05,1.08,.010,2);r.b('grisc',0,.95,-.53,w,.26,.02,.004)
    for u in(-.53,.53): r.m('laqueb',u,.865,.06,.50,.13,.40,3,12);r.b('sombre',u,.928,.06,.36,.004,.27,.001);r.t('acierc',[(u,.83,-.26),(u,1.12,-.26),(u,1.12,-.06),(u,1.06,-.05)],.013,12,.05,4);r.b('acierb',u,1.62,-.545,.66,.86,.022,.012,2);r.b('acierc',u,1.62,-.532,.62,.82,.004,.008);r.b('neutre',u,2.09,-.51,.60,.018,.05,.003)
    for i,m in enumerate(('roset','bleuc','ocrel','verreopa')): r.c(m,(-.12+i*.08,.826,-.36),(-.12+i*.08,.93+.02*(i%2),-.36),.022,n=14,ch=.004)
    for z,m in((7.42,'drapb'),(9.80,'bleuc')): mou(k,m,X0+.10,Y+1.15,z,.05,.62,.20,4,8,plis=.004) if z<8 else None
    # douche : receveur, deux parois vitrées, colonne, caillebotis
    k.boite('grisc',-8.92,Y+.02,9.18,1.10,.04,1.44,.008);k.boite('sombre',-8.92,Y+.042,9.18,.60,.004,.10,.001);lattes(k,-9.38,-8.46,8.62,9.40,Y+.045,'x',.10,.06,.025,'chene','noyerf')
    k.boite('verref',-9.495,Y+1.09,9.19,.010,2.02,1.44,0);[k.boite('acierb',-9.495,Y+y,9.19,.03,.03,1.48,.004) for y in(.07,2.11)];[k.boite('acierb',-9.495,Y+1.09,z,.03,2.06,.03,.004) for z in(8.46,9.90)];k.boite('acierb',-8.92,Y+2.11,8.46,1.16,.03,.03,.004)
    k.tuyau('acierc',[(-8.40,Y+1.05,9.2),(-8.47,Y+1.05,9.2),(-8.47,Y+2.25,9.2),(-8.80,Y+2.25,9.2)],.012,10,.06,4);k.cyl('acierc',(-8.80,Y+2.25,9.2),(-8.80,Y+2.20,9.2),.11,n=28,ch=.006);k.boite('acierc',-8.42,Y+1.08,9.2,.06,.07,.22,.012,seg=2);k.boite('chene',-8.44,Y+1.45,9.62,.12,.02,.34,.004);[k.cyl(m,(-8.44,Y+1.46,9.52+i*.09),(-8.44,Y+1.62,9.52+i*.09),.026,n=14,ch=.006) for i,m in enumerate(('bleuc','ocrel','roset'))]
    # ---- casiers et couloir : banc, casiers, sacs, plan du refuge, plante, tableau de service
    r=R(k,-12.29,Y,10.75,np.pi/2);banc(r,1.0,.40,.49);r=R(k,-11.53,Y,11.86,np.pi);casiers(r,1.70,.60,2.07,5,rg,('bleul','grisl'));sacsport(R(k,-12.29,Y+.49,10.75,np.pi/2),.48,.26,.28,'vertl','laine')
    k.boite('noyer',-9.3,Y+1.68,10.205,1.7,.10,.03,.006,seg=2);[(k.tuyau('acierc',[(-9.95+i*.32,Y+1.68,10.215),(-9.95+i*.32,Y+1.68,10.28),(-9.95+i*.32,Y+1.73,10.30)],.010,8,.02,2),i in(0,2,3) and mou(k,('toilef','bordt','lainef','bleut','laine')[i],-9.95+i*.32,Y+1.24,10.32,.27,.84,.15,3,9,plis=.010,graine=i+20)) for i in range(5)];[bottes(k,-9.9+i*.42,10.45,np.pi) if 0 else None for i in range(3)]
    k.boite('acierb',-3.62,Y+1.75,8.8,.05,1.25,1.9,.010,seg=2);image(k,'affrefuge',(-3.648,Y+1.75,8.35),(-1,0,0),.80,1.12,d=.002);k.boite('liege',-3.640,Y+1.75,9.28,.012,1.14,.80,.002);[k.boite(('papier','bleuc','kraft')[i%3],-3.650,Y+1.5+.28*(i//2),9.08+.36*(i%2),.002,.21,.15,0,rx=.05*(i%3-1)) for i in range(6)];k.boite('chaud',-3.68,Y+2.42,8.8,.03,.02,1.7,.003)
    r=R(k,-3.86,Y,6.4,-np.pi/2);banc(r,1.6,.42,.46);cachepot(k,-3.95,Y,11.9,.24,rg,.46,'terrec');buisson(k,-3.95,Y+.74,11.9,.36,1.2,rg,26);cachepot(k,-3.95,Y,5.15,.20,rg,.40,'terren');buisson(k,-3.95,Y+.62,5.15,.30,1.0,rg,20)
    for z in(6.3,10.6): reglette(k,-5.9,z,2.2,H,'z','tubec')
    reglette(k,-10.6,7.4,2.4,H,'z','tubec');reglette(k,-10.4,11.4,1.6,H,'x','tubec')
    k.chemin('galva',(-4.3,H-.30,4.9),(-4.3,H-.30,12.7),.26,.05,[('cable',.014),('noir',.018),('cable',.012)],H,1.8);k.gaine('galva',(-7.4,H-.32,4.9),(-7.4,H-.32,12.7),.15,1.8,'acier')
    k.extincteur('rouge','noir',-4.55,Y+.85,12.86,(0,0,-1));interrupteur(k,(-4.75,Y+1.2,12.86),(0,0,-1));interrupteur(k,(-4.85,Y+1.2,4.48),(0,0,-1))
    k.boite('blancm',-6.19,Y+2.92,4.445,.9,.26,.04,.008,seg=2) if 0 else None
    soubassement(k,X0,X1,-4.66,4.48,Y,[('s',-7.37,-5.01)])
    garnir(k,rg,X0,X1,-4.60,4.44,Y,5,types=(2,1,2,2,0));garnir(k,rg,-8.0,X1,4.80,12.80,Y,3);return fin(k)
def contexte():
    k=Kit();palette(k);k.boite('betcirc',-6.2,Y-.05,15.5,8,.1,4.8,0);k.boite('coffs',-6.2,Y+3.4,17.8,8,7,.1,0);k.boite('led',-6.2,Y+3.0,15.,5,.05,.05,0);return fin(k)
def observateurs(): return [(x,Y+y,z) for y in(.55,1.7,2.7) for x,z in((-11.6,-.9),(-9.4,-.6),(-7.1,-.8),(-4.6,-.8),(-10.48,-2.4),(-5.94,-2.4),(-10.8,2.4),(-8.,2.2),(-6.2,3.0),(-4.4,1.5),(-6.2,5.6),(-5.5,8.),(-7.,10.5),(-4.8,11.6),(-10.5,6.9),(-10.4,8.6),(-11.6,6.6),(-10.4,6.5),(-10.9,10.8),(-9.2,11.8),(-6.2,14.6))]
def lumieres(g):
    for x,y,z in GB: lampe(g,(x,y,z),9,(1,.72,.44),.05)
    g['nuit'](.04,(.5,.5,.6))
    g['surface'](((X0+X1)/2,Y+2.34,-4.60),((X0+X1)/2,Y+3.6,-4.1),26,(1,.74,.46),X1-X0-.4,.03)
    for x in(-9.3,-6.9): g['surface']((x,H-.30,1.4),(x,Y,1.4),34,(1,.84,.64),.12,1.8)
    for i,x in enumerate((-11.60,-9.37,-7.08,-4.81)):
        for y in(.93,1.97): lampe(g,(x+.41,Y+y-.02,-3.95),2.2,(1,.72,.42),.04)
    for z in(6.3,10.6): g['surface']((-5.9,H-.30,z),(-5.9,Y,z),42,(1,.88,.72),.12,2.1)
    g['surface']((-10.6,H-.30,7.4),(-10.6,Y,7.4),52,(1,.94,.86),.12,2.3);g['surface']((-10.4,H-.30,11.4),(-10.4,Y,11.4),34,(1,.88,.72),1.5,.12)
    for z in(8.07,9.13): g['surface']((-12.42,Y+2.07,z),(-11.9,Y+.8,z),9,(1,.95,.88),.05,.55)
    g['surface']((-3.72,Y+2.40,8.8),(-3.66,Y,8.8),8,(1,.80,.56),.03,1.6)
    g['surface']((-6.2,Y+2.9,14.8),(-6.2,Y+1.2,12),24,(1,.80,.60),2.4,.5)
