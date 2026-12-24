# Objets d'atelier remodelés (24 décembre 2026) : ils remplacent les boîtes et boules lisses. Tous regardent vers −z.
# (c, y, z) : milieu du bas de l'objet ; w, h, d : encombrement
import bmesh
from zones.commun import *
from zones.mobilier import *
def vis6(k,m,p,q,r): k.cyl(m,p,q,r,n=6)
def tourne(k,mat,c,prof,n=22,axe='y'):
    """solide de révolution : prof = [(rayon, cote)]"""
    A=np.arange(n+1)*2*np.pi/n;Q=np.array([[(r*np.cos(a),v,r*np.sin(a)) for r,v in prof] for a in A])
    if axe=='z': Q=np.stack([Q[...,0],Q[...,2],Q[...,1]],-1)
    if axe=='x': Q=np.stack([Q[...,1],Q[...,0],Q[...,2]],-1)
    Q=Q+np.array(c);m=bmesh.new();V=[[m.verts.new(p) for p in l] for l in Q[:-1]]
    for i in range(n):
        for j in range(len(prof)-1):
            f=[V[i][j],V[i][j+1],V[(i+1)%n][j+1],V[(i+1)%n][j]]
            if axe!='y': f=f[::-1]
            m.faces.new(f)
    bmesh.ops.remove_doubles(m,verts=m.verts,dist=1e-5);bmesh.ops.dissolve_degenerate(m,edges=m.edges,dist=1e-6);k.bm(mat,m,None,38)
def poignee(k,mat,x,y,z,l,h,r=.008,sens=(0,1,0)):
    s=np.array(sens)*h;a=np.array([x,y,z]);u=np.array([l/2,0,0]);k.tuyau(mat,[tuple(a-u),tuple(a-u*.94+s),tuple(a+u*.94+s),tuple(a+u)],r,7,.02,3)
def mallette(k,c,y,z,w,h,d,m,lab,rg):
    """valise de transport : deux coques nervurées, joint, grenouillères, poignée, butoirs"""
    j=y+h*.60;zf=z-d/2;k.boite(m,c,y+h*.30,z,w,h*.58,d,.020,seg=2);k.boite(m,c,j+h*.195,z,w,h*.37,d,.022,seg=2);k.boite('caoutn',c,j,z,w-.014,.012,d-.014,.002)
    n=max(3,int(w/.075))
    for i in range(n):
        x=c+(i-(n-1)/2)*(w-.08)/max(1,n-1)
        if abs(x-c)>w*.20: k.boite(m,x,y+h*.27,zf-.003,.020,h*.40,.012,.004)
        k.boite(m,x,j+h*.21,zf-.003,.020,h*.22,.012,.004)
    for e in(-1,1):
        x=c+e*w*.32;k.boite('acierc',x,j-.004,zf-.013,.034,.062,.012,.003);k.boite('acierb',x,j+.016,zf-.021,.026,.022,.008,.002);k.cyl('acierc',(x-.019,j-.030,zf-.014),(x+.019,j-.030,zf-.014),.004,n=6)
        for a in(0,1): k.boite('caoutn',c+e*(w/2-.016),y+.024+a*(h-.072),z-d/2+.018,.042,.046,.046,.010)
    k.tuyau('caoutn',[(c-w*.15,j-.045,zf-.004),(c-w*.14,j-.052,zf-.030),(c+w*.14,j-.052,zf-.030),(c+w*.15,j-.045,zf-.004)],.008,7,.014,3)
    k.boite('papier',c,y+h*.20,zf-.005,w*.30,h*.17,.003,0);k.boite(lab,c-w*.115,y+h*.20,zf-.0075,.016,h*.17,.002,0);k.boite('encre',c+w*.03,y+h*.225,zf-.0072,w*.15,.006,.001,0);k.boite('encre',c+w*.01,y+h*.18,zf-.0072,w*.11,.005,.001,0)
