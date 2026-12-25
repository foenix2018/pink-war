from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.refuge import *
# Rue des Passerelles : façades de l'appartement, du commandement et de la clinique, marquises de bois, garde-corps sur la cour (niveau 0)
CENTRE=(0,1.7,14.4);DMAX=34;SALE=.7;MOUILLE=.10;EXPO=3.2;COUPE=.8
X0=-26.85;X1=26.85;ZA=12.04;ZB=11.74;S=17.0;HF=3.86
def lettres(k,mat,mot,p,n,h,ep=.018,serre=1.08):
    """lettres découpées en relief ; p : centre, n : sortie du mur"""
    import bpy,bmesh;from mathutils import Matrix
    n=np.array(n,float);n/=np.linalg.norm(n);u=np.cross([0,1,0],n);c=bpy.data.curves.new('l','FONT');c.body=mot;c.size=h/.72;c.align_x='CENTER';c.extrude=ep/2;c.resolution_u=2;c.space_character=serre
    c.font=bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',check_existing=True);o=bpy.data.objects.new('l',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update()
    b=bmesh.new();b.from_mesh(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh());bpy.data.objects.remove(o);bmesh.ops.triangulate(b,faces=b.faces)
    q=np.array(p,float)+n*(ep/2)-np.array([0,h/2,0]);k.bm(mat,b,Matrix(((u[0],0,n[0],q[0]),(u[1],1,n[1],q[1]),(u[2],0,n[2],q[2]),(0,0,0,1))),40)
def enseigne(k,mot,x,y,z,w,h=.34,lum='chaud',fond='noir',sous=None):
    """caisson d'acier, tranche éclairée, lettres rapportées"""
    k.boite(fond,x,y,z+.07,w,h,.10,.010,seg=2);k.boite('acierb',x,y+h/2+.012,z+.08,w+.05,.022,.15,.005);k.boite(lum,x,y-h/2-.008,z+.09,w-.10,.012,.05,.002);[k.boite('acierb',x+e*w*.36,y,z+.01,.05,h*.7,.04,.004) for e in(-1,1)]
    lettres(k,'laineb' if 'laineb' in k.T else 'ivoireu',mot,(x,y+(.05 if sous else 0),z+.121),(0,0,1),h*(.36 if sous else .46))
    if sous: lettres(k,'passp',sous,(x,y-.095,z+.121),(0,0,1),.060,.010)
def portail(k,z,m,l,nom,sous,rg):
    """encadrement d'entrée : jambages d'acier plié, linteau lumineux, enseigne, seuil strié"""
    for e in(-1,1):
        x=m+e*(l/2+.11);k.boite('acierb',x,1.36,z+.085,.22,2.72,.17,.010,seg=2);k.boite('noyer',x,1.36,z+.176,.13,2.5,.014,.004,seg=2);k.boite('led',x-e*.118,1.36,z+.12,.008,2.4,.014,0);k.boite('laiton',x,.10,z+.175,.225,.18,.012,.003)
    k.boite('acierb',m,2.80,z+.12,l+.44,.16,.24,.010,seg=2);k.boite('led',m,2.716,z+.17,l,.008,.03,0);enseigne(k,nom,m,3.10,z+.03,l+.10,.38,'chaud','noir',sous)
    k.boite('acierc',m,.004,z+.28,l+.40,.010,.56,.002);[k.boite('noir',m,.010,z+.06+j*.05,l+.30,.004,.018,0) for j in range(10)]
def marquise(k,x0,x1,z,p,rg,pas=2.3,lum=True):
    """marquise : consoles en I, lambourdes de noyer, rive d'acier avec gouttière, lianes et suspensions"""
    y=3.46;n=max(1,int(round((x1-x0)/pas)))
    for i in range(n+1):
        x=x0+.08+(x1-x0-.16)*i/n;k.ipe('acierb',(x,y,z),(x,y,z+p),.14,.08,.008);k.tuyau('acierb',[(x,y+.62,z+.01),(x,y+.10,z+p*.72)],.012,8,.02,2);k.boite('acierb',x,y+.60,z+.012,.10,.20,.024,.004);k.boite('acierb',x,y-.02,z+.012,.12,.28,.024,.004)
    k.boite('acierb',(x0+x1)/2,y,z+p+.012,x1-x0+.02,.20,.024,.004);k.boite('acierb',(x0+x1)/2,y-.095,z+p+.05,x1-x0+.02,.012,.08,.003)
    lattes(k,x0+.04,x1-.04,z+.05,z+p-.03,y-.115,'x',.128,.050,.055,'noyer','acierb');
    for i in range(n):
        x=x0+.08+(x1-x0-.16)*(i+.5)/n;lum and min(abs(x-c) for c in(-18.5,0,18.5))>1.35 and suspension(k,x,2.62,z+p*.56,y-.14,'noir',.17)
    m=int((x1-x0)*1.5)
    for i in range(m):
        if rg.random()<.62: liane(k,x0+.2+(x1-x0-.4)*(i+float(rg.uniform(-.3,.3)))/max(1,m-1),y+.10,z+p+.05,float(rg.uniform(.25,.95)),rg)
