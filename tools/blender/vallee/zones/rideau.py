# Interlude III : le rideau d'acier de la grotte et le treuil qui le ferme, posé dehors. Le rideau (rideau) et le volant (volant) sont des pièces mobiles.
from zones.vallee import *
import zones.vallee as V
def _coeur():
    """hauteur du sol affiché dans l'interlude (dist/i3-coeur.js) : la vallée d'origine a un autre relief"""
    import re,base64
    from pathlib import Path
    t=next(q for q in(Path('/home/user/pink-war/dist/i3-coeur.js'),Path(__file__).resolve().parents[3]/'dist/i3-coeur.js') if q.exists()).read_text()
    m=re.search(r"H=new Int16Array\(lire\('([^']+)'\)\.buffer\),X0=(-?\d+),Z0=(-?\d+),HN=(\d+),HM=(\d+)",t);H=np.frombuffer(base64.b64decode(m[1]),'<i2').reshape(int(m[5]),int(m[4]))/100;x0,z0=int(m[2]),int(m[3])
    def f(x,z):
        u=np.clip((np.asarray(x,'f8')-x0)*2,0,H.shape[1]-1.001);v=np.clip((np.asarray(z,'f8')-z0)*2,0,H.shape[0]-1.001);i,j=u.astype(int),v.astype(int);a,b=u-i,v-j
        return (H[j,i]*(1-a)+H[j,i+1]*a)*(1-b)+(H[j+1,i]*(1-a)+H[j+1,i+1]*a)*b
    return f
sol=_coeur()
ZR=-9.05;XC=1.2;HR=3.55;TR=(-6.2,6.3)                                          # plan du rideau, axe, hauteur, treuil
PLAN=(.35,1.0);CENTRE=(-2.,1.6,-2.);DMAX=40;SALE=.8;MOUILLE=.0;EXPO=2.5;COUPE=1.0;POSE=0;KVU=2
def loin(c): return np.zeros(len(c),bool)
def cadre(k,rg):
    """portique pris dans la roche : montants en U, caisson d'enroulement, seuil, pênes"""
    for e in(-1,1):
        x=XC+e*3.02;k.boite('acierb',x+e*.10,HR/2+.1,ZR,.08,HR+.5,.40,.008,seg=2);[k.boite('acierb',x,HR/2+.1,ZR+d*.15,.26,HR+.5,.05,.006,seg=2) for d in(-1,1)]
        [k.cyl('acierc',(x-.02,y,ZR+.172),(x-.02,y,ZR+.196),.019,n=6) for y in np.arange(.3,HR+.2,.42)];[k.boite('jaunep',x,.16+i*.24,ZR+.1765,.24,.10,.003,0) for i in range(4)]
        k.boite('betonm',x+e*.30,.35,ZR,.55,.8,.75,.05,seg=2)
    k.boite('kaki',XC,HR+.42,ZR,6.5,.78,.74,.04,seg=2);[k.boite('acierb',XC+u,HR+.42,ZR,.06,.82,.78,.006) for u in(-3.0,-1.5,0,1.5,3.0)];k.boite('acierb',XC,HR+.045,ZR+.30,6.0,.07,.12,.006)
    [k.cyl('acierc',(XC+u+d,HR+.42+v,ZR+.37),(XC+u+d,HR+.42+v,ZR+.392),.016,n=6) for u in(-2.25,-.75,.75,2.25) for d in(-.6,.6) for v in(-.28,.28)]
    lettres(k,'passp','AEGIS',(XC-2.25,HR+.42,ZR+.378),(0,0,1),.24,.004);lettres(k,'jaunep','RIDEAU · NE PAS STATIONNER',(XC+.75,HR+.42,ZR+.378),(0,0,1),.13,.004)
    k.boite('acierb',XC,.012,ZR,6.0,.05,.34,.006);danger(k,XC-2.85,XC+2.85,ZR+.20,ZR+.42,.03)
    # poulie de renvoi et câble gainé jusqu'au treuil
    x0=XC-3.02;k.cyl('acierb',(x0-.05,HR+.42,ZR+.40),(x0-.05,HR+.42,ZR+.50),.15,n=26,ch=.01);y=lambda x,z:float(sol(x,z))
    P=[(x0-.05,HR+.40,ZR+.46),(x0-.12,1.2,ZR+.60),(x0-.2,.14,ZR+.9),(-3.0,y(-3.,-6.5)+.05,-6.5),(-6.9,y(-6.9,-1.2)+.05,-1.2),(-7.3,y(-7.3,3.)+.05,3.),(TR[0]-.3,y(*TR)+.05,TR[1]-.5),(TR[0],y(*TR)+.30,TR[1]-.16)];k.tuyau('noir',P,.022,10,.25,5)
    for q in P[3:6]: k.boite('acierb',q[0],q[1]-.01,q[2],.16,.07,.05,.004)