def becs(k,c,y,z,w,h,d,rg):
    """bacs à bec emboîtés, visserie et ressorts dedans"""
    nx=2;ny=2;l=w/nx;t=h/ny
    for i in range(nx):
        for j in range(ny):
            x=c+(i-.5)*l;b=y+j*t;m=str(rg.choice(['bleul','bordl','ocrel','grisl']));e=.005;L=l-.010;H=t*.90;a=z+d/2;f=z-d/2
            k.boite(m,x,b+e/2,(a+f)/2,L,e,d,.001);k.boite(m,x,b+H/2,a-e/2,L,H,e,.001);k.boite(m,x,b+H*.21,f+.004,L,H*.42,e,.001,rx=-.18)
            for s in(-1,1):
                X=x+s*(L/2-e/2);m2=bmesh.new();P=[(b,f),(b+H*.42,f-.006),(b+H,f+d*.34),(b+H,a),(b,a)];A=[m2.verts.new((X-e/2,p,q)) for p,q in P];B=[m2.verts.new((X+e/2,p,q)) for p,q in P];m2.faces.new(A[::-1]);m2.faces.new(B)
                for q in range(5): m2.faces.new((A[q],A[(q+1)%5],B[(q+1)%5],B[q]))
                bmesh.ops.recalc_face_normals(m2,faces=m2.faces[:]);k.bm(m,m2,None,30)
            k.boite('papier',x,b+H*.21,f-.004,L*.62,H*.20,.002,0,rx=-.18);k.boite('encre',x-.006,b+H*.21,f-.0055,L*.40,.005,.001,0,rx=-.18)
            for q in range(6):
                X=x+rg.uniform(-.40,.40)*L;Z=f+rg.uniform(.03,.16);Y=b+H*(.26+.10*rg.random())+.25*(Z-f)*.5;v=rg.uniform(0,6.28);u=np.array([np.cos(v),rg.uniform(-.2,.5),np.sin(v)])*.017;p=np.array([X,Y,Z]);mm=('acierc','laiton','acierb')[(i+j)%3];vis6(k,mm,tuple(p),tuple(p+u*.35),.010);k.cyl(mm,tuple(p+u*.35),tuple(p+u*1.6),.0052,n=5)
            k.boite('noir',x,b+H*.40,z+.05,L-.012,H*.30,d*.55,.004)
def bobine(k,c,y,z,r,l,fil,joue='noir'):
    """touret posé debout sur ses joues : fil enroulé tour par tour, joues ajourées"""
    Y=y+r;x0=c-l/2;x1=c+l/2
    for x,s in((x0,1),(x1,-1)):
        tourne(k,joue,(x,Y,z),[(r*.16,-.004),(r*.93,-.004),(r,0),(r,.003),(r*.93,.006),(r*.16,.006)] if s>0 else [(r*.16,-.006),(r*.93,-.006),(r,-.003),(r,0),(r*.93,.004),(r*.16,.004)],18,'x')
        for a in np.arange(5)*1.2566: k.cyl('encre',(x-s*.0045,Y+r*.55*np.cos(a),z+r*.55*np.sin(a)),(x-s*.0052,Y+r*.55*np.cos(a),z+r*.55*np.sin(a)),r*.15,n=7)
        k.cyl('acierc',(x-s*.004,Y,z),(x-s*.009,Y,z),r*.17,n=12)
    n=int((l-.014)/.0165);prof=[]
    for i in range(n): a=x0+.007+i*.0165-c;prof+=[(r*.74,a),(r*.785,a+.005),(r*.785,a+.0115),(r*.74,a+.0165)]
    tourne(k,fil,(c,Y,z),prof,18,'x');k.tuyau(fil,[(c,Y-r*.2,z-r*.76),(c+.01,y+r*.5,z-r*.92),(c+.03,y+.012,z-r*1.05),(c+.07,y+.008,z-r*1.0)],.0045,5,.03,3)
