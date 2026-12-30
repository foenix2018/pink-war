"""AEGIS T-01 • Blender 4.3 • repère de la planche de profil, nez en -X, +Z vertical.
blender -b -t 2 -P tools/build-aegis-t01.py -- /tmp/atelier
"""
import bpy,bmesh,sys,os,gzip,math
from math import sin,cos,pi,tau
from mathutils import Vector
from collections import defaultdict
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
U=.0067
def xyz(p):return Vector((p[0]-429,p[1],p[2]))*U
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
W=finish('Porcelaine • nacre','e6e3ec',.31,.27)
B=finish('Blindage satiné','393941',.62,.35)
G=finish('Carbone','24242d',.38,.46)
D=finish('Joints','101017',.04,.60)
S=finish('Titane poli','9997a0',.79,.27)
A=finish('Acier bleui','565660',.68,.34)
R=finish('Gomme tout terrain','26252b',.01,.71)
L=finish('Alcantara','34323f',.03,.76)
F=finish('Amortisseurs anodisés','a61557',.72,.26)
P=finish('Signal AEGIS','ff268b',.18,.24,2.4)
C=finish('Assistance CAR14','49baff',.18,.2,2.6)
H=finish('Optiques froides','b4cdff',.1,.19,4)
V=finish('Feuilleté fumé','303854',.15,.12,0,.30)
V1=finish('Projection GAB','fe3397',.18,.28,.24,.14)
V2=finish('Projection CAR','53baff',.18,.28,.24,.14)
pool=defaultdict(lambda:[[],[]])
unit='Cellule'
piv={}
def part(name,p=(429,0,0)):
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
# Quatre pneus à pavés alternés et épaules décalées, jantes directionnelles.
for x,axle in [(211,'AV'),(675,'AR')]:
    for s in sides:
        part('Roue_'+axle+('_G' if s<0 else '_D'),(x,132*s,77))
        def rim(m,pr,n=40,closed=False,smooth=True):
            lathe(m,(x,132*s,77),1,[(v*s,r) for v,r in pr],n,closed,smooth)
        rim(R,[(-25,47),(-28,50),(-29,55),(-26,65),(-22,70),(-17,72),(17,72),(22,70),(26,65),(29,55),(28,50),(25,47)],48,True)
        rim(D,[(-25,48),(-23,40),(22,41),(27,48)],36,True)
        rim(A,[(-26,48),(-25,50),(-22,49),(22,49),(29,50),(30,49),(30,46),(26,45),(21,47)],40,True)
        rim(S,[(28,49.5),(29,50),(30,49.5)],40,True)
        rim(B,[(11,39),(13,42),(14,38)],28)
        rim(D,[(14,32),(16,28)],28)
        for k in range(7):
            a=k*tau/7
            def polar(r,t,d):return (x+r*cos(a+t),s*(132+d),77+r*sin(a+t))
            blade=[(8,-.25,28),(41,-.09,21),(47,-.08,24),(46,.32,27),(36,.23,28),(11,.14,30)]
            loft(G,[[polar(r,t,d+dz) for r,t,d in blade]for dz in [-6,0]],.54)
            mesh(A,[polar(r,t,d+.32) for r,t,d in blade],[(0,1,2,4,5)])
            mesh(S,[polar(r,t,d+.35)for r,t,d in blade],[(2,3,4)])
            shaft(S,polar(9,.08,30.1),polar(9,.08,31.7),1.25,6)
        rim(B,[(19,14),(27,13),(31,11),(32,9)],20)
        rim(D,[(31.5,8),(33,7)],18);rim(F,[(33,5),(34,4)],16);rim(P,[(34,2.5),(35,2.3)],12)
        # Champ de chevrons • pavés avec arêtes inclinées, jusqu'au flanc.
        for j in range(30):
            for col in range(-2,3):
                a=tau*(j+.48*(col%2))/30
                d=col*10.8
                coords=[(-6,-3),(-3,-5.2),(4,-4.8),(7,.5),(4,5),(-4,5.1)]
                if col<0:coords=[(-u,v) for u,v in coords]
                def tread(u,v,k):
                    y=d+v
                    r=71.4-.022*max(abs(y)-11,0)**2
                    f=max(0,(abs(y)-15)/15)
                    return (x+(r+k*(1-.33*f))*cos(a+u/73),s*(132+y+k*f*(1 if col>0 else -1)),77+(r+k*(1-.33*f))*sin(a+u/73))
                loft(R,[[tread(u*w,v*w,k) for u,v in coords] for w,k in [(1.07,-1.7),(1,4.4),(.85,5.65)]])
                if abs(col)==2 and j%2==0:
                    t=col/2
                    loft(R,[[(x+r*cos(a+u/66),s*(132+t*y),77+r*sin(a+u/66)) for r,u in [(55,-4),(58,5),(68,6),(70,-6)]]for y in (26,30.3)])
        part('Transmission')
        for z in [46,94]:
            for dx in [-55,55]:
                shaft(B,(x+dx,35*s,z+14),(x,115*s,z),6.4)
                shaft(S,(x+dx,42*s,z+12),(x+dx*.27,97*s,z+3),4.6)
                dial(A,(x+dx,42*s,z+11),2,8,11,10)
        shaft(A,(x,0,76),(x,s*124,76),11)
        for i in (38,48,88,96):dial(D,(x,s*i,76),1,16,6)
        shaft(S,(x,92*s,50),(x,78*s,181),5)
        for z in (53,96,164,179):dial(A,(x,s*(98-z*.11),z),2,14,7)
        for z in (56,113):
            rod(F,[(x+12*cos(i*.54),s*(98-(z+i*.87)*.11+12*sin(i*.54)),z+i*.87) for i in range(55)],2.8,6)
        # Second étage visible sous le passage de roue
        shaft(G,(x,116*s,103),(x,116*s,184),9)
        rod(F,[(x+10.5*cos(i*.6),s*(116+10.5*sin(i*.6)),132+i*.9)for i in range(53)],2.5,6)
        dial(A,(x,116*s,182),2,15,7)
