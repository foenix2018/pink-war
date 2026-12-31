"""Interlude II · Vesper. Centimètres, Y vers le nord, Z haut.
blender -b -t 2 -P tools/build-vesper-i2.py -- /tmp/vesper
Copier vesper.glb.gz dans dist/assets/vesper-i2.
"""
import bpy,bmesh,sys,gzip
from math import sin,cos,pi,tau
from mathutils import Vector
from collections import defaultdict
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
U=.01
def xyz(p):return Vector(p)*U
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
pool=defaultdict(lambda:[[],[]])
unit='Cellule'
piv={}
def part(name,p=(0,0,0)):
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
import random
rng=random.Random(12)
D,G,A,S,W,B,O,Y,R,C,K,H,L,E=[finish(*c)for c in [
 ('Caoutchouc','18222a'),('Peinture graphite','354149'),('Fonte','62727c'),('Zinc','a2adae'),
 ('Émail','ccd0c4'),('Vert de gris','34777b'),('Vermillon','bc4f29'),('Balisage','ffae42'),
 ('Reliure','853c28'),('Cuir','925939'),('Papier','eddbb7'),('Opale','b7eeff',.1,.2,2),
 ('Sodium','ffaf52',.1,.2,2),('Arrêt','ff3721',.1,.2,2)]]
sides=(-1,1)
def strip(m,x,y,z,w,d,h):pad(m,x,y,z,w,d,h,0,0)
def fascia(m,x,y,z,w,h,d,c=4,b=0):side(m,y-d/2,y+d/2,cut(x,z,w,h,c),b)
def slat(m,p,q,w,y,d):
    a=Vector(p);v=Vector(q)-a;n=v.orthogonal().normalized()*w/2
    side(m,y-d/2,y+d/2,[a+n,a+v+n,a+v-n,a-n],0)

# Travées, quais et couvertures.
part('Dalle')
strip(A,0,0,-5,300,300,10)
for j in sides:
    strip(G,149*j,0,.1,1.3,300,.2)
    strip(G,0,149*j,.12,298,1.3,.24)
part('Bande')
for s in sides:
    strip(Y,s*14,0,.24,2.4,300,.35)
for y in range(-130,150,50):
    plate(Y,.16,.48,[(-9,y-14),(9,y-2),(9,y+10),(-9,y-2)],0)
part('Rail')
strip(G,0,0,-9,300,300,14)
for y in range(-125,150,50):strip(D,0,y,-1.2,230,25,2)
for s in sides:
    strip(A,76*s,0,-1.3,16,300,2)
    strip(S,76*s,0,-.35,7,300,1)
    strip(A,134*s,0,-.93,32,300,2)
    strip(Y,146*s,0,.3,6,300,.3)
part('Cloison')
strip(G,0,20,350,300,40,700)
for z,c in [(124,B),(344,A),(564,G)]:
    fascia(c,0,4,z,294,216,10,9)
    strip(D,0,-1,z-78,260,1,2)
    for x in [-111,111]:strip(S,x,-1,z-88,17,1,3)
for z in [19,231,468]:
    strip(D,0,0,z,300,9,24)
    strip(A,0,-4,z+5,300,4,5)
for x in sides:strip(G,145*x,0,345,10,10,690)
part('Verriere')
strip(G,0,30,356,300,55,720)
for z in (123,402,617):
    fascia(B if z==123 else A,0,0,z,295,226 if z==123 else 194,8,6)
    if z==123:continue
    for x in (-108,-36,36,108):
        strip(D,x,-5,z,70,6,177)
        for h in (-41,41):
            strip(H if rng.random()<.54 else G,x,-8,z+h,62,3,77)
    for h in [-95,95]:strip(S,0,-8,z+h,300,12,6)
strip(D,0,0,261,300,13,65)
strip(G,0,-6,16,300,11,30)
part('Pilier')
side(G,-46,46,[(-47,0),(47,0),(30,115),(23,510),(66,668),(-66,668),(-23,510),(-30,115)],2)
for s in sides:
    strip(A,0,47*s,338,62,5,654)
    strip(B,0,50*s,332,42,2,655)
    strip(Y,0,51*s,126,56,2,15)
for z in [19,167,420,610]:pad(G,0,0,z,84,108,18,8,1)
part('Nef')
strip(D,0,0,684,900,896,26)
for x in [-424,-244,-64,116,296]:
    strip(G,x,0,661,23,900,27)
    strip(A,x,0,649,37,900,5)
for s in sides:
    strip(A,0,s*433,620,900,14,34)
    strip(D,0,s*433,602,900,26,6)
