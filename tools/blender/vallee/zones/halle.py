# Stand de tir : ancienne halle de tri de Vesper, tenue par les soldats du refuge. Charpente, murs, protections communs aux deux zones.
from zones.commun import *
from zones.mobilier import *
from zones.meubles import *
from zones.enseignes import lettres
from zones.refuge import *
from zones.bas import etau,valise,munitions,chargeur
from zones.mobilier import suspension as cloche_
import bmesh
from mathutils import Matrix,Vector
LX=13.36;EAVE=5.5;FAITE=7.25;VOIES=(-9.2,-4.6,0.,4.6,9.2)
toit=lambda x:EAVE+(FAITE-EAVE)*(1-abs(x)/LX)
# sous des lampes très chaudes, un carton « juste » vire à l'orange : teintes tirées vers le gris, appliquées à l'emballage
TEINTE={'carton':[.150,.128,.098],'cartonf':[.092,.078,.060],'kraft':[.185,.160,.124],'camo0':[.040,.060,.034],'camo1':[.062,.078,.044],'camo2':[.050,.052,.033],'camo3':[.024,.033,.021]}
def matieres(k):
    palette(k);refuge(k,laiton=None);M=k.mat
    M('betsol','6f6c66','sol',.62);M('betsolc','7d7a73','sol',.55);M('betmur','77746c','coffrage',.88);M('briqh','6b4a3f','brique',.88);M('briqhs','4d3a34','brique',.9);M('toit','4d5255','tole',.6,.35);M('toitr','6a4436','tole',.8,.15)
    M('pneu','1c1d1e','peint',.92);M('terreb','6b5844','gravier',.97);M('carton','7b6951','peint',.92);M('kraft','86745a','peint',.92);M('ocret','6f5d40','tissu',.95);M('ocrel','8a6a24','peint',.7);M('camo0','3b4530','tissu',.97);M('camo1','4d5238','tissu',.97);M('camo2','4a3f2c','tissu',.97);M('camo3','2c3326','tissu',.97);M('sablef','8d7a58','herbe',.97);M('gravh','6d675c','gravier',.95);M('blind','4a5054','metal',.55,.45);M('blindr','6b4a38','rouille',.8,.15);M('kakic','5f654b','metal',.6,.12);M('tatami','3a4440','tissu',.95);M('tatamib','5a2a34','tissu',.95)
    M('jute','6d6149','tissu',.97);M('jaunep','b08a26','peint',.8);M('blancp','b9b6aa','peint',.85);M('rougep','8a2c2a','peint',.8);M('rosep','b8537f','peint',.8);M('emailv','2f4a40','peint',.3);M('emailb','c9c4b4','peint',.35);M('emailr','6e2226','peint',.35);M('contr','6f3426','tole',.75,.15);M('contb','35505a','tole',.7,.2)
    M('jointb','3a3834','peint',.92);M('huile','2b2723','peint',.55);M('dallec','777064','beton' if 0 else 'peint',.93);M('interieur','ffd6a0','lueur',em=2.4);M('braise','ff5a1e','lueur',em=22,vif=1);M('lune','9fc0ff','lueur',em=1.2);M('ampoule','ffc98a','lueur',em=34);M('ampf','cfe0ff','lueur',em=20)
    for a in('peint',): pass
def ferme(k,z,det=True):
    """ferme de charpente : entrait, arbalétriers, montants et diagonales, goussets boulonnés"""
    n=8;X=np.linspace(-LX+.1,LX-.1,n*2+1);b=lambda x:(float(x),EAVE-.10,z);h=lambda x:(float(x),toit(x)-.16,z)
    for e in(-.045,.045): k.boite('acierb',0,EAVE-.10,z+e,2*LX-.2,.11,.012,.002);k.boite('acierb',0,EAVE-.05,z+e*1.6,2*LX-.2,.012,.055,.001)
    for s in(-1,1):
        L=float(np.hypot(LX,FAITE-EAVE));a=float(np.arctan2(FAITE-EAVE,LX));k.boite('acierb',s*LX/2,(EAVE+FAITE)/2-.16,z,L,.15,.10,.004,rz=-s*a)
    for i,x in enumerate(X):
        if 0<i<2*n: k.boite('acierb',float(x),(EAVE-.1+toit(x)-.16)/2,z,.06,toit(x)-.16-EAVE+.1,.06,.003)
        if det and 0<i<2*n: k.boite('acier' if i%2 else 'grisc',float(x),EAVE-.04,z,.26,.18,.022,.004);[k.cyl('acier',(float(x)+u,EAVE-.04+v,z-.022),(float(x)+u,EAVE-.04+v,z+.022),.013,n=6) for u in(-.08,.08) for v in(-.05,.05)]
    for i in range(2*n):
        p,q=(b(X[i]),h(X[i+1])) if i<n else (h(X[i]),b(X[i+1]));k.cyl('acierb',p,q,.026,n=6,bouts=False)
