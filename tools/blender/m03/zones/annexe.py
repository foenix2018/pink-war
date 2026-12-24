from zones.n3 import *
from zones.meubles import R,litmed,armoiremed,chaisebureau,rayonbacs,fiches,secours,dalles_sol,reglette,soubassement,ecran,clavier,interrupteur,mou
# Annexe médicale du secteur 03 : accueil, archives papier, salle de soins. Vidée la veille par le Directoire ; le courant revient au coffret.
CENTRE=(-16.,1.7,-19.4);DMAX=22;SALE=1.05;MOUILLE=0.;EXPO=2.4;COUPE=.8;POSE=0
X0,X1,Z0,Z1,H=-21.45,-11.35,-25.2,-13.6,3.05
def geometrie():
    k=debut();rg=np.random.default_rng(320);y=TR
    for m in('tube','tubec','ecranb','ledb','ledv'): k.mt[k.T[m]]['vif']=1         # tout ce que le coffret réalimente
    k.mat('croixs','4be08a','lueur',em=5.);k.mat('blocsec','8affc0','lueur',em=9.);k.mat('caduc','2f6f58','metal',.45)
    dalles_sol(k,'pvc',X0,X1,Z0,Z1,.60,y);k.boite('pierre',-11.18,y-.03,-19.4,.42,.06,4.1,.004)
    # murs : soubassement carrelé, lisse verte, plâtre ; plafond de dalles dont plusieurs manquent
    for a,b,n in(((X0,Z0),(X1,Z0),1),((X0,Z1),(X1,Z1),-1)):
        zc=a[1]-n*.08;k.boite('faience',(X0+X1)/2,y+.60,zc,X1-X0+.3,1.20,.16,.002);k.boite('platre',(X0+X1)/2,(y+1.2+H+.35)/2,zc,X1-X0+.3,H+.35-y-1.2,.16,0);k.boite('caduc',(X0+X1)/2,y+1.24,a[1]+n*.012,X1-X0,.10,.03,.006)
    k.boite('faience',X0-.08,y+.60,-19.4,.16,1.2,11.7,.002);k.boite('platre',X0-.08,(y+1.2+H+.35)/2,-19.4,.16,H+.35-y-1.2,11.7,0);k.boite('caduc',X0+.012,y+1.24,-19.4,.03,.10,11.6,.006)
    for z0,z1 in((Z0,-21.35),(-17.45,Z1)): c=(z0+z1)/2;k.boite('faience',X1+.03,y+.50,c,.06,1.0,z1-z0,.002);k.boite('platre',X1+.03,2.9,c,.06,.62,z1-z0,0);[k.boite('platre',X1+.03,1.9,e,.06,1.6,.52,0) for e in(z0+.26,z1-.26)]
    k.boite('platre',X1+.03,3.2,-19.4,.06,.5,3.9,0);dalles(k,X0,X1,Z0,Z1,H,.60,.10,rg);k.boite('betonf',-16.4,H+.52,-19.4,10.5,.08,11.9,0)
    [k.gaine('galva',(X0+.2,H+.28,z),(X1-.2,H+.28,z),.13) for z in(-23.,-16.6)]
    sas(k);accueil(k,rg);archives(k,rg);soins(k,rg);guerre_(k,rg)
    # éclairage : dalles du plafond (courant), blocs de secours
    for x,z in((-13.8,-19.4),(-13.8,-23.2),(-13.4,-14.9),(-19.0,-15.6),(-19.0,-19.4),(-19.0,-23.2)):
        k.boite('blanc',x,H-.012,z,1.22,.05,.32,.004);k.boite('tube',x,H-.040,z,1.14,.012,.24,0);LUM.append(((x,H-.10,z),46,(.90,.96,1),'v'))
    for p,n in(((X1-.06,2.62,-22.2),(-1,0,0)),((-16.46,2.70,-19.4),(1,0,0)),((X0+.07,2.45,-19.4),(1,0,0))): a=np.arctan2(n[0],n[2]);k.boite('ivoire',*p,.36,.16,.07,.012,ry=a);k.boite('blocsec',p[0]+n[0]*.04,p[1],p[2],.30,.10,.012,0,ry=a);LUM.append(((p[0]+n[0]*.3,p[1]-.05,p[2]),8,(.45,1,.70)))
    geometrie.lum=list(LUM);return fin(k)