for x in [-294,298]:
    strip(G,x,0,644,90,900,13)
    for j in range(3):strip(A,x+(j-1)*25,0,636,18,900,4)
part('Ferme')
for z in (548,649):
    strip(A,0,0,z,900,24,8)
    strip(G,0,0,z-7,896,10,12)
for i in range(-4,4):
    a=112.5*i
    slat(A,(a,554 if i%2 else 645),(a+112.5,645 if i%2 else 554),9,0,10)
part('Reglette')
for s in sides:strip(A,s*92,0,54,2,2,108)
fascia(D,0,0,0,259,20,44,7)
strip(A,0,0,-9,244,42,4)
for s in sides:strip(H,0,8*s,-12,224,9,3)
for x in [-88,88]:strip(G,x,0,-11,5,42,7)
part('Cloche')
shaft(G,(0,0,12),(0,0,144),3,6)
lathe(G,(0,0,0),2,[(-4,40),(0,41),(17,19),(30,14),(33,10)],12)
lathe(S,(0,0,0),2,[(-6,39),(-4,42),(0,42)],12)
dial(L,(0,0,-7),2,36,4,12)
part('Portique')
for s in sides:
    x=136*s
    fascia(G,x,0,154,26,308,34,8,1)
    strip(Y,x,-18,132,5,2,203)
    for z in [29,253]:strip(S,x,0,z,29,39,14)
    slat(A,(85*s,299),(137*s,244),16,-5,18)
fascia(G,0,0,314,300,52,43,9,1)
strip(H,0,-9,286,154,12,4)
part('Porte')
fascia(A,0,0,146,126,290,13,5)
fascia(G,0,-7,197,108,134,3,14)
fascia(D,0,-9,215,91,67,3,9)
for h in range(18,115,16):strip(G,0,-7,h,102,4,6)
strip(Y,0,-10,128,121,3,9)
part('Enseigne')
fascia(G,0,0,0,339,78,23,5)
for s in sides:
    strip(A,124*s,0,82,5,5,112)
    strip(S,0,0,s*38,326,23,3)
    strip(L,s*161,-12,0,3,3,56)

# Fret scellé, parois nervurées et fermoirs.
for name,base in [('Fret',B),('Express',O)]:
    part(name)
    pad(G,0,0,131,294,294,259,7,0)
    for s in sides:
        fascia(base,0,146*s,131,279,227,6,12)
        strip(base,146*s,0,131,6,280,227)
        for x in [-108,-72,-36,0,36,72,108]:
            strip(G,x,149*s,133,9,1.6,198)
            strip(G,149*s,x,133,1.6,9,198)
        for x in [-98,98]:
            strip(S,x,149*s,115,5,2,92)
            strip(D,x,149*s,97,14,2,17)
        strip(K,40,149.5*s,177,49,1,32)
        strip(D,39,150*s,177,32,1,11)
        strip(Y,149.5*s,54,176,1,84,17)
    for z in [12,250]:pad(A,0,0,z,300,300,15,7,0)
part('Fourgon')
loft(B,[[(x,y,z)for x,z in cut(0,191,255,288,39)]for y in [-251,-230,230,251]],3)
for s in sides:
    strip(G,0,0,67,255,502,31)
    for y in [-166,166]:dial(D,(100*s,y,44),0,44,40,12,4)
    for y in [-155,0,155]:
        strip(D,127*s,y,219,5,134,106)
        strip(A,130*s,y,221,2,124,91)
        strip(L,131*s,y,249,2,112,12)
    strip(Y,128*s,0,136,3,455,17)
    fascia(D,0,251*s,226,217,101,12,16,1)
    for x in [-50,50]:
        fascia(G,x,258*s,227,91,76,3,8)
        fascia(H,x,259*s,120,57,14,12,4)
    fascia(A,0,255*s,75,210,47,19,7)
    for y in [-198,-74,74,198]:strip(A,0,y,333,200,9,12)
# Écluse de tri. Les colis passent au travers du lecteur optique.
part('Trieuse')
pad(G,0,0,54,299,296,106,11,0)
for y in [-138,138]:
    fascia(B,0,y,57,295,75,18,8)
    strip(S,0,y,107,300,17,12)
    for x in [-93,93]:
        strip(D,x,y*1.07,58,66,2,43)
        for z in [46,59,72]:strip(A,x,y*1.08,z,58,2,4)
for x in range(-130,145,35):
    shaft(A,(x,-128,100),(x,128,100),13,6)
for s in sides:
    y=126*s
    fascia(O,0,y,176,112,148,34,10,1)
    strip(G,0,146*s,175,76,6,104)
    for z in range(150,211,20):strip(H,0,150*s,z,40,1,7)