def poteau(k,x,z,h=EAVE,det=True):
    """poteau en I sur platine, gousset, bande de repérage"""
    s=np.sign(x);k.ipe('acierb',(x,.02,z),(x,h+.02,z),.30,.20,.014,(1,0,0));k.boite('acier',x,.02,z,.46,.04,.40,.004);k.boite('betmur',x,-.02,z,.70,.10,.62,.02)
    if det: [k.cyl('acier',(x+u,.03,z+v),(x+u,.075,z+v),.017,n=6) for u in(-.18,.18) for v in(-.14,.14)];k.boite('jaunep',x-s*.004,1.05,z,.306,.32,.206,.001);[k.boite('noir',x-s*.005,.95+i*.13,z,.309,.055,.209,.001) for i in range(3)]
    k.boite('acierb',x-s*.42,h-.42,z,.95,.10,.08,.003,rz=s*.80)
def mur_long(k,s,z0,z1,rg,pas=6.,fen=True):
    """long pan : soubassement de béton banché, remplissage de brique, bandeau de fenêtres hautes condamnées de tôle et de bâche"""
    x=s*(LX+.14);zc,L=(z0+z1)/2,z1-z0;k.boite('betmur',x,1.3,zc,.30,2.6,L,0);k.boite('betmur',x-s*.03,2.66,zc,.38,.14,L,.012);k.boite('briqh',x,3.36,zc,.24,1.28,L,0);k.boite('briqh',x,5.30,zc,.24,.56,L,0)
    for z in np.arange(z0,z1-.1,pas):
        c=float(z+pas/2);w=pas-.9
        if c+w/2>z1: continue
        k.boite('noir',x+s*.10,4.51,c,.03,1.04,pas,0)
        for a in(-1,1): k.boite('briqh',x,4.51,c+a*(pas/2-.225),.24,1.04,.45,0)
        k.boite('betmur',x-s*.05,3.985,c,.36,.06,w+.16,.006)
        for u in np.linspace(-w/2,w/2,6): k.boite('toler',x-s*.02,4.51,c+float(u),.05,1.02,.045,.003)
        for v in(4.02,4.51,5.00): k.boite('toler',x-s*.02,v,c,.045,.04,w,.003)
        for i in range(5):
            u=c-w/2+w*(i+.5)/5;r=rg.random()
            if r<.62: k.boite(str(rg.choice(['toitr','toit','toler','contb'])),x-s*.050,4.51+float(rg.normal(0,.03)),u,.010,1.04,w/5+.05,.002,rx=float(rg.normal(0,.012)))
            elif r<.80: k.boite('verres' if r<.72 else 'opale',x-s*.012,4.51,u,.006,.98,w/5-.05,0)
            else: k.boite('bachev' if r<.9 else 'toilek',x-s*.055,4.49,u,.014,1.08,w/5+.10,.004)
def couverture(k,z0,z1,rg,trou=None,pas=3.0):
    """couverture de tôle sur pannes ; trou : (x0,x1,za,zb) laissé béant"""
    a=float(np.arctan2(FAITE-EAVE,LX));L=float(np.hypot(LX,FAITE-EAVE));zc=(z0+z1)/2
    for s in(-1,1):
        for i in range(5):
            t=(i+.5)/5;x=s*LX*(1-t);k.ipe('acierb',(x,toit(x)-.03,z0),(x,toit(x)-.03,z1),.12,.06,.006)
        n=int(np.ceil((z1-z0)/pas))
        for j in range(n):
            for i in range(4):
                u0,u1=i/4,(i+1)/4;za,zb=z0+(z1-z0)*j/n,z0+(z1-z0)*(j+1)/n;xm=s*LX*(1-(u0+u1)/2)
                if trou and trou[0]<xm<trou[1] and trou[2]<(za+zb)/2<trou[3] and rg.random()<.93: continue
                m='toitr' if rg.random()<.26 else 'toit';e=float(rg.uniform(.05,.07));k.boite(m,xm,toit(xm)+e,(za+zb)/2,L/4+.12,.010,zb-za+.10,0,rz=-s*a)