def verin(k,c,y,z,w,h,rg,m='gris'):
    """actionneur de rechange couché : carter à ailettes, brides boulonnées, arbre cannelé, prise et câble"""
    r=h/2;Y=y+r+.012;x0=c-w/2;L=w
    tourne(k,m,(x0+.05,Y,z),[(0,0),(r*.80,0),(r*.84,.006)]+[q for i in range(int(L*.42/.024)) for q in((r*.84,.010+i*.024),(r,.014+i*.024),(r,.023+i*.024),(r*.84,.028+i*.024))]+[(r*.84,L*.48),(0,L*.48)],18,'x')
    X=x0+.05+L*.48;tourne(k,'acierc',(X,Y,z),[(0,0),(r*1.02,0),(r*1.05,.005),(r*1.05,.016),(r*1.02,.021),(r*.60,.021),(r*.56,.070),(r*.36,.076),(0,.076)],20,'x')
    for a in np.arange(8)*.7854: vis6(k,'acierb',(X+.020,Y+r*.82*np.cos(a),z+r*.82*np.sin(a)),(X+.029,Y+r*.82*np.cos(a),z+r*.82*np.sin(a)),.0085)
    k.cyl('acierc',(X+.07,Y,z),(X+.125,Y,z),r*.26,n=12);[k.cyl('acierb',(X+.082,Y+r*.27*np.cos(a),z+r*.27*np.sin(a)),(X+.124,Y+r*.27*np.cos(a),z+r*.27*np.sin(a)),.004,n=5) for a in np.arange(8)*.7854]
    k.boite('noir',x0+.12,Y+r*.96,z,.07,.034,.05,.006,seg=2);k.cyl('laiton',(x0+.085,Y+r*.98,z),(x0+.066,Y+r*.98,z),.012,n=10);k.tuyau('caoutn',[(x0+.07,Y+r*.98,z),(x0+.03,Y+r*.96,z),(x0+.018,Y,z-.03),(x0+.03,y+.012,z-r*.9)],.007,6,.03,3)
    for e in(-1,1): k.boite('boisd',c+e*w*.20-.02,y+.014,z,.03,.028,h*.9,.003)
    k.boite('jauneu',x0+.16,Y,z-r-.0005,.05,.028,.002,0);k.boite('encre',x0+.16,Y,z-r-.002,.034,.005,.001,0)
def optique(k,c,y,z,r,m='gris'):
    """bloc optique de robot sur son berceau : coque en deux demi-sphères jointées, objectif, oreilles de fixation"""
    Y=y+r+.030;a=np.linspace(-np.pi/2,np.pi/2,13)
    P=[]
    for v in a:
        q=r*np.cos(v);s=r*np.sin(v);P.append((max(q,0) if abs(v)>.09 else r*.955,s))
    tourne(k,m,(c,Y,z),P,20,'y');k.cyl('acierb',(c,Y-.006,z),(c,Y+.006,z),r*.975,n=26,bouts=False)
    f=z-r*.86;tourne(k,'noir',(c,Y,f),[(r*.60,.03),(r*.60,-.008),(r*.56,-.016),(r*.46,-.016),(r*.42,-.004),(r*.30,.006),(0,.008)],24,'z');tourne(k,'vitre',(c,Y,f-.004),[(r*.40,.004),(r*.30,-.006),(r*.15,-.011),(0,-.012)],18,'z')
    for q in np.arange(6)*1.0472+.3: vis6(k,'acierc',(c+r*.51*np.cos(q),Y+r*.51*np.sin(q),f-.015),(c+r*.51*np.cos(q),Y+r*.51*np.sin(q),f-.020),.005)
    for e in(-1,1): k.cyl('acierb',(c+e*r*.94,Y,z),(c+e*(r+.016),Y,z),r*.26,n=14,ch=.003);k.boite('acierb',c+e*(r+.013),y+(r+.03)/2,z,.010,r+.03,r*.42,.003)
    k.boite('acierb',c,y+.008,z,2*r+.050,.014,r*1.2,.004);k.boite('ledr' if 0 else 'rouges',c+r*.42,Y+r*.62,z-r*.60,.020,.007,.012,.002,ry=-.6,rx=-.5)
def batterie(k,c,y,z,w,h,d,rg):
    """pack nano : flancs à ailettes, bornes sous capuchon, sangle, jauge"""
    f=z-d/2;k.boite('noir',c,y+h/2,z,w-.03,h-.05,d-.02,.012,seg=2);k.boite('acierb',c,y+.018,z,w,.036,d,.006);k.boite('acierb',c,y+h-.045,z,w,.036,d,.006)
    n=int((h-.12)/.022);[k.boite('acierb',c,y+.055+i*.022,z,w-.006,.008,d-.004,.002) for i in range(n)]
    for e,m in((-1,'rouges'),(1,'noir')): k.cyl(m,(c+e*w*.28,y+h-.030,z),(c+e*w*.28,y+h+.004,z),.024,n=14,ch=.005);k.cyl('laiton',(c+e*w*.28,y+h+.004,z),(c+e*w*.28,y+h+.014,z),.010,n=8)
    poignee(k,'caoutn',c,y+h-.030,z,w*.34,.048,.007)
    k.boite('ecrann',c,y+h*.50,f+.001,w*.46,h*.30,.012,.003);[k.boite(('vVert','vVert','vVert','ambre')[i],c-w*.15+i*w*.10,y+h*.53,f-.006,w*.065,h*.10,.002,0) for i in range(4)];k.boite('papier',c,y+h*.41,f-.006,w*.34,.012,.002,0)
