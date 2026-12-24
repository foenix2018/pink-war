# Mobilier de l'atelier de NOX : modèle Blender → dist/assets/nox/atelier-nox.glb.gz
# Repère du poste : x le long de la table, y haut, joueur du côté −z. Les bras sont dans leur repère propre (y : axe du segment, z : axe des rotules).
import sys,json,gzip,struct,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kit import Kit
from zones.pieces import tourne,vis6
FINIS=('steel','dark','black','rubber','mat','yellow','grey','green','cyan','orange')
def neuf():
    k=Kit();B=k.boite
    for f in FINIS: k.mat(f,'808080')
    def boite(mat,x,y,z,w,h,d,b=.008,seg=1,**q): B(mat,x,y,z,w,h,d,0 if b<=.003 else b,seg=seg if b>=.008 else 1,**q)   # chanfreins invisibles : pas de triangles
    k.boite=boite;return k
TOP,TW,TD=.94,3.0,.85
def bride(k,m,a,b,r,n=6,vis='steel',e=.012):
    """bride boulonnée dans l'axe a→b"""
    a,b=np.array(a,float),np.array(b,float);d=(b-a)/np.linalg.norm(b-a);k.cyl(m,tuple(a),tuple(b),r,n=20,ch=.003);u=np.cross(d,[0,0,1] if abs(d[2])<.9 else [1,0,0]);u/=np.linalg.norm(u);v=np.cross(d,u)
    for q in np.arange(n)*2*np.pi/n: p=b+(u*np.cos(q)+v*np.sin(q))*r*.80;vis6(k,vis,tuple(p),tuple(p+d*e*.6),r*.10+.002)
def fiche(k,p,d,r):
    p,d=np.array(p,float),np.array(d,float);P=lambda t:tuple(p+d*t)
    k.cyl('steel',P(-r*1.2),P(r*.2),r*1.55,n=12,ch=.002);k.cyl('dark',P(r*.2),P(r*1.5),r*1.8,n=6);k.cyl('cyan',P(-r*.15),P(r*.15),r*1.66,n=12);k.cyl('rubber',P(r*1.5),P(r*3.2),r*1.35,r*1.05,n=10)