def pneu(k,x,y,z,axe='y',r=.32,l=.20,n=20,rg=None):
    """pneu usé : flancs bombés, bande de roulement à pavés"""
    pr=[(.58,-.42),(.70,-.50),(.90,-.46),(1.,-.30),(1.,.30),(.90,.46),(.70,.50),(.58,.42),(.54,.0)];m=len(pr);t=np.arange(n)*2*np.pi/n;c,s=np.cos(t),np.sin(t);P=np.zeros((n,m,3))
    for j,(a,b) in enumerate(pr): q=a*(1+(.018*np.where(np.arange(n)%2,1,-1) if j in(3,4) else 0));P[:,j]=np.stack([c*q*r,np.full(n,b*l),s*q*r],1)
    if axe=='z': P=P[...,[0,2,1]]
    if axe=='x': P=P[...,[1,0,2]]
    b=bmesh.new();V=[[b.verts.new((P[i,j]+np.array([x,y,z])).tolist()) for j in range(m)] for i in range(n)]
    for i in range(n):
        for j in range(m): b.faces.new((V[i][j],V[(i+1)%n][j],V[(i+1)%n][(j+1)%m],V[i][(j+1)%m]))
    bmesh.ops.recalc_face_normals(b,faces=b.faces);k.bm('pneu',b,None,50)
def pile_pneus(k,x,z,n,rg,r=.33,l=.21,y=0.,seg=20): [pneu(k,x+float(rg.normal(0,.02)),y+l*(i+.5),z+float(rg.normal(0,.02)),'y',r*float(rg.uniform(.94,1.03)),l,seg) for i in range(n)]
def mur_pneus(k,x0,x1,z,rangs,rg,r=.33,l=.24,y=0.,seg=16):
    """pneus debout, en quinconce, face au tireur"""
    n=int((x1-x0)/(2*r))
    for j in range(rangs):
        for i in range(n-(j%2)): pneu(k,x0+r+(i+(j%2)*.5)*2*r,y+r+j*r*1.74,z+float(rg.normal(0,.02)),'z',r,l,seg)
def glissiere(k,x,z,ry,L=3.,mot=None,rg=None):
    """séparateur de béton, rainures de levage, éclats et bandes"""
    pf=[(-.30,0),(.30,0),(.30,.08),(.16,.28),(.09,.80),(-.09,.80),(-.16,.28),(-.30,.08)];d=np.array([np.sin(ry),0,np.cos(ry)])*L/2;c=np.array([x,0,z]);k.profil('betmur',pf,tuple(c-d),tuple(c+d))
    q=repere(x,0,z,ry-np.pi/2);[k.boite('noir',*q(e*L*.28,.03,s*.301),.34,.06,.006,.001,ry=ry-np.pi/2) for e in(-1,1) for s in(-1,1)];[k.boite('jaunep' if i%2 else 'noir',*q(-L/2+L*(i+.5)/12,.72,s*.103),L/12,.10,.006,0,ry=ry-np.pi/2) for i in range(12) for s in(-1,1)]
def panneau_m(k,x,z,mot,h=1.35,n=(0,0,1),col='blancp',fond='kaki',w=.92,H=.52):
    """plaque de distance : tôle rivetée sur deux piquets, chiffres peints"""
    [k.cyl('toler',(x+e*w*.36,0,z),(x+e*w*.36,h+H/2-.04,z),.022,n=10) for e in(-1,1)];[k.boite('betmur',x+e*w*.36,-.02,z,.24,.24,.24,.012) for e in(-1,1)];k.boite(fond,x,h,z+.030,w,H,.006,.002);[k.cyl('acier',(x+u*(w/2-.05),h+v*(H/2-.05),z+.030),(x+u*(w/2-.05),h+v*(H/2-.05),z+.040),.011,n=6) for u in(-1,1) for v in(-1,1)];lettres(k,col,mot,(x,h,z+.033),(0,0,1),H*.58,.004)