# Berceau, plaques de protection, trappes, ancrages.
part('Soubassement')
pad(D,431,0,92,640,106,46,22,4)
for s in sides:
    pad(B,435,s*60,87,570,12,36,5,2)
    pad(G,429,s*86,93,307,45,38,12,3)
    pl(A,s,68,78,[(297,85),(324,110),(485,110),(503,127),(567,127),(555,91),(528,76),(314,76)],2)
    pl(G,s,63,69,[(346,86),(373,103),(492,103),(510,116),(534,114),(515,84)],1.5)
    pl(B,s,52,61,[(307,23),(327,67),(368,69),(409,55),(474,55),(499,68),(538,61),(543,33),(520,12),(322,12)],2)
    pl(A,s,48,53,[(325,27),(341,60),(374,60),(397,48),(483,48),(504,58),(525,54),(520,26),(464,18),(340,18)])
    pad(P,440,s*59,50,45,3,2,1,.4)
    pad(F,440,s*59,51,59,8,2,2,.6)
    for x in (347,503):dial(D,(x,s*35,48),2,3,2,6)
for x in (211,675):
    for s in sides:
        for xx in [x-42,x+42]:
            rod(S,[(xx,35*s,55),(xx,50*s,53),(x,113*s,42)],4.2,8)
        shaft(A,(x,81*s,52),(x,84*s,125),4.5)
        for z in [49,92,122]:dial(A,(x,82*s,z),2,11,6)
        rod(F,[(x+10*cos(i*.53),s*(82+10*sin(i*.53)),50+i*.84) for i in range(52)],2.5,6)
    pad(G,x,0,68,113,49,32,12,3)
    pad(A,x,0,51,46,39,7,5,1.3)
    for dx in (-38,38):pad(B,x+dx,0,64,15,53,27,6,1.6)
for x,w in [(142,89),(286,61),(559,54),(749,87)]:
    pad(B,x,0,71,w,105,52,19,3)
    pad(A,x,0,46,w-5,95,9,12,1.6)
    for k in range(-2,3):pad(G,x,k*12,41,w-23,6,4,2,.9)
    for s in sides:
        for t in sides:dial(D,(x+t*(w/2-13),s*35,40),2,3,3,6)
# Longeron de cockpit et double emmarchement.
part('Structure')
pad(G,409,0,112,323,193,35,19,4)
pad(B,372,0,130,204,176,12,13,2)
for s in sides:
    sl(G,s,87,117,[(238,178),(280,92),(493,92),(515,105),(571,105),(606,177),(549,180),(473,134),(296,134),(278,188)],2.5)
    sl(A,s,108,119,[(285,109),(454,108),(491,150),(561,151),(596,187),(561,187),(528,166),(480,165),(451,128),(298,128)],1.6)
    sl(W,s,115,126,[(290,111),(466,111),(500,148),(564,148),(599,183),(764,183),(780,163),(759,128),(770,129),(794,166),(785,196),(584,196),(550,163),(488,163),(455,123),(295,123)],1.8)
    sl(G,s,115,134,[(279,101),(335,101),(353,118),(445,118),(459,106),(495,106),(508,124),(576,124),(565,101),(505,101),(486,88),(290,88)],2)
    for xx in (320,537):
        sl(A,s,131,136,cut(xx,108 if xx==320 else 114,57,12,5),1)
        sl(D,s,135,137,cut(xx,108 if xx==320 else 114,48,8,3),.6)
        sl(P,s,136,138,cut(xx,108 if xx==320 else 114,34,3,1),.45)
    shaft(B,(279,95*s,127),(460,95*s,127),6)
    for x in (211,675):
        # Doublure arquée avec retour intérieur
        p=[(x-96,123),(x-84,165),(x-52,194),(x+41,194),(x+78,157),(x+89,129),(x+81,131),(x+70,153),(x+35,180),(x-46,180),(x-75,152),(x-86,120)]
        sl(D,s,79,128,p,2)
        sl(B,s,122,131,[(x-96,126),(x-83,164),(x-50,195),(x+43,195),(x+78,158),(x+80,148),(x+39,185),(x-48,185),(x-76,158),(x-88,123)],1.3)

# Nez : sections à pans cassés, épaulements relevés et feux encastrés.
part('Capot')
pad(G,173,0,163,190,165,57,30,5)
pad(B,163,0,185,185,199,28,21,4)
def nose_loop(x,w,h,foot):
    a=[(-w,foot),(-w,h-9),(-w+11,h),(-w*.54,h-3),(-w*.37,h-11),(0,h-11)]
    return [(x,y,z) for y,z in a+ [(-y,z)for y,z in a[-2::-1]]]