def poste():
    k=neuf();t=TOP
    # plateau : dalle bordée d'une lisse à gorge, tapis alvéolé en quatre plaques, rails latéraux
    k.boite('steel',0,t-.030,0,TW,.052,TD,.010,seg=2);k.boite('dark',0,t-.080,0,TW+.05,.044,TD+.05,.012,seg=2)
    for s in(-1,1): k.boite('grey',0,t-.056,s*(TD/2+.012),TW-.02,.012,.012,.002);k.boite('grey',s*(TW/2+.012),t-.056,0,.012,.012,TD-.02,.002)
    for i in range(4):
        x=(i-1.5)*(TW-.24)/4;k.boite('mat',x,t+.003,0,(TW-.24)/4-.012,.012,TD-.18,.004);[k.boite('rubber',x,t+.0095,(j-3)*.092,(TW-.24)/4-.05,.003,.050,0) for j in range(7)]
        [vis6(k,'steel',(x+a*.325,t+.006,b*.315),(x+a*.325,t+.012,b*.315),.007) for a in(-1,1) for b in(-1,1)]
    for s in(-1,1):   # profilé en C, serre-pièces à levier montés dessus
        z=s*(TD/2-.022);k.profil('grey',[(-.024,0),(.024,0),(.024,.034),(.008,.034),(.008,.026),(.016,.026),(.016,.008),(-.016,.008),(-.016,.026),(-.008,.026),(-.008,.034),(-.024,.034)],(-TW/2+.05,t-.002,z),(TW/2-.05,t-.002,z))
        for dx in(-1.05,-.3,.5,1.1):
            k.boite('dark',dx,t+.040,z,.105,.018,.056,.004,seg=2);[k.boite('yellow',dx+e*.036,t+.066,z,.012,.044,.044,.004,seg=2) for e in(-1,1)];k.cyl('steel',(dx-.050,t+.072,z),(dx+.050,t+.072,z),.007,n=8)
            k.boite('yellow',dx,t+.082,z-s*.045,.034,.016,.115,.005,seg=2,rx=s*.10);k.cyl('steel',(dx,t+.028,z-s*.090),(dx,t+.092,z-s*.090),.0065,n=8);k.cyl('rubber',(dx,t+.016,z-s*.090),(dx,t+.030,z-s*.090),.016,.012,n=12)
            k.tuyau('grey',[(dx,t+.080,z+s*.004),(dx,t+.118,z+s*.022),(dx,t+.134,z+s*.052)],.0075,7,.02,3);k.cyl('rubber',(dx,t+.128,z+s*.042),(dx,t+.150,z+s*.074),.011,n=8,ch=.003)
    k.boite('dark',0,t-.105,-TD/2-.022,TW-.06,.030,.022,.004);k.boite('cyan',0,t-.105,-TD/2-.034,TW-.14,.010,.004,0)
    # longeron caissonné et ses goussets
    k.boite('dark',0,t-.165,0,TW-.6,.085,.34,.014,seg=2)
    for x in np.arange(-1.0,1.01,.4): k.boite('grey',float(x),t-.165,0,.018,.096,.354,.003)
    for x in(-.8,-.4,0,.4,.8): k.boite('black',x,t-.165,-.1705,.24,.040,.004,.002)
    # pieds : colonne télescopique, soufflet, vérin, piètement en étoile sur patins réglables
    for x in(-1.1,1.1):
        k.boite('dark',x,t-.115,0,.34,.030,.56,.006,seg=2);k.boite('grey',x,.60,0,.150,.42,.200,.016,seg=2);k.boite('dark',x,.27,0,.190,.40,.240,.018,seg=2)
        tourne(k,'rubber',(x,t-.235,0),[(.10,0)]+[q for i in range(4) for q in((.128,.012+i*.026),(.100,.025+i*.026))]+[(.10,.105)],20)
        [k.boite('black',x+e*.0965,.27,0,.004,.24,.12,.002) for e in(-1,1)];k.boite('yellow',x,.35,-.1225,.11,.05,.004,.001);[k.boite('black',x-.035+i*.035,.35,-.125,.012,.052,.002,0,rz=.6) for i in range(3)]
        for e in(-1,1):
            k.profil('dark',[(-.055,0),(.055,0),(.048,.050),(-.048,.050)],(x,.030,e*.08),(x,.030,e*.375));k.boite('grey',x,.052,e*.372,.100,.055,.030,.008,seg=2)
            k.cyl('steel',(x,.012,e*.335),(x,.10,e*.335),.013,n=10);vis6(k,'steel',(x,.080,e*.335),(x,.094,e*.335),.022);tourne(k,'rubber',(x,0,e*.335),[(0,0),(.046,0),(.050,.006),(.042,.018),(.018,.026),(0,.026)],18)
            m=[(x+a,.085,e*.13) for a in(-.05,.05)];k.boite('grey',x,.120,e*.150,.014,.13,.07,.004,rx=e*.5)
        k.cyl('steel',(x+(.135 if x<0 else -.135),.20,-.02),(x+(.135 if x<0 else -.135),.55,-.02),.014,n=10);k.cyl('grey',(x+(.135 if x<0 else -.135),.16,-.02),(x+(.135 if x<0 else -.135),.36,-.02),.024,n=12,ch=.003);k.boite('dark',x+(.115 if x<0 else -.115),.56,-.02,.08,.03,.05,.006);k.boite('dark',x+(.115 if x<0 else -.115),.17,-.02,.08,.03,.05,.006)
    # alimentation entre les pieds : châssis, façade en rack, poignées, ventilateur, disjoncteurs
    k.boite('dark',0,.205,.005,.70,.31,.37,.016,seg=2);k.boite('grey',0,.205,-.186,.66,.27,.014,.006,seg=2)
    for s in(-1,1): k.boite('grey',s*.355,.205,0,.022,.35,.41,.008,seg=2);k.tuyau('steel',[(s*.315,.12,-.193),(s*.315,.12,-.232),(s*.315,.29,-.232),(s*.315,.29,-.193)],.008,8,.02,3);[k.cyl('rubber',(s*.27,.0,b*.14),(s*.27,.050,b*.14),.028,.022,n=14) for b in(-1,1)]
    [k.boite('grey',0,.372,-.15+i*.05,.60,.012,.026,.003) for i in range(7)];k.boite('black',0,.363,0,.62,.006,.34,0)
    k.boite('black',-.135,.245,-.1945,.25,.115,.006,.003);k.boite('cyan',-.135,.215,-.1985,.20,.006,.002,0)
    for i in range(5): k.boite('black',-.225+i*.045,.262,-.200,.036,.044,.010,.003);k.boite('green' if i<3 else 'cyan' if i<4 else 'orange',-.225+i*.045,.274,-.2062,.020,.008,.003,.001);k.boite('steel',-.225+i*.045,.256,-.207,.012,.016,.010,.002,rx=.4)
    tourne(k,'black',(.17,.205,-.194),[(.090,0),(.098,0),(.098,-.010),(.088,-.012),(.082,-.004)],24,'z');k.cyl('black',(.17,.205,-.192),(.17,.205,-.196),.085,n=24);k.cyl('grey',(.17,.205,-.196),(.17,.205,-.206),.022,n=14)
    for q in np.arange(7)*2*np.pi/7: k.boite('grey',.17+.050*np.cos(q),.205+.050*np.sin(q),-.199,.055,.024,.003,.001,rz=q,rx=.0,ry=.3)
    for r in(.036,.058,.080): k.tuyau('steel',[(.17+r*np.cos(a),.205+r*np.sin(a),-.209) for a in np.linspace(0,2*np.pi,15)],.0022,4,.005,2)
    k.boite('black',-.135,.125,-.1945,.25,.060,.006,.002);[k.cyl('steel',(-.225+i*.06,.125,-.196),(-.225+i*.06,.125,-.206),.016,n=6) for i in range(4)];[k.cyl('black',(-.225+i*.06,.125,-.2055),(-.225+i*.06,.125,-.2075),.009,n=10) for i in range(4)]
    for x,b in((-.22,-.1),(0,.12),(.22,.1)): fiche(k,(x,.395,.06),(0,1,0),.022);fiche(k,(x+b,t-.225,.06),(0,-1,0),.022)
    fiche(k,(.375,.18,-.06),(1,0,0),.030);fiche(k,(-.375,.24,.05),(-1,0,0),.026)
    # coffret mural d'arrivée
    k.boite('dark',-.95,.62,.40,.24,.28,.076,.012,seg=2);k.boite('grey',-.95,.62,.358,.205,.245,.012,.006,seg=2);k.boite('cyan',-.95,.715,.351,.12,.010,.003,0);k.boite('black',-.95,.60,.350,.075,.095,.010,.004);k.cyl('yellow',(-.95,.60,.346),(-.95,.60,.330),.026,n=16,ch=.004);k.boite('yellow',-.95,.60,.324,.014,.060,.016,.004,seg=2,rz=.5);fiche(k,(-.95,.482,.39),(0,-1,0),.024)
    # prises de sonde sur le chant arrière
    for x in(-1.0,-.62,-.24,.16,.56,.94,1.3): k.boite('black',x,t+.026,.372,.086,.050,.050,.008,seg=2);k.cyl('steel',(x,t+.050,.375),(x,t+.058,.375),.015,n=12);k.boite('green',x+.028,t+.0525,.360,.012,.004,.008,.001);k.boite('grey',x,t+.026,.3455,.060,.020,.004,.001)
    # ratelier à outils : tournevis à manche cannelé, clé plate, fer à souder sur son ressort, plateau de visserie
    x0=-1.33;k.boite('dark',x0,t+.018,-.07,.25,.020,.50,.008,seg=2);[k.boite('grey',x0,t+.034,z,.225,.022,.022,.004) for z in(-.24,-.10)]
    for i in range(4):
        x=-1.405+i*.046;m='yellow' if i%2 else 'orange' if i==0 else 'grey';k.cyl('steel',(x,t+.048,-.30),(x,t+.048,-.13),.0045,n=8);k.boite('steel',x,t+.048,-.303,.010,.0025,.014,.001)
        tourne(k,'black' if m=='orange' else m,(x,t+.048,0),[(0,-.135),(.007,-.135),(.012,-.120),(.0095,-.105),(.0145,-.085),(.0150,-.045),(.011,-.034),(0,-.034)],8,'z')
    c=np.array([-1.375,t+.034,.075]);k.boite('steel',*c,.022,.007,.17,.003,ry=.35)
    for e in(-1,1):
        u=np.array([np.sin(.35),0,np.cos(.35)])*e;p=c+u*.100;k.cyl('steel',tuple(p-[0,.005,0]),tuple(p+[0,.005,0]),.023,n=14,ch=.002);k.cyl('dark',tuple(p-[0,.0055,0]),tuple(p+[0,.0056,0]),.012,n=6)
    pts=[(-1.262+.019*np.cos(a),t+.046+.019*np.sin(a),-.005+a*.0052) for a in np.arange(0,8*np.pi,np.pi/4)];k.tuyau('steel',pts,.0022,4,.004,2);k.cyl('steel',(-1.262,t+.046,-.02),(-1.262,t+.046,.06),.004,n=8);tourne(k,'black',(-1.262,t+.046,0),[(0,.055),(.006,.055),(.016,.062),(.011,.080),(.0135,.12),(.0125,.18),(.006,.195),(0,.195)],12,'z');k.cyl('orange',(-1.262,t+.046,-.034),(-1.262,t+.046,-.02),.0022,.0045,n=8);k.boite('dark',-1.262,t+.028,.05,.05,.012,.14,.004)
    X=1.34;k.boite('grey',X,t+.014,.04,.25,.010,.33,.004)
    for a,b,w,d in((0,-.165,.25,.008),(0,.165,.25,.008),(-.125,0,.008,.33),(.125,0,.008,.33),(-.042,0,.005,.32),(.042,0,.005,.32),(0,-.055,.24,.005),(0,.055,.24,.005)): k.boite('grey',X+a,t+.034,.04+b,w,.040,d,.002)
    rg=np.random.default_rng(6)
    for i in range(3):
        for j in range(3):
            for q in range(5):
                p=np.array([X+(i-1)*.083+rg.uniform(-.025,.025),t+.026+.004*(q%2),.04+(j-1)*.108+rg.uniform(-.034,.034)]);a=rg.uniform(0,6.28);u=np.array([np.cos(a),.12,np.sin(a)]);m=('steel','yellow','steel','grey','steel')[(i+j)%5];s=.6+.4*((i*2+j)%3)/2;vis6(k,m,tuple(p),tuple(p+u*.008*s),.0105*s)
                if (i+j)%3: k.cyl(m,tuple(p+u*.008*s),tuple(p+u*.034*s),.0052*s,n=6)
    # portique : deux IPE, chemin de roulement, traverses boulonnées, suspentes et butées
    Y=3.2
    for z in(-.46,.46):
        k.ipe('dark',(-2.1,Y,z),(2.1,Y,z),.15,.13,.010);k.boite('steel',0,Y-.083,z,4.16,.016,.050,.002);k.boite('steel',0,Y-.094,z,4.16,.010,.026,.002)
        for x in(-1.4,-.7,0,.7,1.4): [k.boite('dark',x,Y,z+e*.034,.010,.118,.052,.002) for e in(-1,1)]
        for x in(-2.06,2.06): k.boite('yellow',x,Y-.110,z,.05,.055,.075,.008,seg=2);k.cyl('rubber',(x-np.sign(x)*.025,Y-.110,z),(x-np.sign(x)*.050,Y-.110,z),.020,n=12)
        for x in(-1.75,1.75): k.boite('grey',x,Y+.082,z,.16,.012,.14,.003);[k.cyl('steel',(x+a*.055,Y+.08,z),(x+a*.055,3.48,z),.009,n=8) for a in(-1,1)];[vis6(k,'steel',(x+a*.055,Y+.088,z),(x+a*.055,Y+.104,z),.018) for a in(-1,1)]
    for x in(-2.0,2.0):
        k.ipe('dark',(x,Y+.02,-.40),(x,Y+.02,.40),.12,.10,.009)
        for e in(-1,1): k.boite('grey',x,Y+.02,e*.394,.13,.13,.012,.003);[vis6(k,'steel',(x+a*.045,Y+.02+b*.045,e*.388),(x+a*.045,Y+.02+b*.045,e*.376),.010) for a in(-1,1) for b in(-1,1)]
    # gaine articulée porte-câbles le long du rail arrière
    for i in range(34): x=-1.7+i*.1;k.boite('black',x,Y+.095,.40,.082,.045,.055,.008) if i%2 else k.boite('grey',x,Y+.095,.40,.100,.036,.046,.006)
    # lampes d'atelier : tige, cardan, réflecteur ailetté, grille
    for x in(-1.52,1.52):
        z=-.46;k.boite('grey',x,Y-.104,z,.10,.028,.12,.005,seg=2);k.cyl('steel',(x,2.62,z),(x,Y-.10,z),.010,n=10);k.cyl('dark',(x,2.60,z),(x,2.66,z),.026,n=14,ch=.004);k.cyl('yellow',(x-.030,2.590,z),(x+.030,2.590,z),.011,n=10)
        tourne(k,'grey',(x,0,z),[(0,2.585),(.040,2.585),(.052,2.572),(.052,2.545)]+[q for i in range(5) for q in((.052,2.545-i*.016),(.082,2.541-i*.016),(.082,2.535-i*.016),(.052,2.531-i*.016))]+[(.060,2.462)],20)
        tourne(k,'dark',(x,0,z),[(.060,2.462),(.092,2.452),(.150,2.402),(.196,2.340),(.200,2.322),(.194,2.322),(.186,2.340),(.142,2.395),(.088,2.440),(0,2.446)],28);tourne(k,'cyan',(x,0,z),[(0,2.352),(.080,2.350),(.150,2.356),(.150,2.362),(0,2.362)],22)
        k.tuyau('steel',[(x+.196*np.cos(a),2.322,z+.196*np.sin(a)) for a in np.linspace(0,2*np.pi,21)],.005,5,.01,2);[k.tuyau('steel',[(x-.196*np.cos(a),2.324,z-.196*np.sin(a)),(x-.1*np.cos(a),2.305,z-.1*np.sin(a)),(x+.1*np.cos(a),2.305,z+.1*np.sin(a)),(x+.196*np.cos(a),2.324,z+.196*np.sin(a))],.0032,4,.03,3) for a in(0,np.pi/3,2*np.pi/3)]
    # écran mural : coque à bord biseauté, cornières, aération, platine
    k.boite('dark',0,2.05,.338,2.62,1.21,.050,.014,seg=2)
    for y,h in((2.05+.575,.040),(2.05-.575,.040)): k.boite('grey',0,y,.305,2.62,h,.030,.008,seg=2)
    for x in(-1.287,1.287): k.boite('grey',x,2.05,.305,.044,1.19,.030,.008,seg=2)
    for a in(-1,1):
        for b in(-1,1): k.boite('dark',a*1.265,2.05+b*.555,.292,.11,.10,.014,.005,seg=2);vis6(k,'steel',(a*1.285,2.05+b*.575,.285),(a*1.285,2.05+b*.575,.279),.011)
    k.boite('black',.95,2.05-.578,.288,.42,.014,.004,0);k.boite('green',-1.12,2.05-.578,.288,.05,.008,.004,0);[k.boite('grey',x,1.36,.345,.09,.16,.04,.006) for x in(-.7,.7)]
    # moniteur de diagnostic : pince de table, bras à deux segments, coque
    a=np.pi+.55;F=np.array([np.sin(a),0,np.cos(a)]);R=np.array([np.cos(a),0,-np.sin(a)]);p=np.array([-1.45,t+.62,.16]);Q=lambda u,v,w:tuple(p+R*u+np.array([0,v,0])+F*w)
    k.boite('grey',-1.555,t-.030,.30,.075,.110,.075,.008,seg=2);k.cyl('steel',(-1.56,t-.13,.30),(-1.56,t-.06,.30),.010,n=10);k.cyl('dark',(-1.56,t+.02,.30),(-1.56,t+.44,.30),.020,n=14,ch=.003);k.cyl('yellow',(-1.56,t+.40,.30),(-1.56,t+.455,.30),.030,n=14,ch=.004)
    k.tuyau('dark',[(-1.56,t+.44,.30),(-1.55,t+.60,.29),Q(0,0,-.085)],.016,10,.06,4);k.cyl('yellow',Q(0,-.035,-.080),Q(0,.035,-.080),.024,n=14,ch=.004);k.boite('dark',*Q(0,0,-.058),.12,.10,.024,.005,ry=a);k.boite('black',*Q(0,0,-.030),.50,.335,.036,.014,ry=a,seg=2)
    for v in(-.158,.158): k.boite('grey',*Q(0,v,-.004),.50,.020,.018,.005,ry=a)
    for u in(-.239,.239): k.boite('grey',*Q(u,0,-.004),.022,.33,.018,.005,ry=a)
    [k.boite('rubber',*Q(-.06+i*.03,-.158,.007),.016,.008,.006,.002,ry=a) for i in range(5)]
    return k
