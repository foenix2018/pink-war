"""Shaheen C • monoplace. Blender 4.3, X vers la poupe, Z haut.
Les couples sont cotés sur le plan de dessus fourni, origine sur le plan médian.
blender -b -t 2 -P tools/build-shaheen-c.py -- /tmp/shaheen-c
"""
import bpy,bmesh,sys,gzip
from math import sin,cos,tan,pi,tau
from mathutils import Vector
from collections import defaultdict
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
U=.015
def xyz(p):return Vector((p[0]-320,p[1],p[2]))*U
def color(hex):
    return [((int(hex[i:i+2],16)/255+.055)/1.055)**2.4 for i in [0,2,4]]
def finish(name,hex,metal=.28,rough=.39,em=0,alpha=1):
    m=bpy.data.materials.new(name);m.use_nodes=True
    rgb=color(hex);b=m.node_tree.nodes.get('Principled BSDF')
    m.diffuse_color=(*rgb,alpha)
    for k,v in [('Base Color',(*rgb,1)),('Roughness',rough),('Metallic',metal),('Alpha',alpha),('Emission Color',(*rgb,1)),('Emission Strength',em)]:
        b.inputs[k].default_value=v
    if alpha<1:m.surface_render_method='BLENDED'
    if em:m.cycles.emission_sampling='NONE'
    return m
pool=defaultdict(lambda:[[],[]])
unit='Cellule'
piv={}
def part(name,p=(320,0,0)):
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
# Nuancier commun à l'atelier AEGIS. Les diffuseurs ont une âme plus claire.
W=finish('Émail lunaire','e1dee6',.35,.265)
B=finish('Épaulement perlé','b9b6c4',.43,.30)
S=finish('Titane usiné','aaa8bb',.75,.28)
A=finish('Acier bleui','565561',.67,.33)
G=finish('Carbone satiné','30303e',.51,.39)
D=finish('Joint graphite','11101a',.19,.51)
K=finish('Tissu antidérapant','232131',.04,.74)
R=finish('Cuir de vol','393647',.17,.54)
M=finish('Anodisation framboise','a70c58',.58,.22)
F=finish('Guides optiques','fe137e',.42,.22,.67)
P=finish('Plasma magenta','ff2197',.21,.18,3.15)
J=finish('Fibre rose','ff91cb',.18,.15,4.1)
C=finish('Fibre azur','617bdf',.18,.19,2.4)
H=finish('Feux de position','e8f0ff',.12,.21,4.5)
V=finish('Verrière fumée','2a263e',.55,.16,0,.39)
Q=finish('Silice optique','594f66',.45,.12,0,.185)
sides=(-1,1)
def strip(m,a,b,bev=.45):
    # Bordé extrudé entre deux lignes brisées homologues.
    loft(m,[a,b],bev)
def spine(m,rows,bev=.75):
    # x, demi-largeur, hauteur basse et haute, biais des flancs.
    loft(m,[[(x,y,z)for y,z in cut(0,(lo+hi)/2,2*w,hi-lo,c)]for x,w,lo,hi,c in rows],bev)
def follow(m,s,rows,bev=.7):
    # x, distances intérieure et extérieure, base, haut, pente haut, pente bas
    loops=[]
    for x,yi,yo,z,t,dt,db in rows:
        dy=(yo-yi)*.23
        loops.append([(x,s*y,h)for y,h in [(yi,z),(yo-dy,z+db),(yo,z+db+(t+dt-z-db)*.44),(yo-dy*.54,t+dt),(yi,t)]])
    loft(m,loops,bev)
def inset(m,s,p,d,b=.42):
    loft(m,[[(x,s*(y+k),z)for x,y,z in p]for k in [-d,0]],b)
def ring(m,p,axis,r,w,d,n=36):
    lathe(m,p,axis,[(-d/2,r-w),(-d/2,r-.32*w),(0,r),(d/2,r-.34*w),(d/2,r-w)],n,True)
def trace(m,centre,r,z,a,b,w,h=1.1,n=18):
    x,y=centre
    loft(m,[[(x+rad*cos(t),y+rad*sin(t),zh)for rad,zh in [(r-w,z),(r,z),(r,z+h),(r-w,z+h)]]
            for t in (a+(b-a)*i/n for i in range(n+1))],.15)
def vent(m,s,x,y,z,w,h,n):
    sl(D,s,y,y+1.4,cut(x,z,w,h,3),.4)
    for i in range(n):
        xx=x-w*.36+w*.72*i/(n-1)
        sl(m,s,y+1,y+2,[(xx-2,z-h*.33),(xx,z-h*.33),(xx+4,z+h*.33),(xx+2,z+h*.33)],.22)

# Quille à pans coupés, joint de rupture et cellule de survie.
part('Quille')
spine(D,[(66,2,37,40,1),(102,18,30,44,4),(160,40,27,48,8),(202,52,25,48,7),
 (322,57,23,48,7),(387,58,27,66,15),(474,61,31,76,15),(535,55,39,82,12),(559,41,46,78,9)],1)
spine(G,[(78,4,34,41,1),(145,26,27,42,5),(210,43,23,39,5),(369,43,23,40,5),(427,41,26,44,5),(521,33,37,50,5)],.8)
# Trappe ventrale en trois éléments, conduits, faisceaux et plaques d'usure.
for x,w,z in [(245,58,22),(324,82,20.7),(401,61,23)]:
    pad(D,x,0,z,w+7,60,8,7,.8)
    pad(A,x,0,z-2,w+2,52,7,5,.9)
    pad(G,x,0,z-4,w-2,48,5,4,.65)
    pad(A,x,0,z-6,w-9,43,2.1,4,.4)
    for sx in sides:
        for sy in sides:dial(D,(x+sx*(w/2-9),16*sy,z-7.3),2,1.3,1,7,.25)
for s in sides:
    pl(A,s,23,29,[(173,26),(268,26),(291,34),(342,34),(362,27),(432,27),(471,47),(460,53),(409,50),(380,42),(254,42),(214,49),(177,43)],.8)
    pl(G,s,21,26,[(212,32),(272,32),(282,38),(375,38),(385,32),(423,32),(405,44),(238,44)],.5)
    for x in [237,405]:
        p=[(x-18,38),(x+8,38),(x+16,46),(x-10,46)]
        pl(D,s,21,25,p,.5);pl(H,s,20.6,22,reducepoly(p,.7),.24)
    pl(B,s,27,34,[(239,61),(273,61),(285,54),(348,54),(362,60),(407,60),(383,73),(347,73),(337,66),(294,66),(285,73),(257,73)],.8)
    for x in [259,375]:pl(G,s,26,29,[(x,64),(x+17,64),(x+12,68),(x-6,68)],.25)
    rod(A,[(138,s*17,30),(204,s*24,26),(248,s*24,24)],2,7)
    pl(F,s,26.8,29,[(117,8),(134,8),(145,13),(125,13)],.4)
for x,z,n in [(193,25,7),(459,30,9),(505,34,10)]:
    pad(D,x,0,z,24,39,8,4,.5)
    for j in range(n):pad(A,x-8+16*j/(n-1),0,z-4,1.3,32,1.9,.38,.18)
spine(B,[(63,1,37,40,.8),(92,10,35,46,3),(126,12,39,50,3)],.58)
spine(A,[(69,2,35,39,1),(113,10,30,40,3),(167,11,28,37,3)],.55)

