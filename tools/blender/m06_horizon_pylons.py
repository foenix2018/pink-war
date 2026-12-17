"""Model two levels of detail of a lattice tower, with a precise decorative wire rig."""
import bpy,json,sys,math
from pathlib import Path
from mathutils import Vector
from collections import defaultdict
dest=Path(sys.argv[sys.argv.index('--')+1]);L=json.loads(Path(__file__).with_name('m06_pylon_layout.json').read_text())
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
mats={}
for k,c in {'steel':(.44,.49,.52),'graphite':(.21,.23,.24),'plate':(.36,.43,.45),'oxidised':(.35,.25,.16)}.items():
    m=bpy.data.materials.new(k);m.diffuse_color=(*c,1);m.use_nodes=True;m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=m.diffuse_color;mats[k]=m
def build(key,detail):
    chunks=defaultdict(list)
    def rod(mat,a,b,w,n=4):
        def B(p):return Vector((p[0],-p[2],p[1]))
        a,b=B(a),B(b);q=Vector((0,0,1)).rotation_difference((b-a).normalized())
        pts=[v+q@Vector((w*math.cos(2*math.pi*i/n+math.pi/4),w*math.sin(2*math.pi*i/n+math.pi/4),0)) for v in (a,b) for i in range(n)]
        faces=[tuple(range(n-1,-1,-1)),tuple(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        chunks[mat].append((pts,faces))
    rows=[(0,4.2),(8.2,3.54),(16.4,2.95),(24.8,2.24),(32.4,1.76),(41.2,1.21),(48.25,.84),(51.6,.59)]
    def pt(k,a,b):return (a*rows[k][1],rows[k][0],b*rows[k][1])
    corners=[(-1,-1),(-1,1),(1,1),(1,-1)]
    for i in range(len(rows)-1):
        for j,(a,b) in enumerate(corners):
            c,d=corners[(j+1)%4]
            rod('steel',pt(i,a,b),pt(i+1,a,b),.255-(i*.011))
            if i>0:rod('plate',pt(i,a,b),pt(i,c,d),.118)
            rod('graphite',pt(i,a,b),pt(i+1,c,d),.123-(i*.004))
            if detail or i%2==0:rod('steel',pt(i,c,d),pt(i+1,a,b),.098-(i*.002))
    for a,b in corners:rod('plate',(a*4.2,-.18,b*4.2),(a*4.2,.37,b*4.2),.53)
    for h,z0,z1 in [(42.4,-10.65,10.65),(48.65,-6.89,6.89)]:
        for xx in [-.73,.73]:
            rod('steel',(xx,h,z0),(xx,h,z1),.18)
            for s in [-1,1]:
                rod('graphite',(xx*.89,h-3.05,s*1.52),(xx,h,s*(z1-.35)),.112)
                rod('plate',(xx*.68,h+1.93,s*.61),(xx,h,s*(z1-.26)),.103)
        for k in range(7):
            z=z0+(z1-z0)*k/6;rod('graphite',(-.74,h,z),(.74,h,z),.107)
        if detail:
            for k in range(6):
                a=z0+(z1-z0)*k/6;b=z0+(z1-z0)*(k+1)/6;rod('plate',(-.74,h,a),(.74,h,b),.073)
    for h,z in L['lugs']:
        top=42.4 if h<43 else 48.65
        rod('graphite',(-.74,top,z),(.74,top,z),.18)
        rod('graphite',(0,h-.134,z),(0,top+.12,z),.087,6)
        for i in range(5 if detail else 3):
            y=h+.35+(top-h-.6)*(i+.5)/(5 if detail else 3)
            rod('oxidised',(0,y-.084,z),(0,y+.082,z),.286 if detail else .24,7 if detail else 5)
        rod('steel',(-.31,h,z),(.31,h,z),.164,6)
    if detail:
        for k in range(13):
            y=3+2.25*k
            for x in [-.43,.43]:rod('steel',(x,y,.30),(x,y+2.25,.30),.053)
            rod('plate',(-.45,y,.30),(.45,y,.30),.07)
    verts=[];faces=[];slots=[]
    for mat,bits in chunks.items():
        for vv,ff in bits:
            i=len(verts);verts.extend(vv);faces.extend(tuple(i+j for j in f) for f in ff);slots.extend([mat]*len(ff))
    m=bpy.data.meshes.new(key);m.from_pydata(verts,[],faces);m.update()
    o=bpy.data.objects.new(key,m);bpy.context.collection.objects.link(o)
    roles=list(dict.fromkeys(slots))
    for k in roles:m.materials.append(mats[k])
    for face,k in zip(m.polygons,slots):face.material_index=roles.index(k)
    o['Lugs']=str(L['lugs'])
build('Pylone Proche',True);build('Pylone Lointain',False)
bpy.ops.wm.save_as_mainfile(filepath=str(dest.with_suffix('.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_animations=False,export_extras=True)