def cuve():
    k=neuf();r=.26;h=1.2;b=.12;H=b+h
    tourne(k,'dark',(0,0,0),[(0,.018),(r+.030,.018),(r+.050,.030),(r+.050,.052),(r+.026,.062),(r+.026,.090),(r+.040,.098),(r+.040,b-.004),(r+.010,b),(0,b)],32)
    tourne(k,'grey',(0,0,0),[(r+.026,.062),(r+.034,.066),(r+.034,.086),(r+.026,.090)],32);[k.boite('rubber',.22*np.cos(a),.010,.22*np.sin(a),.09,.020,.06,.005,ry=-a) for a in np.arange(3)*2.0944]
    tourne(k,'dark',(0,0,0),[(0,H),(r+.010,H),(r+.040,H+.006),(r+.040,H+.030),(r+.024,H+.036),(r+.024,H+.056),(r+.006,H+.080),(.150,H+.118),(.075,H+.132),(0,H+.132)],32)
    for y in(b+.004,H-.012): tourne(k,'steel',(0,y,0),[(r+.004,0),(r+.016,0),(r+.016,.008),(r+.004,.008)],32)
    for y in(b+.40,b+.80): tourne(k,'steel',(0,y,0),[(r+.003,0),(r+.014,.002),(r+.014,.020),(r+.003,.022)],32)
    for a in np.arange(8)*np.pi/4+np.pi/8: x,z=(r+.032)*np.cos(a),(r+.032)*np.sin(a);vis6(k,'steel',(x*.985,H+.030,z*.985),(x*.985,H+.044,z*.985),.013);vis6(k,'steel',(x*1.02,.052,z*1.02),(x*1.02,.062,z*1.02),.012)
    for a in np.arange(4)*np.pi/2+np.pi/4: x,z=(r+.024)*np.cos(a),(r+.024)*np.sin(a);k.cyl('steel',(x,b-.02,z),(x,H+.02,z),.0095,n=10);[vis6(k,'steel',(x,y,z),(x,y+.018,z),.019) for y in(b+.002,H-.022)]
    # tête : raccord tournant, vanne à volant, manomètre, purge
    k.cyl('steel',(0,H+.128,0),(0,H+.180,0),.058,n=6);tourne(k,'grey',(0,H,0),[(.040,.178),(.046,.184),(.046,.226),(.036,.236),(0,.236)],18);k.cyl('dark',(0,H+.236,0),(0,H+.256,0),.034,n=14,ch=.004)
    k.cyl('steel',(-.05,H+.205,0),(-.115,H+.205,0),.014,n=10);k.tuyau('yellow',[(-.118,H+.205+.044*np.cos(a),.044*np.sin(a)) for a in np.linspace(0,2*np.pi,13)],.0065,6,.01,2);[k.cyl('yellow',(-.118,H+.205,0),(-.118,H+.205+.044*np.cos(a),.044*np.sin(a)),.004,n=6) for a in np.arange(3)*2.0944]
    k.tuyau('steel',[(.045,H+.205,-.010),(.105,H+.205,-.022),(.105,H+.250,-.030)],.009,8,.02,3);k.cyl('dark',(.105,H+.285,-.012),(.105,H+.285,-.036),.040,n=20,ch=.004);k.cyl('mat',(.105,H+.285,-.036),(.105,H+.285,-.0375),.034,n=20);k.boite('orange',.110,H+.290,-.0385,.003,.030,.001,0,rz=-.6)
    k.tuyau('rubber',[(-.13,H+.10,.10),(-.20,H+.19,.17),(-.275,H+.06,.235),(-.275,b+.3,.235),(-.24,.10,.20)],.014,8,.06,4)
    k.boite('dark',0,.62,-r-.012,.375,.160,.018,.008,seg=2);[k.boite('grey',0,.62+e*.074,-r-.022,.375,.012,.008,.003) for e in(-1,1)];[k.boite('grey',e*.181,.62,-r-.022,.012,.150,.008,.003) for e in(-1,1)]
    fiche(k,(-r-.050,.075,0),(-1,0,0),.030);return k