def ecran_tir(k,z,y0,y1,rg,x0=-LX+.25,x1=LX-.25):
    """écran pare-balles suspendu : plaques d'acier et tôles de récupération boulonnées sur un cadre, bavette de caoutchouc, chaînes"""
    L=x1-x0;xm=(x0+x1)/2
    for y in(y0+.05,y1-.05): k.boite('acierb',xm,y,z,L,.10,.08,.004)
    n=11;w=L/n
    for i in range(n):
        u=x0+w*(i+.5);m=str(rg.choice(['blind','blindr','kaki','contr','blind','toler','contb','galva']));t=float(rg.uniform(0,.05));k.boite(m,u,(y0+y1)/2+t/2,z+.052+.006*(i%2),w+.05,y1-y0-.04+t,.012,.002,rz=float(rg.normal(0,.004)));[k.cyl('acier',(u+a*(w/2-.08),y0+(y1-y0)*b,z+.050),(u+a*(w/2-.08),y0+(y1-y0)*b,z+.078),.017,n=6) for a in(-1,1) for b in(.12,.88)]
        for _ in range(int(rg.integers(2,6))): a,b,r=float(rg.uniform(-w*.42,w*.42)),float(rg.uniform(.15,.85)),float(rg.uniform(.012,.024));k.cyl('noir',(u+a,y0+(y1-y0)*b,z+.060),(u+a,y0+(y1-y0)*b,z+.0665),r,n=8);k.cyl('acierc',(u+a,y0+(y1-y0)*b,z+.0605),(u+a,y0+(y1-y0)*b,z+.066),r*1.7,n=8)
    k.boite('caoutn',xm,y0-.10,z+.02,L-.1,.24,.016,.002)
    for u in np.linspace(x0+.6,x1-.6,6): k.cyl('acierc',(float(u),y1,z),(float(u),EAVE-.12,z),.012,n=6,bouts=False)
def dedans_cone(k,mat,a,b,ra,rb,n=30):
    """face intérieure d'un abat-jour, de l'ouverture (a, rayon ra) vers le fond (b, rb)"""
    a,b=np.array(a,float),np.array(b,float);d=(b-a)/np.linalg.norm(b-a);u=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]);u/=np.linalg.norm(u);v=np.cross(d,u);t=np.arange(n+1)*2*np.pi/n;R=np.cos(t)[:,None]*u+np.sin(t)[:,None]*v;A,B=a+R*ra,b+R*rb;N=-R+d*0-d*(ra-rb)/max(1e-6,float(np.linalg.norm(b-a)))*1.;N/=np.linalg.norm(N,axis=1,keepdims=True)
    T=np.concatenate([np.stack([A[:-1],A[1:],B[1:]],1),np.stack([A[:-1],B[1:],B[:-1]],1)]);M=np.concatenate([np.stack([N[:-1],N[1:],N[1:]],1),np.stack([N[:-1],N[1:],N[:-1]],1)]);f=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);q=(f*M.mean(1)).sum(1)<0;T[q]=T[q][:,[0,2,1]];M[q]=M[q][:,[0,2,1]];k.tri(mat,T,M)
def lampe_ind(k,x,y,z,haut,mat='emailv',r=.27,lum='ampoule'):
    """grande cloche émaillée, grille de protection, tige et boîtier"""
    k.cyl('acierb',(x,y+.42,z),(x,haut,z),.011,n=8,bouts=False);k.cyl(mat,(x,y+.28,z),(x,y+.44,z),.062,n=20,ch=.006);pr=[(r,0),(r*.985,.02),(r*.93,.09),(r*.72,.17),(r*.42,.235),(.062,.285)]
    for (a,b),(c,d) in zip(pr,pr[1:]): k.cyl(mat,(x,y+b,z),(x,y+d,z),a,c,n=30,bouts=False);dedans_cone(k,'interieur',(x,y+b-.002,z),(x,y+d-.002,z),a-.005,c-.005)
    k.tuyau(mat,[(x+r*np.cos(a),y,z+r*np.sin(a)) for a in np.linspace(0,2*np.pi,25)],.006,6,.01,1);mou(k,lum,x,y+.08,z,.10,.14,.10,2.2,6)
def projo(k,x,y,z,vers,lum='ampf'):
    """projecteur à collier fixé à la charpente"""
    v=np.array(vers,float)-np.array([x,y,z]);ry=float(np.arctan2(v[0],v[2]));rx=float(-np.arctan2(v[1],np.hypot(v[0],v[2])));q=repere(x,y,z,ry);k.tuyau('acierb',[q(-.17,0,0),q(-.17,.16,0),q(.17,.16,0),q(.17,0,0)],.010,6,.02,2);k.boite('noir',x,y,z,.30,.24,.13,.014,seg=2,ry=ry,rx=rx);d=v/np.linalg.norm(v)*.068;k.boite(lum,x+d[0],y+d[1],z+d[2],.24,.18,.006,0,ry=ry,rx=rx);k.cyl('acierb',(x,y+.16,z),(x,y+.30,z),.012,n=8)