def rideau(k,rg):
    """tablier de lames articulées, barre basse à bourrelet ; tout ce qui monte et descend"""
    M=k.mat;q=lambda b,c,r,ro,m=.4,**p:(b,M(b,c,r,ro,m,part='rideau',**p))[0];l0,l1,n,j,b=q('ri_a','4c535a','metal',.52,.6),q('ri_b','434a50','metal',.6,.55),q('ri_n','191b1e','metal',.65,.4),q('ri_j','a8842c','peint',.75,0.),q('ri_p','c9c4b6','peint',.8,0.)
    N=20;h=HR/N;w=5.72;C=np.array([(-.02,0),(.012,.10),(.035,.32),(.038,.55),(.022,.78),(-.012,.93),(-.02,1.)])
    for i in range(N):
        y=i*h+.02;A=[(XC-w/2,y+v*h*.985,ZR+z) for z,v in C];B=[(XC+w/2,a[1],a[2]) for a in A];m=l0 if (i*7)%3 else l1
        for u in range(len(A)-1): T=np.array([[A[u],B[u],B[u+1]],[A[u],B[u+1],A[u+1]]],float);k.tri(m,T);k.tri(m,T[:,[0,2,1]]-[0,0,.03])
        k.boite(n,XC,y+.004,ZR-.02,w,.012,.03,0);[k.boite(n,XC+e*(w/2-.03),y+h/2,ZR+.012,.07,h*.8,.075,.004) for e in(-1,1)]
    k.boite(l1,XC,.10,ZR+.01,w,.17,.13,.012,seg=2);k.cyl(n,(XC-w/2,.028,ZR+.01),(XC+w/2,.028,ZR+.01),.030,n=12);[k.boite(j if i%2 else n,XC-w/2+.13+i*.26,.11,ZR+.0775,.24,.11,.003,0) for i in range(22)]
    lettres(k,b,'REFUGE',(XC,2.05,ZR+.046),(0,0,1),.62,.006);[k.boite(l1,XC+u,HR/2+.1,ZR+.055,.06,HR-.35,.03,.004) for u in(-2.2,2.2)]