def bras(l,g):
    """segment de bras : deux chapes, carter en caisson évidé, vérin électrique, faisceau de câbles"""
    k=neuf();a=l/2;w=.034 if g else .027;m='yellow' if g else 'grey'
    for s in(-1,1):
        k.cyl('dark',(0,s*a,-w*1.35),(0,s*a,w*1.35),w*1.45,n=20,ch=.004);k.boite(m,0,s*(a-w*1.6),0,w*1.7,w*1.6,w*2.0,.008,seg=2)
    k.profil(m,[(-w,-w*.72),(-w*.6,-w),(w*.6,-w),(w,-w*.72),(w,w*.72),(w*.6,w),(-w*.6,w),(-w,w*.72)],(0,-a+w*2,0),(0,a-w*2,0),(0,0,1))
    n=4 if g else 3
    for i in range(n):
        y=(i-(n-1)/2)*(l-.30)/n
        for e in(-1,1): k.boite('black',0,y,e*(w+.0005),w*.95,(l-.30)/n*.66,.003,.001);k.boite('dark',e*(w+.0005),y,0,.003,(l-.30)/n*.66,w*.8,.001)
    k.cyl('dark',(w*1.75,-a+.10,0),(w*1.75,a*.12,0),w*.52,n=14,ch=.004);k.cyl('steel',(w*1.75,a*.10,0),(w*1.75,a-.13,0),w*.27,n=10);[k.boite('dark',w*1.25,y,0,w*1.2,.030,w*.9,.005) for y in(-a+.10,a-.13)]
    k.tuyau('rubber',[(-w*.5,-a+.03,w*1.5),(-w*1.45,-a+.13,w*.5),(-w*1.45,a-.13,w*.5),(-w*.5,a-.03,w*1.5)],.007,7,.05,4);k.tuyau('rubber',[(-w*.5,-a+.03,-w*1.5),(-w*1.45,-a+.14,-w*.4),(-w*1.45,a-.14,-w*.4),(-w*.5,a-.03,-w*1.5)],.005,6,.05,4);[k.boite('black',-w*1.35,y,0,.022,.018,w*1.8,.004) for y in(-a*.5,0,a*.5)]
    return k