def bidonh(k,c,y,z,w,h,d,m):
    """jerrican : épaules, triple poignée, croix emboutie, bouchon à levier"""
    H=h*.80;f=z-d/2;k.boite(m,c,y+H/2,z,w,H,d,.026,seg=3);k.boite(m,c,y+H+.010,z,w*.80,.040,d*.80,.016,seg=2);k.boite(m,c,y+H*.5,z,w+.005,.010,d+.005,.003)
    for a in(-1,1): k.boite(m,c,y+H*.5,f-.002,.018,H*.92,.009,.004,rz=a*np.arctan2(w*.72,H*.78))
    for e in(-1,0,1): k.tuyau(m,[(c-w*.34,y+H+.012,z+e*d*.24),(c-w*.30,y+h-.012,z+e*d*.24),(c+w*.10,y+h-.012,z+e*d*.24),(c+w*.14,y+H+.012,z+e*d*.24)],.0075,6,.02,3)
    k.cyl('acierc',(c+w*.30,y+H+.01,z),(c+w*.33,y+H+.050,z),.026,n=14,ch=.004);k.boite('acierb',c+w*.31,y+H+.058,z,.052,.010,.022,.003,rz=-.25)
def mesure(k,c,y,z,w,h,d,rg):
    """appareil de mesure : façade encadrée, écran à tracé, boutons, bornes, poignée"""
    f=z-d/2;k.boite('grisl',c,y+h/2+.012,z,w,h,d,.012,seg=2);k.boite('noir',c,y+h/2+.012,f-.002,w-.020,h-.022,.012,.005,seg=2);k.boite('ecran',c-w*.17,y+h*.60+.012,f-.009,w*.48,h*.50,.002,0);k.boite('gris',c-w*.17,y+h*.60+.012+h*.275,f-.010,w*.54,.010,.010,.002);k.boite('gris',c-w*.17,y+h*.60+.012-h*.275,f-.010,w*.54,.010,.010,.002)
    q=[(c-w*.39+i*w*.44/14,y+h*.60+.012+h*.17*np.sin(i*1.25)*(.4+.6*((i*7)%5)/4),f-.012) for i in range(15)];k.tuyau('vVert',q,.0022,4,.002,2)
    for i in range(2):
        for j in range(2): X=c+w*(.20+.17*i);Yb=y+h*(.76-.27*j)+.012;k.cyl('grisl',(X,Yb,f-.006),(X,Yb,f-.026),.016,n=14,ch=.003);k.boite('blancm',X,Yb+.008,f-.027,.003,.012,.002,0)
    for i,m in enumerate(('rouges','noir','bleul','ocrel')): X=c-w*.34+i*w*.22;tourne(k,m,(X,y+h*.17+.012,f-.004),[(.012,0),(.012,-.012),(.006,-.013),(.006,-.004),(0,-.004)],12,'z')
    for a in(-1,1): k.boite('caoutn',c+a*w*.36,y+.006,z-d*.3,.03,.012,.03,.003);[k.boite('noir',c+a*(w/2+.001),y+h*.5+i*.018-.04,z+.03,.003,.007,d*.5,0) for i in range(6)]
    poignee(k,'caoutn',c,y+h+.010,z,w*.50,.030,.008)