# Ligne d'épaule qui ramasse les deux pointes avant jusque dans le massif dorsal.
part('Etrave')
for s in sides:
    follow(W,s,[(63,0,2,38,39,1,0),(81,0,11,34,43,1,0),(108,5,21,32,50,-1,-1),
      (151,15,36,35,55,-1,-2),(222,34,58,39,61,-4,-1),(320,42,65,41,69,-4,1),
      (367,25,66,45,79,-8,-1),(397,32,55,52,82,-8,2)],.85)
    follow(G,s,[(87,2,8,34,42,-1,-1),(158,19,34,29,38,2,-1),(230,32,55,26,45,-4,-1),
      (322,40,69,26,47,-2,0),(411,47,63,32,65,0,0)],.8)
    # Panneaux latéraux affleurants, prise d'air et déflecteur de seuil.
    inset(B,s,[(166,41,35),(221,59,38),(260,67,55),(241,62,55),(212,55,50)],4)
    inset(W,s,[(175,44,37),(206,53,49),(268,64,59),(304,67,60),(280,68,39),(238,64,37)],6,.8)
    inset(G,s,[(199,53,40),(223,60,52),(268,67,55),(254,67,44)],5,.42)
    inset(D,s,[(208,57,41),(226,61,50),(261,67,53),(250,67,45)],2,.28)
    inset(P,s,[(217,60,43),(222,61,46),(237,64,47),(233,64,44)],1.8,.18)
    inset(B,s,[(265,69,39),(286,70,58),(321,71,63),(303,72,48),(291,71,40)],8,.6)
    inset(W,s,[(294,71,58),(310,71,66),(336,69,70),(319,72,60)],6,.55)
    sl(D,s,55,67,[(284,35),(298,45),(351,49),(337,32),(300,29)],.65)
    sl(M,s,66,68,[(298,34),(305,41),(348,45),(334,35)],.45)
    sl(P,s,68,69,[(303,35),(309,39),(333,41),(327,37)],.24)
    # Deux émetteurs en bout de joue, cuvelage et diffuseur encastrés.
    xs=[(85,39,8.2,38,51),(100,40,12,34,52),(132,40,15,32,55),(157,39,15,33,54),(187,40,10,37,51),(216,42,7,43,51)]
    loft(G,[[(x,s*y,z)for y,z in cut(y0,(l+h)/2,2*r,h-l,6)]for x,y0,r,l,h in xs],.72)
    follow(W,s,[(89,31,50,45,54,-1,-3),(105,27,56,41,59,-3,-4),(129,24,59,42,63,-5,-5),
      (153,30,56,43,62,-4,-5),(188,38,52,46,58,-4,-2),(206,42,48,49,54,-2,-1)],.85)
    inset(B,s,[(94,49,35),(115,56,42),(168,56,45),(138,56,33),(113,54,31)],10,.55)
    inset(D,s,[(110,56,43),(124,59,53),(165,56,56),(157,56,48),(119,59,41)],8,.32)
    inset(P,s,[(118,59,44),(129,60,51),(155,58,53),(148,58,49)],2,.21)
    # Nervure lumineuse supérieure.
    strip(M,[(x,s*y,z)for x,y,z in [(112,42,58),(128,38,62),(157,39,60),(141,48,61),(121,49,59)]],
          [(x,s*y,z)for x,y,z in [(112,42,60),(128,38,64),(157,39,62),(141,48,63),(121,49,61)]],.36)
    rod(P,[(x,s*y,z)for x,y,z in [(118,43,61),(129,42,64),(150,42,63)]],1.22,7)
    rod(A,[(97,s*48,52),(109,s*52,55),(130,s*53,58),(154,s*49,58)],.62,6)
    inset(A,s,[(103,51,38),(121,56,41),(130,57,39),(111,55,36)],6,.4)
    rod(B,[(96,s*47,36),(118,s*51,33),(145,s*51,36),(158,s*49,42)],1.26,7)
    p=(90,s*40,44)
    lathe(A,p,0,[(-6,8),(-4,10),(0,11),(13,11),(19,8)],12)
    dial(D,(84,s*40,44),0,8.8,4,24)
    for x,r,w,m in [(82.3,8.2,1.2,M),(81.8,7.3,1.4,P),(81.5,6.6,.48,J),(81.4,5.8,1.3,G)]:
        ring(m,(x,s*40,44),0,r,w,.75,28)
    dial(D,(82.5,s*40,44),0,4.6,2,20)
    dial(F,(81.4,s*40,44),0,1.5,.4,14,.12)
    # Boîtier effilé au-dessus du nez.
    inset(W,s,[(67,0,39),(104,18,50),(149,31,55),(132,31,51),(99,17,44)],2,.35)
    # Filet oblique avant à la jonction du bouclier et du nez.
    rod(G,[(111,s*22,44),(119,s*31,53),(136,s*40,58)],3.3,9)
    rod(P,[(108,s*22,45),(117,s*31,54),(133,s*39,59)],1.26,8)
    rod(W,[(105,s*22,43),(119,s*31,51),(132,s*46,56)],1.45,7)
part('Baignoire')
pad(D,251,0,47,214,78,9,20,1.5)
pad(K,257,0,52,177,70,4,15,.8)
for s in sides:
    follow(G,s,[(122,7,14,44,52,0,0),(195,23,42,47,57,2,0),(245,33,52,48,61,1,0),
      (322,34,53,49,69,0,0),(356,25,40,50,75,0,0)],.65)
    rod(S,[(x,s*y,z)for x,y,z in [(118,8,52),(200,37,58),(239,49,62),(321,49,70),(355,30,76)]],1.3,7)
    rod(F,[(210,s*34,60),(269,s*39,63),(308,s*39,67)],.85,7)
spine(G,[(106,9,45,51,2),(152,19,46,58,3),(180,25,49,67,6),(189,25,52,63,4)],.75)
# Les canons coulissent chacun dans l'une des deux joues de l'étrave.
for s,sn in [(-1,'G'),(1,'D')]:
    p=(81,40*s,44)
    part('Canon_'+sn,p)
    lathe(G,p,0,[(-42,4.2),(-39,4.9),(-36,4.9),(-35,4.1),(-18,4.1),(-16,5.4),(-4,5.4),(0,5),(9,5),(9,3.8),(-42,3.3)],12,True,False)
    lathe(A,p,0,[(-44,3.55),(-43,5.25),(-41,5.9),(-34,5.9),(-33,4.8),(-33,4),(-42,3.25)],12,True,False)
    ring(S,(39,40*s,44),0,5.85,.54,1.4,12)
    ring(D,(37.6,40*s,44),0,4.9,1.95,1.45,16)
    ring(P,(36.8,40*s,44),0,4.28,.85,.85,24)
    ring(F,(46,40*s,44),0,6.22,.84,1.8,12)
    dial(D,(40,40*s,44),0,3.35,1,16)
    dial(P,(39.3,40*s,44),0,1.95,.74,12)
    for x in (51,57,63,69,76):
        ring(A,(x,40*s,44),0,5.28 if x<65 else 5.94,1.47,2.38,12)
    for k in (-1,1):
        y=s*40+k*4.5
        side(B,y-.98,y+.98,[(50,44),(58,48),(70,49),(78,48),(78,45),(66,44),(56,43)],.35)
        rod(F,[(56,y+k*.94,45),(65,y+k*.94,46),(73,y+k*.94,46)],.41,6)
    follow(W,s,[(56,39.4,40.6,48,49,0,0),(66,37,43,47,51,0,0),(81,36,44,47,51,0,0)],.43)