def rotule(r):
    """rotule : tambour strié, flasques vissés ; axe y (tourné par le jeu dans l'axe des bras)"""
    k=neuf();e=r*1.10;tourne(k,'dark',(0,0,0),[(0,-e),(r*.55,-e),(r*.62,-e*.94),(r*.62,-e*.72),(r*.92,-e*.68),(r,-e*.58)]+[q for i in range(4) for q in((r,-e*.5+i*e*.28),(r*.93,-e*.44+i*e*.28),(r*.93,-e*.34+i*e*.28),(r,-e*.28+i*e*.28))]+[(r,e*.62),(r*.92,e*.70),(r*.62,e*.72),(r*.62,e*.94),(r*.55,e),(0,e)],22)
    for s in(-1,1): k.cyl('yellow',(0,s*e*.94,0),(0,s*e*1.06,0),r*.50,n=18,ch=.003);[vis6(k,'steel',(r*.34*np.cos(a),s*e*1.05,r*.34*np.sin(a)),(r*.34*np.cos(a),s*e*1.13,r*.34*np.sin(a)),r*.085) for a in np.arange(5)*1.2566]
    return k
def chariot():
    k=neuf();k.boite('black',0,.0,0,.38,.075,.20,.014,seg=2);[k.boite('grey',0,.030,e*.105,.34,.13,.014,.006,seg=2) for e in(-1,1)]
    for x in(-.13,.13): [(k.cyl('steel',(x,.075,e*.112),(x,.075,e*.088),.034,n=18,ch=.004),vis6(k,'dark',(x,.075,e*.112),(x,.075,e*.122),.016)) for e in(-1,1)]
    k.cyl('dark',(.10,-.01,-.10),(.10,-.01,-.20),.042,n=18,ch=.005);[k.cyl('grey',(.10,-.01,-.125-i*.018),(.10,-.01,-.131-i*.018),.048,n=18) for i in range(4)];k.boite('yellow',-.12,-.004,-.1035,.09,.03,.004,.001);k.boite('cyan',.0,-.030,-.101,.10,.006,.003,0)
    return k