loft(W,[nose_loop(*s)for s in [(61,62,194,182),(83,96,206,182),(121,116,216,190),(174,123,227,198),(227,119,226,194),(258,100,218,180)]],2.2)
loft(W,[[(x,y,z)for y,z in [(-w,h-8),(-w,h-3),(-w+9,h),(w-9,h),(w,h-3),(w,h-8)]]for x,w,h in [(69,28,188),(123,35,206),(186,46,218),(222,43,218)]],1.3)
for s in sides:
    sl(W,s,94,129,[(100,183),(127,207),(156,216),(218,219),(249,214),(273,190),(267,165),(240,199),(168,199),(132,162),(123,121),(118,121),(117,163)],2)
    sl(S,s,115,131,[(131,166),(164,200),(242,200),(265,171),(246,205),(160,205)],1)
    sl(B,s,111,125,[(171,214),(182,225),(221,225),(207,217)],.8)
    sl(W,s,71,122,[(64,185),(86,203),(154,211),(170,205),(137,180),(106,173),(102,148),(82,149),(87,174)],2)
    sl(G,s,95,133,[(73,175),(84,190),(143,199),(128,183),(104,177)],1.8)
    sl(H,s,116,134,[(83,181),(89,187),(132,193),(125,187)],.7)
    sl(B,s,94,127,[(73,160),(96,169),(121,126),(101,111),(66,118)],2)
    sl(P,s,116,128,[(93,160),(100,161),(115,128),(109,129)],.8)
    # prises d'air sur les ailes
    def grille(m,x,w,y,d,z,b):
        loft(m,[[(a,s*c,z+.04*(a-172)+k)for a,c in cut(x,y,w,d,3)]for k in [-6,0]],b)
    grille(B,178,44,77,32,228,1.3);grille(D,178,40,77,27,229,.5)
    for k in range(5):grille(A,163+k*7.5,2.4,77,23,230,.38)
    # glacis frontal
    el(G,s,58,116,[(10,170),(47,196),(104,202),(127,179),(103,107),(77,92),(0,100)],3)
    el(W,s,53,101,[(21,183),(47,203),(98,210),(122,195),(127,179),(114,186),(103,192),(44,181)],1.8)
    el(S,s,58,70,[(28,179),(102,199),(119,185),(61,168),(33,173)],1)
    el(D,s,52,68,[(29,178),(104,197),(116,183),(108,179),(42,165),(33,168)],1.8)
    el(A,s,51,55,[(38,176),(102,192),(107,185),(44,170)])
    el(H,s,49,53,[(42,176),(100,190),(103,185),(46,171)],1.2)
    el(W,s,50,98,[(73,165),(119,179),(103,127),(94,115),(80,114),(88,151),(77,151)],2)
    el(D,s,47,65,[(83,158),(108,165),(96,125),(80,121)],1.5)
    el(F,s,45,60,[(87,154),(104,159),(94,129),(83,126)],.8)
    el(P,s,43,57,[(92,153),(99,155),(91,131),(85,130)],.8)
    el(B,s,58,79,[(48,141),(63,136),(73,114),(91,110),(82,99),(36,105)],2)
    el(D,s,56,70,[(52,156),(76,163),(65,132),(46,140)],1)
    for k in (0,1,2):el(A,s,55,60,[(53,143+k*5),(67,144+k*5),(70,147+k*5),(53,146+k*5)],.4)
    el(W,s,47,64,[(32,178),(64,199),(98,204),(106,198),(41,182)],1.5)
    el(A,s,48,59,[(78,117),(90,122),(116,172),(121,174),(106,124),(92,112)],1.3)
    el(B,s,52,62,[(44,122),(50,120),(77,115),(65,128),(54,131)])
    for z in (102,155):dial(A,(47,55*s,z),0,3.8,5,8)
part('Treuil')
end(B,72,149,cut(0,86,88,44,12),2)
end(G,76,108,cut(0,73,71,22,6),2)
end(D,52,96,cut(0,141,113,80,15),3)
for z in range(110,166,8):end(G,47,63,cut(0,z,90,4,1),.7)
for w,top,bot,r,x in [(57,170,102,5.3,47),(37,136,87,5,39)]:
    rod(B,[(x+6,-w,bot),(x,-w,bot+7),(x,-w,top-12),(x,-w+9,top),(x,w-9,top),(x,w,top-12),(x,w,bot+7),(x+6,w,bot)],r,10)
end(G,35,102,cut(0,97,68,42,10),3)
end(B,32,39,cut(0,105,64,16,3),1.5)
end(A,40,48,cut(0,169,48,12,4),1.3)
end(D,38,43,cut(0,169,37,5,2),.6)
for s in sides:
    for z in [91,108]:dial(S,(31,s*23,z),0,2.2,2,6)
    shaft(A,(75,82*s,132),(48,57*s,132),4)
