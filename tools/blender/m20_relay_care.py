"""Original lightweight Blender models for the relay care and stock rooms."""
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
    print(name,export_pwm(objs,OUT/(name+'.pwm.gz'),{m:{'alpha':1} for m in PALETTE},'m20_relay_care.py'))




a=Asset('AEGIS / brancard de triage')
a.box('steel',(0,.82,0),(2.22,.14,.91))
a.box('slate',(0,.94,0),(2.13,.137,.829))
a.box('paper',(-.72,1.025,-.01),(.454,.083,.68))
a.box('steel',(0,.16,0),(1.57,.10,.61))
a.bevel=False
for x in [-.77,.77]:
    for z in [-.34,.34]:
        a.cyl('dark',(x,.10,z),.09,.082,seg=12,axis='z')
        a.cyl('steel',(x,.10,z),.044,.091,seg=10,axis='z')
        a.pipe('steel',[(x,.17,z),(x*.89,.42,z),(x,.75,z)],.029,bend=.05,seg=7)
for z in [-.46,.46]:
    a.pipe('steel',[(-.78,.85,z),(-.78,1.12,z),(-.60,1.20,z),(.61,1.20,z),(.76,1.10,z),(.76,.85,z)],.027,bend=.09,seg=6)
    for x in [-.47,0,.47]: a.pipe('steel',[(x,.82,z),(x,1.18,z)],.015,bend=.02,seg=6)
a.box('paper',(.57,1.021,0),(.67,.045,.77))
save(a,'relais-brancard',(1.12,1.24,.49))

a=Asset('AEGIS / chariot de surveillance')
a.box('steel',(0,.16,0),(.64,.095,.65))
for x in [-.25,.25]:
    for z in [-.27,.27]:
        a.cyl('dark',(x,.073,z),.062,.066,seg=10,axis='z')
        a.box('steel',(x,.43,z),(.045,.62,.047))
a.box('slate',(0,.74,0),(.65,.084,.66))
a.box('dark',(0,.89,-.02),(.48,.25,.49))
a.box('steel',(0,1.24,-.14),(.09,.52,.16))
a.box('slate',(0,1.53,-.066),(.61,.37,.13))
a.bevel=False
a.box('dark',(0,1.53,.006),(.554,.322,.022))
for i in range(7):
    a.box('screen',(-.23+i*.075,1.54+.022*(i%3),.021),(.056,.016,.009))
a.pipe('dark',[(.22,1.50,-.13),(.271,1.25,-.15),(.21,1.04,-.15),(.16,.97,-.02)],.016,bend=.06,seg=7)
save(a,'relais-monitor',(.33,1.73,.34))

a=Asset('AEGIS / rayonnage de matériel de secours')
a.bevel=False
for x in [-1.04,0,1.04]:
    for z in [-.26,.26]: a.box('steel',(x,.925,z),(.055,1.84,.059))
for y in [.135,.62,1.13,1.81]:
    a.box('slate',(0,y,0),(2.13,.070,.61))
    a.box('steel',(0,y,.318),(2.13,.085,.031))
for i,(x,y,w) in enumerate([(-.75,.301,.49),(-.23,.29,.42),(.56,.32,.83),(-.78,.82,.40),(-.30,.817,.40),(.37,.80,.47),(.80,.79,.30),(-.47,1.33,.82),(.46,1.31,.73)]):
    a.bevel=i in [2,7,8]
    a.box(['dark','tan','paper'][i%3],(x,y,-.01),(w,.27,.47))
    a.bevel=False
    a.box('paper' if i%3!=2 else 'slate',(x+w*.20,y+.029,.234),(w*.28,.083,.015))
    a.box('steel',(x,y+.13,-.01),(w+.025,.041,.49))
    if i in [2,7,8]: a.box('dark',(x,y+.012,.247),(.159,.052,.028))
save(a,'relais-stock',(1.075,1.87,.34))

a=Asset('AEGIS / table de préparation des kits')
for x in [-.79,.79]:
    for z in [-.30,.30]: a.box('steel',(x,.45,z),(.063,.89,.06))
a.box('steel',(0,.924,0),(1.74,.091,.83))
a.box('slate',(0,.29,-.02),(1.54,.059,.63))
a.box('dark',(-.42,1.079,.01),(.65,.226,.52))
a.box('slate',(-.42,1.195,-.23),(.65,.067,.092))
a.bevel=False
for i in range(3):
    a.box('paper',(-.61+i*.18,1.103,.02),(.135,.117,.302))
a.box('paper',(.39,.988,.148),(.604,.025,.33))
for i in range(5): a.box('slate',(.337,.003+1.0,.041+i*.047),(.39-i*.04,.005,.006))
for x in [.20,.40,.60]:
    a.box('tan',(x,1.025,-.22),(.158,.108,.187))
    a.box('paper',(x,1.054,-.118),(.091,.058,.015))
save(a,'relais-preparation',(.88,1.24,.42))