def treuil(k,rg):
    """treuil de campagne : socle boulonné, tambour, réducteur, frein, volant à manivelle ; tôle pare-balles trop basse"""
    x,z=TR;y=float(sol(x,z));k.boite('betonm',x,y-.02,z,1.0,.22,.9,.03,seg=2)
    for e in(-1,1): k.boite('kaki',x+e*.24,y+.50,z,.05,.82,.46,.01,seg=2);[k.cyl('acierc',(x+e*.36,y+.09,z+d*.3),(x+e*.36,y+.13,z+d*.3),.022,n=6) for d in(-1,1)];k.boite('kaki',x+e*.32,y+.12,z,.14,.03,.70,.004)
    k.cyl('acierb',(x-.21,y+.62,z),(x+.21,y+.62,z),.13,n=30);[k.cyl('noir',(x-.19+i*.026,y+.62,z),(x-.176+i*.026,y+.62,z),.145,n=26) for i in range(15)];[k.cyl('acierb',(x+e*.20,y+.62,z),(x+e*.22,y+.62,z),.20,n=32,ch=.004) for e in(-1,1)]
    k.boite('kaki',x+.36,y+.62,z,.20,.36,.34,.03,seg=2);[k.cyl('acierc',(x+.455,y+.62+.12*np.cos(a),z+.12*np.sin(a)),(x+.47,y+.62+.12*np.cos(a),z+.12*np.sin(a)),.013,n=6) for a in np.arange(6)*np.pi/3]
    k.tuyau('rougep',[(x-.30,y+.55,z+.05),(x-.34,y+.80,z+.12),(x-.34,y+1.02,z+.16)],.014,8,.05,4);k.cyl('noir',(x-.34,y+1.0,z+.16),(x-.34,y+1.12,z+.18),.020,n=12)
    lettres(k,'jaunep','TREUIL RIDEAU',(x+.02,y+.23,z+.236),(0,0,1),.07,.003) if 0 else None
    k.boite('toler',x+.05,y+.46,z+.72,1.5,.80,.018,.004,seg=2);[k.cyl('acierb',(x+.05+e*.6,y+.02,z+1.05),(x+.05+e*.6,y+.70,z+.74),.018,n=8) for e in(-1,1)];lettres(k,'jaunep','FERMETURE MANUELLE',(x+.05,y+.62,z+.731),(0,0,1),.085,.003)
    sacs(k,x-1.05,z+.25,1.45,3,2,rg,y-.03,'jute')
    M=k.mat;q=lambda b,c,r,ro,m=.4:(b,M(b,c,r,ro,m,part='volant'))[0];a,n,j=q('vo_a','6a7076','metal',.4,.85),q('vo_n','1c1d1f','caout',.85,0.),q('vo_j','a8842c','peint',.75,0.);cx,cy=x+.56,y+.62
    P=[(cx,cy+.27*np.cos(t),z+.27*np.sin(t)) for t in np.linspace(0,2*np.pi,37)];[k.cyl(j,P[i],P[i+1],.016,n=8,bouts=False) for i in range(36)];[k.cyl(a,(cx,cy,z),(cx,cy+.27*np.cos(t),z+.27*np.sin(t)),.012,n=8) for t in np.arange(3)*2*np.pi/3+.3];k.cyl(a,(x+.44,cy,z),(cx+.03,cy,z),.032,n=18,ch=.004);k.cyl(a,(cx,cy+.27,z),(cx+.06,cy+.27,z),.012,n=8);k.cyl(n,(cx+.05,cy+.27,z),(cx+.19,cy+.27,z),.021,n=14,ch=.004)
PX0,PX1,PZ,PH=8.72,25.70,-1.06,4.98                                                     # baie du hangar B
def porte_hangar(k,rg):
    """la porte du hangar B, close : cinq sections nervurées, joints, galets dans les rails, portillon, bourrelet"""
    c=(PX0+PX1)/2;w=PX1-PX0;n=5;h=(PH-.06)/n;G=np.random.default_rng(12)
    for i in range(n):
        y=.05+i*h;k.boite('porte_b' if i%2 else 'porte_a',c,y+h/2,PZ,w,h-.022,.07,.006,seg=2);k.boite('noir',c,y-.003,PZ-.01,w,.026,.05,0)
        for u in np.arange(PX0+.30,PX1-.1,.42): k.boite('porte_a' if i%2 else 'porte_b',float(u),y+h/2,PZ+.044,.115,h-.17,.026,.006,seg=2)
        k.boite('acierb',c,y+h-.055,PZ+.046,w,.05,.03,.004);[k.boite('galva',x,y+h-.05,PZ+.05,.18,.12,.05,.006) for x in(PX0+.14,PX1-.14)]
        for x in np.linspace(PX0+2.8,PX1-2.8,5): k.boite('galva',float(x),y,PZ+.062,.09,.20,.018,.004);k.cyl('acierc',(float(x)-.055,y,PZ+.072),(float(x)+.055,y,PZ+.072),.014,n=12)
    k.cyl('noir',(PX0,.045,PZ+.01),(PX1,.045,PZ+.01),.045,n=12);[k.boite('jaunep' if i%2 else 'noir',PX0+.30+i*.6,.20,PZ+.0585,.56,.19,.006,0) for i in range(28)]
    # portillon de service
    x,y=PX0+3.35,1.13;[k.boite('acierb',x+e*.47,y,PZ+.066,.05,2.06,.05,.005) for e in(-1,1)];k.boite('acierb',x,2.16,PZ+.066,.99,.05,.05,.005);k.boite('porte_b',x,y,PZ+.060,.89,2.02,.03,.005,seg=2);k.boite('noir',x,1.66,PZ+.078,.42,.20,.008,.004);k.cyl('acierc',(x+.34,1.05,PZ+.075),(x+.34,1.05,PZ+.13),.016,n=12);k.cyl('acierc',(x+.35,1.05,PZ+.125),(x+.20,1.05,PZ+.125),.012,n=12);[k.cyl('acierc',(x-.46,q,PZ+.085),(x-.46,q+.13,PZ+.085),.014,n=12) for q in(.35,1.0,1.75)]
    lettres(k,'passp','HANGAR B',(c+1.2,3.02,PZ+.0625),(0,0,1),.92,.006);lettres(k,'jaunep','FERMETURE D’ALERTE',(c+1.2,2.28,PZ+.0625),(0,0,1),.26,.005)