rod(S,[(31,-7,109),(30,-7,94),(30,-4,90),(30,4,90),(30,7,94),(31,7,109),(31,-7,109)],2.2,8)
# Baquets à joues enveloppantes, passepoils et inserts de maintien.
part('Habitacle')
for s in sides:
    y=51*s
    pad(D,371,y,143,108,66,21,8,2)
    pad(L,373,y,155,98,53,16,11,4)
    for i in range(3):pad(G,344+22*i,y,164,20,40,4,3,1)
    side(G,y-28,y+28,[(389,146),(417,147),(451,222),(450,245),(434,249),(418,229),(409,196)],4)
    side(L,y-21,y+21,[(388,156),(397,155),(437,231),(432,237),(417,227)],2)
    for t in sides:
        yy=y+t*27
        outline=[(321,143),(330,164),(357,171),(390,164),(408,191),(425,234),(441,241),(450,230),(431,174),(408,142)]
        side(D,yy-t*5,yy+t*7,outline,3)
        side(S,yy+5*t,yy+8*t,[(333,145),(344,156),(360,162),(394,155),(404,149),(387,150),(359,156),(349,151),(341,144)],1.2)
        rod(F,[(326,yy,158),(342,yy,166),(357,yy,168),(383,yy,164),(395,yy,173),(412,yy,208),(424,yy,234)],1.2,6)
        rod(S,[(403,yy+7*t,163),(423,yy+7*t,222),(434,yy+7*t,236),(443,yy+7*t,236)],1.9,6)
    pad(B,433,y,248,20,38,33,7,4)
    pad(S,431,y,250,15,39,29,6,3)
    pad(L,423,y,249,12,32,26,4,3)
    end(P,416,420,cut(y,249,16,2.5,1),.4)
    for t in sides:shaft(A,(434,y+10*t,224),(437,y+10*t,242),2)
    # Traverses arrière et ceintures
    end(G,440,458,cut(y,187,78,79,12),2)
    end(B,457,461,cut(y,188,58,48,6),2)
    end(D,460,463,cut(y,188,43,30,6),1)
    pad(B,281,y,144,31,42,7)
    for j in [-1,1]:pad(A,291,y+10*j,149,13,9,4,2,.8)
    # Arceau
    rod(B,[(252,104*s,135),(243,106*s,206),(250,105*s,227),(338,95*s,298),(354,93*s,300),(463,93*s,300),(479,96*s,291),(497,76*s,204)],7,12)
    rod(B,[(438,98*s,127),(456,98*s,164),(483,95*s,280),(458,93*s,300)],8,10)
    rod(G,[(454,99*s,129),(474,100*s,175),(481,86*s,219),(487,97*s,261),(475,97*s,288)],4)
    shaft(A,(274,102*s,246),(291,100*s,260),8.5)
    shaft(A,(461,95*s,188),(455,96*s,161),9)
    shaft(G,(246,105*s,216),(268,135*s,216),4.6)
    pad(B,272,s*136,221,31,27,19,6,3)
    pad(W,272,s*136,229,32,28,8,6,2)
    end(P,255,258,cut(136*s,220,17,3,1),.6)
    sl(P,s,147,150,cut(271,220,20,3,1),.4)
    end(S,286,289,cut(s*136,221,21,12,3),1.4)
for x,z in [(247,217),(348,301),(453,300),(459,231),(452,166)]:shaft(B,(x,-96,z),(x,96,z),7,12)
pad(G,348,0,306,24,64,12,7,2)
pad(A,348,0,311,19,59,5,5,1)
for x in [336,360]:end(P,x-1,x+1,cut(0,308,46,3,1),.6)
side(P,-5,5,cut(348,313,17,2,1),.3)
# Vitrage galbé et tableau de bord
loft(V,[[(x,y,z),(x+2,y,z),(x+92,y*.90,298),(x+90,y*.90,298)]for x,y,z in [(244,-103,218),(238,-66,217),(235,0,217),(238,66,217),(244,103,218)]])
end(G,240,278,cut(0,200,192,42,10),3)
end(A,275,282,cut(0,201,158,29,6),1)
end(D,280,284,cut(0,202,150,24,5),1)
for y in (-51,0,51):
    end(B,283,286,cut(y,202,37,20,3))
    for k in range(3):end(P if k==0 else C,286,287,cut(y-4*k,207-5*k,25-k*7,1.7,.5),.2)
pad(G,363,0,150,160,29,39,7,3)
pad(B,343,0,170,87,26,12,5,1.4)
for x in range(321,370,10):pad(P if x==341 else A,x,0,177,6,17,3,2,.6)
shaft(A,(320,0,170),(326,0,190),3);pad(B,326,0,192,12,13,10)
shaft(B,(257,-51,188),(309,-51,208),7)
part('Volant',(305,-51,206))
rod(D,[(305-10*sin(t*tau/32),-51+25*cos(t*tau/32),206+22*sin(t*tau/32))for t in range(33)],3.9,8)
for i in range(3):
    a=i*tau/3-.5*pi
    shaft(A,(305,-51,206),(305-10*sin(a),-51+25*cos(a),206+22*sin(a)),3)
dial(B,(306,-51,206),0,9,7)
dial(P,(310,-51,206),0,3,1)
part('Habitacle')