# Tableau de bord. Les trois dalles sont parallèles au plan image du regard centré.
# La hauteur cotée sur Z est la projection de la hauteur réelle du verre incliné.
tilt=.158
part('Instruments')
spine(D,[(183,22,54,69,5),(197,28,54,78,5),(207,29,53,82,6),(213,26,53,75,5)],.8)
spine(G,[(208,18,53,66,5),(220,18,54,61,3),(227,13,54,60,2)],.55)
screens={}
def surface(y,z,dx=0):
    return (214-tan(tilt)*(z-75)+dx,y,z)
def slab(m,p,a,b,bev=.16):
    loft(m,[[surface(y,z,d)for y,z in p]for d in [a,b]],bev)
def bezel(m,y,z,w,h,corner,a,b,th):
    # Encadrement évidé avec un chanfrein autour du verre.
    loft(m,[[surface(yy,zz,dx)for yy,zz in cut(y,z,w-2*t,h-2*t,max(.22,corner-t*.4))]
          for dx,t in [(a,0),(b-.32,0),(b,.38),(b,th-.25),(b-.27,th),(a,th)]],.07,True)
def indicator(m,y,z,w,h,d):
    slab(D,cut(y,z,w+.38,h+.42,.24),d-.32,d,.09)
    slab(m,cut(y,z,w,h,.14),d,d+.11,.06)
def knob(y,z,r,d):
    x=surface(y,z,d)[0]
    dial(D,(x,y,z),0,r+.39,1.47,12,.21)
    dial(S,(x+.72,y,z),0,r,.62,12,.2)
    dial(G,(x+1.18,y,z),0,r-.09,.81,12,.17)
    shaft(H,(x+1.61,y,z+.17),(x+1.61,y,z+r-.18),.093,5)
for sn,y,z,w,aspect in [('Vol',0,75.2,29.9,704/384),('Radar',-27.25,74,15.5,384/336),('Armes',27.25,74,15.5,384/336)]:
    h=w*cos(tilt)/aspect
    part('Instruments')
    slab(G,cut(y,z,w+4.1,h+5.4,2.2),-9,.42,.45)
    bezel(A,y,z,w+3.45,h+3.4,1.7,-.15,1.1,.9)
    bezel(D,y,z,w+2.25,h+2.25,1.3,.3,1.38,1.21)
    for k in sides:
        for j in sides:
            by,bz=y+k*(w/2+.63),z+j*(h/2+.18)
            x=surface(by,bz,1.44)[0]
            dial(S,(x,by,bz),0,.242,.135,8,.032)
            dial(D,(x+.076,by,bz),0,.13,.06,6,.02)
    # Dalle sans bord, UV communs au rendu de repos Blender et au flux des instruments en vol.
    part('Ecran_'+sn)
    screens[unit]=(y,z,w,h)
    mat=finish('Dalle '+sn,'061023',.14,.32,.6)
    mesh(mat,[surface(u,v,.78)for u,v in cut(y,z,w,h,.83)],[tuple(range(8))])
    part('Instruments')
    for j in range(-2,3):
        q=y+j*w*.181
        slab(D,cut(q,z-h/2-2.34,w*.171,1.56,.31),-.85,1.19,.16)
        slab(A,cut(q,z-h/2-2.3,w*.151,1.14,.23),1.1,1.46,.12)
        indicator(C if j!=0 else P,q,z-h/2-2.16,w*.066,.20,1.51)
    if y:
        for k in (-1,1):knob(y+k*5,62.24,1.12,-.36)
        for k in range(-1,2):indicator(F if k==0 else H,y+k*2,62.46,1.36,.41,.42)

part('Instruments')
# Casquette, pare-soleil supérieur, renforts en titane et témoins affleurants.
slab(D,[(-17.7,83.5),(-15.2,86.4),(15.2,86.4),(17.7,83.5),(16.8,82.8),(15,84.6),(-15,84.6),(-16.8,82.8)],-9,3,.26)
slab(G,[(-17.4,84),(-14.8,86.8),(14.8,86.8),(17.4,84),(15.9,84),(14.38,85.6),(-14.38,85.6),(-15.9,84)],-8,3.3,.19)
for k in range(-5,6):indicator(P if abs(k)<2 else C if abs(k)<4 else H,k*2.35,85.33,1.78,.32,3.32)
for s in sides:
    slab(D,[(s*y,z)for y,z in [(16,83.7),(19,84.1),(34,84.1),(37.3,80.8),(37.3,61),(34,58),(18,58),(16,63)]],-7,-.38,.42)
    slab(G,[(s*y,z)for y,z in [(16.7,85.1),(20,84.3),(34,84.3),(37.3,81),(36.45,80.5),(33.5,83),(19,83),(16.7,83)]],-4,2.25,.25)
    rod(B,[surface(s*y,z,2.23)for y,z in [(17.25,84.7),(20,84.18),(33.9,84.18),(37,81.08)]],.21,6)
    rod(P,[surface(s*y,83.54,2.28)for y in (23.25,31.25)],.145,6)
    rod(A,[surface(s*y,z,1.66)for y,z in [(17,83.9),(17.45,82.2),(17.45,68),(15.9,65)]],.44,7)
    for j in range(5):indicator(P if j<2 else C,s*17.64,71.5+1.74*j,.38,.9,2.02)
    knob(s*13.8,61.64,1.35,.24)
    # Longerons visibles en vue assise, consoles de flanc et leviers sous les pouces.
    rod(G,[(208,s*33,61.5),(221,s*36,62.3),(238,s*38,66),(265,s*38,67),(281,s*38,71)],2.3,8)
    rod(S,[(221,s*35,64.3),(238,s*37,68),(263,s*37,69)],.32,7)
    rod(P,[(224,s*34.2,63.4),(238,s*35.8,66.4),(255,s*35.8,67.1)],.31,7)
    follow(G,s,[(218,19,32,55,61,0,0),(233,18,36,54,63,1,0),(259,22,36,54,62,1,0)],.57)
    for j in range(4):
        x=229+4.9*j
        pad(D,x,s*29,64,4,9,1.65,.84,.22)
        pad(A,x,s*29,64.9,2.92,7.36,.83,.5,.18)
        pad(P if j==2 else C,x+.6,s*29,65.4,.51,4,.34,.19,.075)
    pad(D,237,21.3*s,62,19,5.4,3.45,1.3,.33)
    pad(A,236,21.3*s,63.8,15.5,2.7,.58,1,.15)
    rod(G,[(238,21*s,63.8),(235,21*s,69),(236,21*s,70)],1.18,7)
    dial(D,(236,21*s,70),1,1.66,6.76,10,.36)
    dial(M,(236,18*s,70),1,1.39,.96,10,.16)
# Manche articulé et soufflet. Les touches supérieures suivent l'orientation de la poignée.
part('Manche',(240,0,60))
lathe(K,(240,0,58),2,[(0,5),(2,5),(2.6,3.6),(3.1,4.6),(4,3),(4.5,4),(5.5,2.5)],12)
rod(A,[(240,0,62),(238,0,66),(240,0,70)],1.56,10)
end(G,237,243,cut(0,70,10.6,5.84,1.6),.65)
end(D,242,244,cut(0,70.6,9,4.23,1.3),.4)
for s in sides:
    dial(A,(244,2.55*s,70.9),0,1.43,.88,12,.2)
    dial(M if s==1 else G,(244.49,2.55*s,70.9),0,1.04,.74,10,.16)
    dial(P if s==1 else C,(244.91,2.55*s,70.9),0,.59,.22,10,.07)