def sas(k):
    """portes coulissantes forcées, montants, tapis, plante morte"""
    y=TR
    for z in(-21.34,-17.46): k.boite('grisc',-11.10,y+1.48,z,.16,2.94,.10,.008)
    k.boite('grisc',-11.10,y+2.90,-19.4,.20,.14,3.98,.008);k.boite('noir',-11.0,y+2.90,-19.4,.02,.06,3.6,0)
    for z,s in((-20.98,1),(-17.82,-1)):
        k.boite('verref',-11.18,y+1.42,z,.02,2.70,.62,0);[k.boite('grisc',-11.18,y+1.42,z+e*.32,.05,2.76,.05,.006) for e in(-1,1)];[k.boite('grisc',-11.18,y+h,z,.05,.07,.66,.006) for h in(.06,2.76)];k.boite('caduc',-11.165,y+1.42,z,.03,.10,.58,0)
    k.boite('toilef',-12.1,y+.006,-19.4,1.4,.012,2.6,.004)
    for i in range(26): rg=np.random.default_rng(i);k.boite('verres',-11.8+float(rg.normal(0,.35)),y+.014,-18.0+float(rg.normal(0,.35)),.05+.05*float(rg.random()),.006,.04+.05*float(rg.random()),0,ry=float(rg.uniform(0,3)))
def accueil(k,rg):
    y=TR
    # banque d'admission en L, tubes éteints, écran, dossiers renversés
    k.boite('noyer',-13.84,y+.42,-22.63,.66,.80,3.40,.02);k.boite('caduc',-13.495,y+.44,-22.63,.02,.60,3.30,.004);k.boite('blanc',-13.84,y+.85,-22.63,.80,.05,3.52,.012,2);k.boite('noyer',-14.48,y+.42,-24.14,1.90,.80,.56,.02);k.boite('blanc',-14.48,y+.85,-24.14,1.96,.05,.68,.012,2)
    ecran(k,'ecr-soins',-13.98,y+.88,-22.0,-np.pi/2+.2 if 0 else -np.pi/2,.52,.34);clavier(k,-14.08,y+.878,-21.98,-np.pi/2) if 0 else None;ecran(k,'ecransys',-13.98,y+.88,-23.3,-np.pi/2-.15,.52,.34)
    chaisebureau(R(k,-14.95,y,-22.3,1.9),rg)
    for i in range(16): k.boite('papier',float(rg.uniform(-14.6,-12.2)),y+.012+.002*i*.3,float(rg.uniform(-24.4,-20.6)),.21,.002,.297,0,ry=float(rg.uniform(0,3)))
    for x in(-13.64,-14.31,-14.98,-15.65): siege(k,x,-20.42,0.,rg)
    k.boite('acierb',-14.64,y+.24,-20.5,2.62,.05,.06,.004);[k.boite('acierb',x,y+.12,-20.5,.06,.22,.44,.006) for x in(-13.4,-14.64,-15.88)]
    k.cyl('terrec',(-12.05,y,-24.6),(-12.05,y+.42,-24.6),.17,.23,n=22);k.cyl('terre',(-12.05,y+.40,-24.6),(-12.05,y+.41,-24.6),.21,n=20)
    for i in range(9): a=float(rg.uniform(0,6.28));k.tuyau('fane',[(-12.05,y+.4,-24.6),(-12.05+.16*np.cos(a),y+.9,-24.6+.16*np.sin(a)),(-12.05+.42*np.cos(a),y+.72+float(rg.uniform(-.1,.2)),-24.6+.42*np.sin(a))],.008,5)
    image(k,'hygiene',(-14.7,1.95,Z0+.012),(0,0,1),.52,.74,d=.006) if __import__('os').path.exists('img/hygiene.png') else None;image(k,'disparus',(-12.9,1.95,Z0+.012),(0,0,1),1.05,.74,d=.006) if __import__('os').path.exists('img/disparus.png') else None
    k.extincteur('rouge','noir',X1-.02,y+.75,-22.9,(-1,0,0))
    # cloison vitrée vers les soins, deux vantaux ouverts
    x=-16.58
    for z0,z1 in((-25.1,-20.62),(-18.18,-13.7)):
        c=(z0+z1)/2;L=z1-z0;k.boite('faience',x,y+.37,c,.12,.74,L,.004);k.boite('verref',x,y+1.62,c,.014,1.72,L,0);k.boite('grisc',x,y+2.52,c,.09,.08,L,.006);k.boite('grisc',x,y+.77,c,.10,.06,L,.006);k.boite('platre',x,y+2.74,c,.10,.40,L,0);n=3
        for i in range(n+1): k.boite('grisc',x,y+1.62,z0+L*i/n,.08,1.80,.06,.006)
        k.boite('caduc',x+.012,y+1.35,c,.004,.06,L,0)
    k.boite('platre',x,y+2.74,-19.4,.10,.40,2.5,0);k.boite('grisc',x,y+2.52,-19.4,.12,.08,2.6,.006)
    for z,a in((-18.04,1),(-20.76,-1)): k.boite('caduc',x+.62 if 0 else x+.14,y+1.36,z,.05,2.40,.32,.008);k.boite('verref',x+.14,y+1.80,z,.06,.60,.20,0)