def cartonouvert(k,c,y,z,w,h,d,rg):
    """carton entrouvert, rabats inégaux, câbles et chiffons qui dépassent"""
    e=.006;f=z-d/2
    for X,Z,W,D in((c,f,w,e),(c,z+d/2,w,e),(c-w/2,z,e,d),(c+w/2,z,e,d)): k.boite('kraft',X,y+h*.42,Z,W,h*.84,D,.002)
    k.boite('kraft',c,y+.004,z,w,.008,d,0);k.boite('kraft',c-w/2-.030,y+h*.84+.016,z,.075,e,d*.96,.002,rz=-.75);k.boite('kraft',c+w/2+.012,y+h*.84+.030,z,.075,e,d*.96,.002,rz=1.25);k.boite('kraft',c,y+h*.84-.018,f-.018,w*.96,e,.055,.002,rx=.9)
    k.boite('papier',c,y+h*.40,f-.004,w*.05,h*.80,.002,0);k.boite('papier',c+w*.24,y+h*.30,f-.004,w*.30,h*.20,.002,0,rz=.03);k.boite('encre',c+w*.24,y+h*.33,f-.0055,w*.20,.006,.001,0,rz=.03)
    for i,m in enumerate(('caoutn','bordl','bleul','caoutn')): a=rg.uniform(0,6);k.tuyau(m,[(c+w*.32*np.cos(a),y+h*.55,z+d*.28*np.sin(a)),(c+w*.26*np.cos(a+.6),y+h*(.98+.06*i),z+d*.2*np.sin(a+.6)),(c+w*.26*np.cos(a+2),y+h*(1.0+.05*i),z+d*.2*np.sin(a+2)),(c+w*.32*np.cos(a+2.8),y+h*.55,z+d*.28*np.sin(a+2.8))],.008,6,.05,3)
    mou(k,'lainef',c,y+h*.72,z,w*.80,h*.30,d*.78,3,7,plis=.012,graine=int(c*100))
def boiteoutils(k,x,y,z,ry,l=.40,m='bordl'):
    """caisse à outils métallique à deux volets : flancs embouties, compas, poignée tubulaire, loquet"""
    M=repere(x,y,z,ry);B=lambda mm,u,v,t,a,b,c_,ch=.004,**q:k.boite(mm,*M(u,v,t),a,b,c_,ch,ry=ry,**q)
    B(m,0,.055,0,l,.105,.20,.010,seg=2);B('acierb',0,.004,0,l-.03,.008,.17)
    for e in(-1,1):
        B(m,0,.137,e*.052,l+.004,.058,.100,.008,seg=2);B(m,0,.168,e*.055,l-.02,.012,.080,.004);B('acierb',0,.107,e*.1015,l-.01,.005,.003,0)
        for a in(-1,1): B('acierc',a*(l/2+.004),.115,e*.045,.004,.085,.016,.001);k.cyl('acierb',M(a*(l/2+.002),.150,e*.045),M(a*(l/2+.010),.150,e*.045),.007,n=8);k.cyl('acierb',M(a*(l/2+.002),.080,e*.045),M(a*(l/2+.010),.080,e*.045),.007,n=8)
        for i in(-1,0,1): B(m,i*l*.29,.055,e*.101,l*.22,.055,.006,.003)
    k.tuyau('acierc',[M(-l*.36,.165,0),M(-l*.36,.225,0),M(l*.36,.225,0),M(l*.36,.165,0)],.007,7,.02,3);k.cyl('caoutn',M(-l*.16,.225,0),M(l*.16,.225,0),.012,n=10,ch=.003)
    B('acierc',0,.115,-.106,.040,.055,.008,.002);B('papier',l*.27,.060,-.105,.07,.030,.002,0)
def aerosol(k,x,y,z,m,r=.026,h=.19):
    tourne(k,m,(x,y,z),[(0,0),(r*.92,0),(r,.004),(r,h*.70),(r*.90,h*.745),(r*.55,h*.80),(0,h*.80)],16);k.cyl('acierc',(x,y+h*.695,z),(x,y+h*.715,z),r*1.02,n=16);tourne(k,'noir',(x,y,z),[(r*.62,h*.77),(r*.62,h*.96),(r*.5,h),(0,h)],12);k.cyl('papier',(x,y+h*.18,z),(x,y+h*.52,z),r*1.008,n=16,bouts=False)
