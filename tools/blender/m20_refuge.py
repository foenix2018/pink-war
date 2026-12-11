"""Original lightweight Blender models for the last AEGIS outpost."""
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
    print(name,export_pwm(objs,OUT/(name+'.pwm.gz'),{m:{'alpha':1} for m in PALETTE},'m20_refuge.py'))


a=Asset('AEGIS / bureau radio de relève')
for x in [-.73,.73]:
    for z in [-.30,.30]: a.box('steel',(x,.41,z),(.054,.81,.053))
    a.box('dark',(x,.21,0),(.055,.058,.64))
a.box('tan',(0,.82,0),(1.60,.07,.80))
a.box('dark',(-.34,.961,-.115),(.68,.211,.45))
a.box('slate',(-.34,.964,.117),(.65,.179,.036))
a.box('dark',(-.47,.964,.145),(.29,.103,.015))
a.bevel=False
a.box('screen',(-.47,.968,.155),(.25,.071,.009))
for i in range(7): a.box('steel',(-.395+i*.033,.962,.161),(.012,.036,.007))
for x in [-.104,.073]:
    a.cyl('steel',(x,.956,.15),.041,.039,seg=10,axis='z')
    a.cyl('dark',(x,.956,.172),.028,.017,seg=10,axis='z')
a.pipe('dark',[(-.67,.96,-.24),(-.74,.94,-.29),(-.752,.83,-.35),(-.77,.27,-.37)],.014,bend=.04,seg=6)
a.pipe('dark',[(.25,.84,-.19),(.23,1.10,-.18),(.20,1.20,-.06)],.014,bend=.045,seg=7)
a.cyl('dark',(.20,1.2,-.038),.035,.10,seg=10,axis='z')
a.bevel=True
a.box('slate',(.25,.862,-.18),(.244,.027,.169))
a.box('slate',(.43,.861,.155),(.49,.026,.316))
a.box('paper',(.43,.88,.155),(.461,.015,.29))
a.bevel=False
for i in range(5): a.box('slate',(.375,.89,.075+i*.033),(.30-i*.036,.002,.006))
a.box('tan',(.66,.895,.206),(.017,.017,.19))
a.bevel=True
save(a,'refuge-radio',(.81,1.245,.405))

a=Asset('AEGIS / chaise opérateur')
a.bevel=False
for x in [-.19,.19]:
    for z in [-.172,.18]:
        a.pipe('steel',[(x*1.1,.015,z*1.2),(x,.42,z)],.024,bend=.03,seg=7)
    a.pipe('steel',[(x,.46,.18),(x,.80,.211),(x,.91,.20)],.025,bend=.035,seg=7)
a.bevel=True
a.box('dark',(0,.46,0),(.452,.086,.455))
a.box('slate',(0,.78,.203),(.43,.236,.065))
save(a,'refuge-chaise',(.244,.95,.25))

a=Asset('AEGIS / réserve de secours')
a.bevel=False  # squared extrusion and thin details use fewer edges
for x in [-.65,.65]:
    for z in [-.245,.245]: a.box('steel',(x,.83,z),(.063,1.66,.067))
for y in [.11,.59,1.09,1.63]: a.box('slate',(0,y,0),(1.36,.063,.56))
a.bevel=True
for j,(x,y) in enumerate([(-.35,.265),(.35,.25),(-.36,.751),(.34,1.248)]):
    w=[.59,.55,.49,.59][j]
    mat=['dark','tan','tan','dark'][j]
    a.box(mat,(x,y,-.008),(w,.238,.459))
    a.box('steel',(x,y+.126,-.008),(w+.023,.042,.486))
    a.bevel=False
    a.box('paper',(x+.107,y+.009,.224),(.154,.069,.012))
    for q in [-1,1]: a.box('steel',(x+q*w*.34,y+.065,.232),(.035,.081,.027))
    a.bevel=False
    a.pipe('dark',[(x-.065,y+.007,.228),(x-.065,y-.024,.256),(x+.065,y-.024,.256),(x+.065,y+.007,.228)],.012,bend=.017,seg=6)
    a.bevel=True
for i in range(3):
    a.cyl('paper',(-.52+i*.20,1.206,.031),.086,.16,seg=12,axis='z')
    a.cyl('tan',(-.52+i*.20,1.206,.116),.041,.015,seg=10,axis='z')
a.box('tan',(.30,.723,-.03),(.51,.198,.38))
a.box('dark',(.30,.824,-.03),(.52,.037,.39))
save(a,'refuge-rayonnage',(.69,1.68,.29))