# Plateau, traverse, prises d'arrimage et feux à double optique.
part('Plateau')
pad(G,633,0,155,344,159,61,25,4)
pad(B,633,0,187,344,245,22,22,3)
pad(D,629,0,199,342,239,9,24,1.8)
pad(A,630,0,203,327,222,4,22,1)
pad(B,632,0,205,319,213,3,18,.9)
for s in sides:
    pl(W,s,190,213,[(542,112),(567,127),(634,127),(656,134),(704,134),(716,127),(764,127),(798,92),(787,81),(753,112)],1.9)
    pl(B,s,210,217,[(555,111),(756,111),(783,87),(790,93),(760,119),(555,119)],1)
    sl(W,s,120,133,[(565,185),(585,197),(771,197),(805,209),(817,205),(813,197),(792,189),(776,177),(766,185),(600,185),(565,155)],1.7)
    sl(D,s,104,130,[(776,155),(811,200),(817,192),(805,168),(796,158)],1)
    sl(P,s,120,132,[(790,170),(807,193),(811,193),(797,170)],.6)
    for x in [548,634,718]:
        pad(A,x,s*91,207,31,11,3,4,.7)
        pad(D,x,s*91,208,26,8,3,3,.6)
        shaft(B,(x-8,s*91,210),(x+8,s*91,210),1.6,6)
    el(B,s,772,812,[(0,109),(82,109),(103,121),(127,172),(121,191),(90,175),(69,155),(0,154)],2)
    el(W,s,782,816,[(66,177),(80,195),(124,208),(132,201),(124,181),(117,186),(99,188),(83,176)],1.5)
    el(D,s,808,819,[(75,182),(123,201),(126,191),(115,179),(83,173)],1.2)
    el(P,s,817,821,[(81,182),(119,196),(118,191),(87,180)],1)
    el(G,s,810,816,cut(92,147,32,14,4),1.5)
    el(P,s,816,818,cut(92,147,16,4,1),.7)
    el(D,s,802,814,cut(48,154,29,25,4),1)
    for z in [147,153,159]:el(A,s,814,816,cut(48,z,26,2,1),.4)
end(B,747,782,cut(0,86,100,48,14),2)
end(G,753,786,cut(0,87,68,31,9),2)
for i in [-1,0,1]:end(A,785,788,cut(i*16,85,6,16,2),1)
end(B,781,811,cut(0,171,153,49,12),2)
end(G,806,814,cut(0,174,60,17,5),1)
end(P,814,816,cut(0,174,30,4,2),.6)
end(W,783,815,cut(0,199,183,10,4),1.5)
rod(B,[(790,-43,198),(818,-43,204),(825,-35,204),(825,35,204),(818,43,204),(790,43,198)],3.8,8)
# Diffuseur ajouré, branchements du train et double protection.
for s in sides:
    el(B,s,763,794,[(0,88),(32,76),(52,82),(66,110),(56,133),(3,136)],2)
    el(A,s,788,803,[(5,79),(32,76),(44,84),(55,111),(44,111),(36,89),(7,89)],1.5)
    el(B,s,802,818,[(0,116),(55,116),(74,132),(104,132),(99,123),(57,108),(0,107)],1.5)
    el(A,s,814,819,[(5,114),(53,114),(41,119),(4,119)])
    el(B,s,810,820,[(66,159),(77,163),(109,159),(118,167),(112,153),(101,135),(71,135),(64,141)],1.4)
    el(D,s,819,821,cut(90,147,27,13,5),.9)
    el(P,s,821,822,cut(90,147,17,4,1),.6)
    el(A,s,815,818,[(0,140),(53,140),(58,135),(63,136),(54,144),(0,144)],.6)
    for y in (18,57):dial(S,(815,y*s,196),0,2,3,7)
    shaft(A,(676,90*s,48),(755,38*s,65),5.5)
    shaft(A,(744,35*s,98),(774,39*s,74),9)
# Tôle antidérapante en relief
for i in range(24):
    for j in range(-8,9):
        x=511+i*10.4;y=j*10
        if (x-659)**2+y*y<58**2 or (x<558 and abs(y)>55): continue
        t=(-1)**(i+j)
        mesh(A,[(x+dx,y+dy*t,206.4)for dx,dy in [(-4,-2),(0,-1.7),(4,2),(0,1.7)]]+[(x,y,207.5)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)])
# Deux stations latérales. Les projecteurs peuvent s'éteindre indépendamment.
for s,m,t,name in [(1,P,V1,'Gaby'),(-1,C,V2,'Cara')]:
    part('Plateau')
    x=516;y=105*s
    pad(W,x,y,179,93,76,21,15,2)
    pad(G,x,y,195,90,73,28,12,2)
    pad(B,x,y,207,78,66,8,12,1.3)
    dial(D,(x,y,210),2,31,10,24)
    dial(A,(x,y,214),2,28,5,24)
    sl(B,s,139,145,cut(518,190,35,30,7),1)
    sl(G,s,144,146,cut(518,190,28,24,6),.5)
    outline=[(-7,6),(0,8),(7,6),(6,-3),(0,-8),(-6,-3),(-7,6)] if s>0 else [(6*cos(a*tau/12),6*sin(a*tau/12))for a in range(13)]
    rod(m,[(518+u,147*s,190+v)for u,v in outline],.9,5)
    if s<0:
        for i in sides:
            shaft(m,(518+i*4,-147,190),(518+i*10,-147,190),.8,5)
            shaft(m,(518,-147,190+i*4),(518,-147,190+i*10),.8,5)
    else:sl(P,s,146,148,[(515,192),(519,195),(518,191),(521,191),(517,185),(518,190)],.16)
    part(name,(x,y,216))
    dial(m,(x,y,217),2,24,2,24)
    sphere(t,(x,y,214),32,24,10,True)
    # Maillage optique de la calotte
    for ring in range(3):
        for i in range(14):
            loop=[]
            for k in range(7):
                a=tau*(i+.5*(ring%2)+.55*cos(tau*k/6))/14
                h=.135+ring*.34+.21*sin(tau*k/6)
                loop.append((x+32.22*cos(a)*cos(h),y+32.22*sin(a)*cos(h),214+32.22*sin(h)))
            rod(t,loop,.48,3)

    sphere(W,(x,y,225),16,20,12)
    # Récepteurs optiques et couronne
    lathe(G,(x,y,225),2,[(-9,13),(-4,16),(2,16.3),(4,15.7)],20)
    for a in range(4):
        ang=tau*a/4
        for sign in sides:
            p=(x+14*cos(ang)+sign*6*sin(ang),y+14*sin(ang)-sign*6*cos(ang),225)
            dial(D,p,a%2,4.7,5,12)
            dial(m,(p[0]+2.5*cos(ang),p[1]+2.5*sin(ang),225),a%2,3.2,2,12)
    for i in range(8):
        a=tau*i/8
        rod(m,[(x+32*cos(a)*cos(j*.147),y+32*sin(a)*cos(j*.147),214+32*sin(j*.147))for j in range(4)],.33,4)