def servante(k,x,z,y1=.90):
    """servante d'atelier vers −x : caisson à montants, tiroirs à poignée filante, porte-étiquettes, roulettes à chape, plateau à rebord"""
    w,d=.84,.62;f=x-d/2
    k.boite('gris',x+.006,.47,z,d-.012,.76,w-.02,.008,seg=2)
    for a in(-1,1):
        k.boite('acierb',f+.016,.47,z+a*(w/2-.012),.036,.78,.028,.006,seg=2);k.boite('acierb',x+d/2-.016,.47,z+a*(w/2-.012),.036,.78,.028,.006,seg=2)
        for i in range(5):
            for j in range(3): k.boite('noir',x-.16+j*.16,.24+i*.115,z+a*(w/2-.0095),.10,.014,.002,0)
    k.boite('acierb',x,.092,z,d+.01,.030,w+.01,.006);k.boite('acierb',x,.858,z,d+.01,.026,w+.01,.006)
    for i,h in enumerate((.235,.175,.135,.105)):
        yb=.115+sum((.235,.175,.135,.105)[:i])+.012*i;c=yb+h/2;k.boite('grisc',f-.006,c,z,.020,h-.008,w-.075,.006,seg=2);k.boite('acierc',f-.022,yb+h-.022,z,.022,.012,w-.12,.004,seg=2);k.boite('noir',f-.0172,yb+h-.036,z,.002,.014,w-.13,0)
        k.boite('acierc',f-.018,c-.012,z+.24,.004,.036,.110,.001);k.boite('papier',f-.0205,c-.012,z+.24,.001,.026,.096,0);k.boite('encre',f-.0212,c-.010,z+.235,.0006,.005,.062,0)
    k.cyl('acierc',(f-.014,.79,z-.33),(f-.022,.79,z-.33),.012,n=12)
    for a in(-1,1):
        for b in(-1,1):
            X=x+a*.24;Z=z+b*.33;k.boite('acierc',X,.076,Z,.075,.006,.062,.002);[k.boite('acierc',X+.008,.056,Z+e*.022,.034,.052,.004,.002) for e in(-1,1)];tourne(k,'caout',(X+.012,.040,Z),[(.012,-.015),(.034,-.015),(.040,-.009),(.040,.009),(.034,.015),(.012,.015)],18,'z');k.cyl('acierb',(X+.012,.040,Z-.027),(X+.012,.040,Z+.027),.007,n=8)
    k.boite('chene',x,.892,z,d-.01,.030,w-.01,.005,seg=2)
    for Z,D,X,L in((z-w/2,.014,x,d+.02),(z+w/2,.014,x,d+.02)): k.boite('acierb',X,.902,Z,L,.060,D,.004)
    k.boite('acierb',x+d/2+.004,.902,z,.014,.060,w,.004);k.tuyau('acierc',[(x-.20,.84,z-w/2),(x-.20,.86,z-w/2-.055),(x+.20,.86,z-w/2-.055),(x+.20,.84,z-w/2)],.011,8,.03,3)