TG=(-4.35,4.55);SIEGES=((8.6,2.2,.3),(9.7,1.2,-.5),(9.9,3.0,.9))                     # table de garde ; caisses où s'assoient ceux qui se rendent
def table_garde(k,rg):
    """la table de garde : planche sur deux caisses, registre, poste radio au vieux canal, lampe, et la tasse de la sergente (pièce mobile)"""
    x,z=TG;y=float(sol(x,z));[malle(k,x+e*.46,y-.01,z,.04*e,.40,.44,.46,'kaki' if e<0 else 'vertm') for e in(-1,1)];h=y+.47
    [k.boite('boisv' if 'boisv' in k.T else 'sable',x,h,z-.21+i*.14,1.50,.028,.132,.004,seg=2) for i in range(4)];h+=.014
    # registre fermé, crayon
    k.boite('vertm',x-.50,h+.014,z+.06,.23,.028,.31,.004,ry=.22);k.boite('passp',x-.497,h+.014,z+.062,.222,.018,.302,0,ry=.22);k.cyl('jaunep',(x-.44,h+.033,z-.02),(x-.36,h+.033,z+.10),.004,n=6)
    # poste radio : coffret, façade, cadran, combiné, antenne ; le voyant est une pièce à part
    a,b=x+.42,z-.05;k.boite('kaki',a,h+.13,b,.42,.26,.24,.018,seg=3);k.boite('acierb',a,h+.135,b+.121,.38,.215,.008,.004,seg=2);[k.cyl('noir',(a+u,h+.085,b+.124),(a+u,h+.085,b+.150),.024,n=20,ch=.004) for u in(-.11,-.03,.05)];k.boite('noir',a-.05,h+.185,b+.127,.20,.07,.004,.003);k.boite('passp',a-.05,h+.185,b+.1296,.18,.05,.001,0)
    [k.boite('noir',a-.13+i*.018,h+.180,b+.1306,.002,.022 if i%4 else .034,.0006,0) for i in range(10)];[k.boite('acierb',a+e*.225,h+.17,b,.012,.05,.12,.004) for e in(-1,1)];k.tuyau('noir',[(a+.17,h+.25,b-.08),(a+.175,h+.60,b-.10),(a+.20,h+1.05,b-.14)],.0045,6,.05,4)
    k.cyl('noir',(a-.13,h+.285,b-.03),(a+.09,h+.285,b-.03),.017,n=16);[k.cyl('noir',(a+u,h+.262,b-.03),(a+u,h+.306,b-.03),.034,n=20,ch=.005) for u in(-.13,.09)];k.tuyau('noir',[(a-.13,h+.27,b-.03),(a-.25,h+.18,b+.05),(a-.27,h+.03,b+.10),(a-.19,h+.05,b+.125)],.006,7,.05,4)
    M=k.mat;v=(M('vo_y','ff3a26','lueur',em=6,part='voyant'),'vo_y')[1];k.cyl(v,(a+.13,h+.205,b+.124),(a+.13,h+.205,b+.136),.0095,n=18,ch=.003)
    # lampe à pétrole
    k.cyl('acier',(x+.02,h,z-.16),(x+.02,h+.05,z-.16),.058,.050,n=26,ch=.004);k.cyl('verre' if 'verre' in k.T else 'passp',(x+.02,h+.055,z-.16),(x+.02,h+.18,z-.16),.040,.034,n=26);k.cyl('acier',(x+.02,h+.18,z-.16),(x+.02,h+.225,z-.16),.046,.022,n=26,ch=.004);k.tuyau('acier',[(x-.045,h+.05,z-.16),(x-.05,h+.22,z-.16),(x+.02,h+.30,z-.16),(x+.09,h+.22,z-.16),(x+.085,h+.05,z-.16)],.003,6,.04,4)
    # la tasse : émail bleu ébréché, anse, café
    e_,n_,c_=[(q,M(q,c,'peint',r,0.,part='tasse'))[0] for q,c,r in(('ta_b','2f4f78',.32),('ta_n','14171b',.5),('ta_c','1a0f09',.12))];u,w=x-.13,z+.13
    R=[(.0365,0.),(.0385,.004),(.0395,.040),(.0405,.082),(.0425,.086),(.0410,.088),(.0385,.084),(.0375,.040),(.0365,.010)];A=np.linspace(0,2*np.pi,37)
    for i in range(len(R)-1):
        P=[[(u+r*np.cos(t),h+q,w+r*np.sin(t)) for t in A] for r,q in(R[i],R[i+1])];T=np.array([t for j in range(36) for t in((P[0][j],P[1][j],P[1][j+1]),(P[0][j],P[1][j+1],P[0][j+1]))],float);k.tri(n_ if 3<=i<=4 else e_,T,lisse_n(T,40))
    k.cyl(c_,(u,h+.010,w),(u,h+.058,w),.0372,n=36);k.tuyau(e_,[(u-.039,h+.070,w),(u-.068,h+.068,w),(u-.070,h+.030,w),(u-.039,h+.018,w)],.0045,10,.018,6);[k.boite(n_,u+.0398*np.cos(t),h+q,w+.0398*np.sin(t),.005,.007,.005,.001) for t,q in((1.2,.030),(1.35,.061),(2.2,.012))]
    [malle(k,X,float(sol(X,Z))-.01,Z,r,.52,.44,.40,m) for (X,Z,r),m in zip(SIEGES,('vertm','kaki','sable'))]