part('Baignoire')
# Siège baquet incliné et harnais.
pad(K,268,0,57,57,41,12,8,2)
for i in range(3):pad(R,248+13*i,0,63,12.7,27,6,3,1.4)
side(D,-20,20,[(281,56),(297,55),(322,99),(315,108),(306,106),(288,77)],2.2)
for s in sides:
    sl(G,s,13,22,[(234,59),(241,67),(255,67),(283,75),(300,102),(315,108),(306,78),(293,59)],1.4)
    sl(R,s,14,19,[(238,62),(245,67),(268,68),(286,77),(300,102),(309,104),(303,91),(290,69),(256,61)],1.3)
    rod(M,[(242,s*16,66),(266,s*16,68),(285,s*16,77),(300,s*16,101),(308,s*16,104)],.82,8)
    rod(F,[(286,s*16,79),(299,s*16,101)],.44,6)
    rod(D,[(301,s*10,98),(290,s*8,83),(280,s*7,67),(264,s*4,66)],2.1,8)
side(K,-13,13,[(280,63),(287,63),(305,93),(296,96),(286,81)],2.1)
side(R,-14,14,[(295,94),(303,106),(313,106),(306,94)],1.5)
rod(F,[(299,-11,101),(298,0,102),(299,11,101)],.72,7)
pad(A,266,0,67,8,10,3,1.6,.5)
pad(M,266,0,69,5,7,1,1,.25)
# Verrière en une seule peau. La charnière est logée dans l'arceau arrière.
canopy=[(97,7,48,50,5),(132,18,53,62,11),(178,34,55,80,18),(218,44,58,100,24),
 (241,48,60,106,28),(271,48,63,111,30),(310,47,67,115,31),(322,45,68,116,29),
 (337,37,71,107,24),(353,30,74,93,15)]
def bow(x,w,z,h,b):
    half=[(0,h),(.64*b,h-.32),(b,h-1.6),(b+(w-b)*.63,z+(h-z)*.73),(w-.7,z+(h-z)*.2),(w,z)]
    return [(x,-y,k)for y,k in reversed(half)]+[(x,y,k)for y,k in half[1:]]
def skin(m,rows,smooth=False):
    n=len(rows[0]);f=[(i*n+j,i*n+j+1,(i+1)*n+j+1,(i+1)*n+j)for i in range(len(rows)-1)for j in range(n-1)]
    mesh(m,sum(rows,[]),f,0,smooth)
part('Verriere',(350,0,75))
skin(V,[bow(*v)for v in canopy])
for s in sides:
    rod(D,[(x,s*w,z+1)for x,w,z,h,b in canopy],2.65,8)
    rod(B,[(x,s*(w+1),z+.3)for x,w,z,h,b in canopy],1.22,7)
    rod(A,[(x,s*b,h-1.4)for x,w,z,h,b in canopy[:8]],.54,6)
    rod(G,[(x,s*(w-.58),z+(h-z)*.18)for x,w,z,h,b in canopy[:8]],.53,7)
    rod(S,[(x,s*b,h-.65)for x,w,z,h,b in canopy[3:8]],.32,6)
rod(G,bow(*canopy[0]),2,8)
rod(G,bow(*canopy[7]),2.8,8)
rod(B,bow(*canopy[8]),3.55)
rod(W,bow(*canopy[9]),4.1)
for s in sides:
    follow(W,s,[(319,28,47,65,112,-41,2),(324,29,48,67,115,-43,2),
                 (337,23,39,69,106,-32,1),(353,15,34,74,94,-13,1)],.65)
    rod(W,[(317,s*46,68),(325,s*44,79),(328,s*37,99),(322,s*29,115)],2,7)
    # Joues blanches découpées de chaque côté de la verrière.
    rod(W,[(x,s*y,z)for x,y,z in [(84,9,44),(125,20,53),(187,40,58),(224,49,62),(280,50,65),(318,48,70),(326,43,90),(322,30,114)]],2.20,7)
    rod(B,[(x,s*y,z)for x,y,z in [(318,46,73),(322,40,90),(319,30,113)]],1.26,6)
part('Arceau')
spine(G,[(333,35,48,86,8),(349,36,49,94,10),(377,39,51,89,6),(399,36,53,78,6)],1)
for s in sides:
    follow(B,s,[(319,27,42,61,73,-4,-1),(345,25,55,58,102,-31,0),(372,24,61,53,97,-22,1),(395,26,60,56,86,-10,1)],.87)
    follow(W,s,[(341,12,30,81,106,-7,0),(356,10,39,72,103,-13,0),(382,18,59,64,95,-18,0),(412,24,61,68,85,-11,0)],.82)
    dial(A,(352,34*s,76),1,6,9,12,.75)
    dial(S,(352,39*s,76),1,3.8,1,14,.22)
# Les carènes des ailes enchâssent les deux bandes de cellules photoélectriques.
part('Voilure')
for s in sides:
    wing=[(143,43),(179,50),(196,84),(243,95),(263,88),(280,91),(369,91),(396,82),(452,83),(503,42),(427,26),(359,28),(300,46)]
    pl(D,s,44,57,wing,1.6)
    pl(G,s,40,47,[(166,50),(204,70),(263,81),(312,71),(354,77),(410,70),(447,62),(483,44),(317,36)],1)
    pl(B,s,52,63,wing,1.65)
    pl(W,s,61,69,[(177,50),(197,77),(226,84),(264,87),(308,71),(351,82),(397,80),(445,54),(403,47),(347,53),(324,49),(246,52)],1.25)
    for x in [196,465]:
        d=1 if x==196 else -1
        pl(G,s,39,55,[(x-41*d,52),(x-25*d,84),(x+34*d,97),(x+91*d,57),(x+47*d,40)],.95)
        pl(A,s,37,45,[(x-32*d,56),(x-18*d,84),(x+14*d,89),(x+52*d,54),(x+19*d,40)],.6)
        for n in range(3):
            xx=x+d*(29+n*6)
            pl(D,s,36,41,[(xx,54),(xx+4*d,54),(xx-2*d,65),(xx-6*d,65)],.25)
        # Longeron incliné qui porte la turbine.
        zz=62 if d==1 else 84
        follow(G,s,[(x-26,53,79,44,zz,-3,3),(x,43,98,41,zz+1,-2,6),(x+32,52,80,42,zz,-4,4)],.92)
        follow(W,s,[(x-18,54,76,56,zz+3,0,-1),(x+5,51,86,54,zz+5,-1,2),(x+30,51,72,55,zz+2,-1,2)],.68)
    pl(G,s,65,71,[(250,80),(274,63),(354,62),(383,84),(365,91),(282,91)],.85)
    pl(A,s,70,72,[(278,77),(288,66),(341,66),(354,79),(344,88),(289,88)],.5)
    tile=[(295,78),(303,70),(339,70),(347,78),(339,86),(303,86)]
    pl(M,s,71,73,tile,.64);pl(P,s,72.7,73.6,reducepoly(tile,.85),.22)
    for i in range(4):
        trace(J,(308+i*8.4,s*78),4.6,73.6,0,tau,.6,.35,6)
    # Mêmes cellules sur le champ biseauté de l'aile, visibles de profil.
    sl(G,s,79,91,[(260,49),(276,68),(363,68),(374,48),(358,44),(278,44)],1)
    sl(A,s,90,92,[(282,55),(295,66),(347,66),(360,54),(348,46),(296,46)],.45)
    p=[(294,55),(303,62),(338,62),(348,55),(339,49),(303,49)]
    sl(M,s,92,93,p,.4);sl(P,s,93,94,reducepoly(p,.83),.2)
    for i in range(4):
        rod(J,[(309+i*8+4.25*cos(k*pi/3),94*s,55.4+4.45*sin(k*pi/3))for k in range(7)],.34,6)
    sl(B,s,87,92,[(270,70),(287,68),(273,52),(259,47),(234,47)],.6)
    sl(W,s,83,92,[(352,68),(367,67),(399,47),(374,47)],.45)
    sl(G,s,61,85,[(356,62),(386,63),(421,54),(403,39),(380,36)],.85)
    sl(B,s,80,87,[(375,59),(390,64),(427,62),(413,54),(392,50)],.6)
    sl(A,s,78,87,[(385,42),(408,52),(422,53),(403,40)],.6)
    sl(M,s,84,87,[(382,39),(405,43),(400,38),(385,36)],.31)
    sl(P,s,87,88,[(386,39),(402,42),(399,39),(388,37)],.22)
    pl(W,s,66,73,[(228,56),(250,54),(275,62),(255,79),(241,87),(214,83)],1)
    pl(W,s,67,76,[(346,59),(390,44),(412,62),(391,90),(373,85)],.85)
    for x in [260,375]:
        pl(A,s,40,49,[(x-13,55),(x,54),(x+16,69),(x+4,73)],.65)
        pl(H,s,43,45,[(x-6,57),(x,57),(x+8,65),(x+1,65)],.4)
    for x in [236,247,375,383]:
        dial(A,(x,s*59,73 if x<300 else 76),2,1.3,1,8,.28)