def armoireelec(k,x,y,z,w,h,p):
    """armoire électrique au mur (vers −x) : deux vantaux emboutis, paumelles, crémone, ouïes, voyants, presse-étoupes et gaines"""
    f=x-p;B=lambda m,X,Y,Z,a,b,c,ch=.004,**q:k.boite(m,X,Y,Z,a,b,c,ch,**q)
    B('gris',x-p/2,y,z,p,h,w,.010,seg=2);B('acierb',f-.004,y,z,.010,h-.03,w-.03,.003)
    for e in(-1,1):
        Z=z+e*(w/4-.002);W=w/2-.030;B('gris',f-.014,y,Z,.022,h-.05,W,.007,seg=2);B('gris',f-.026,y+h*.10,Z,.008,h*.52,W-.09,.004,seg=2)
        for i in range(7): B('noir',f-.0262,y-h*.36+i*.026,Z,.004,.007,W-.13,0);B('grisc',f-.030,y-h*.36+i*.026+.009,Z,.012,.010,W-.12,.003,rz=.5)
        for a in(-.38,.0,.38): k.cyl('acierc',(f-.018,y+a*h-.035,z+e*(w/2-.010)),(f-.018,y+a*h+.035,z+e*(w/2-.010)),.009,n=10);k.cyl('acierb',(f-.018,y+a*h-.002,z+e*(w/2-.010)),(f-.018,y+a*h+.002,z+e*(w/2-.010)),.0095,n=10)
    B('noir',f-.028,y-.02,z-.040,.010,.15,.034,.004,seg=2);B('acierc',f-.040,y-.01,z-.040,.014,.105,.018,.005,seg=2);k.cyl('laiton',(f-.032,y-.075,z-.040),(f-.037,y-.075,z-.040),.008,n=10)
    B('ecrann',f-.032,y+h*.30,z+.235,.008,.095,.20,.003);[k.cyl(m,(f-.034,y+h*.30+.018,z+.165+i*.046),(f-.042,y+h*.30+.018,z+.165+i*.046),.011,n=12) for i,m in enumerate(('vVert','vVert','ambre','vVert'))];[B('papier',f-.0365,y+h*.30-.022,z+.165+i*.046,.001,.012,.034,0) for i in range(4)]
    B('ocrel',f-.0305,y+h*.30,z-.235,.003,.13,.15,0);m=bmesh.new();q=[m.verts.new((f-.0325,y+h*.30+b,z-.235+a)) for a,b in((-.052,-.038),(0,.052),(.052,-.038))];m.faces.new(q);k.bm('noir',m);m=bmesh.new();q=[m.verts.new((f-.0325,y+h*.30+b,z-.235+a)) for a,b in((-.052,-.038),(.052,-.038),(0,.052))];m.faces.new(q);k.bm('noir',m);B('ocrel',f-.0338,y+h*.30+.004,z-.235,.001,.036,.007,0,rx=.25)
    for i,o in enumerate((-.30,-.12,.10,.28)):
        r=(.020,.014,.020,.014)[i];k.cyl('laiton',(x-p*.5,y+h/2,z+o),(x-p*.5,y+h/2+.030,z+o),r+.008,n=8);k.tuyau(('caoutn','ocrel','caoutn','caoutn')[i],[(x-p*.5,y+h/2+.02,z+o),(x-p*.5,y+h/2+.28,z+o),(x-.035,y+h/2+.46,z+o*.6),(x-.035,3.12,z+o*.6)],r,8,.10,3)
    for yy in(2.55,2.92): B('acierc',x-.020,yy,z,.034,.022,.42,.004)
def rayonatelier(k,x,z,L,rg,niveaux=(.12,.68,1.24,1.80,2.22),d=.40,garde=None):
    """rayonnage à cornières perforées, croisillons, lisses, tablettes à bord tombé, puis ses objets"""
    for u in(-1,1):
        for b in(-1,1):
            X=x+u*L/2;Z=z+b*(d/2-.012);k.boite('acierb',X,1.12,Z,.005,2.24,.040,.001);k.boite('acierb',X-u*.018,1.12,Z+b*.018,.040,2.24,.005,.001);k.boite('acierc',X-u*.010,.006,Z,.075,.012,.075,.003);[k.boite('noir',X-u*.022,.10+i*.10,Z+b*.0212,.010,.016,.0012,0) for i in range(21)] if b<0 else None
    for a,b in((.16,1.20),(1.26,2.16)): [k.boite('acierb',x,(a+b)/2,z+d/2-.002-.004*e,.022,float(np.hypot(L,b-a)),.004,.001,rz=e*np.arctan2(L,b-a)) for e in(0,1) if 0] ; [k.tuyau('acierb',[(x-L/2,a if e else b,z+d/2-.006*e),(x+L/2,b if e else a,z+d/2-.006*e)],.006,5) for e in(0,1)]
    for i,y in enumerate(niveaux):
        k.boite('gris',x,y,z,L-.02,.020,d-.01,.003);k.boite('gris',x,y-.012,z-d/2+.004,L-.01,.046,.010,.004,seg=2);k.boite('acierc',x,y-.012,z-d/2-.0018,L-.10,.006,.002,0)
        for u in(-1,1): [vis6(k,'acierc',(x+u*(L/2-.030),y-.012+o,z-d/2-.001),(x+u*(L/2-.030),y-.012+o,z-d/2-.008),.008) for o in(-.010,.010)]
        if i==len(niveaux)-1: continue
        y0=y+.011;libre=niveaux[i+1]-y-.075;u=-L/2+.055;pre=None
        while u<L/2-.24:
            choix=['mallette','becs','bobine','verin','optique','batterie','bidon','mesure','carton'];p=np.array([.23,.14,.12,.13,.08,.09,.08,.07,.06]) if i<2 else np.array([.14,.15,.14,.14,.12,.08,.03,.12,.08])
            q=str(rg.choice(choix,p=p/p.sum()))
            if q==pre: continue
            w=dict(mallette=rg.uniform(.34,.44),becs=.32,bobine=.29,verin=.36,optique=.23,batterie=.25,bidon=.27,mesure=.33,carton=.36)[q];w=float(w)
            if u+w>L/2-.05:
                if L/2-.05-u<.24: break
                q=str(rg.choice(['optique','batterie']));w=.235
                if q==pre: q='batterie' if pre=='optique' else 'optique'
            pre=q;c=x+u+w/2;zz=z-.010;W=w-.035
            if q=='mallette': mallette(k,c,y0,zz,W,min(libre,float(rg.uniform(.25,.36))),.31,str(rg.choice(['grisl','ocrel','noir','bleul','bordl','vertl'])),str(rg.choice(['ocret','roset','bleuc'])),rg)
            elif q=='becs': becs(k,c,y0,zz,W,min(libre,.31),.28,rg)
            elif q=='bobine': [bobine(k,c+e*.072,y0,zz+e*.012,.098+.012*(e>0),.115,str(rg.choice(['cuivre','caoutn','bordl','bleul'])),'noir' if e>0 else 'grisl') for e in(-1,1)]
            elif q=='verin': verin(k,c,y0,zz,W,.165,rg,str(rg.choice(['gris','ocrel','grisc'])))
            elif q=='optique': optique(k,c,y0,zz-.01,.078,str(rg.choice(['gris','laqueb','noir'])))
            elif q=='batterie': batterie(k,c,y0,zz,W,min(libre-.03,.27),.24,rg)
            elif q=='bidon': bidonh(k,c,y0,zz,W-.01,min(libre-.02,.37),.17,str(rg.choice(['vertl','rouges','grisl'])))
            elif q=='mesure': mesure(k,c,y0,zz,W,.19,.26,rg)
            else: cartonouvert(k,c,y0,zz,W-.05,min(libre-.10,.26),.28,rg)
            u+=w+.012