fascia(G,0,0,247,108,31,294,6)
strip(H,-13,0,230,38,235,5)
part('Pli')
pad(C,0,0,22,78,59,44,3,1)
strip(K,0,0,44,14,57,1)
strip(K,22,9,44,20,20,1)
strip(K,0,-29,22,14,1,44)
part('Moteur')
strip(G,0,6,168,300,282,336)
fascia(B,0,-133,154,283,278,15,32)
for r,m,y in [(118,D,-134),(106,A,-139),(94,G,-142),(83,D,-143)]:
    dial(m,(0,y,151),1,r,9,18,2)
for i in range(9):
    a=tau*i/9
    side(A,-148,-146,[(r*cos(a+t),151+r*sin(a+t)) for r,t in [(15,0),(78,.17),(78,.56),(55,.57),(18,.19)]],0)
dial(S,(0,-147,151),1,26,6,12)
for x in [-122,122]:
    for z in [49,256]:strip(Y,x,-145,z,12,5,39)
part('Fluide')
for x,r,m in [(-90,32,A),(-11,38,B),(64,22,O),(118,16,A)]:
    shaft(m,(x,-150,0),(x,150,0),r,10)
    for y in [-124,124]:
        dial(G,(x,y,0),1,r+5,18,10,1)
        strip(Y,x,y,-r-6,21,6,3)
strip(G,0,-104,-43,290,15,14)
part('Retour')
strip(D,0,0,200,300,300,162)
for y in [-139,139]:
    fascia(O,0,y,148,300,67,22,8)
    for x in range(-110,130,38):
        slat(Y,(x,125),(x+18,158),15,y*1.074,1)
for x in [-116,-58,0,58,116]:strip(A,x,0,116,29,270,8)
for x in [-127,127]:
    strip(G,x,0,137,45,295,35)
    strip(L,x,0,118,9,254,5)

# Rayons d'archives double face et casiers de la voie de service.
part('Archives')
strip(D,0,0,207,298,252,414)
for s in sides:
    for x in [-145,0,145]:strip(B,x,138*s,209,9,23,414)
    for i in range(6):
        z=i*65+15
        strip(C,0,138*s,z,290,22,7)
        for j in range(6):
            x=-117+j*47
            strip(rng.choice([C,A,W,R,G]),x,s*137,z+31,42,18,rng.randrange(46,57))
            strip(K,x,s*147,z+32,23,2,10)
            strip(D,x,s*147,z+20,14,2,4)
    for x in [-108,108]:strip(A,s*149,x,210,2,15,390)
    strip(Y,s*149,0,189,2,249,21)
    strip(S,s*149,0,203,2,249,3)
pad(G,0,0,410,300,300,20,4,0)
pad(B,0,0,9,300,300,18,5,0)
part('Consigne')
pad(G,0,0,165,298,286,330,4,0)
for s in sides:
    for x in [-110,-37,37,110]:
        for z in (83,241):
            fascia(B if x<0 else A,x,145*s,z,70,152,5,4)
            strip(D,x+19,148*s,z,14,4,30)
            strip(Y,x+19,150*s,z+8,10,1,4)
            for h in [37,45,53]:strip(G,x,149*s,z+h,47,1,4)
    strip(O,s*149,0,163,2,282,21)
    strip(W,s*149,0,182,2,282,5)
part('Garde')
for x in [-395,-158,158,395]:
    strip(B,x,0,180,17,23,360)
    strip(A,x,-12,180,4,2,350)
for x in [-278,278]:
    fascia(G,x,0,49,221,98,19,3)
    strip(A,x,0,101,227,26,8)
    for z in [267,282,300]:strip(A,x,0,z,225,12,7)
    for i in [-1,0,1]:strip(S,x+i*60,0,186,3,4,161)
strip(G,0,0,332,800,37,54)
strip(L,0,0,302,221,18,7)
part('Bureau')
pad(C,0,0,92,285,76,8,7,1)
for x in [-108,108]:
    pad(B,x,0,44,54,65,88,4,1)
    for z in [18,44,70]:
        fascia(G,x,-33,z,46,22,4,2)
        strip(S,x,-36,z+3,23,6,4)
    for z in [97,102,107]:pad(K,x+12,-11,z,26,27,4,1,0)
for x in [-20,20]:
    pad(R,x,0,97,40,49,3,1,0)
    pad(K,x,0,99,37,46,2,1,0)
    for y in range(-15,19,5):strip(C,x,y,100,23,.5,.5)
