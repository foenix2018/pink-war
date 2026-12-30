"""Niveau 15 : le tilleul nu de l'entrée et la pierre sans nom aux quatre entailles.
   python tilleul.py  ->  dist/assets/m15/tilleul-pierre.glb  (matières posées par dist/m15-tilleul.js)"""
import bpy, numpy as np, pathlib, math
from mathutils import Vector, noise
OUT=pathlib.Path(__file__).resolve().parents[3]/'dist/assets/m15/tilleul-pierre.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)
rg=np.random.default_rng(16112189)
def maille(nom,V,F,UV):
    me=bpy.data.meshes.new(nom);me.from_pydata(V,[],F);uv=me.uv_layers.new()
    for l in me.loops: uv.data[l.index].uv=UV[l.vertex_index]
    m=bpy.data.materials.new(nom);me.materials.append(m)
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(nom,me);bpy.context.collection.objects.link(o);return o
# ---- le tilleul : tubes continus, chaque branche naît dans l'axe de la précédente
V,F,UV=[],[],[]
def tube(P,R,n):
    base=len(V);t=(P[1]-P[0]).normalized();u=t.orthogonal().normalized();L=0
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();u=(u-t*u.dot(t)).normalized();v=t.cross(u)
        if i:L+=(p-P[i-1]).length
        for s in range(n+1):
            a=s/n*math.tau;k=1+(.10*math.sin(3*a+1.1)+.06*math.sin(5*a))*(1 if n>8 else 0)
            if n>8:k+=.42*math.exp(-p.z/.28)*(.55+.45*math.sin(5*a+.6))   # empattement des racines
            V.append(p+(u*math.cos(a)+v*math.sin(a))*R[i]*k);UV.append((s/n*max(1,round(R[0]*math.tau/.55)),L/.9))
    for i in range(len(P)-1):
        for s in range(n):
            a=base+i*(n+1)+s;F.append((a,a+1,a+n+2,a+n+1))
def branche(p,d,L,r,niv):
    m=(9,6,4,3)[niv];P=[p];D=[d]
    for i in range(m):
        d=(d+Vector(rg.normal(0,(.05,.13,.18,.2)[niv],3))+Vector((0,0,(.02,.05,.07,.05)[niv]))).normalized();P.append(P[-1]+d*L/m);D.append(d)
    fin=(.30,.22,.25,.4)[niv];R=[r*(1-(1-fin)*(i/m)**.9) for i in range(m+1)];tube(P,R,(14,7,5,3)[niv])
    if niv==3:return
    n=(11,7,5)[niv]
    for i in range(n):
        t=(.30 if niv==0 else .22)+(.70 if niv==0 else .74)*(i+rg.random()*.7)/n;x=min(t,.99)*m;j=int(x);q=P[j].lerp(P[j+1],x-j);a=i*2.4+rg.uniform(-.4,.4);u=D[j].orthogonal().normalized();w=D[j].cross(u)
        e=math.radians(rg.uniform(38,62) if niv==0 else rg.uniform(28,52));o=u*math.cos(a)+w*math.sin(a)
        branche(q,(D[j]*math.cos(e)+o*math.sin(e)).normalized(),L*(rg.uniform(.42,.58)*(1.15-.55*t) if niv==0 else rg.uniform(.42,.62)),R[j]*rg.uniform(.42,.58),niv+1)
branche(Vector((0,0,-.12)),Vector((.03,.02,1)).normalized(),7.4,.23,0)
arbre=maille('ecorce',V,F,UV)
# ---- la pierre : dalle brute, à peine équarrie, quatre entailles gravées à la main
bpy.ops.mesh.primitive_cube_add(size=1);p=bpy.context.object;p.name='pierre';me=p.data
for v in me.vertices:v.co=Vector((v.co.x*.62,v.co.y*.17,v.co.z*1.0+.32))
for t,l in (('SUBSURF',7),):
    m=p.modifiers.new('s',t);m.subdivision_type='SIMPLE';m.levels=l
bpy.ops.object.modifier_apply(modifier='s')
E=[(-.135,.50,.70,.05),(-.048,.49,.715,-.03),(.045,.505,.70,.02),(.128,.50,.69,-.05)]
for v in me.vertices:
    x,y,z=v.co;h=(z+.18)/1.0
    k=1-.10*h-.10*max(0,h-.72)**1.4*4*abs(x/.31)      # se resserre, épaules usées
    q=Vector((x*k,y*(1-.18*h),z));q.z-=.13*max(0,abs(x)/.31-.45)**2*max(0,(h-.6)/.4)
    n=noise.fractal(q*3.1,1.0,2.1,4)*.020+noise.fractal(q*14,1.0,2.1,3)*.0042
    # arêtes vives rabattues
    c=max(0,abs(x)/.31-.90)/.10;s=max(0,abs(y)/.085-.86)/.14;q.x*=1-.035*s*(abs(x)/.31>.86);q.y*=1-.20*c
    d=Vector((x/.31,y/.085,0));d=d.normalized() if d.length else Vector((0,0,1));q+=d*n
    if y<-.084:
        for (cx,z0,z1,inc) in E:
            u=x-cx-inc*(z-(z0+z1)/2)+.0025*math.sin(z*70+cx*40);g=min(1,max(0,(z-z0)/.02))*min(1,max(0,(z1-z)/.045))
            q.y+=.020*g*max(0,1-abs(u)/.0125)
    v.co=q
dec=p.modifiers.new('d','DECIMATE');dec.ratio=.028;bpy.ops.object.modifier_apply(modifier='d')
uv=me.uv_layers[0] if me.uv_layers else me.uv_layers.new()
for f in me.polygons:
    a=max(range(3),key=lambda i:abs(f.normal[i]));f.use_smooth=True
    for l in f.loop_indices:
        c=me.vertices[me.loops[l].vertex_index].co;uv.data[l].uv=[(c.y,c.z),(c.x,c.z),(c.x,c.y)][a]
me.materials.clear();me.materials.append(bpy.data.materials.new('pierre'))
p.location=(1.45,-.95,0);p.rotation_euler=(math.radians(-5),math.radians(2.5),math.radians(-9))
for o in bpy.data.objects:print(o.name,sum(len(f.vertices)-2 for f in o.data.polygons),len(o.data.vertices))
bpy.ops.export_scene.gltf(filepath=str(OUT),export_format='GLB',export_yup=True,export_materials='EXPORT',export_animations=False)
print(OUT.stat().st_size)