def siege(k,x,z,ry,rg):
    y=TR;k.boite('caduc',x,y+.36,z,.56,.07,.50,.03,3);k.boite('caduc',x,y+.66,z-.26,.56,.50,.06,.03,3,rx=-.16)
def archives(k,rg):
    """bureau de l'infirmerie : rayonnages de registres le long du mur sud, cloison vitrée, bureau, coffret de réarmement"""
    y=TR;zc=-15.88
    for a,b in((-16.5,-15.34),(-14.22 if 0 else -13.0,X1)): c=(a+b)/2;L=b-a;k.boite('faience',c,y+.46,zc,L,.92,.10,.004);k.boite('verref',c,y+1.70,zc,L,1.52,.014,0);[k.boite('grisc',c,y+h,zc,L,.06,.08,.006) for h in(.95,2.48)];[k.boite('grisc',e,y+1.7,zc,.06,1.6,.08,.006) for e in(a+.03,b-.03)]
    k.boite('platre',(X1-16.5)/2,y+2.70,zc,X1+16.5,.44,.10,0);k.boite('verref',-15.9 if 0 else -12.62,y+1.22,zc-.09,1.02,2.30,.02,0);k.boite('grisc',-12.62,y+2.42,zc-.09,1.10,.07,.05,.006);k.boite('grisc',-12.12,y+1.22,zc-.09,.05,2.36,.05,.006);k.boite('grisc',-13.12,y+1.22,zc-.09,.05,2.36,.05,.006)
    for i,x in enumerate((-12.42,-13.90,-15.38)):
        for u in(-.55,.55): [k.boite('acierb',x+u,y+1.12,z,.04,2.24,.04,.004) for z in(-14.24,-13.70)]
        for j,h in enumerate((.24,.77,1.30,1.83)):
            k.boite('grisc',x,y+h,-13.97,1.10,.03,.60,.003);u=-.50
            while u<.44:
                w=float(rg.uniform(.035,.075));hh=float(rg.uniform(.28,.36))
                if rg.random()<.80: k.boite(str(rg.choice(['vertl','bordl','ocrel','grisl','kraft','bleul'])),x+u+w/2,y+h+.016+hh/2,-13.95+float(rg.normal(0,.012)),w-.004,hh,.27,.003,rz=float(rg.normal(0,.02)))
                u+=w
    # bureau : registre ouvert, lampe à pile, tasse
    k.boite('noyer',-15.32,y+.71,-14.99,.86,.05,.74,.008,2);[k.boite('acierb',-15.32+a*.38,y+.35,-14.99+b*.32,.04,.68,.04,.004) for a in(-1,1) for b in(-1,1)]
    k.boite('bordl',-15.18,y+.745,-14.99,.44,.012,.31,.002);[k.boite('papier',-15.18+e*.105,y+.757,-14.99,.20,.014,.28,.003,rz=e*.05) for e in(-1,1)];[k.boite('encre',-15.18+e*.105,y+.768,-15.10+i*.035,.15,.001,.004,0) for e in(-1,1) for i in range(7)]
    k.cyl('noir',(-15.60,y+.735,-14.75),(-15.60,y+.75,-14.75),.07,n=18);k.tuyau('noir',[(-15.60,y+.75,-14.75),(-15.62,y+1.08,-14.72),(-15.42,y+1.16,-14.84)],.008,6);k.cyl('noir',(-15.42,y+1.16,-14.84),(-15.36,y+1.07,-14.88),.03,.075,n=18,bouts=False);k.cyl('chaud',(-15.375,y+1.09,-14.87),(-15.37,y+1.08,-14.873),.05,n=14);LUM.append(((-15.34,y+1.02,-14.90),7,(1,.80,.56)))
    k.cyl('ivoireu',(-15.62,y+.735,-15.22),(-15.62,y+.83,-15.22),.038,.042,n=16)
    # carnet de l'infirmière, sur la tablette (−12,39 ; −15,08)
    k.boite('noyer',-11.62,y+.86,-14.90,.46,.04,.62,.006);[k.boite('acierb',-11.45,y+.74,-14.90+e*.24,.10,.22,.03,.003) for e in(-1,1)];k.boite('caduc',-11.64,y+.889,-14.92,.15,.018,.21,.004,ry=.2);k.cyl('noir',(-11.70,y+.885,-15.10),(-11.58,y+.885,-15.14),.005,n=6)
    # coffret de réarmement (−11,5 ; −15,72) : levier jaune, voyant
    k.boite('grisc',-11.46,y+1.30,-15.72,.16,.60,.66,.012) if 0 else None
    k.boite('grisc',-11.43,1.43,-15.42,.14,.60,.62,.012);k.boite('noir',-11.505,1.46,-15.42,.012,.42,.46,.003);k.boite('jauneu',-11.53,1.44,-15.34,.06,.05,.05,.006);k.boite('jauneu',-11.56,1.52,-15.34,.03,.22,.035,.008);k.cyl('ambre',(-11.515,1.62,-15.58),(-11.53,1.62,-15.58),.018,n=12);image(k,'danger',(-11.512,1.40,-15.58),(-1,0,0),.13,.13,d=.003,alpha=True);k.cyl('gris',(-11.41,1.73,-15.42),(-11.41,3.0,-15.42),.022,n=8);LUM.append(((-11.9,1.62,-15.6),3,(1,.70,.30)))