# Turbines carénées. Une gorge vide traverse chaque couronne, sans disque de remplissage.
def hoop(m,p,pr,b=.4,segments=8,squash=.96):
    x,y,z=p
    loft(m,[[(x+rad*cos(t),y+rad*squash*sin(t),z+dz)
      for t in ((j+.5)*tau/segments for j in range(segments))]for rad,dz in pr],b,True)
def fairing(m,p,profile,bevel):
    # Passage d'une écope octogonale à une section intérieure parfaitement circulaire.
    x,y,z=p
    def vertex(j,rad,dz):
        t=tau*j/32
        if rad<0:return (x-rad*cos(t),y-rad*sin(t),z+dz)
        u=(t+.125*pi)%(.25*pi)-.125*pi
        k=rad*cos(pi/8)/cos(u)
        return (x+k*cos(t),y+.96*k*sin(t),z+dz)
    loft(m,[[vertex(j,r,h)for j in range(32)]for r,h in profile],bevel,True)
def turbine(x,y,z,label,sense):
    p=x,y,z
    part('Turbines')
    fairing(D,p,[(-34,-16),(42,-16),(46,-9),(46,2),(-35,5)],.8)
    fairing(G,p,[(-34,-15),(40,-19),(44,-17),(49,-9),(49,-3),(44,0),(-35,0)],.8)
    hoop(A,p,[(34,-17),(35,-19),(41,-18),(43,-16),(42,-13),(35,-13)],.45)
    fairing(W,p,[(-35.6,3),(45,-5),(50,-2),(50,1),(45,10),(41,13),(-35.5,13)],.51)
    fairing(B,p,[(43.8,10.7),(41,13.4),(-35.8,13.4),(-35.8,12),(43,9)],.25)
    hoop(D,p,[(33,-14),(34,-17),(36,-16),(37,12),(35,13),(33.5,9)],.29,32,1)
    hoop(S,p,[(34.8,11),(35,13.4),(36.1,13.6),(36.1,12.2),(36,10)],.17,32,1)
    hoop(A,p,[(33,4),(33.8,5.4),(34.6,4),(34.6,2)],.19,32,1)
    for i in range(8):
        a=i*pi/4
        def v(rad,dz,d=0):return (x+rad*cos(a)-sin(a)*d,y+.96*rad*sin(a)+cos(a)*d,z+dz)
        rod(A,[v(35.9,13.15),v(39,13.2),v(41.8,10.8),v(46.35,1)],.26,5)
        for k in [-1,1]:
            rod(G,[v(41,-15,14*k),v(45,-8,15*k),v(45.4,-3,15*k)],.85,5)
        if i%2==0:
            rod(D,[v(45.6,-7,-13),v(45.6,-7,13)],2.8,8)
            rod(M,[v(46.7,-6.8,-12),v(46.7,-6.8,12)],2,8)
            rod(P,[v(48.4,-6.6,-10),v(48.4,-6.6,10)],1.15,8)
            rod(J,[v(49.2,-6.4,-9),v(49.2,-6.4,9)],.43,6)
        if i in ([1,3] if y>0 else [5,7]):
            rod(H,[v(45.03,-4,-4.7),v(45.03,-4,4.7)],1.11,6)
        if i%2:
            dial(A,v(39,12.83),2,1.08,1.32,8,.22)
        if i%2==1:
            rod(G,[v(32,-10),v(16,-9,3),v(8,-7,3)],1.9,7)
    # Paliers et raidisseurs sous le moteur.
    dial(A,(x,y,z-8),2,8.2,9,20)
    dial(D,(x,y,z-13),2,6.6,2,20)
    part(label,p)
    for i in range(12):
        a=i*tau/12
        def point(r,t,d):return (x+r*cos(a+sense*t),y+r*sin(a+sense*t),z+d)
        sections=[]
        for r,t,w,d in [(6,-.26,.42,1),(13,-.17,.41,1.7),(25,.04,.32,1.5),(32.4,.15,.25,-.25)]:
            sections.append([point(r,t-w*.5,d-1.8),point(r,t-.024,d+.4),point(r,t+w*.5,d+1.6),point(r,t+.03,d-.55)])
        loft(G if i%2 else A,sections,.18)
    lathe(G,p,2,[(-9,6.8),(-4,9),(3,9),(7,7),(8,5)],24)
    ring(F,(x,y,z+6.6),2,8,1.6,1.9,24)
    ring(P,(x,y,z+7.7),2,7.44,.68,1,24)
    dial(D,(x,y,z+8),2,5.6,1.65,24)
    dial(S,(x,y,z+9),2,1.44,.8,10,.26)
for s,sideLabel in [(-1,'G'),(1,'D')]:
    turbine(196,101*s,61,'Rotor_AV_'+sideLabel,s)
    turbine(465,96*s,82,'Rotor_AR_'+sideLabel,-s)
# Dos, flancs et tuyère concentrique de la poupe.
part('Poupe')
spine(B,[(344,29,60,87,7),(389,56,46,87,12),(426,61,44,85,11),
 (473,57,47,82,12),(536,43,51,86,9),(557,30,61,83,8)],1.25)