def etau(k,x,y,z):
    """étau d'établi, mors dans l'axe z : semelle tournante boulonnée, corps, glissière, mors striés, vis et broche"""
    tourne(k,'fonte',(x,y,z),[(0,0),(.082,0),(.086,.005),(.086,.018),(.070,.024),(.060,.034),(.060,.046),(0,.046)],22)
    for a in np.arange(4)*np.pi/2+np.pi/4: X,Z=x+.072*np.cos(a),z+.072*np.sin(a);vis6(k,'acierc',(X,y+.018,Z),(X,y+.030,Z),.010)
    P=[(-.052,0),(.052,0),(.060,.018),(.052,.052),(.036,.064),(-.036,.064),(-.052,.052),(-.060,.018)]
    k.profil('bleul',P,(x,y+.044,z-.115),(x,y+.044,z+.050));k.boite('bleul',x,y+.128,z+.020,.150,.056,.052,.012,seg=2);k.boite('fonte',x,y+.150,z-.060,.080,.020,.080,.008,seg=2)
    k.boite('acierc',x,y+.078,z+.090,.052,.036,.150,.004);k.profil('bleul',P,(x,y+.044,z+.118),(x,y+.044,z+.168));k.boite('bleul',x,y+.128,z+.136,.150,.056,.044,.012,seg=2)
    for Z,s in((z+.050,1),(z+.110,-1)):
        k.boite('acierc',x,y+.142,Z,.152,.034,.008,.002);[k.boite('acierb',x-.066+i*.012,y+.142,Z+s*.0045,.003,.030,.0015,0) for i in range(12)]
        for a in(-.045,.045): k.cyl('acierb',(x+a,y+.142,Z+s*.004),(x+a,y+.142,Z+s*.0052),.007,n=10)
    k.cyl('acierc',(x,y+.076,z+.165),(x,y+.076,z+.225),.013,n=14,ch=.002);k.cyl('acierc',(x,y+.076,z+.200),(x,y+.076,z+.228),.020,n=16,ch=.003);k.cyl('acierc',(x-.105,y+.050,z+.214),(x+.075,y+.095,z+.214),.0065,n=10)
    for p in((x-.107,y+.0495,z+.214),(x+.077,y+.0955,z+.214)): mou(k,'acierc',*p,.024,.024,.024,2,8)