def soins(k,rg):
    """salle de soins : trois lits, un seul défait à la hâte, kits de réanimation dans leur chargeur, rideaux, armoire vidée"""
    y=TR
    for z,vide in((-15.95,0),(-21.70,1),(-23.75 if 0 else -23.95,1)): litmed(R(k,-19.35,y,z,np.pi/2),.92,2.05,1.0,rg,'bleuc' if not vide else 'cremet')
    for z in(-22.83,): 
        k.cyl('acier',(X0+.1,2.42,z),(-18.0,2.42,z),.014,n=8)
        for i in range(15): x=-21.2+i*.12;k.boite('drapv',x,1.36,z+.03*np.sin(i*1.7),.125,2.0,.012,0,ry=.45*np.cos(i*1.7))
    for i in range(9): k.boite('drapv',-21.2+i*.09,1.36,-20.55+.03*np.sin(i*1.9),.10,2.0,.012,0,ry=.5*np.cos(i*1.9))
    k.cyl('acier',(X0+.1,2.42,-20.55),(-18.0,2.42,-20.55),.014,n=8)
    # réserve : meuble bas, crédence, chargeur des kits (piece mobile)
    k.boite('blanc',-19.17,y+.44,-13.96,3.62,.80,.62,.01);k.boite('acierb',-19.17,y+.05,-13.93,3.60,.10,.56,.004);k.boite('grisc',-19.17,y+.88,-13.95,3.70,.05,.68,.01,2)
    for i in range(4): x=-20.545+i*.915;k.boite('blanc',x,y+.45,-14.285,.88,.70,.02,.006);k.boite('acier',x+.34,y+.62,-14.302,.015,.16,.018,.004)
    k.boite('acierb',-19.0,y+.93,-13.98,1.80,.06,.44,.008);k.boite('noir',-19.0,y+1.32,-13.70,1.80,.74,.06,.01);[k.boite('ledv',-19.48+i*.94,y+1.60,-13.735,.05,.02,.012,0) for i in range(2)]
    piece(k,['roset','rouge','noir','acier','blanc'],'kit');q=lambda m:m+'@kit'
    for x in(-19.48,-18.54):
        k.boite(q('rouge'),x,1.18,-14.0,.56,.26,.36,.035,3);k.boite(q('noir'),x,1.18,-14.0,.565,.02,.365,.004);[k.boite(q('acier'),x+e*.18,1.19,-14.19,.06,.06,.02,.004) for e in(-1,1)];k.tuyau(q('noir'),[(x-.10,1.31,-14.06),(x-.10,1.35,-14.06),(x+.10,1.35,-14.06),(x+.10,1.31,-14.06)],.012,8,.02);k.boite(q('blanc'),x,1.20,-14.186,.05,.16,.006,0);k.boite(q('blanc'),x,1.20,-14.186,.16,.05,.006,0)
    armoiremed(R(k,-21.12,y,-18.6,np.pi/2),2.2,.46,2.1,rg)
    # moniteur, potence, sang nettoyé à la hâte, masque, brassards coupés
    k.cyl('acier',(-20.9,y,-16.9),(-20.9,y+1.15,-16.9),.02,n=10);k.boite('laqueb',-20.9,y+1.30,-16.9,.10,.34,.42,.02,ry=.3);image(k,'ecr-soins',(-20.845,y+1.30,-16.885),(.95,0,.3),.36,.26,eclat=2.,d=.004);[k.cyl('caout',(-20.9+.2*np.cos(a),y+.03,-16.9+.2*np.sin(a)),(-20.9+.2*np.cos(a),y+.05,-16.9+.2*np.sin(a)),.03,n=10) for a in np.arange(4)*1.57]
    for i in range(12): k.boite('drap',float(rg.uniform(-20.6,-17.4)),y+.012,float(rg.uniform(-24.4,-14.8)),float(rg.uniform(.08,.3)),.006,float(rg.uniform(.05,.2)),.002,ry=float(rg.uniform(0,3)))
    # chariot renversé
    def ch(q): 
        for h in(.12,.52,.88): q.boite('acier',0,h,0,.72,.03,.46,.006)
        [q.cyl('acier',(a*.34,.06,b*.21),(a*.34,.95,b*.21),.012,n=8) for a in(-1,1) for b in(-1,1)]
    q=Kit();q.mt=k.mt;q.T=k.T;ch(q);a=.4;Rr=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])@np.array([[1,0,0],[0,0,-1],[0,1,0]])
    for P,N,U,m in zip(q.P,q.N,q.U,q.m): k.P.append((P@Rr.T+np.array([-17.5,y+.24,-24.5])).astype(P.dtype));k.N.append((N@Rr.T).astype(N.dtype));k.U.append(U);k.m.append(m)