spine(W,[(443,27,73,90,7),(476,32,71,94,5),(524,27,70,94,7),(556,23,70,92,7),(575,17,75,84,3)],1)
for s in sides:
    follow(W,s,[(432,24,58,68,85,-8,-4),(480,29,60,57,91,-15,-4),
        (506,27,53,54,94,-13,-6),(543,20,45,59,91,-15,-2),(574,16,19,71,84,-1,1)],1)
    follow(G,s,[(407,44,66,34,73,0,1),(457,44,68,34,67,0,-1),
        (520,26,57,37,77,-1,-1),(550,22,45,46,78,-1,0)],.97)
    inset(B,s,[(423,66,40),(444,68,60),(475,68,59),(523,57,74),(509,59,49),(488,65,41)],4,.75)
    inset(W,s,[(439,67,57),(482,67,62),(535,55,77),(521,59,78),(451,66,69)],4,.55)
    inset(D,s,[(479,66,60),(511,62,70),(532,56,71),(513,61,59)],4,.6)
    inset(P,s,[(491,65,62),(513,62,69),(523,60,69),(512,62,65)],3,.46)
    pl(G,s,42,49,[(414,23),(493,25),(550,21),(552,38),(495,65),(443,63)],.64)
    pl(A,s,38,43,[(429,42),(475,34),(529,38),(485,51)],.45)
    pl(F,s,39,43,[(515,28),(545,23),(539,31),(515,36)],.4)
    rod(B,[(482,s*25,93),(512,s*24,94),(542,s*20,94),(564,s*17,89)],.66,6)
    rod(A,[(465,s*25,93),(477,s*18,94.3),(507,s*18,94.4),(515,s*13,94.6)],.39,7)
    for x in [486,517,538]:
        dial(A,(x,s*18,94.3),2,1.05,.48,8,.13)
    # Renforts sous les épaules et feux inclinés à l'arrière.
    el(W,s,525,547,[(19,85),(33,89),(58,67),(56,54),(42,45),(35,52),(43,66),(28,76)],1)
    el(A,s,538,551,[(14,82),(31,86),(49,68),(41,43),(30,33),(19,36),(29,65)],.88)
    el(D,s,545,553,[(17,68),(32,76),(42,65),(34,40),(24,38),(18,43)],.8)
    el(M,s,550,561,[(18,66),(28,69),(34,64),(28,44),(23,40),(17,43)],.66)
    el(P,s,561,562,[(21,63),(27,66),(30,64),(25,46),(20,44),(19,46)],.32)
    rod(J,[(562,26*s,63),(562,21*s,47)],1.02,8)
    el(G,s,493,524,[(37,69),(68,47),(71,60),(55,78)],1)
    rod(A,[(478,s*31,91),(489,s*43,87),(511,s*50,81),(540,s*43,77)],.6,6)
    rod(A,[(516,s*2,94),(516,s*23,94),(528,s*36,87),(535,s*46,77)],.43,6)
    rod(A,[(528,s*2,93.7),(528,s*24,93),(543,s*41,79)],.35,6)
    follow(G,s,[(469,39,46,76,82,-1,1),(504,40,55,75,84,-4,1),(530,34,46,76,83,-4,1),(566,25,26,74,78,-1,0)],.41)
    rod(P,[(503,s*55,79),(518,s*50,79),(529,s*45,79)],1.11,7)
    for k in range(3):
        rod(A,[(310+5*k,s*57,67),(298+5*k,s*60,65)],.52,6)
    rod(A,[(254,s*51,65),(276,s*55,64),(293,s*65,69)],.46,7)
    rod(A,[(352,s*45,81),(372,s*60,74),(381,s*67,76)],.47,6)
    for i in [0,1,2]:
        rod(A,[(280+4*i,s*59,65.8),(284+4*i,s*61,65.9)],.65,7)
pad(A,493,0,94,34,27,4,3,.54)
pad(D,493,0,96,26,21,3,2,.52)
for x in range(484,504,4):pad(G,x,0,98,1.8,20,1,.6,.28)
for r,m,x,dy,dz in [(24,D,548,30,27),(21,A,554,24,26),(18,G,560,22,23),(15,D,564,15,19),(11,A,566,12,12),(8,D,567,8,7)]:
    end(m,x-9,x,cut(0,55,dy*2,dz*2,r*.46),.8)
for s in sides:el(B,s,552,563,[(14,78),(22,83),(29,71),(24,69)],.55)
end(G,551,567,cut(0,79,34,18,4),.84)
end(A,565,569,cut(0,79,24,12,3),.4)

end(G,551,575,cut(0,79,31,16,3),.66)
for z in [77,80]:end(H,574,576,cut(0,z,14,1.63,.69),.23)
end(M,564,571,cut(0,87,31,5,1.5),.3)
end(P,571,572,cut(0,87,25,2.4,.7),.26)

# Logement dorsal à secteurs entrelacés. La visée de la sphère a son propre repère.
part('Couronne')
cc=(421,0)
lathe(W,(*cc,0),2,[(73,52),(81,57),(86,53),(92,47),(92,44)],48)
lathe(G,(*cc,0),2,[(85,37),(88,50),(94,49),(99,45),(99,37),(90,33)],56,True)
ring(S,(*cc,94),2,49,1.7,3,48)
ring(D,(*cc,98),2,42,5,4,52)
ring(B,(*cc,100),2,39,1.5,1.8,48)
# Trame de ventilation ajourée entre les panneaux ventraux et les ailes.
for s in sides:
    pl(G,s,26,34,[(241,46),(268,44),(283,50),(348,50),(369,44),(405,48),(408,56),(391,60),(363,58),(336,56),(286,57),(258,59)],.64)
    pl(A,s,23,29,[(271,47),(286,44),(343,44),(357,47),(349,52),(281,52)],.49)
    pl(D,s,22,25,[(279,48),(284,46),(341,46),(345,49),(339,50),(282,50)],.36)
    for k in range(10):rod(A,[(293+k*5,47*s,22),(290+k*5,50*s,22)],.66,6)
    for x in [201,445]:
        rod(S,[(x,44*s,27),(x+8,40*s,27),(x+16,40*s,27)],.81,7)
    for x,z in [(174,30),(434,31),(511,39)]:
        for i in [0,1,2]:rod(A,[(x+i*4,24*s,z),(x+i*4-4,32*s,z)],.82,7)
    # Ailettes de protection du propulseur
    follow(G,s,[(503,40,59,45,65,-5,0),(525,31,53,43,71,-9,-1),(549,28,44,44,66,-2,0),(554,28,34,49,60,-2,0)],.52)
    el(A,s,547,552,[(33,68),(40,65),(35,44),(30,41)],.5)
    el(G,s,550,553,[(35,60),(38,63),(35,49),(31,45)],.43)

for j in range(8):
    a=j*pi/4
    trace(A,cc,47.5,97,a+.045,a+.74,6,1.9,9)
    dial(D,(cc[0]+44*cos(a),44*sin(a),99),2,1.66,2.2,9)
    dial(S,(cc[0]+44*cos(a),44*sin(a),100.3),2,1.03,1,7)
for a,b,m in [(1.74,2.96,P),(3.32,4.52,P),(.23,1.34,C),(4.94,6.05,C)]:
    trace(m,cc,46,99,a,b,3.8,1.44)
    trace(m,cc,49.5,94,a,b,1.77,2.85)