def torche():
    k=neuf();k.boite('dark',0,-.025,0,.060,.050,.060,.010,seg=2);tourne(k,'grey',(0,0,0),[(0,-.05),(.024,-.052),(.028,-.062),(.028,-.110),(.022,-.118),(.022,-.150),(.018,-.156),(.018,-.186),(.010,-.215),(.006,-.217),(0,-.210)],18);[tourne(k,'steel',(0,-.128-i*.010,0),[(.022,0),(.026,.002),(.026,.005),(.022,.007)],16) for i in range(3)];k.cyl('orange',(0,-.246,0),(0,-.212,0),.0025,.0045,n=8)
    k.tuyau('rubber',[(.022,-.09,0),(.055,-.085,0),(.062,-.02,0),(.02,.03,0)],.008,7,.03,4);k.tuyau('yellow',[(-.020,-.10,.01),(-.045,-.09,.01),(-.045,-.01,.01)],.004,6,.02,3);k.boite('black',0,-.085,-.034,.034,.040,.016,.004,seg=2);return k
def scanner():
    k=neuf();k.cyl('dark',(0,-.006,0),(0,.010,0),.045,n=16,ch=.003);k.boite('grey',0,-.026,0,.30,.034,.19,.012,seg=2);k.boite('black',0,-.044,0,.27,.010,.16,.004);[k.boite('green',0,-.0495,z,.22,.003,.012,0) for z in(-.05,0,.05)]
    for x in(-.115,.115): k.cyl('dark',(x,-.046,0),(x,-.062,0),.022,.018,n=14);k.cyl('black',(x,-.0615,0),(x,-.063,0),.013,n=12)
    [k.boite('dark',0,-.008,-.07+i*.02,.20,.006,.008,.002) for i in range(8) if abs(-.07+i*.02)>.04];k.boite('yellow',.0,-.026,-.0965,.10,.014,.004,.001);return k