def guerre_(k,rg):
    """la nuit d'avant : vitres scotchées contre le souffle, couchages dans l'accueil, bougies, impacts, fenêtres condamnées"""
    y=TR
    def ruban(a,b,n):
        a,b=np.array(a,float),np.array(b,float);d=b-a;L=float(np.linalg.norm(d));M=(a+b)/2
        if abs(n[0])>.5: k.boite('ivoire',*M,.004,.045,L,0,rx=float(np.arctan2(-d[1],d[2])))
        else: k.boite('ivoire',*M,L,.045,.004,0,rz=float(np.arctan2(d[1],d[0])))
    for z0,z1 in((-25.1,-20.62),(-18.18,-13.7)):
        for i in range(3): a=z0+(z1-z0)*i/3+.05;b=z0+(z1-z0)*(i+1)/3-.05;[ruban((-16.58+e*.010,y+.82,a),(-16.58+e*.010,y+2.46,b),(1,0,0)) for e in(-1,1)];[ruban((-16.58+e*.010,y+2.46,a),(-16.58+e*.010,y+.82,b),(1,0,0)) for e in(-1,1)]
    # façade : baies condamnées de planches vues de l'intérieur, jour entre les lattes
    for z0,z1 in((-24.55,-21.95),(-16.95,-14.2)):
        for i in range(6): h=y+1.08+i*.235;k.boite('planche',X1+.055,h,(z0+z1)/2+float(rg.normal(0,.04)),.030,.19,z1-z0+.30+float(rg.uniform(0,.2)),.004,rx=float(rg.normal(0,.03)))
        [k.boite('planche',X1+.030,y+1.68,z0+(z1-z0)*t,.026,1.55,.12,.004) for t in(.14,.86)]
    # impacts dans le plâtre et la faïence du mur nord
    for i in range(9): x=-20.6+i*.42+float(rg.normal(0,.1));h=1.75+float(rg.normal(0,.22));k.cyl('betonf',(x,h,Z0+.004),(x,h,Z0+.012),float(rg.uniform(.05,.11)),n=9);k.cyl('noir',(x,h,Z0+.012),(x,h,Z0+.016),.018,n=8)
    # couchages de fortune, contre le mur est de l'accueil
    for x,z,a,c in((-12.0,-16.6,0.06,'vertc'),(-12.75 if 0 else -15.75,-22.4,.04,'bordl')):
        mou(k,'grisl',x,y+.045,z,.68,.07,1.86,6,11,ry=a,plis=.003);mou(k,c,x+.02,y+.10,z+.20,.72,.07,1.35,7,12,ry=a+.05,plis=.006);mou(k,'drap',x,y+.12,z-.72,.44,.11,.28,3,7,ry=a)
    for x,z,h in((-13.70,-21.2,.88),(-13.64,-21.32,.88),(-15.0,-24.1,.88)): k.cyl('cire' if 'cire' in k.T else 'ivoire',(x,y+h,z),(x,y+h+.09,z),.022,n=12);k.cyl('chaud',(x,y+h+.095,z),(x,y+h+.125,z),.007,.001,n=8);LUM.append(((x,y+h+.18,z),3.2,(1,.66,.32)))
    # dons : cartons de compresses, bidon d'eau, jerrican, sac de linge
    for x,z,a,w in((-17.25,-14.3,.1,.44),(-17.2,-14.75 if 0 else -14.32,.4,.36)): k.boite('cartonf' if 'cartonf' in k.T else 'kraft',x,y+(.16 if w>.4 else .46),z,w,.32 if w>.4 else .28,.36,.006,ry=a)
    bidon(k,-20.95,y,-25.0+.28,'bleu')
def contexte():
    k=Kit();palette(k);k.boite('asph',0,-.06,-19.4,16,.12,24,0);k.boite('dallet',-9.5,.06,-19.4,3,.14,24,0);k.boite('brique',14,3,-19.4,6,6,24,0);return fin(k)
def observateurs(): return [(x,1.7,z) for x in(-20.,-18.,-15.,-13.,-9.6) for z in(-23.8,-21.,-19.4,-17.6,-15.)]+[(-6,1.7,-19.4),(-12.2,1.7,-15.7),(-14.9,1.7,-15.0),(-18.5,1.7,-14.9)]
def lumieres(g):
    pose_lumieres(g,.10);lampe(g,(-7.5,4.9,-13.),105*9/12,(1,.60,.24),.25);g['surface']((-10.7,2.4,-19.4),(-14,0,-19.4),16,(.55,.62,.86),3.6,2.2)
    for q in geometrie.lum:
        p,w,c=q[:3];lampe(g,p,w,c,.18,vif=len(q)>3)
