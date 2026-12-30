"""Shaheen (ancien Goéland) • transport AEGIS. Blender 4.3.2 • profil coté sur les cinq vues du créateur.
Axe X vers la rampe, haut Z. Les utilitaires de maillage suivent la convention du T-01.
blender -b -t 2 -P tools/build-transport-aegis.py -- /tmp/transport
"""
import bpy,bmesh,sys,gzip
from math import sin,cos,pi,tau
from mathutils import Vector
from collections import defaultdict
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
U=.016
def xyz(p):return Vector((p[0]-635,p[1],p[2]))*U
def color(hex):
    return [((int(hex[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4]]
def finish(name,hex,metal=.28,rough=.39,em=0,alpha=1):
    m=bpy.data.materials.new(name);m.use_nodes=True
    rgb=color(hex);b=m.node_tree.nodes.get('Principled BSDF')
    m.diffuse_color=(*rgb,alpha)
    for k,v in [('Base Color',(*rgb,1)),('Roughness',rough),('Metallic',metal),('Alpha',alpha),('Emission Color',(*rgb,1)),('Emission Strength',em)]:
        b.inputs[k].default_value=v
    if alpha<1:m.surface_render_method='BLENDED'
    return m
W=finish('Porcelaine • nacre','e0dfe8',.31,.27)
B=finish('Blindage satiné','3b3b44',.62,.35)
G=finish('Carbone','24242d',.38,.46)
D=finish('Joints','101017',.04,.60)
S=finish('Titane poli','9997a0',.79,.27)
A=finish('Acier bleui','565660',.68,.34)
R=finish('Semelles de patins','26252b',.01,.71)
L=finish('Alcantara','4a4854',.03,.76)
F=finish('Alliage anodisé','a61557',.52,.26,.3)
P=finish('Signal AEGIS','ff268b',.18,.24,2.4)
C=finish('Assistance CAR14','49baff',.18,.2,2.6)
H=finish('Optiques froides','b4cdff',.1,.19,4)
V=finish('Feuilleté fumé','303854',.15,.12,0,.30)
pool=defaultdict(lambda:[[],[]])
unit='Cellule'
piv={}
def part(name,p=(635,0,0)):
    global unit
    unit=name;piv[unit]=p
def mesh(m,vs,fs,b=0,smooth=False):
    verts,faces=pool[unit,m,b,smooth];start=len(verts)
    verts.extend([tuple(v) for v in vs]);faces.extend([tuple(start+i for i in f) for f in fs])
def loft(m,loops,b=0,closed=False,smooth=False):
    n=len(loops[0]);l=len(loops)
    faces=[(i*n+j,i*n+(j+1)%n,(i+1)%l*n+(j+1)%n,(i+1)%l*n+j)for i in range(l-1+closed) for j in range(n)]
    if not closed:faces.extend([tuple(reversed(range(n))),tuple(range((l-1)*n,l*n))])
    mesh(m,sum(loops,[]),faces,b,smooth)
def cut(x,y,w,h,t):
    a=x-w/2;d=x+w/2;c=y-h/2;e=y+h/2
    t=min(t,w*.48,h*.48)
    return [(a+t,c),(d-t,c),(d,c+t),(d,e-t),(d-t,e),(a+t,e),(a,e-t),(a,c+t)] if t else [(a,c),(d,c),(d,e),(a,e)]
def side(m,y0,y1,points,b=1):loft(m,[[(x,y,z)for x,z in points]for y in [y0,y1]],b)
def end(m,x0,x1,points,b=1):loft(m,[[(x,y,z)for y,z in points]for x in [x0,x1]],b)
def plate(m,z0,z1,points,b=1):loft(m,[[(x,y,z)for x,y in points]for z in [z0,z1]],b)
def pad(m,x,y,z,w,h,d,t=3,b=1):plate(m,z-d/2,z+d/2,cut(x,y,w,h,t),b)
def rod(m,pts,r,n=10,smooth=True):
    pts=list(map(Vector,pts));u=None;loops=[]
    for i,p in enumerate(pts):
        tangent=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
        if u is None:u=tangent.orthogonal().normalized()
        v=tangent.cross(u).normalized();u=v.cross(tangent)
        loops.append([p+r*(cos(j*tau/n)*u+sin(j*tau/n)*v)for j in range(n)])
    loft(m,loops,0,False,smooth)
def shaft(m,p,q,r,n=10):rod(m,[p,q],r,n)
def lathe(m,p,axis,profile,n=32,closed=False,smooth=True):
    def v(d,r,t):
        a,b=r*cos(t),r*sin(t)
        return Vector(p)+Vector([(d,a,b),(a,d,b),(a,b,d)][axis])
    loft(m,[[v(d,r,i*tau/n)for i in range(n)]for d,r in profile],0,closed,smooth)
def dial(m,p,axis,r,d,n=16,b=.6):
    b=min(b,r*.4,d*.4)
    lathe(m,p,axis,[(-d/2,r-b),(-d/2+b,r),(d/2-b,r),(d/2,r-b)],n)
def sphere(m,p,r,n=18,h=10,dome=False):
    lathe(m,p,2,[(r*sin(a),r*cos(a))for a in [(-1.54 if not dome else 0)+(3.08 if not dome else 1.54)*i/h for i in range(h+1)]],n)
def reducepoly(p,s):
    x,y=[sum(q)/len(p)for q in zip(*p)]
    return [(x+(a-x)*s,y+(b-y)*s)for a,b in p]
def sl(m,s,a,b,p,bev=1):side(m,s*a,s*b,p,bev)
def el(m,s,a,b,p,bev=1):end(m,a,b,[(s*y,z)for y,z in p],bev)
def pl(m,s,a,b,p,bev=1):plate(m,a,b,[(x,s*y)for x,y in p],bev)
sides=[-1,1]

# Cellule pressurisée. Les cadres arrière sont ajourés sur toute la soute.
def section(w,b,t,c,d):
    return [(-w+c,b),(w-c,b),(w,b+c),(w,t-d),(w-d,t),(-w+d,t),(-w,t-d),(-w,b+c)]
def hull(m,stations,b=1):
    loft(m,[[(x,y,z) for y,z in section(*dims)]for x,*dims in stations],b)
def rim(m,stations,b=1):
    loft(m,[[(x,y,z) for y,z in section(*dims)]for x,*dims in stations],b,True)
part('Cellule')
hull(G,[(241,66,65,108,14,9),(275,96,47,122,19,12),(322,121,40,143,24,27),(390,134,37,156,22,30),(558,131,38,154,26,34)],2)
rim(G,[(550,128,37,155,25,27),(813,127,37,155,24,27),(966,122,48,154,31,34),(1015,94,49,158,19,35),
       (1015,75,53,145,5,21),(960,75,53,145,5,21),(802,75,53,145,5,21),(550,75,53,145,5,21)],1)
# Étrave plongeante et carapace. Les deux paupières épousent le balayage du capot.
part('Etrave')
def brow(m,rows,b=1):
    loops=[]
    for x,w,z,t,r,q in rows:
        l=[(x,w*.39,z),(x+q*.5,w*.81,z+t*.67),(x+q,w,z+t),(x+q+2,w,z+t+r),(x+q*.56,w*.78,z+t*.67+r+4),(x+1,w*.37,z+r+3)]
        loops.append(l+[(x,-y,z) for x,y,z in l[::-1]])
    loft(m,loops,b)
brow(W,[(212,84,104,11,5,24),(230,91,106,11,14,19),(257,104,106,11,22,18),(312,119,113,8,27,17),(345,118,123,6,20,12)],1.5)
brow(W,[(345,119,123,6,20,12),(383,125,124,3,28,5),(436,124,125,3,27,2)],1.2)
# Le masque en retrait, ses bords et les optiques orientées
def mask(m,p,a,b,k=.30,r=1):
    loft(m,[[(x+abs(y)*k,y,z)for y,z in p]for x in [a,b]],r)
for s in sides:
    n=[(0,104),(33,104),(82,116),(94,102),(88,89),(58,81),(48,69),(33,69),(29,73),(0,73)]
    mask(B,[(s*y,z) for y,z in [(0,107),(35,107),(85,119),(99,102),(91,86),(60,78),(49,66),(32,66),(27,70),(0,70)]],212,266,.27)
    mask(D,[(s*y,z) for y,z in n],210.5,263,.27)
end(G,210,229,cut(0,89,61,26,6),.75)
for i in [-1,0,1]:
    y=i*21;r=4 if i else 8
    for m,x,q in [(B,211,1.05),(A,210,.86),(D,209,.78),(V,208,.59)]:
        dial(m,(x,y,89),0,r*q,2,16)
    dial(S,(207,y,89),0,r*.26,1,10)
    dial(H,(206.5,y,90),0,r*.09,.5,8)
for s in sides:
    eye=[(s*y,z)for y,z in [(33,91),(37,99),(79,106),(81,100),(77,95),(37,88)]]
    mask(B,eye,208,221,.27)
    mask(D,reducepoly(eye,.87),207,218,.27)
    mask(H,[(s*y,z)for y,z in [(38,93),(39,96),(76,102),(75,99)]],206,211,.27)
    # Retour des optiques et du blindage sur les flancs du nez
    def cheek(m,pp,d=0,b=1):
        loft(m,[[(x,s*(91+(x-236)*.392+k),z)for x,z in pp] for k in [-9,d]],b)
    cheek(W,[(235,112),(247,122),(285,130),(309,117),(315,108),(296,97),(272,100)],1)
    cheek(D,[(237,103),(301,113),(311,103),(280,83),(247,69),(238,88)],2)
    cheek(A,[(242,100),(282,105),(276,96),(243,90)],3,.7)
    cheek(H,[(240,97),(278,102),(274,99),(240,94)],4,.4)
    cheek(W,[(239,86),(252,75),(263,84),(290,93),(314,107),(331,101),(318,75),(315,61),(300,56),(293,47),(259,49),(246,58),(239,71)],3)
    cheek(G,[(273,49),(282,77),(304,83),(293,51)],4)
    # Les deux fentes de profil sont encastrées. Aucun retour de
    # lumière parasite sur la face du nez.
    sl(G,s,111,120,[(273,49),(283,77),(299,82),(292,51)],.85)
    sl(P,s,120,120.8,[(280,52),(287,73),(292,75),(285,52)],.35)
    sl(B,s,111,122,[(278,50),(274,49),(283,77),(286,77)],.6)
    sl(A,s,109,113,[(257,64),(263,68),(267,67),(263,62)],.6)
    # Pare-chocs à deux niveaux
    p=[(0,73),(31,73),(35,70),(47,70),(59,82),(88,91),(96,102),(103,91),(93,61),(77,48),(61,46),(54,53),(22,53),(18,58),(0,58)]
    mask(W,[(y*s,z)for y,z in p],211,255,.27,1.4)
    p=[(60,78),(82,84),(73,50),(66,50)]
    mask(G,[(s*y,z)for y,z in p],207,230,.27,.85)
    mask(P,[(s*y,z)for y,z in [(65,75),(70,76),(72,56),(69,55)]],206,214,.27,.5)
    sl(B,s,115,124,[(314,65),(322,94),(358,119),(412,108),(383,72),(340,66)])
    sl(D,s,124,126,cut(341,85,25,26,4))
    sl(G,s,126,127,cut(341,85,20,21,3),.4)
hull(B,[(226,44,47,62,5,5),(251,74,37,63,13,6),(298,106,34,79,14,9),(337,105,38,75,11,8)],1.4)
end(G,209,263,section(21,31,64,6,4),2)
for z in [38,52]:
    end(B,207,211,cut(0,z,36,12,2))
    end(D,206,208,cut(0,z,32,8,1),.6)
    for dz in [-2,1]:end(A,205.7,207,cut(0,z+dz,29,1,0),0)
# Dorsale du radar avant, verrière sombre et son témoin
hull(B,[(248,43,118,128,4,3),(276,52,124,148,5,6),(305,55,131,154,6,8),(366,53,139,160,6,6)])
hull(D,[(259,39,126,132,2,2),(280,44,130,148,4,6),(304,42,138,156,5,6)],1)
hull(W,[(292,38,148,151,1,1),(307,35,147,163,3,7),(341,32,150,166,4,5),(355,30,151,159,2,3)])
end(G,292,302,cut(0,152,55,10,3))
end(P,291,294,cut(0,152,41,2.7,1),.4)
pad(G,317,0,165,24,35,4,3)
for y in [-31,0,31]:
    h=21 if not y else 12
    dial(A,(326,y,164),2,3.8,5,10)
    shaft(B,(326,y,165),(326,y,164+h),1.2,8)
    dial(P if not y else S,(326,y,164+h),2,1.55,3,8)
for s in sides:
    pl(B,s,141,148,[(282,52),(306,44),(337,51),(323,89),(297,81)])
    pl(D,s,148,149,[(289,55),(308,49),(330,54),(315,81),(302,76)],.5)
    for i in range(4):pl(A,s,149,151,[(295+i*6,56),(297+i*6,56),(306+i*6,76),(304+i*6,76)],.3)
    pl(W,s,149,156,[(341,35),(427,26),(507,57),(499,82),(402,84),(358,70)])


# Lisses longitudinales, trappes techniques, échangeurs et baies de chargement
part('Flancs')
for s in sides:
    sl(G,s,95,134,[(335,39),(360,76),(540,97),(733,87),(846,111),(886,73),(825,34),(421,34)],2)
    sl(B,s,111,137,[(367,48),(397,66),(818,68),(791,40),(440,40),(432,48)])
    sl(W,s,99,137,[(349,60),(366,81),(429,88),(472,125),(506,118),(533,113),(531,78),(478,78),(468,70),(363,70),(358,60)])
    sl(W,s,85,130,[(433,121),(469,154),(501,158),(592,154),(614,145),(592,129),(552,129),(537,115),(468,115)])
    sl(W,s,136,138,[(480,83),(491,105),(516,104),(521,99),(521,84)],.9)
    for x in [490,516]:dial(A,(x,s*138,90),1,1.35,1.8,8)
    sl(G,s,119,141,[(501,29),(491,50),(494,68),(530,68),(543,53),(536,29)])
    sl(B,s,141,143,cut(518,44,40,16,5))
    sl(P,s,141,143,cut(513,62,23,2.4,.8),.4)
    sl(B,s,120,133,[(530,50),(530,114),(552,137),(703,137),(734,111),(734,51),(720,39),(548,39)],1.8)
    sl(D,s,133,135,[(535,61),(535,109),(553,130),(701,130),(725,110),(725,61),(717,53),(545,53)])
    hatch=[(540,70),(540,111),(554,123),(597,123),(605,115),(663,115),(672,123),(705,123),(718,111),(718,70),(713,64),(663,64),(654,70),(610,70),(601,64),(546,64)]
    sl(W,s,135,139,hatch,1.4)
    sl(S,s,139,139.8,[(582,121),(601,121),(623,94),(646,94),(668,121),(687,121),(651,90),(619,90)],.25)
    sl(W,s,139.8,140.8,[(585,121),(598,121),(622,93),(647,93),(671,121),(684,121),(650,91),(620,91)],.25)
    sl(B,s,135,137,cut(634,124,50,12,4),.6)
    sl(P,s,135,137,cut(567,127,17,2,1),.3)
    for x in [559,700]:
        sl(B,s,139,142,cut(x,83,18,24,2))
        sl(D,s,142,143,cut(x,83,11,18,2),.4)
        sl(A,s,143,144,cut(x+2,83,4,14,1),.3)
        for z in [111,69]:dial(A,(x,s*139.4,z),1,1.3,1.3,8)
    sl(G,s,103,141,[(589,32),(591,47),(612,62),(653,62),(672,47),(674,32),(666,27),(597,27)],1.5)
    sl(B,s,141,145,[(601,36),(604,44),(614,54),(651,54),(663,43),(664,36)])
    sl(W,s,96,129,[(604,147),(625,157),(719,159),(763,162),(786,148),(779,117),(733,118),(711,135),(614,135)])
    sl(B,s,115,131,[(731,52),(731,114),(794,116),(820,95),(797,62),(770,52)])
    sl(D,s,131,134,[(741,74),(741,112),(795,111),(802,105),(780,74)])
    for i in range(4):sl(G,s,134,136,cut(747+i*5,94,3,22,0),.35)
    for i in range(2):
        x=769+i*7
        sl(P,s,134,136,[(x,82),(x+3,82),(x+13,96),(x+10,96)],.35)
    sl(W,s,80,137,[(755,145),(856,153),(940,127),(913,86),(867,68),(789,68),(783,74),(811,108),(799,116),(764,116)])
    sl(G,s,108,138,[(819,94),(860,101),(887,122),(844,130)])
    sl(B,s,114,128,[(837,68),(874,99),(983,86),(965,52),(882,47)])
    sl(W,s,85,122,[(854,66),(924,62),(984,75),(963,56),(880,53)])
    sl(W,s,72,113,[(937,129),(968,147),(1041,143),(1012,104),(963,104)])
    sl(B,s,62,105,[(984,135),(1000,148),(1030,147),(1022,133)])
    sl(H,s,105,106,[(1019,138),(1024,138),(1027,143),(1021,143)],.5)
    # Prises NACA sur la coque et joint noir autour du capot dorsal
    pl(W,s,151,161,[(436,21),(560,30),(579,64),(694,64),(714,28),(828,28),(864,111),(718,118),(697,107),(551,107),(536,118),(474,118)])
    pl(W,s,141,155,[(482,102),(736,102),(708,146),(562,146)],1.2)
    pl(G,s,155,157,[(587,118),(680,118),(664,142),(607,142)])
    for i in range(6):
        x=606+9*i
        pl(A,s,157,160,[(x,120),(x+4,120),(x+9,138),(x+5,138)],.5)
    pl(G,s,161,163,[(453,87),(520,87),(530,73),(559,73),(561,86),(543,97),(453,97)],.55)
    pl(G,s,161,163,[(701,86),(702,73),(763,73),(794,86),(800,97),(722,97)],.55)
    pl(B,s,161,165,[(727,57),(771,57),(757,34),(709,34)])
    pl(D,s,165,166,[(731,54),(762,54),(752,38),(720,38)],.45)
    for j in range(4):pl(A,s,166,168,[(727+6*j,40),(729+6*j,40),(737+6*j,53),(735+6*j,53)],.25)
part('Dorsale')
pad(B,623,0,156,337,129,13,35,2)
pad(D,616,0,163,204,120,5,27)
pad(G,616,0,166,183,104,4,24)
pad(B,616,0,169,96,74,6,9)
pad(A,616,0,172,78,60,3,7)
pad(G,616,0,173,73,55,3,6)
for s in sides:
    for x in [585,647]:dial(S,(x,s*23,175),2,1.15,1,7)
pad(W,424,0,160,177,73,10,14,1.6)
pad(B,413,0,166,43,32,5,3)
for x in [398,427]:pad(D,x,0,169,6,26,2,1,.4)
pad(W,848,0,158,277,113,12,28,2)
pad(W,857,0,164,293,64,7,10)
pad(B,868,0,168,107,48,5,5)
pad(G,856,0,171,66,42,4,3)
for x in [350,691,912]:
    pad(G,x,0,169,13,57,9,3)
    pad(P,x,0,174,3,37,2,1,.5)
# Ventre, canalisations, radiateurs et trappes
part('Quille')
pad(G,630,0,38,478,162,20,25,2)
pad(B,630,0,29,235,112,9,19,2)
pad(D,630,0,24,210,90,4,13)
pad(B,630,0,22,200,83,6,12)
pad(G,630,0,18,116,76,3,7)
for x in [553,707]:
    pad(A,x,0,18,30,65,4,4)
    for y in [-22,22]:dial(D,(x,y,15),2,3,3,8)
for x in [438,822]:
    pad(A,x,0,28,90,83,5,6)
    pad(D,x,0,24,81,75,5,4)
    for j in range(9):pad(B,x,-32+j*8,21,76,4,5,1,.65)
for x in [314,941]:
    pad(B,x,0,41,131,111,15,18,1.5)
    pad(D,x,0,33,116,94,4,12)
    pad(G,x,0,30,105,79,6,9)
    pad(B,x,0,27,84,66,4,6)
    for s in sides:
        pl(B,s,40,57,[(x-51,47),(x+67,47),(x+69,102),(x-28,91)])
        pad(G,x,s*71,39,58,18,5,4)
        pad(P,x,s*71,36,32,4,2,1,.5)
for s in sides:
    for x in [475,778]:
        pad(B,x,s*57,29,55,16,8,4)
        for k in [-8,8]:pad(H,x+k,s*57,24,11,6,3,1,.5)
    for x in [493,633,761]:
        pad(B,x,s*102,34,119,41,12,7)
        pad(G,x,s*102,28,107,32,4,6)
        for j in [-7,6]:pad(A,x,s*(102+j),26,92,3,3,1,.4)


# Nacelles octogonales. Rayon indiqué à mi-face, virole intérieure circulaire.
def duct(m,x,y,p,n=8,b=.8):
    loft(m,[[(x+r*cos(a)/cos(pi/n),y+r*sin(a)/cos(pi/n),z)for a in [(j+.5)*tau/n for j in range(n)]]for z,r in p],b,True)
def badge(m,x,y,theta,a,d,p,b=.5):
    loft(m,[[(x+cos(theta)*r-sin(theta)*w,y+sin(theta)*r+cos(theta)*w,z)for w,z in p]for r in [a,d]],b)
for s,label in [(-1,'G'),(1,'D')]:
    for x,axle in [(406,'AV'),(922,'AR')]:
        y=193*s
        part('Nacelles')
        pl(B,s,117,143,[(x-74,76),(x+45,76),(x+91,124),(x+69,129),(x-71,129),(x-75,98)],2)
        pl(G,s,139,154,[(x-75,112),(x-67,83),(x+82,82),(x+88,125),(x+52,129),(x-69,129)])
        pl(W,s,150,164,[(x-78,99),(x-65,69),(x+99,69),(x+107,89),(x+47,128),(x-48,128)],1.5)
        pl(B,s,164,166,[(x+42,92),(x+93,75),(x+99,83),(x+48,117)])
        duct(G,x,y,[(110,61),(113,69),(136,85),(151,85),(159,70),(154,61),(113,61)],8,1.3)
        duct(B,x,y,[(128,74),(132,83),(152,90),(160,86),(154,79),(139,71)],8,1)
        duct(W,x,y,[(148,89),(153,90),(162,87),(180,76),(183,72),(185,67),(177,66),(153,69)],8,1.3)
        lathe(D,(x,y,0),2,[(111,60),(116,64),(153,69),(178,72),(185,66),(183,64),(176,65),(158,63),(135,58),(112,58)],32,True)
        lathe(A,(x,y,0),2,[(182,65),(184,68),(185,68),(185,65)],32,True)
        lathe(B,(x,y,0),2,[(116,60),(114,60),(114,56),(117,56)],32,True)
        for k in range(8):
            a=k*pi/4
            if (k==2 and s<0) or (k==6 and s>0):continue
            badge(G,x,y,a,74,85,[(-36,144),(-30,128),(-19,121),(19,121),(30,128),(36,144),(32,149),(-32,149)],.9)
            if k%2==0:
                badge(B,x,y,a,82,87,cut(0,138,48,14,4))
                badge(D,x,y,a,87,88,cut(0,138,40,9,3),.25)
                badge(P,x,y,a,88,89,cut(0,138,31,2.4,.8),.3)
            if k in (3,5) and sin(a)*s>0:
                badge(H,x,y,a,83,88,cut(0,144,6,6,1),.45)
        for j in range(5):
            a=j*tau/5+.3
            rod(G,[(x,y,126),(x+60*cos(a),y+60*sin(a),129)],2.65,7,False)
        lathe(B,(x,y,0),2,[(113,8),(121,16),(130,19),(146,15),(151,11)],16)
        dial(G,(x,y,113),2,9,5,12)
        part('Rotor_'+axle+'_'+label,(x,y,155))
        for i in range(13):
            a=tau*i/13;sgn=s*(1 if x==406 else -1)
            blade=[]
            for r,da,w,h,z in [(12,0,.24,10,159),(33,.11,.14,9,161),(56,.25,.115,7,165),(61,.31,.078,4,165)]:
                blade.append([(x+r*cos(q),y+r*sin(q),z+t*h)for f,t in [(-1,-.55),(1,.23),(.86,.55),(-.98,-.25)] for q in [a+(da+f*w)*sgn]])
            loft(B,blade,0)
        lathe(G,(x,y,0),2,[(137,12),(147,17),(168,18),(175,15),(179,8)],16)
        lathe(P,(x,y,0),2,[(171,17),(173,17.5),(174,16),(174,14.8)],24,True)
        dial(B,(x,y,178),2,12,4,16)
        dial(P,(x,y,181),2,3,2,12)
        # Trains, bielles à fourche, verrous, patins et tampons amortisseurs
        part('Trains')
        u=-1 if x==406 else 1
        ax=403 if u<0 else 807
        fx=ax+u*46;fy=s*107
        pad(G,ax,94*s,51,80,54,33,12,2)
        pad(B,ax,94*s,36,64,43,9,5)
        for k in [-1,1]:
            dial(A,(ax,s*(95+k*21),53),1,14,9,10)
            dial(G,(ax,s*(95+k*26),53),1,9,4,10)
            dial(S,(ax,s*(95+k*29),53),1,4,2,8)
            q=[(ax-13*u,60),(ax+9*u,65),(fx+7*u,14),(fx-8*u,9)]
            sl(B,s,91+15*k,100+15*k,q,1.3)
            y1=s*(93+13*k);y2=fy+s*12*k
            shaft(S,(ax+u*21,y1,61),(fx+u*6,y2,11),3.7,8)
            shaft(B,(ax+u*20,y1,62),(fx-u*3,y2,27),6,10)
            shaft(A,(fx-u*6,y2,32),(fx-u*3,y2,27),6.5,10)
            shaft(B,(ax-33*u,y1,50),(fx-8*u,y2,11),3.8,8)
            shaft(S,(ax-33*u,y1,50),(ax-u*2,y2,33),5.2,8)
        dial(G,(fx,fy,12),1,9,39,12)
        for k in [-1,1]:dial(A,(fx,fy+21*k,12),1,5,3,10)
        pad(R,fx,fy,2,56,46,4,7)
        pad(A,fx,fy,5,54,44,4,7)
        pad(B,fx,fy,9,46,37,8,7)
        pad(G,fx,fy,12,32,31,6,4)
        sl(P,s,128,130,cut(fx,7,21,2.3,.75),.4)
        end(P,fx+u*25,fx+u*26,cut(fy,7,18,2,1),.35)


# Soute traversable à l'œil, cadres, placards, banquettes individuelles et rails du plancher.
part('Soute')
end(B,557,565,section(74,53,144,6,24))
for s in sides:
    end(D,565,568,cut(30*s,91,58,66,6))
    for z in [76,106]:
        end(G,568,572,cut(30*s,z,53,28,2))
        end(A,572,573,cut(30*s,z+6,10,3,1),.3)
    sl(B,s,73,78,cut(791,95,419,59,5))
    sl(A,s,70,73,cut(795,70,394,6,1),.45)
    sl(G,s,68,72,cut(791,114,414,16,2),.55)
for x in [574,648,748,848,948,1004]:
    rim(B,[(x,75,53,145,4,22),(x+6,75,53,145,4,22),(x+6,70,53,140,4,21),(x,70,53,140,4,21)],.6)
for x in [607,698,798,898,972]:
    pad(B,x,0,142,36,39,4,3)
    pad(H,x,0,139,8,27,2,1,.4)
    for s in sides:
        el(B,s,x-21,x+21,[(48,143),(56,144),(75,125),(73,117)],.4)
        el(H,s,x-16,x+16,[(58,132),(60,134),(68,126),(66,124)],.4)
for y in [-32,0,32]:
    for j in range(6):
        x=606+j*74
        pad(A,x,y,53,73,31,2,1,.35)
        pad(B,x,y,54,68,28,1.3,1,.3)
        for k in range(8):pad(G,x-28+8*k,y,54.8,1.6,24,.55,0,0)
for s in sides:
    for i in range(7):
        x=611+i*56
        # Coques inclinées, assises, harnais bicolores, appuis métalliques en V
        el(B,s,x-19,x+19,[(34,75),(55,68),(69,74),(70,111),(66,118),(62,113),(58,81),(34,80)],.9)
        el(L,s,x-17,x+17,[(35,79),(60,78),(60,83),(37,84),(34,82)],.7)
        el(L,s,x-15,x+15,[(55,82),(61,82),(66,113),(61,115),(57,108)],.8)
        el(G,s,x-12,x+12,[(58,111),(67,111),(67,120),(61,122),(58,119)],1)
        for k in [-1,1]:
            rod(S,[(x+k*15,y*s,z) for y,z in [(53,55),(45,57),(57,74),(64,78)]],1.4,6)
            rod(F,[(x+k*13,y*s,z)for y,z in [(34,82),(54,82),(56,94),(56,106),(59,115),(65,116)]],1.15,6)
            sl(A,s,53,55,cut(x+10*k,98,4,6,1),.4)
        sl(P,s,57,58,cut(x,116,7,1,0),0)
# Montants de poupe, entourage en retrait, déflecteurs, feux de position.
part('Poupe')
rim(B,[(985,97,46,165,21,32),(1019,98,45,165,17,32),(1019,72,53,142,5,21),(985,72,53,142,5,21)],1.5)
rim(D,[(1017,85,47,151,7,20),(1024,84,47,151,7,20),(1024,73,52,142,4,20),(1017,73,52,142,4,20)],.65)
end(W,998,1033,[(-101,133),(-69,171),(69,171),(101,133),(93,129),(62,156),(-62,156),(-93,129)],1.5)
end(G,1019,1038,cut(0,159,94,22,9),1)
end(B,1038,1040,cut(0,159,80,16,6))
end(D,1040,1042,cut(0,158,73,10,4),.6)
end(P,1042,1043,cut(0,158,62,4,1),.5)
for s,c,name in [(-1,P,'Gaby'),(1,C,'Cara')]:
    el(G,s,1015,1031,[(65,142),(75,154),(97,128),(89,114)])
    el(H,s,1034,1038,[(72,139),(76,143),(82,136),(79,132)],.5)
    # Niche et protecteur de quai, symbole de fonction
    el(W,s,958,1009,[(89,60),(94,113),(107,130),(138,109),(137,73),(113,51)],1.5)
    el(B,s,1009,1013,[(94,63),(94,106),(106,116),(131,105),(131,73),(114,56)],1)
    el(D,s,1013,1016,cut(111,88,36,43,11))
    el(B,s,1017,1030,cut(111,71,35,20,5))
    el(G,s,1030,1032,cut(111,70,27,16,4))
    dial(A,(1018,s*111,91),0,17,4,16)
    dial(D,(1020,s*111,91),0,15,4,16)
    rod(c,[(1033,s*(111+q),70+z)for q,z in [(-4,4),(0,5),(4,4),(4,-1),(0,-5),(-4,-1),(-4,4)]],.6,5)
    if s<0:rod(c,[(1033,s*(111+q),70+z)for q,z in [(1.4,3),(-1.3,0),(1.2,0),(-1,-3)]],.5,5)
    else:dial(c,(1033.5,111,70),0,1.4,1,8)
    part(name,(1022,s*111,91))
    sphere(W,(1022,s*111,91),12.8)
    for k in [-1,1]:
        dial(B,(1033,s*111+k*6,91),0,3.8,3,12)
        dial(c,(1034.6,s*111+k*6,91),0,2.4,1.5,10)
    dial(G,(1023,s*123,91),1,4,3,10)
    dial(c,(1023,s*125,91),1,2.8,1,10)
    part('Poupe')
    # Les voyants latéraux reproduisent l'état des deux postes arrière.
    sl(G,s,120,139,cut(936,82,103,42,12),2)
    for x,col in [(914,P),(958,C)]:
        dial(A,(x,s*139,85),1,16,4,16)
        dial(D,(x,s*141,85),1,14,4,16)
        dial(S,(x,s*143,84),1,11,5,14)
        for k in [-5,5]:
            dial(G,(x+k,s*146,84),1,3.8,3,10)
            dial(col,(x+k,s*148,84),1,2.1,1.5,10)
        sl(B,s,141,148,cut(x,67,26,16,5))
        rod(col,[(x+q,s*149,67+z)for q,z in [(-4,4),(0,5),(4,4),(4,-1),(0,-5),(-4,-1),(-4,4)]],.7,5)
# Axe transversal de la rampe au seuil. Le repère zéro est le plan horizontal.
part('Rampe',(1024,0,50))
loft(G,[[(x,y,z)for y,z in cut(0,49,w,8,2)] for x,w in [(1023,145),(1097,145),(1119,101)]],.8)
for y in [-36,0,36]:
    pad(A,1071,y,53,92,34,2,1,.5)
    pad(B,1071,y,54,87,31,1,1,.3)
    for i in range(15):pad(G,1030+5.9*i,y,54.8,2,28,.8,0,.2)
for s in sides:
    sl(A,s,55,64,[(1025,52),(1025,58),(1085,58),(1109,53)],.8)
    sl(B,s,60,70,[(1026,49),(1026,59),(1090,59),(1101,50)])
    pad(P,1082,65*s,59,23,3,1.4,1,.3)
    pad(P,1038,65*s,59,13,3,1.4,1,.3)
    dial(A,(1025,69*s,50),1,6,9,10)
    pad(B,1072,s*41,45,73,19,3,3)
pad(B,1072,0,44,65,56,4,5)
pad(D,1072,0,42,56,48,3,5)
for x in range(1053,1095,8):pad(A,x,0,41,4,44,3,1,.45)


part('Poupe')
for s in sides:
    y=82*s
    el(A,s,1021,1027,cut(80,87,10,64,3))
    el(G,s,1027,1030,cut(80,87,7,56,3))
    shaft(S,(1030,y,64),(1030,y,95),1.6,8)
    shaft(B,(1030,y,92),(1030,y,115),3,8)
    for z in [64,115]:
        dial(S,(1032,y,z),0,3.8,3,8)
    # Carter supérieur et butées de la porte
    el(B,s,1024,1031,[(79,119),(74,128),(65,140),(68,146),(87,124),(85,119)])
    pl(A,s,154,158,[(946,90),(970,58),(986,65),(976,85)])
part('Etrave')
for s in sides:
    pl(S,s,162,165,[(439,11),(443,11),(452,36),(450,36)],.4)
    el(B,s,226,256,[(22,53),(45,53),(55,40),(30,40),(22,45)],1.2)
    el(D,s,223,227,cut(35,47,12,8,2))
    dial(A,(222,35*s,47),0,2.4,2,8)
    sl(S,s,122,126,cut(763,146,34,2,1),.3)
    # Filets de joint entre les panneaux du capot et les joues
    rod(A,[(x,s*y,z) for x,y,z in [(223,32,115),(234,43,122),(250,54,132),(263,57,138),(291,58,147)]],.6,6)
    rod(B,[(x,s*y,z) for x,y,z in [(261,85,145),(286,93,148),(316,102,152)]],.6,6)
    el(B,s,216,221,[(19,63),(33,63),(40,56),(26,56)],.6)
    sl(A,s,118,123,[(339,77),(349,93),(350,83),(345,77)],.75)
    for x in [406,922]:
        for dx in [-34,34]:
            rod(S,[(x+dx,s*282,150),(x+dx*.94,s*280,162),(x+dx*.88,s*269,180)],.55,5)
        for t in [-.45,.45]:
            a=t-pi/2 if s==-1 else t+pi/2
            dial(B,(x+77*cos(a),193*s+77*sin(a),182),2,1.35,1,7)
# La quille reste au-dessus du plan des patins.

pieces=defaultdict(list)
for (name,m,b,soft),(vs,fs) in pool.items():
    center=xyz(piv[name])
    data=bpy.data.meshes.new(name)
    data.from_pydata([xyz(v)-center for v in vs],[],fs)
    data.validate(verbose=False);data.update()
    bm=bmesh.new();bm.from_mesh(data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    if b:
        edges=[e for e in bm.edges if e.is_manifold and e.calc_face_angle(0)>.38]
        if edges:
            bmesh.ops.bevel(bm,geom=edges,offset=U*b,segments=1,affect='EDGES',clamp_overlap=True)
    for f in bm.faces:f.smooth=soft or bool(b)
    if soft or b:
        for e in bm.edges:e.smooth=e.calc_face_angle(0)<(1.02 if b else .91)
    bm.to_mesh(data);bm.free();data.update()
    obj=bpy.data.objects.new(name+'_lot',data)
    sc.collection.objects.link(obj)
    data.materials.append(m);obj.location=center
    if b:
        mod=obj.modifiers.new('Pondération des normales','WEIGHTED_NORMAL');mod.keep_sharp=True
        bpy.context.view_layer.objects.active=obj
        bpy.ops.object.modifier_apply(modifier=mod.name)
    pieces[name].append(obj)
parts={}
for name,objects in pieces.items():
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=objects[0]
    for o in objects:o.select_set(True)
    if len(objects)>1:bpy.ops.object.join()
    obj=objects[0];obj.name=name;obj.data.name=name;parts[name]=obj
def anchor(name,p):
    obj=bpy.data.objects.new(name,None);sc.collection.objects.link(obj)
    obj.location=xyz(p);obj.empty_display_type='ARROWS';obj.empty_display_size=.10;parts[name]=obj

for i,z in enumerate([611,667,723,779,835,891,947],1):
    for side,s in [('G',-1),('D',1)]:anchor(f'Assise_{side}_{i}',(z,44*s,84))
anchor('Seuil',(1024,0,54))
anchor('Treuil',(635,0,32))
for v in parts['Quille'].data.vertices:v.co.z+=10*U
parts['Rampe'].rotation_euler.y=-pi/2
bpy.context.view_layer.update()
exec((Path(__file__).parent/'transport-studio.py').read_text())
# Le fichier Blender conserve les groupes de pièces. Le GLB met en commun
# les matériaux fixes, tout en préservant les axes nécessaires au jeu.
fixed=['Cellule','Etrave','Nacelles','Flancs','Dorsale','Quille','Poupe','Trains']
bpy.ops.object.select_all(action='DESELECT')
for name in fixed:parts[name].select_set(True)
bpy.context.view_layer.objects.active=parts['Cellule']
bpy.ops.object.join()
# Occlusion de contact échantillonnée dans Blender, partagée par les rendus mobiles.
from mathutils.bvhtree import BVHTree
objects=[o for o in sc.objects if o.type=='MESH' and o.name not in ('Gaby','Cara')]
points=[];faces=[]
for o in objects:
    first=len(points);points.extend(o.matrix_world@v.co for v in o.data.vertices)
    faces.extend([tuple(first+i for i in p.vertices)for p in o.data.polygons if o.data.materials[p.material_index]!=V])
tree=BVHTree.FromPolygons(points,faces)
rays=[]
for j in range(12):
    a=j*2.399963;z=((j+.5)/12)**.5;r=(1-z*z)**.5
    rays.append(Vector((r*cos(a),r*sin(a),z)))
for o in objects:
    data=o.data
    attr=data.color_attributes.new(name='AO',type='BYTE_COLOR',domain='POINT')
    data.color_attributes.active_color=attr
    for v in data.vertices:
        p=o.matrix_world@v.co;n=(o.matrix_world.to_3x3()@v.normal).normalized();q=n.to_track_quat('Z','Y')
        org=p+n*.002;total=0
        for direction in rays:
            d=tree.ray_cast(org,q@direction,.59)[3]
            if d!=None:total+=1-d/.59
        oc=1-.83*total/len(rays)
        attr.data[v.index].color=(oc,oc,oc,1)
# Export autonome et version compressée du jeu.
def export(name,objects):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    glb=out/(name+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',export_vertex_color='ACTIVE',use_selection=True,export_yup=True,export_texcoords=False,export_animations=False,export_cameras=False,export_lights=False)
    (out/(name+'.glb.gz')).write_bytes(gzip.compress(glb.read_bytes(),compresslevel=8,mtime=0))

export('Goeland',[o for o in sc.objects if o.type in ('MESH','EMPTY')])
exec((Path(__file__).parent/'shaheen-hangar.py').read_text())