PARTS=dict(poste=poste,cuve=cuve,bras1=lambda:bras(.95,1),bras2=lambda:bras(.8,0),epaule=lambda:rotule(.075),coude=lambda:rotule(.062),poignet=lambda:rotule(.046),chariot=chariot,torche=torche,scanner=scanner)
def ecrire(chemin):
    vues=[];acc=[];meshes=[];nodes=[];racine=[];blob=b'';tot={}
    def pousse(a,cible,typ,comp,mm=False):
        nonlocal blob
        blob+=b'\0'*(-len(blob)%4);vues.append(dict(buffer=0,byteOffset=len(blob),byteLength=a.nbytes,target=cible));blob+=a.tobytes();d=dict(bufferView=len(vues)-1,componentType=comp,count=len(a),type=typ)
        if mm: d['min']=a.min(0).tolist();d['max']=a.max(0).tolist()
        acc.append(d);return len(acc)-1
    for nom,f in PARTS.items():
        k=f();P,N,U,m,mt=k.fin();enf=[];tot[nom]=len(P)
        for i in np.unique(m):
            p=np.round(P[m==i].reshape(-1,3),4).astype('f4');n=np.round(N[m==i].reshape(-1,3),2).astype('f4');key=np.concatenate([p,n],1);u,inv=np.unique(key,axis=0,return_inverse=True);inv=inv.reshape(-1,3);ok=(inv[:,0]!=inv[:,1])&(inv[:,1]!=inv[:,2])&(inv[:,0]!=inv[:,2]);inv=inv[ok].reshape(-1)
            q=u[:,3:]/np.maximum(np.linalg.norm(u[:,3:],axis=1,keepdims=True),1e-6);ix=inv.astype('u2' if len(u)<65536 else 'u4')
            meshes.append(dict(name=f'{nom}-{FINIS[i]}',primitives=[dict(attributes=dict(POSITION=pousse(u[:,:3].astype('f4'),34962,'VEC3',5126,True),NORMAL=pousse(q.astype('f4'),34962,'VEC3',5126),TEXCOORD_0=pousse(np.zeros((len(u),2),'f4'),34962,'VEC2',5126)),indices=pousse(ix,34963,'SCALAR',5123 if ix.dtype==np.uint16 else 5125),material=int(i))]))
            nodes.append(dict(name=f'{nom}-{FINIS[i]}',mesh=len(meshes)-1));enf.append(len(nodes)-1)
        nodes.append(dict(name=nom,children=enf));racine.append(len(nodes)-1)
    blob+=b'\0'*(-len(blob)%4);j=json.dumps(dict(asset=dict(version='2.0',generator='nox_kit.py'),scene=0,scenes=[dict(nodes=racine)],nodes=nodes,meshes=meshes,accessors=acc,bufferViews=vues,buffers=[dict(byteLength=len(blob))],materials=[dict(name=f) for f in FINIS]),separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    g=struct.pack('<4sII',b'glTF',2,28+len(j)+len(blob))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(blob),b'BIN\0')+blob;open(chemin,'wb').write(gzip.compress(g,9,mtime=0));print(tot,sum(tot.values()),'glb',len(g),'gz',os.path.getsize(chemin))
if __name__=='__main__': ecrire(sys.argv[1])