dial(D,(*cc,93),2,36.9,9,48,1)
ring(A,(*cc,98),2,29,4,3,40)
ring(M,(*cc,100),2,25,3,1.9,40)
part('Sphere',(421,0,118))
# Coque en quatre pétales sur âme graphite, lentille enchâssée.
sphere(G,(421,0,118),17.6,32,16)
for j in range(4):
    a=pi*.5*j+.12
    def petal(h,r=18.8):
        return [(421-r*cos(h),r*sin(h)*cos(t),118+r*sin(h)*sin(t))
               for t in (a+.018+k*(pi*.5-.036)/8 for k in range(9))]
    rows=[petal(h)for h in [.58,.77,1.04,1.33,1.56,1.8,2.12,2.37,2.55]]
    skin(W,rows,True)
    rod(A,[row[0]for row in rows],.28,5)
    rod(B,rows[0],.48,6)
lathe(A,(403,0,118),0,[(-1,7.6),(0,10),(3,11),(4,8)],28)
dial(M,(401.76,0,118),0,8.52,2.25,28)
ring(F,(400.45,0,118),0,7.32,1.1,1.4,28)
dial(D,(400.3,0,118),0,6.05,1,26,.36)
dial(P,(399.6,0,118),0,4,.9,28,.26)
dial(J,(399.04,0,118),0,2.21,.56,22,.16)
part('Dome')
lathe(Q,(421,0,99.6),2,[(40*sin(a),36*cos(a))for a in [1.569*i/15 for i in range(16)]],52,False,True)

# Quatre jambes articulées, doubles vérins chromés et patins à semelle segmentée.
for x0,d,nom in [(195,-1,'AV'),(453,1,'AR')]:
    for s,sn in [(-1,'G'),(1,'D')]:
        y0=s*51;x1=x0+d*22;y1=s*64
        part('Ancrages')
        pad(G,x0,y0,39,49,32,18,7,1.1)
        pad(D,x0,y0,32,45,24,12,3,.7)
        for k in sides:
            side(A,y0+k*10,y0+k*13,[(x0-18,38),(x0-12,27),(x0+9,27),(x0+18,41)],.85)
        dial(G,(x0,y0,34),1,7.4,28,14,.68)
        part('Train_'+nom+'_'+sn,(x0,y0,35))
        def link(mat,ox,oy,p,q,r):
            v=Vector((x0+ox,y0+oy,34));u=Vector((x1+ox,y1+oy,7))
            shaft(mat,v.lerp(u,p),v.lerp(u,q),r,10)
        for k in sides:
            link(D,0,k*5,.03,1,3.55)
            link(A,0,k*5,.06,.47,4.55)
            link(S,0,k*5,.52,.86,2.92)
            link(G,0,k*5,.84,.97,4.35)
            link(B,0,k*5,.4,.5,4.69)
            link(G,-d*9,k*3,.1,.79,2.3)
        link(A,7*d,0,.02,.57,4.6)
        link(B,9*d,0,.03,.45,3.82)
        shaft(A,(x0-d*12,y0,34),(x1-d*2,y1,6),2.95,9)
        dial(G,(x1,y1,7),1,5.6,19,14,.45)
        for k in sides:dial(S,(x1,y1+10*k,7),1,3,2.4,12,.32)
        pad(D,x1,y1,1.4,35,23,2.8,5,.64)
        pad(A,x1,y1,3.77,33,22,3.8,4,.61)
        pad(G,x1,y1,5.76,29,20,3.6,3,.53)
        sl(P,s,74.6,75.3,cut(x1,4,16,1.6,.6),.21)
        end(P,x1+15*d,x1+17*d,cut(y1,4.7,13,1.45,.42),.2)
        for j in range(-2,3):pad(G,x1+j*5.7,y1,.34,4.3,19,.68,1,.15)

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
    if name in screens:
        y,z,w,h=screens[name]
        uv=data.uv_layers.new(name='Ecran')
        for loop in data.loops:
            v=(data.vertices[loop.vertex_index].co+center)/U
            uv.data[loop.index].uv=((v.y-y)/w+.5,(v.z-z)/h+.5)
        path=out/(name+'.png')
        if path.is_file():
            tree=m.node_tree;tex=tree.nodes.new('ShaderNodeTexImage')
            tex.image=bpy.data.images.load(str(path));tex.image.pack()
            shader=tree.nodes.get('Principled BSDF')
            shader.inputs['Emission Strength'].default_value=1.6
            tree.links.new(tex.outputs['Color'],shader.inputs['Emission Color'])
            tree.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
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

# Détourage continu à la fraise virtuelle pour garder le jeu avec les pales.
for x0,y0 in [(196,101),(465,96)]:
    for sgn in sides:
        bm=bmesh.new()
        bmesh.ops.create_cone(bm,cap_ends=True,segments=40,radius1=35*U,radius2=35*U,depth=140*U)
        cutter=bpy.data.meshes.new("Gabarit");bm.to_mesh(cutter);bm.free()
        tool=bpy.data.objects.new('Alésage',cutter);sc.collection.objects.link(tool)
        tool.location=xyz((x0,sgn*y0,63))
        for name in ['Voilure','Poupe','Etrave']:
            o=parts[name];bpy.context.view_layer.objects.active=o
            mod=o.modifiers.new('Alésage','BOOLEAN');mod.operation='DIFFERENCE';mod.solver='FAST';mod.object=tool
            bpy.ops.object.modifier_apply(modifier=mod.name)
        bpy.data.objects.remove(tool,do_unlink=True)
anchor('Pilote',(269,0,66))
anchor('Regard',(279,0,98))
anchor('Reacteur_G',(562,-25,54))
anchor('Reacteur_D',(562,25,54))
anchor('Emetteur_G',(36,-40,44))
anchor('Emetteur_D',(36,40,44))
# Inspection Cycles. Les verres reçoivent une réflexion renforcée en bord de champ.
for mat,alpha in [(V,.15),(Q,.09)]:
    tree=mat.node_tree;fres=tree.nodes.new('ShaderNodeFresnel');fres.inputs[0].default_value=1.58
    a=tree.nodes.new('ShaderNodeMath');a.operation='MULTIPLY_ADD'
    a.inputs[1].default_value=.61;a.inputs[2].default_value=alpha
    tree.links.new(fres.outputs[0],a.inputs[0]);tree.links.new(a.outputs[0],tree.nodes.get('Principled BSDF').inputs['Alpha'])
sc.render.engine='CYCLES';sc.cycles.samples=32;sc.cycles.use_denoising=False;sc.cycles.max_bounces=3;sc.cycles.sample_clamp_indirect=1.5
sc.world=bpy.data.worlds.new('Studio');sc.world.use_nodes=True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.24,.215,.255,1)
sc.view_settings.exposure=-.87;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
sc.render.resolution_percentage=100
def softbox(name,p,w,h,e,tint):
    l=bpy.data.lights.new(name,'AREA');l.shape='RECTANGLE';l.size=w;l.size_y=h;l.energy=e;l.color=tint
    o=bpy.data.objects.new(name,l);sc.collection.objects.link(o);o.location=Vector(p)
    o.rotation_euler=(Vector((0,0,.98))-o.location).to_track_quat('-Z','Y').to_euler()
