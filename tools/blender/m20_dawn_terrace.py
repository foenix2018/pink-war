"""Original lightweight Blender models for the rest spots on the dawn terrace."""
from pathlib import Path
import sys
import bpy, bmesh
sys.path.insert(0,str(Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset

OUT=Path(__file__).resolve().parents[2]/'dist/assets/m20'
OUT.mkdir(parents=True,exist_ok=True)
PALETTE={'dark':(.22,.25,.29),'steel':(.53,.58,.59),'tan':(.61,.47,.30),'paper':(.85,.84,.77),'slate':(.35,.42,.46),'screen':(.39,.66,.65)}
def save(a, name, limits):
    objs=[]
    for (mat,edge),bm in a.parts.items():
        if edge:
            bmesh.ops.bevel(bm,geom=list(bm.edges),offset=.009,segments=1,clamp_overlap=True,affect='EDGES')
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
        uv=me.uv_layers.new()
        for face in me.polygons:
            axis=max(range(3),key=lambda j:abs(face.normal[j]))
            for j in face.loop_indices:
                p=me.vertices[me.loops[j].vertex_index].co
                uv.data[j].uv=([p[1],p[0],p[0]][axis]*.82,[p[2],p[2],p[1]][axis]*.82)
        m=bpy.data.materials.get(mat) or bpy.data.materials.new(mat)
        m.diffuse_color=(*PALETTE[mat],1);me.materials.append(m)
        o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objs.append(o)
        for v in me.vertices:
            x,z,y=v.co
            assert abs(x)<=limits[0] and 0<=y<=limits[1] and abs(z)<=limits[2],(name,tuple(v.co))
    print(name,export_pwm(objs,OUT/(name+'.pwm.gz'),{m:{'alpha':1} for m in PALETTE},'m20_dawn_terrace.py'))




a=Asset('Aube / banc de terrasse')
for u in [-.79,.79]:
    a.box('slate',(u,.205,0),(.28,.39,.61))
    a.box('dark',(u,.052,0),(.38,.09,.66))
a.box('steel',(0,.419,0),(2.20,.095,.566))
for n in [-.206,-.103,0,.103,.206]:
    a.box('tan',(0,.485,n),(2.19,.066,.094))
for u in [-.85,.85]:
    a.box('steel',(u,.624,-.247),(.061,.34,.064))
for y in [.70,.804]:
    a.box('tan',(0,y,-.247),(2.13,.089,.073))
a.bevel=False
for u in [-1.025,1.025]:
    a.box('steel',(u,.512,-.12),(.068,.025,.142))
save(a,'aube-banc',(1.112,.87,.345))

a=Asset('Aube / bac minéral des herbes')
a.box('dark',(0,.10,0),(2.73,.19,.732))
for z in [-.325,.325]:
    for j in range(5):
        x=-1.074+j*.537
        a.box('slate' if j%3!=1 else 'tan',(x,.237,z),(.527,.28,.13))
    a.box('steel',(0,.388,z),(2.74,.092,.146))
for u in [-1.315,1.315]:
    a.box('slate',(u,.236,0),(.13,.28,.57))
    a.box('steel',(u,.388,0),(.14,.093,.533))
a.bevel=False
a.box('dark',(0,.328,0),(2.48,.082,.518))
for x,y,z in [(-1.04,.385,.134),(-.38,.390,-.138),(.047,.399,.108),(.741,.39,-.06),(1.01,.385,.121)]:
    a.box('paper',(x,y,z),(.10,.059,.073))
save(a,'aube-bac',(1.39,.44,.402))