# Socle, tourelle orientable, canon à recul et poignées
part('Plateau')
for z,r,d,mat in [(210,58,7,D),(215,54,7,A),(221,48,9,G),(226,45,3,P),(230,44,5,B),(236,38,10,G),(242,33,3,S)]:dial(mat,(659,0,z),2,r,d,32,1.3)
# Mât de tir, rentré dans le plateau : il élève la tourelle au-dessus de l’arceau quand le poste est occupé.
part('Mat',(659,0,243))
shaft(S,(659,0,168),(659,0,243),21,28)
for z in (172,196,220):dial(B,(659,0,z),2,24,6,28,1)
for a in range(4):
    c,d=cos(a*tau/4+.785),sin(a*tau/4+.785)
    shaft(A,(659+25*c,25*d,166),(659+25*c,25*d,240),2.6,8)
part('Azimut',(659,0,243))
dial(B,(659,0,248),2,29,10,24)
dial(D,(659,0,255),2,21,9,20)
pad(G,649,0,261,53,37,11,6)
for s in sides:
    sl(A,s,12,23,[(624,259),(631,278),(668,280),(681,259)],1)
    dial(D,(650,24*s,270),1,10,7)
    dial(S,(650,28*s,270),1,6,2)
    rod(B,[(646,s*12,260),(610,s*24,248),(590,s*42,248),(588,s*48,253)],3.7,8)
    shaft(D,(589,s*47,250),(601,s*51,273),4.8)
    shaft(F,(598,s*50,269),(600,s*51,273),5)
part('Canon',(659,0,268))
pad(G,649,0,277,125,39,20,8,2)
pad(A,638,0,283,130,36,14,8,2)
pad(D,619,0,284,102,39,12,6,1.6)
pad(B,620,0,291,80,30,5,5)
for s in sides:
    sl(B,s,15,23,[(569,280),(582,292),(640,292),(655,286),(649,273),(580,274)],1.5)
    sl(D,s,22,25,cut(612,283,67,10,4),.9)
    sl(P,s,24,26,cut(612,283,55,4,2),.7)
    sl(W,s,15,33,[(653,292),(687,292),(710,280),(696,269),(667,270)],1.6)
    sl(B,s,32,35,[(661,290),(684,290),(705,280),(688,278),(667,280)],.7)
    pl(W,s,285,293,[(647,12),(674,12),(707,19),(692,30),(669,31)],1.1)
    sl(P,s,23,27,cut(713,281,23,3,1),.45)
pad(W,675,0,291,45,38,7,6)
end(B,689,727,cut(0,280,48,25,9),1.6)
end(D,722,731,cut(0,280,38,18,6),1.1)
end(P,731,733,cut(0,280,25,5,2),.7)
end(D,566,576,cut(0,282,34,14,6),1)
end(P,565,567,cut(0,282,23,3,1),.5)
pad(P,608,0,294,53,5,2,2,.4)
# Effets de diagnostic • géométrie embarquée, masquée au repos.
part('Impulsion',(733,0,280))
lathe(P,(733,0,280),0,[(0,3),(8,4),(27,1),(162,.65)],8)
part('Bouclier',(429,0,120))
loft(V1,[[(429+428*cos(a)*cos(t*tau/48),192*cos(a)*sin(t*tau/48),112+238*sin(a))for t in range(48)]for a in [-.48,-.38,-.2,0,.2,.4,.6,.8,1,1.2,1.4,1.56]],0,False,True)