dial(G,(57,0,99),2,8,5)
lathe(C,(57,0,100),2,[(1,6),(5,3),(10,4),(12,6),(15,5),(18,2)],12)
dial(G,(-86,0,98),2,14,5,16)
rod(S,[(-86,0,97),(-95,8,132),(-79,7,153),(-69,5,153)],1.8)
lathe(B,(-69,5,144),2,[(0,17),(5,16),(15,7),(15,2)],12)
dial(L,(-69,5,143),2,15,2,12)
part('Borne')
pad(G,0,0,6,84,76,12,9,1)
loft(B,[[(x,y,z)for x,y in cut(0,0,w,d,7)]for z,w,d in [(10,70,64),(28,54,46),(83,54,46),(93,79,67)]],1)
fascia(D,0,-23,54,36,43,4,5)
for z in [44,52,60,68]:strip(A,0,-25,z,26,2,4)
pad(A,0,0,96,82,74,9,6,1)
for x in [-29,29]:strip(G,x,-3,111,6,9,39)
fascia(G,0,-2,121,68,38,8,4,1)
for x in range(-22,25,8):strip(G,x,-21,101,6,13,3)
# Transformateur de la galerie basse et verrière centrale du quai.
part('Relais')
pad(G,0,0,163,299,295,326,6,0)
for s in sides:
    fascia(A,0,145*s,164,293,309,6,11)
    for x in [-67,67]:
        fascia(G,x,148*s,168,113,265,3,7)
        for z in range(63,131,12):strip(A,x,150*s,z,85,1,6)
        strip(O,x,150*s,210,97,1,42)
        strip(K,x,150*s,232,55,1,9)
        for j in [-1,0,1]:strip(L if j else D,x+j*18,150*s,167,10,1,6)
    strip(Y,149*s,0,197,1,264,16)
    strip(G,149*s,0,211,1,264,6)
part('Lanterneau')
for s in sides:
    strip(G,s*266,0,680,367,900,23)
    strip(S,s*82,0,673,10,900,64)
    for x in [133,252,385]:strip(A,x*s,0,646,12,900,23)
    strip(H,96*s,0,649,9,888,3)
for y in [-410,-205,0,205,410]:
    strip(A,0,y,681,174,11,15)
part('Pont')
for z in [245,300]:strip(A,0,0,z,300,14,9)
for d in [-124,-62,0,62,124]:slat(G,(d-18,245),(d+18,302),8,0,8)
strip(G,0,0,260,300,42,18)
strip(O,0,-22,260,299,1,10)
part('Descente')
for x in [-90,90]:strip(A,x,0,0,2,2,100)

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
from mathutils.bvhtree import BVHTree
# AO locale dans les couleurs des sommets. UV en mètres, décalage de 32 pour les diffuseurs.
rays=[]
for j in range(14):
    a=j*2.399963;z=((j+.5)/14)**.5;r=(1-z*z)**.5
    rays.append(Vector((r*cos(a),r*sin(a),z)))
bpy.ops.object.select_all(action='DESELECT')
for i,(name,o) in enumerate(parts.items()):
    d=o.data;tree=BVHTree.FromPolygons([v.co for v in d.vertices],[f.vertices[:] for f in d.polygons])
    d.uv_layers.new(name='Surface')
    rgb=d.color_attributes.new(name='Albedo',type='BYTE_COLOR',domain='CORNER')
    d.color_attributes.active_color=rgb
    uv=d.uv_layers.active
    oc=[]
    for v in d.vertices:
        p=v.co;n=v.normal.normalized();q=n.to_track_quat('Z','Y')
        org=p+n*.004;total=0
        for direction in rays:
            distance=tree.ray_cast(org,q@direction,.86)[3]
            if distance!=None:total+=1-distance/.86
        oc.append((1-.92*total/len(rays))**2)
    for f in d.polygons:
        m=d.materials[f.material_index]
        glow=m in (L,H,E)
        a=max(range(3),key=lambda k:abs(f.normal[k]))
        for li in f.loop_indices:
            j=d.loops[li].vertex_index;p=d.vertices[j].co
            uv.data[li].uv=(p[1 if a==0 else 0]+(32 if glow else 0),p[1 if a==2 else 2])
            rgb.data[li].color=(*[c*(1 if glow else oc[j]) for c in m.diffuse_color[:3]],1)
    d.materials.clear()
    o.location=((i%5)*10,(i//5)*10,0)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Vesper.blend'),compress=True)
for o in parts.values():o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=str(out/'vesper.glb'),export_format='GLB',export_materials='NONE',export_vertex_color='ACTIVE',export_yup=True)
(out/'vesper.glb.gz').write_bytes(gzip.compress((out/'vesper.glb').read_bytes(),mtime=0))