def facade(k,rg):
    # commandement et clinique : enduit clair, soubassement de béton, joints creux ; appartement : enduit chaud
    def pan(m,x0,x1,z,t=()):
        e=.036;y1=HF
        for a,b in zip([x0]+[v[1] for v in t],[v[0] for v in t]+[x1]):
            k.boite('betcirc',(a+b)/2,.45,z-e/2,b-a,.90,e,.003);k.boite(m,(a+b)/2,(.93+y1)/2,z-e/2,b-a,y1-.93,e,.002);k.boite('acierb',(a+b)/2,.915,z-.012,b-a,.018,.024,.002);k.boite('acierb',(a+b)/2,.05,z+.006,b-a,.10,.014,.003)
            for x in np.arange(np.ceil(a/2.4)*2.4,b-.05,2.4): x-a>.1 and k.boite('joint',float(x),1.95,z+.0004,.012,2.05,.003,0)
        for a,b in t: k.boite(m,(a+b)/2,(2.72+y1)/2,z-e/2,b-a,y1-2.72,e,.002)
    pan('endb',X0,-11.30,ZB,[(-20.10,-16.90)]);pan('endc',11.30,X1,ZB,[(16.90,20.10)])
    for m,a,b in(('endg',-11.31,-1.65),('endg',1.65,11.31)):
        k.boite('betcirc',(a+b)/2,.45,11.97,b-a,.90,.14,.003);k.boite(m,(a+b)/2,(.93+HF)/2,11.97,b-a,HF-.93,.14,.002);k.boite('acierb',(a+b)/2,.915,ZA-.006,b-a,.018,.024,.002);k.boite('acierb',(a+b)/2,.05,ZA+.006,b-a,.10,.014,.003)
        for x in np.arange(np.ceil(a/2.4)*2.4,b-.05,2.4): .1<x-a and k.boite('joint',float(x),1.95,ZA+.0004,.012,2.05,.003,0)
    k.boite('endg',0,(2.72+HF)/2,11.97,3.32,HF-2.72,.14,.002)
    for e in(-1,1): k.boite('endg',e*11.165,HF/2,11.86,.29,HF,.34,.004);k.boite('acierb',e*11.165,.05,11.90,.31,.10,.29,.003)
    k.boite('acierb',0,HF+.04,11.96,2*X1,.08,.42,.008);k.chemin('galva',(X0+.1,HF-.24,11.90),(-11.4,HF-.24,11.90),.20,.05,[('cable',.014),('noir',.016)],None);k.chemin('galva',(11.4,HF-.24,11.90),(X1-.1,HF-.24,11.90),.20,.05,[('cable',.014),('noir',.016)],None)
    portail(k,ZB,-18.5,3.20,'COMMANDEMENT','VEILLE  ·  TRANSMISSIONS',rg);portail(k,ZB,18.5,3.20,'CLINIQUE','SOINS  ·  INGÉNIERIE',rg);portail(k,ZA,0,3.30,'APPARTEMENT','GHJU  ·  LYLU',rg)