softbox('Façonnage',(-3,-4,7),7,4.2,740,(1,.933,.91))
softbox('Contre-jour',(2.4,4,5.7),6.2,.6,965,(.85,.89,1))
softbox('Flanc avant',(-6,2.4,3.8),4.6,1.3,438,(.87,.91,1))
softbox('Capot arrière',(6,-4,4),2.6,3,378,(1,.9,.95))
softbox('Rebond',(-.4,-5.7,.35),5.5,.51,93,(.95,.89,1))
softbox('Sol',(-1,-1,-5),6,4,238,(.93,.90,1))
c=bpy.data.cameras.new('Objectif AEGIS')
cam=bpy.data.objects.new('Cadre',c);sc.collection.objects.link(cam);sc.camera=cam
sc.render.film_transparent=True
sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA'
sc.use_nodes=True
tree=sc.node_tree;tree.nodes.clear()
rl=tree.nodes.new('CompositorNodeRLayers')
bg=tree.nodes.new('CompositorNodeAlphaOver');bg.inputs[1].default_value=(.016,.014,.030,1)
tree.links.new(rl.outputs['Image'],bg.inputs[2])
gl=tree.nodes.new('CompositorNodeGlare');gl.glare_type='FOG_GLOW';gl.quality='HIGH';gl.threshold=1.1;gl.size=7;gl.mix=-.21
# Filtrage bilatéral du bruit Cycles, en amont de la diffusion des hautes lumières.
clean=tree.nodes.new('CompositorNodeBilateralblur')
clean.sigma_space=1.35;clean.sigma_color=.108;clean.iterations=1
tree.links.new(bg.outputs[0],clean.inputs[0]);tree.links.new(bg.outputs[0],clean.inputs[1])
tree.links.new(clean.outputs[0],gl.inputs[0]);comp=tree.nodes.new('CompositorNodeComposite');tree.links.new(gl.outputs[0],comp.inputs[0])
c.type='ORTHO';c.ortho_scale=8.66
v=Vector((-8,-11,5.1));cam.location=Vector((0,0,.93))+v
cam.rotation_euler=(-v).to_track_quat('-Z','Y').to_euler()
sc.render.resolution_x=1800;sc.render.resolution_y=1000
sc.frame_start=1;sc.frame_end=145;sc.render.fps=24
for name,o in parts.items():
    if name.startswith('Rotor_'):
        sense=1 if name in ['Rotor_AV_G','Rotor_AR_D']else -1
        for f,angle in [(1,0),(145,sense*9*tau)]:
            o.rotation_euler.z=angle;o.keyframe_insert(data_path='rotation_euler',index=2,frame=f)
        for curve in o.animation_data.action.fcurves:
            for k in curve.keyframe_points:k.interpolation='LINEAR'
for f,angle in [(1,0),(51,.76),(92,.76),(145,0)]:
    o=parts['Verriere'];o.rotation_euler.y=angle;o.keyframe_insert(data_path='rotation_euler',index=1,frame=f)
for f,angle in [(1,.06),(38,.89),(84,-.74),(145,.06)]:
    o=parts['Sphere'];o.rotation_euler.z=angle;o.keyframe_insert(data_path='rotation_euler',index=2,frame=f)
sc.frame_set(1)
bpy.ops.object.select_all(action='DESELECT')
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=9.6
        area.spaces.active.region_3d.view_location=(0,0,.98)
        area.spaces.active.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
        area.spaces.active.shading.color_type='MATERIAL'
        area.spaces.active.shading.show_cavity=True
        area.spaces.active.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Shaheen-C.blend'),compress=True)
if 'draft' in sys.argv:sys.exit(0)

# Dérivé temps réel. Les pièces statiques ne requièrent qu'un appel par matériau.
for mat,a in [(V,.33),(Q,.18)]:
    tree=mat.node_tree
    inp=tree.nodes.get('Principled BSDF').inputs['Alpha']
    for link in list(inp.links):tree.links.remove(link)
    inp.default_value=a
    for node in list(tree.nodes):
        if node.type in ('MATH','FRESNEL'):tree.nodes.remove(node)
for name in ['Quille','Etrave','Baignoire','Arceau','Voilure','Turbines','Poupe','Couronne','Ancrages','Instruments']:
    parts[name].select_set(True)
bpy.context.view_layer.objects.active=parts['Quille']
bpy.ops.object.join()
parts['Quille'].name='Cellule';parts['Quille'].data.name='Cellule'
bpy.context.view_layer.update()

# Occlusion de contact échantillonnée dans Blender, partagée par les rendus mobiles.
from mathutils.bvhtree import BVHTree
objects=[o for o in sc.objects if o.type=='MESH' and o.name != 'Dome']
points=[];faces=[]
for o in objects:
    first=len(points);points.extend(o.matrix_world@v.co for v in o.data.vertices)
    faces.extend([tuple(first+i for i in p.vertices)for p in o.data.polygons if o.data.materials[p.material_index] not in (V,Q)])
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
def mobile_bytes(glb):
    # La grille de 1/8192 m ramène l'erreur par axe sous 0,062 mm.
    # Les pistes, les indices et les UV ne changent pas.
    import struct,json
    precision,n_precision=8192,2048
    raw=bytearray(glb.read_bytes())
    chunk=struct.unpack_from('<I',raw,12)[0]
    doc=json.loads(raw[20:20+chunk])
    buf=memoryview(raw)[28+chunk:]
    seen=set()
    for mesh in doc['meshes']:
        for p in mesh['primitives']:
            for key,scale in [('POSITION',precision),('NORMAL',n_precision)]:
                idx=p['attributes'][key]
                if idx in seen:continue
                seen.add(idx)
                a=doc['accessors'][idx]
                b=doc['bufferViews'][a['bufferView']]
                assert a['componentType']==5126 and a['type']=='VEC3' and b.get('byteStride',12)==12
                start=b.get('byteOffset',0)+a.get('byteOffset',0)
                data=buf[start:start+a['count']*12].cast('f')
                for i,v in enumerate(data):
                    data[i]=round(v*scale)/scale
                for field in ('min','max'):
                    if field in a:a[field]=[round(v*scale)/scale for v in a[field]]
    desc=json.dumps(doc,ensure_ascii=False,separators=(',',':')).encode()
    desc+=b' '*(-len(desc)%4)
    return struct.pack('<4sIII4s',b'glTF',2,len(desc)+len(buf)+28,len(desc),b'JSON')+desc+struct.pack('<I4s',len(buf),b'BIN\0')+buf

# Export autonome et version compressée du jeu.
def export(name,objects):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:o.select_set(True)
    glb=out/(name+'.glb')
    def write_model(path):
        bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_vertex_color='ACTIVE',use_selection=True,export_yup=True,export_texcoords=True,export_animations=True,export_animation_mode='ACTIVE_ACTIONS',export_anim_slide_to_zero=True,export_force_sampling=True,export_cameras=False,export_lights=False)
    write_model(glb)
    # Les écrans WebGL sont dessinés en direct. Éviter un double décodage au démarrage.
    for name in screens:
        mat=parts[name].data.materials[0]
        for link in list(mat.node_tree.links):
            if link.from_node.type=='TEX_IMAGE':mat.node_tree.links.remove(link)
    web=out/'shaheen-c-runtime.glb'
    write_model(web)
    (out/'Shaheen-C.glb.gz').write_bytes(gzip.compress(mobile_bytes(web),compresslevel=8,mtime=0))
    web.unlink()

export('Shaheen-C',[o for o in sc.objects if o.type in ('MESH','EMPTY')])