# Pont de maintenance en trois couches, pistes et guides sous pneus.
part('Pont')
pad(G,429,0,-18,946,446,28,57,4)
pad(A,429,0,-7,932,432,8,54,1.5)
pad(B,429,0,-4,920,420,7,50,1.4)
for s in sides:
    pad(D,429,s*133,-2,831,86,4,19,.6)
    for x in [110,266,422,578,734]:
        pad(B,x,s*133,-1,153,75,2,11,.6)
        for t in sides:pad(A,x,s*133+t*31,0,124,3,1,1,.2)
    for x in [87,429,771]:
        pad(G,x,s*194,-1,169,26,6,9,1.4)
        pad(H,x,s*194,2,135,5,2,2,.48)
        pad(P,x,s*201,1,88,2,3,1,.4)
        for dx in [-75,75]:dial(S,(x+dx,s*194,2),2,3,3,6)
    for x in (194,674):
        sl(G,s,211,225,cut(x,-17,126,24,7),2)
        sl(P,s,225,227,cut(x,-17,94,4,2),.5)
    for j in range(12):
        x=254+j*32
        pl(S,s,-1.2,.2,[(x,82),(x+18,82),(x+24,73),(x+6,73)],.18)
    # Repères de calage
    for x in [211,675]:
        for t in sides:
            sl(G,s,103,158,[(x+32*t,0),(x+56*t,0),(x+55*t,18),(x+47*t,18)],1.3)
            sl(S,s,158,159,cut(x+t*48,7,10,5,1),.6)
for x in (-30,888):
    end(G,x-11,x+11,cut(0,-16,207,26,8),2)
    end(H,x-12,x+12,cut(0,-14,136,4,1),.6)
for x in (89,427,765):
    pad(G,x,0,-1,208,116,3,12,.7)
    for j in range(-6,7):pad(B,x+j*13,0,0,8,80,2,2,.4)
# Borne latérale, graphisme de sélection et interverrouillage mécanique.
part('Borne')
pad(B,41,-224,-22,91,78,20,16,2)
side(G,-247,-201,[(7,-16),(69,-16),(61,85),(39,127),(-2,127),(18,72)],3)
for s in sides:
    side(S,-224+s*21,-224+s*25,[(14,-12),(31,-12),(35,73),(18,114),(5,112),(23,70)],1.3)
    side(P,-224+s*25,-224+s*26,[(20,1),(24,1),(31,72),(25,73)],.5)
side(B,-275,-173,[(-12,103),(33,173),(47,166),(31,115),(6,93)],2.3)
def panel(m,l,h,y,w,depth=0):
    loft(m,[[(.642*z-12-d,y+u,106+.88*z+d*.7)for z,u in cut(l,0,h,w,min(3,h*.3))]for d in [depth-2,depth]],.38)
panel(D,37,77,-224,93,2)
panel(C,68,2,-224,72,3)
for j in range(5):panel(A,j*6+31,3,-237,31-j*2,3)
for j in range(3):panel(P if j==0 else C,12,10,-249+j*25,17,3)
for j in range(4):panel(H,48-j*6,2,-197,10+3*j,3)
# Mur d'étalonnage et portique lumineux, en fond de baie.
part('Portique')
for s in sides:
    pad(G,985,s*216,-14,98,86,36,13,3)
    pad(B,985,s*216,215,56,52,449,9,4)
    pad(A,965,s*216,193,23,59,358,5,1.8)
    pad(G,951,s*216,211,15,37,305,5,2)
    pad(H,942,s*216,212,5,8,270,2,1.2)
    for z in [46,94,325,387]:
        pad(B,965,s*216,z,71,68,13,7,2)
    rod(B,[(985,s*216,303),(960,s*216,371),(882,s*216,430),(221,s*216,430),(156,s*180,430)],12,8)
    rod(A,[(981,s*216,385),(866,s*216,440),(241,s*216,440)],5,8)
    for x in (295,570,820):
        pad(B,x,s*216,419,184,34,16,8,2)
        pad(H,x,s*216,410,161,19,4,6,1)
    rod(B,[(183,210*s,431),(158,186*s,431),(158,0,431)],11,8)
end(G,982,1010,cut(0,231,421,346,32),4)
end(B,965,986,cut(0,266,390,213,31),2)
end(D,959,967,cut(0,280,359,148,19),1.6)
end(A,962,981,cut(0,110,367,50,9),2)
for i in [-1,0,1]:
    y=i*105
    end(B,953,961,cut(y,280,92,122,16),2)
    end(G,950,955,cut(y,280,79,103,14),1)
    for z in range(248,321,16):end(A,948,952,cut(y,z,66,2,.7),.3)
    dial(D,(945,y,280),0,29,6,12)
    dial(B,(941,y,280),0,21,6,12)
    dial(C,(936,y,280),0,6,4,12)
    for t in sides:
        end(S,936,940,cut(y+t*18,280,17,3,1),.56)
        end(S,936,940,cut(y,280+t*18,3,17,1),.56)
for s in sides:
    end(P,960,963,cut(135*s,109,66,5,2),1)
    for t in sides:dial(G,(957,170*s,110+12*t),0,4,5,6)