def panneau(k,x,y,z,t1,t2,w=1.60): k.boite('noir',x,y,z+.03,w,.46,.05,.008,seg=2);k.boite('laiton',x,y-.215,z+.058,w-.06,.012,.006,0);lettres(k,'ivoireu',t1,(x,y+.06,z+.055),(0,0,1),.092,.008);lettres(k,'passp',t2,(x,y-.10,z+.055),(0,0,1),.055,.006);k.boite('led',x,y+.25,z+.07,w-.1,.010,.02,0)
def commerces(k,rg):
    z=ZB+.004
    # étal de troc (ouest) : rayonnage profond, caisses, bocaux, livres, lampe
    x0,x1=-24.79,-21.21;m=(x0+x1)/2;d=.27;[k.boite('noyerf',x,1.065,z+d/2,.045,2.13,d,.006,seg=2) for x in(x0+.02,m-.60,m+.60,x1-.02)];[k.boite('noyer',m,y,z+d/2,x1-x0-.04,.032,d,.005,seg=2) for y in(.12,.56,.98,1.36,1.74,2.11)];k.boite('noyerf',m,1.10,z+.008,x1-x0-.06,2.0,.014,0);k.boite('led',m,2.085,z+d-.03,x1-x0-.2,.010,.014,0)
    B=[(x0+.07,m-.64),(m-.56,m+.56),(m+.64,x1-.07)]
    for i,(a,b) in enumerate(B):
        for j,y in enumerate((.136,.576,.996,1.376,1.756)):
            t=(i*2+j)%5
            if t==0: livres(k,a,y,z+.03,z+.23,b-a-.1,1,rg,.22,'x') if 0 else [k.boite(str(rg.choice(['bordl','bleul','ocrel','vertl','grisl'])),a+.03+q*.036,y+.105+.012*float(rg.uniform(-1,1)),z+.13,.030,.21,.15,.002) for q in range(int((b-a-.1)/.036))]
            elif t==1: [k.boite(('kraft','carton','planche')[q%3],a+.17+q*.34,y+.12,z+.135,.30,.23,.22,.008,seg=2,ry=float(rg.uniform(-.05,.05))) or k.boite('papier',a+.17+q*.34,y+.13,z+.249,.12,.07,.003,0) for q in range(int((b-a)/.34))]
            elif t==2: [k.cyl(('verreb','ocrel','terrec','verreb','bordl')[q%5],(a+.10+q*.135,y,z+.14),(a+.10+q*.135,y+.17+.03*(q%3),z+.14),.050,n=16) or k.cyl('laiton',(a+.10+q*.135,y+.17+.03*(q%3),z+.14),(a+.10+q*.135,y+.19+.03*(q%3),z+.14),.051,n=16) for q in range(int((b-a-.1)/.135))]
            elif t==3: [mou(k,('laine','bleut','lainec','bordt')[(q+i)%4],a+.18+q*.33,y+.045+.075*r_,z+.135,.29,.075,.21,3,7,plis=.003,graine=q+r_) for q in range(int((b-a)/.33)) for r_ in range(3)]
            else: [k.cyl('terrec',(a+.16+q*.30,y,z+.14),(a+.16+q*.30,y+.13,z+.14),.055,.075,n=18) or buisson(k,a+.16+q*.30,y+.20,z+.14,.09,.22,rg,12) for q in range(int((b-a-.1)/.30))]
    enseigne(k,'TROC',m,2.42,z,1.30,.32)
    # mur végétal et tableau d'annonces (commandement est)
    x0,x1=-16.60,-12.70;a=-15.35;k.boite('noyerf',a,1.52,z+.025,2.3,1.30,.05,.010,seg=2);k.boite('liege',a,1.52,z+.054,2.14,1.14,.012,.003)
    cadre(k,'affrefuge',(a-.72,1.55,z+.062),(0,0,1),.46,.66,'noir',.0,False);cadre(k,'affaegis',(a+.78,1.55,z+.062),(0,0,1),.46,.66,'noir',.0,False)
    for i in range(13): k.boite(('papier','kraft','passp','papier')[i%4],a-.30+(i%5)*.19,1.88-(i//5)*.32+.03*((i*7)%3),z+.064+.001*(i%3),.15,.20,.002,0,rz=.07*((i*5)%3-1));k.cyl(('rouge','laiton','bleu')[i%3],(a-.30+(i%5)*.19,1.96-(i//5)*.32+.03*((i*7)%3),z+.066),(a-.30+(i%5)*.19,1.96-(i//5)*.32+.03*((i*7)%3),z+.078),.006,n=8)
    k.boite('noyer',a,.44,z+.20,2.30,.05,.38,.012,seg=3);[k.tuyau('acierb',[(a+e*.95,.01,z+.06),(a+e*.95,.41,z+.06),(a+e*.95,.41,z+.34),(a+e*.95,.01,z+.34)],.013,8,.03,3) for e in(-1,1)];coussin(k,'bordt',a-.75,.53,z+.18,.42,.42,.12,rx=-1.45,graine=3)
    for i in range(3): k.boite('acierb',-13.32,.62+i*.62,z+.085,1.10,.17,.17,.008,seg=2);k.boite('terre',-13.32,.70+i*.62,z+.085,1.04,.015,.12,0);[buisson(k,-13.75+j*.29,.82+i*.62,z+.12,.13,.34,rg,17) for j in range(4)]
    # façade de l'appartement : boîtes aux lettres, fontaine, bibliothèque de rue, outils partagés
    z=ZA+.004;m=-8.98;k.boite('noyerf',m,1.10,z+.11,2.40,1.92,.22,.010,seg=2)
    for i in range(6):
        for j in range(4): x=m-1.0+i*.40;y=.46+j*.43;g=j==0;k.boite(('laqueb','vertl','bleul','bordl')[(i*3+j)%4] if not g else 'acierb',x,y,z+.226,.37,.40,.016,.006,seg=2);not g and k.boite('noir',x,y+.12,z+.236,.24,.022,.006,.002);not g and k.boite('papier',x,y-.02,z+.2355,.15,.05,.002,0);k.cyl('laiton',(x+.13,y-.12,z+.234),(x+.13,y-.12,z+.246),.013,n=12)
    k.boite('led',m,2.075,z+.20,2.2,.010,.02,0);lettres(k,'ivoireu','COURRIER DU REFUGE',(m,2.20,z),(0,0,1),.085,.012)
    m=-5.86;k.boite('inox',m-.45,.58,z+.14,.62,1.16,.28,.014,seg=3);k.boite('noir',m-.45,1.17,z+.14,.54,.012,.20,.004);k.tuyau('acierc',[(m-.45,1.17,z+.05),(m-.45,1.46,z+.05),(m-.45,1.46,z+.17),(m-.45,1.40,z+.17)],.014,10,.05,5);k.boite('ledb',m-.45,1.06,z+.284,.20,.012,.004,0);lettres(k,'noir','EAU FILTRÉE',(m-.45,.82,z+.281),(0,0,1),.045,.004)
    [k.cyl('verreb',(m+.18+i*.13,.98,z+.12),(m+.18+i*.13,1.20,z+.12),.042,n=16) or k.cyl('noir',(m+.18+i*.13,1.20,z+.12),(m+.18+i*.13,1.23,z+.12),.028,n=14) for i in range(6)];k.boite('noyer',m+.5,.96,z+.13,.98,.035,.25,.006,seg=2);k.boite('noyerf',m+.5,.47,z+.12,.94,.92,.22,.008,seg=2);[k.boite('noyer',m+.26+i*.47,.47,z+.236,.45,.86,.014,.005,seg=2) or k.boite('laiton',m+.40+i*.20,.62,z+.248,.012,.14,.012,.003) for i in range(2)]
    panneau(k,-3.86,2.15,z,'RUE DES PASSERELLES','OUEST  ·  COUR  ·  EST');panneau(k,3.86,2.15,z,'ÉTAGE 02  ·  AEGIS','APPARTEMENTS  ·  SERVICES')
    k.boite('noyer',3.86,1.30,z+.02,1.50,1.02,.04,.010,seg=2);image(k,'cartemur',(3.86,1.30,z+.043),(0,0,1),1.38,.90,d=.002);cadre(k,'photo2',(-3.86,1.35,z),(0,0,1),.95,.70,'noyerf',.05)
    souvenir(k,5.85,1.62,z,1,1.72,1.10);lettres(k,'passp','ON NE VOUS OUBLIE PAS',(5.85,2.36,z),(0,0,1),.095,.004)
    m=8.96;k.boite('planche',m,1.34,z+.012,2.30,1.36,.024,.005);[k.boite('jauneu' if j%3==0 else 'acierc',m-.95+j*.235,1.62-.02*(j%2),z+.040,.030,.36,.020,.004) or k.boite(('bordl','noir','bleul')[j%3],m-.95+j*.235,1.36-.02*(j%2),z+.042,.042,.17,.032,.010,seg=2) for j in range(9)]
    k.boite('noyer',m,.90,z+.14,2.36,.045,.28,.008,seg=2);[k.boite(('vertl','grisl','bordl')[i%3],m-.80+i*.80,.52,z+.13,.72,.64,.24,.010,seg=2) or k.boite('laiton',m-.80+i*.80,.70,z+.256,.20,.018,.014,.004) for i in range(3)];[k.boite('acierc',m-.95+i*.50,1.05,z+.040,.20,.03,.016,.003,rz=.3*(i%2)) for i in range(5)]
    # clinique : armoire de premiers secours, croix, casiers techniques
    z=ZB+.004;m=23.1;k.boite('laqueb',m,.36,z+.12,3.40,.52,.24,.010,seg=2);k.boite('laqueb',m,1.10,z+.008,3.40,1.94,.016,0);[k.boite('laqueb',m+u,1.10,z+.12,.035,1.94,.24,.005,seg=2) for u in(-1.68,-.84,0,.84,1.68)];[k.boite('laqueb',m,y,z+.115,3.36,.024,.22,.004) for y in(.63,1.06,1.50,2.05)]
    for i in range(4):
        x=m-1.26+i*.84;k.boite('verref',x,1.34,z+.236,.78,1.40,.006,0);[k.boite('acierc',x,y,z+.238,.80,.022,.018,.003) for y in(.645,2.035)];[k.boite('acierc',x+e*.395,1.34,z+.238,.020,1.40,.018,.003) for e in(-1,1)];k.boite('acierc',x+.30,1.30,z+.258,.012,.18,.014,.003);k.boite('laiton',x,.36,z+.246,.16,.014,.014,.004)
        for y in(.642,1.072,1.512):
            u=-.33
            while u<.30:
                t=int(rg.integers(4));w=float(rg.uniform(.07,.13));h=float(rg.uniform(.12,.30))
                if t<2: k.boite(str(rg.choice(['laqueb','bleuc','kraft','roset','vertc'])),x+u+w/2,y+h/2,z+.12,w-.012,h,.13,.004);k.boite('laqueb',x+u+w/2,y+h*.62,z+.1862,w*.6,h*.22,.002,0)
                else: k.cyl(str(rg.choice(['verreb','ivoireu','ocrel'])),(x+u+w/2,y,z+.13),(x+u+w/2,y+h*.7,z+.13),w*.40,n=14);k.cyl('laqueb',(x+u+w/2,y+h*.7,z+.13),(x+u+w/2,y+h*.7+.03,z+.13),w*.26,n=12)
                u+=w+.01
    k.boite('led',m,2.034,z+.20,3.2,.008,.02,0);[k.boite('neonv' if 0 else 'rosel',m,2.62,z+.06,a,b,.03,.006) for a,b in((.36,.12),(.12,.36))];lettres(k,'ivoireu','PREMIERS SECOURS',(m,2.26,z),(0,0,1),.085,.012)
    m=14.56;[k.boite('grisl' if i%2 else 'acierb',m-1.75+i*.50,1.04,z+.12,.485,2.02,.23,.008,seg=2) or k.grille('acierc','noir',m-1.75+i*.50,1.74,z+.236,.28,.16,(0,0,1),5) or k.boite('laiton',m-1.58+i*.50,1.02,z+.246,.014,.12,.018,.004) or k.boite('papier',m-1.75+i*.50,1.50,z+.2365,.16,.05,.002,0) for i in range(8)]
def geometrie():
    k=Kit();palette(k);refuge(k,endb='betonm',endc='betons',endg='parp');rg=np.random.default_rng(211)
    # sol : dalles de béton ciré, caniveau à grille, bande de bois le long du garde-corps, rive d'acier
    k.boite('betonm',0,-.02,12.22,2*X1,.04,1.66,0);k.boite('alub',0,-.006,13.06,2*X1,.016,.05,.002);tolee(k,X0,X1,13.08,16.98,0,rg,.14);danger(k,-9.,4.68,16.72,16.86);danger(k,-26.6,-9.2,16.72,16.86)
    k.boite('coffs',0,-.19,14.2,2*X1,.24,5.6,0);k.boite('acierb',0,-.16,S+.014,2*X1,.36,.028,.004);k.boite('acierb',0,.012,S-.01,2*X1,.024,.09,.004)
    facade(k,rg);commerces(k,rg)
    marquise(k,-26.5,-11.45,ZB,2.55,rg);marquise(k,-10.9,7.6,ZA,2.25,rg);marquise(k,16.75,26.5,ZB,2.45,rg)
    rampe(k,(-9.0,S),(4.68,S));rampe(k,(8.32,S),(10.36,S));rampe(k,(X0,11.86),(X0,S));rampe(k,(X1,11.86),(X1,16.86))
    # jardinières accrochées au garde-corps, côté cour
    for a,b in((-8.6,-5.2),(-4.6,-1.2),(-.6,2.8)):
        m=(a+b)/2;k.boite('noyerf',m,.72,S+.17,b-a,.24,.20,.010,seg=2);k.boite('terre',m,.83,S+.17,b-a-.05,.02,.15,0);[k.boite('acierb',x,.80,S+.08,.03,.32,.17,.003) for x in(a+.3,m,b-.3)]
        [buisson(k,a+.22+i*(b-a-.44)/8,.98,S+.17,.15,.36,rg,15) for i in range(9)];[liane(k,a+.15+i*(b-a-.3)/11,.84,S+.29,float(rg.uniform(.5,1.7)),rg) for i in range(12)]
    # bancs, bacs et vélo contre le garde-corps
    for x in(-7.2,1.6): r=R(k,x,0,16.62,np.pi);r.b('noyer',0,.44,0,1.9,.055,.42,.014,3);[r.t('acierb',[(e*.78,.01,-.15),(e*.78,.41,-.15),(e*.78,.41,.15),(e*.78,.01,.15)],.014,8,.03,3) for e in(-1,1)]
    for x in(-4.3,4.1,7.35): cachepot(k,x,0,16.58,.25,rg,.46,'terrec' if x<0 else 'terren');buisson(k,x,.80,16.58,.36,1.15,rg,24)
    for x in(-26.35,-11.75,26.35): z=12.35 if x>-20 else 12.2;cachepot(k,x,0,z,.24,rg,.44,'terren');buisson(k,x,.78,z,.34,1.05,rg,22)
    echelle(k,rg)
    # poste de garde : sacs de sable, filet, malles, eau, groupe ; tôles rapportées sur les façades
    sacs(k,-13.0,16.36,0,6,6,rg,0,'jute');sacs(k,-14.55,15.86,np.pi/2,3,6,rg,0,'jute');filet(k,-17.6,-10.4,13.9,16.9,3.05,rg,.35);[k.cyl('alub',(x,0,16.80),(x,3.10,16.80),.026,n=10) for x in(-17.6,-10.4)];[k.cyl('alub',(x,3.05,14.2),(x,3.08,16.9),.018,n=8) for x in(-17.6,-10.4)]
    citerne(k,-20.6,0,16.20);jerrycan(k,-19.8,0,16.35,1.4);jerrycan(k,-19.6,0,16.35,1.5,'sable');groupe(k,-24.2,0,16.35);cable(k,(-24.2,.6,16.3),(-25.9,3.3,14.2),.3,.012,'noir');jerrycan(k,-23.3,0,16.5,.2,'orangem')
    malle(k,-15.4,0,16.45,.05);malle(k,-15.4,.35,16.47,-.08,.70,.30,.40,'sable');malle(k,-16.4,0,16.45,-.04,.80,.34,.46,'vertm');paquetage(k,-16.4,.36,16.45,.3,rg);paquetage(k,-2.75,0,12.36,.1,rg);paquetage(k,2.95,0,12.36,-.2,rg)
    projecteur(k,-10.0,0,16.45,2.6);projecteur(k,26.0,0,13.9,-1.9);sirene(k,-11.9,3.30,ZB);malle(k,17.6,0,16.3,1.5);malle(k,17.6,.35,16.3,1.62,.66,.28,.40,'sable')
    for a,b in((-26.7,-25.0),(-20.95,-20.35),(20.35,21.3),(25.0,26.7),(11.5,12.6)): bardage(k,a,b,.95,2.85,ZB,1,rg)
    affiche(k,'garde',-16.6+.0,2.62,ZB+.004,1,1.0,.69) if 0 else None;affiche(k,'rations',-10.55,1.55,ZA+.004,1,.52,.73);affiche(k,'consignes',1.98+.62,2.35,ZA+.004,1,.44,.62)
    linge(k,(-8.9,2.35,16.75),(4.3,2.35,16.75),rg,.10,('toile','toilek','drapb','couv','bleut'),.42);[k.cyl('alub',(x,0,16.80),(x,2.40,16.80),.022,n=10) for x in(-8.9,-2.3,4.3)]
    [cable(k,(a,3.7,ZA+.05),(b,3.2,16.95),.35,.012,'noir') for a,b in((-10.5,-8.),(-3.2,-5.),(3.4,4.4))]
    # guirlandes au-dessus du vide, entre les marquises et la bibliothèque
    G.clear()
    for a,b in(((-26.4,3.5,14.4),(-9.2,3.3,16.9)),((-9.2,3.3,16.9),(4.6,3.5,14.5))): G.extend(guirlande(k,a,b,.45,.62,'guirl',.08,rg))
    k.extincteur('rouge','noir',-12.15,.85,ZB,(0,0,1));k.extincteur('rouge','noir',11.75,.85,ZB,(0,0,1));k.coffret('grisl','acierc',2.55,1.45,ZA,.34,.52,.14,(0,0,1),['vVert','vVert']);interrupteur(k,(-2.45,1.2,ZA),(0,0,1))
    return fin(k)
def echelle(k,rg):
    """échelle à crinoline du poste de défense : elle quitte la rue contre la paroi et entre dans la voûte"""
    x,z,H=-26.36,16.08,10.9;w=.24
    # pied : dalle d'ancrage, sabots boulonnés, bande de danger autour de la sortie
    k.boite('acierb',x,.012,z,.30,.024,.74,.006,seg=2)
    for e in(-1,1):
        k.tuyau('alub',[(x,.02,z+e*w),(x,H,z+e*w)],.027,12,.02,2);k.boite('acierb',x,.07,z+e*w,.11,.12,.10,.006,seg=2)
        [k.cyl('acierc',(x+u,.022,z+e*(w+.075)),(x+u,.046,z+e*(w+.075)),.012,n=6) for u in(-.09,.09)]
    danger(k,-26.02,-25.90,15.60,16.56)
    # barreaux tous les 28 cm, striés, avec leur bague
    for i in range(1,int(H/.28)):
        y=i*.28;k.cyl('alub',(x,y,z-w),(x,y,z+w),.0155,n=10,bouts=False);[k.cyl('acierc',(x,y,z+e*(w-.012)),(x,y,z+e*(w-.034)),.021,n=10) for e in(-1,1)]
        k.cyl('noir',(x,y,z-.15),(x,y,z+.15),.0172,n=10,bouts=False) if i<9 else None
    # attaches au rocher : bras en U, platine et deux tiges d'ancrage
    for y in(1.75,3.9,6.05,8.2,10.2):
        for e in(-1,1): k.tuyau('acierb',[(x,y,z+e*w),(x-.42,y,z+e*(w+.10)),(-27.95,y+.05,z+e*(w+.10))],.018,8,.05,3);k.boite('acierc',x-.012,y,z+e*w,.075,.07,.075,.006,seg=2)
        k.boite('acierb',-27.45,y+.03,z,.03,.05,.82,.004)
    # crinoline à partir de 2,35 m : arceaux et cinq lisses
    A=np.linspace(-1.25,1.25,15)*np.pi/1.72;arc=lambda y:[(x+.02+.36*(1+np.cos(a)) if abs(a)<1.9 else x+.02+.36*(1+np.cos(a)),y,z+.37*np.sin(a)) for a in A]
    Y=np.arange(2.35,H-.2,.92)
    for y in Y:
        P=[(x,float(y),z-w)]+[(max(p[0],x),float(y),p[2]) for p in arc(y)]+[(x,float(y),z+w)];k.tuyau('jauneu',P,.013,8,.03,2)
    for j in(2,4,7,10,12): p=arc(0)[j];k.cyl('jauneu',(max(p[0],x),2.35,p[2]),(max(p[0],x),float(Y[-1]),p[2]),.011,n=8)
    # manchon d'acier où l'échelle entre dans la roche, éclairé d'en haut
    k.cyl('acierb',(x+.26,9.55,z),(x+.26,H+1.4,z),.62,n=30,bouts=False);k.cyl('noir',(x+.26,H+1.4,z),(x+.26,9.60,z),.585,n=30,bouts=False)
    k.tuyau('acierc',[(x+.26+.62*np.cos(a),9.55,z+.62*np.sin(a)) for a in np.linspace(0,2*np.pi,31)],.028,8,.01,2)
    # gaine de munitions, câble de la ligne de veille, coffret d'appel
    k.tuyau('galva',[(x-.30,.05,z+.62),(x-.30,H,z+.62)],.045,14,.02,2);[k.boite('acierb',x-.30,y,z+.62,.12,.035,.12,.004) for y in(1.2,3.4,5.6,7.8)]
    k.tuyau('noir',[(x-.30,1.20,z-.55),(x-.31,4.,z-.57),(x-.30,H,z-.55)],.012,6,.04,3)
    k.boite('acierb',x-.22,1.28,z-.55,.10,.44,.32,.012,seg=3);k.boite('noir',x-.165,1.36,z-.55,.012,.16,.24,.004);k.cyl('rouge',(x-.17,1.16,z-.62),(x-.135,1.16,z-.62),.032,n=20);k.cyl('ivoireu',(x-.17,1.16,z-.49),(x-.150,1.16,z-.49),.020,n=16)
    # panneau au-dessus de l'accès, tourné vers la rue
    k.boite('noir',x+.30,2.02+.0,z-.86,1.02,.42,.035,.010,seg=2);k.boite('jauneu',x+.30,2.21,z-.884,.98,.022,.006,0);lettres(k,'ivoireu','POSTE DE DÉFENSE',(x+.30,2.09,z-.880),(0,0,-1),.082,.007,1.);lettres(k,'jauneu','ADMT  ·  ACCÈS SOMMET',(x+.30,1.93,z-.880),(0,0,-1),.050,.005,1.)
    [k.cyl('alub',(x+.30+e*.42,.0,z-.845),(x+.30+e*.42,2.23,z-.845),.018,n=10) for e in(-1,1)] if 0 else [k.cyl('alub',(x+e,.0,z-.845),(x+e,2.25,z-.845),.020,n=10) for e in(-.14,.74)]
    # caisses de bandes au pied, prêtes à monter
    malle(k,-26.45,0,15.0,1.57,.62,.30,.38,'vertm');malle(k,-26.45,.31,15.02,1.50,.58,.26,.36,'sable')
G=[]
def contexte():
    k=Kit();palette(k);k.boite('endc',18.6,1.94,17.14,16.4,3.88,.28,0);k.boite('noyer',18.6,-.02,21,16,.04,8,0);k.boite('roche' if 'roche' in k.T else 'betonf',0,12.5,20,70,.5,80,0)
    [k.boite('betonf',e*31.5,-4,20,.5,34,80,0) for e in(-1,1)];k.boite('betonf',0,-4,54,64,34,.5,0);k.boite('betcirc',0,-4.65,25,54,.1,24,0);k.boite('betcirc',-17.8,-.06,22,17.6,.10,10,0)
    k.boite('acierc',15.16,2.38,14.6,1.97,.19,4.1,0);k.boite('acierc',17.5,4.05,16.5,2.1,.19,3.2,0);k.boite('coffs',0,4.95,9.7,17,.2,2.5,0)
    n=15
    for i in range(n): k.boite('acierc',8.23+5.95*(i+.5)/n,2.475*(i+.5)/n,15.77,.40,.05,1.86,0);k.boite('acierc',14.18-5.95*(i+.5)/n,2.475+2.475*(i+.5)/n,13.5,.40,.05,1.86,0)
    for i in range(25): k.boite('acierc',25.18-6.64*(i+.5)/25,4.15*(i+.5)/25,16.06,.27,.05,1.68,0)
    k.boite('led',-18.5,3.0,8,6,.05,1,0);k.boite('led',18.5,3.0,8,6,.05,1,0);return fin(k)
def observateurs(): return [(float(x),y,z) for x in np.arange(-25.6,26,3.4) for y in(.6,1.7,2.9) for z in(12.6,14.6,16.3)]+[(float(x),y,19.5) for x in(-6,0,3) for y in(-3,1.7)]
def lumieres(g):
    g['nuit'](.10,(.46,.44,.60))
    def m(x0,x1,z,p,n):
        for i in range(n): x=x0+.08+(x1-x0-.16)*(i+.5)/n;min(abs(x-c) for c in(-18.5,0,18.5))>1.35 and lampe(g,(x,2.62,z+p*.56),24,(1,.74,.46),.05)
    m(-26.5,-11.45,ZB,2.55,7);m(-10.9,7.6,ZA,2.25,8);m(16.75,26.5,ZB,2.45,4)
    for x,z in((-18.5,ZB),(0,ZA),(18.5,ZB)): g['surface']((x,2.69,z+.20),(x,0,z+.45),22,(1,.80,.60),3.0,.05);g['surface']((x,2.86,z+.14),(x,2.0,z+.5),5,(1,.78,.55),3.0,.04)
    for x,z,l in((-23.0,ZB,3.3),(-8.98,ZA,2.2),(5.85,ZA,1.8),(23.1,ZB,3.1)): g['surface']((x,2.02,z+.27),(x,.5,z+.6),9,(1,.78,.55),l,.03)
    for x,y,z in G: lampe(g,(x,y,z),20,(1,.70,.40),.05)
    g['surface']((-10.0,1.84,16.38),(-12.5,1.0,13.),26,(.86,.92,1),.28,.20);g['surface']((25.93,1.84,13.88),(21,1.2,13.),26,(.86,.92,1),.28,.20)
    for x in(-18.5,18.5): g['surface']((x,2.2,11.2),(x,.8,14),18,(1,.88,.74),2.8,1.6)
    lampe(g,(-26.1,11.6,16.08),90,(1,.80,.58),.12);g['surface']((-25.6,3.3,15.0),(-26.36,.8,16.1),16,(1,.78,.52),.22,.12)
    g['surface']((0,9.5,30),(0,0,16),300,(.60,.56,.78),24,10)