def sol_mot(k,mat,mot,x,z,h,y=.0,s=1):
    """marquage peint au sol, lisible en regardant vers -z (s=1) ou +z (s=-1)"""
    import bpy;c=bpy.data.curves.new('s','FONT');c.body=mot;c.size=h/.72;c.align_x='CENTER';c.extrude=.0009;c.resolution_u=2;c.space_character=1.1;c.font=bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',check_existing=True);o=bpy.data.objects.new('s',c);bpy.context.collection.objects.link(o);bpy.context.view_layer.update();b=bmesh.new();b.from_mesh(o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh());bpy.data.objects.remove(o)
    k.bm(mat,b,Matrix(((s,0,0,x),(0,0,1,y+.0012),(0,-s,0,z+s*h/2),(0,0,0,1))),40)
def eteint(k,e=.42):
    """papiers et tableaux : éclairés par la salle, pas lumineux"""
    for t in k.mt:
        if t.get('img') is not None: t['eclat']=e
def douilles(k,x,z,rx,rz,n,rg,y=0.):
    for i in range(n):
        a,b,t=x+float(np.clip(rg.normal(0,rx),-1.7*rx,1.7*rx)),z+float(rg.normal(0,rz)),float(rg.uniform(0,6.28));l=float(rg.choice([.024,.030,.050]));r=.0055 if l<.04 else .0065;c,s=np.cos(t)*l/2,np.sin(t)*l/2;k.cyl('laiton',(a-c,y+r,b-s),(a+c,y+r,b+s),r,n=6)
def brasero(k,x,z,rg):
    """fût percé, braises, grille et bouilloire"""
    r=.29
    for a,b in((0,.02),(.30,.32),(.60,.62)): k.cyl('rouille',(x,.12+a,z),(x,.12+b,z),r+.008,n=28)
    for j in range(3):
        for i in range(14):
            t=i*2*np.pi/14;h0=.14+j*.21
            if j<2 and i%2==0: k.boite('braise',x+np.sin(t)*(r-.030),h0+.09,z+np.cos(t)*(r-.030),.05,.085,.004,0,ry=float(t));k.boite('rouille',x+np.sin(t)*r,h0+.02,z+np.cos(t)*r,2*np.pi*r/14+.004,.05,.006,0,ry=float(t));k.boite('rouille',x+np.sin(t)*r,h0+.165,z+np.cos(t)*r,2*np.pi*r/14+.004,.075,.006,0,ry=float(t))
            else: k.boite('rouille',x+np.sin(t)*r,h0+.10,z+np.cos(t)*r,2*np.pi*r/14+.004,.205,.006,0,ry=float(t))
    k.cyl('rouille',(x,.12,z),(x,.13,z),r,n=28);[k.cyl('toler',(x+np.sin(t)*.22,0,z+np.cos(t)*.22),(x+np.sin(t)*.22,.13,z+np.cos(t)*.22),.018,n=8) for t in(0,2.1,4.2)]
    for i in range(46): a,d=float(rg.uniform(0,6.28)),float(rg.uniform(0,.24));eclats(k,'braise' if i%3 else 'pneu',x+np.cos(a)*d,z+np.sin(a)*d,.01,.01,1,rg,.62,(.022,.045))
    [k.cyl('acierc',(x-.30,.765,z+u),(x+.30,.765,z+u),.005,n=5) for u in np.linspace(-.18,.18,7)];k.cyl('acierb',(x+.05,.77,z+.02),(x+.05,.90,z+.02),.095,.075,n=22);k.cyl('acierb',(x+.05,.90,z+.02),(x+.05,.93,z+.02),.075,.03,n=22);k.tuyau('acierb',[(x-.02,.90,z+.02),(x-.02,1.0,z+.02),(x+.12,1.0,z+.02),(x+.12,.90,z+.02)],.006,6,.03,3);k.cyl('acierb',(x+.13,.84,z+.02),(x+.20,.92,z+.02),.014,.010,n=8)