# Compilation. Un maillage multi-matériaux par sous-ensemble articulé.
pieces=defaultdict(list)
for (name,m,b,soft),(vs,fs) in pool.items():
    center=xyz(piv[name])
    data=bpy.data.meshes.new(name)
    def form(v):
        x,y,z=v
        # Décrochements de caisse vers les deux pare-chocs.
        if name in ('Capot','Treuil','Structure'):
            k=max(0,min(1,(164-x)/90))
            x+=k*(max(0,abs(y)-38)*.44+max(0,157-z)*.34)
            y*=1-.09*k
        if name in ('Plateau','Structure'):
            k=max(0,min(1,(x-750)/55))
            x-=k*(max(0,abs(y)-64)*.39+max(0,193-z)*.33)
            y*=1-.045*k
        if name=='Soubassement' and z<94:
            z+=max(0,(142-x)*.47,(x-752)*.49)
        return xyz((x,y,z))-center
    data.from_pydata([form(v) for v in vs],[],fs)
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
# Typographie en relief, en façade de la borne et sur la traverse
for name,x,y,z,size,txt,mat in [('Portique',959,0,110,33,'AEGIS   T–01',W),('Borne',7,-224,54,17,'T-01',W)]:
    cr=bpy.data.curves.new('Gravure','FONT')
    cr.body=txt;cr.size=U*size;cr.align_x='CENTER';cr.align_y='CENTER';cr.extrude=.002
    obj=bpy.data.objects.new('Gravure',cr);sc.collection.objects.link(obj);obj.data.materials.append(mat)
    obj.location=xyz((x,y,z));obj.rotation_euler=(pi/2,0,-pi/2)
    bpy.ops.object.select_all(action='DESELECT');obj.select_set(True);bpy.context.view_layer.objects.active=obj
    bpy.ops.object.convert(target='MESH');pieces[name].append(obj)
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
def parent(child,name):
    bpy.context.view_layer.update()
    child.parent=parts[name];child.matrix_parent_inverse=parts[name].matrix_world.inverted()
for label,s in [('G',-1),('D',1)]:
    anchor('Direction_'+label,(211,s*132,77))
    parent(parts['Roue_AV_'+label],'Direction_'+label)
    anchor('Assise_'+label,(373,51*s,166))
for name,p in [('Poste_GAB1',(516,105,216)),('Poste_CAR14',(516,-105,216)),('Sortie',(733,0,280))]:anchor(name,p)
for name in ['Impulsion','Bouclier','Pont','Borne','Portique']:
    parts[name].hide_render=True;parts[name].hide_set(True)
for child,par in [('Mat','Azimut'),('Canon','Azimut'),('Sortie','Canon'),('Impulsion','Canon'),('Gaby','Poste_GAB1'),('Cara','Poste_CAR14')]:
    parent(parts[child],par)
# `--sans-studio` : modèles seuls, sans la mise en scène des images (compatible Blender 5).
if '--sans-studio' not in sys.argv:exec((Path(__file__).parent/'aegis-t01-studio.py').read_text())

# Les originaux et leurs axes restent dans le .blend. Le GLB de la baie
# regroupe les pièces statiques par matériau pour réduire les appels GPU.
for name in ['Impulsion','Bouclier','Pont','Borne','Portique']:
    parts[name].hide_render=False;parts[name].hide_set(False)
for name in ['Impulsion']:
    obj=parts[name];matrix=obj.matrix_world.copy();obj.parent=None;obj.matrix_world=matrix
for combined,batch in [('Vehicule',['Structure','Transmission','Capot','Treuil','Habitacle','Soubassement','Plateau']),('Banc',['Pont','Borne','Portique'])]:
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.objects.active=parts[batch[0]]
    for n in batch:parts[n].select_set(True)
    bpy.ops.object.join()
    obj=parts[batch[0]];obj.name=combined;obj.data.name=combined
# Occlusion de contact échantillonnée dans Blender, partagée par les rendus mobiles.
from mathutils.bvhtree import BVHTree
objects=[o for o in sc.objects if o.type=='MESH' and o.name not in ('Impulsion','Bouclier','Gaby','Cara')]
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
    data.color_attributes.active_color=attr;teintes=[]
    for v in data.vertices:
        p=o.matrix_world@v.co;n=v.normal.normalized();q=n.to_track_quat('Z','Y')
        org=p+n*.002;total=0
        for direction in rays:
            d=tree.ray_cast(org,q@direction,.36)[3]
            if d!=None:total+=1-d/.36
        oc=1-.74*total/len(rays)
        teintes.extend((oc,oc,oc,1))
    attr.data.foreach_set('color',teintes)
# Fichiers indépendants : véhicule articulé, puis équipement du banc.
def export(name,objects):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    glb=out/(name+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',export_vertex_color='ACTIVE',use_selection=True,export_yup=True,export_texcoords=False,export_animations=False,export_cameras=False,export_lights=False)
    (out/(name+'.glb.gz')).write_bytes(gzip.compress(glb.read_bytes(),compresslevel=8,mtime=0))
bay=['Banc','Impulsion','Bouclier']
export('AEGIS-T01',[o for o in sc.objects if o.type in ('MESH','EMPTY') and o.name not in bay])
export('Banc-T01',[sc.objects[n] for n in bay])
# Véhicule d’essai routier : roues, braquage, tourelle et effets mobiles, sans le pont.
export('aegis-t01-route',[o for o in sc.objects if o.type in ('MESH','EMPTY') and o.name!='Banc'])
# En exposition, les quatre roues calées sont consolidées avec la caisse.
# Les axes de la tourelle et les postes restent actifs.
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=sc.objects['Vehicule']
for o in sc.objects:o.select_set(o.name in ('Vehicule','Volant') or o.name.startswith('Roue_'))
bpy.ops.object.join()
export('aegis-t01',[o for o in sc.objects if o.type in ('MESH','EMPTY') and o.name!='Mat' and not o.name.startswith('Direction_')])