def matieres_(k): V.matieres_(k);k.mat('porte_a','4a5252','tole',.55,.45);k.mat('porte_b','414949','tole',.6,.45)
def geometrie():
    k=Kit();matieres_(k);rg=np.random.default_rng(77);cadre(k,rg);rideau(k,rg);treuil(k,rg);table_garde(k,rg);porte_hangar(k,rg);return fin(k)
def contexte():
    k=Kit();V.matieres_(k);rg=np.random.default_rng(3);V.falaise(k,rg);libre=[np.asarray(P)[:,:,0].min(1)<7.2 for P in k.P];k.P=[P[l] for P,l in zip(k.P,libre)];k.N=[P[l] for P,l in zip(k.N,libre)];k.U=[None if P is None else P[l] for P,l in zip(k.U,libre)];k.m=[P[l] if hasattr(P,'__len__') else P for P,l in zip(k.m,libre)];X,Z=np.meshgrid(np.linspace(-40,40,81),np.linspace(-12,50,63),indexing='ij');T,N=grille_(X,Z,sol(X,Z),k,'');k.tri('therbe',T,N);return fin(k)
def observateurs(): return [(float(x),1.65,float(z)) for x in(-7,-4,-1,1.2,4,7) for z in(-7,-4,0,4,8,12)]+[(1.2,33,-9.4),(-4,2,7),(-6.2,1.6,8),(-7.5,1.5,6),(-4.3,1.6,6.2),(-5.6,1.5,4.6),(-3.2,1.5,3.6),(9,1.6,4.5),(7.4,1.6,1.),(1.2,1.6,-12)]+[(x,h,z) for x in(9.,13,17,21,25) for h,z in((1.6,3.),(1.6,9.),(3.4,1.))]
def lumieres(g):
    g['monde']('vallee.hdr',1.0);soleil((1.,.62,.47),2.6,nom='soleil',vers=tuple(SOLEIL),ang=.02);lampe(g,(1.2,2.8,-6.2),40,(1,.74,.46),.08);x,z=TG;lampe(g,(x+.02,float(sol(x,z))+.62,z-.16),7,(1,.62,.30),.03);lampe(g,(-6.2,.6,1.3),30,(1,.52,.22),.12)
