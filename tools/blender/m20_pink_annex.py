"""Original lightweight Blender models for the PINK control and service rooms."""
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
    print(name,export_pwm(objs,OUT/(name+'.pwm.gz'),{m:{'alpha':1} for m in PALETTE},'m20_pink_annex.py'))




a=Asset('PINK / console de double synchronisation')
for x in [-.98,.98]:
    for z in [-.274,.288]:a.box('steel',(x,.44,z),(.08,.86,.075))
a.box('dark',(0,.856,0),(2.12,.10,.76))
a.box('slate',(0,.63,-.22),(2.03,.34,.086))
for s in [-1,1]:
    x=s*.508
    a.box('steel',(x,1.14,-.24),(.119,.52,.153))
    a.box('slate',(x,1.36,-.174),(.87,.457,.107))
    a.bevel=False
    a.box('dark',(x,1.36,-.114),(.791,.399,.022))
    for i in range(8):
        a.box('screen',(x-.30+i*.084,1.37+.026*((i+int(s))%4),-.097),(.064,.017,.012))
    a.box('paper',(x-.196,1.472,-.097),(.263,.025,.012))
    a.pipe('dark',[(x,1.29,-.239),(x+.088,1.08,-.313),(x+.097,.88,-.34)],.015,bend=.046,seg=6)
    a.bevel=True
a.box('steel',(0,.927,.18),(.75,.048,.32))
a.bevel=False
for i in range(12):
    a.box('dark',(-.33+i*.06,.957,.16),(.039,.016,.084))
a.box('paper',(.73,.924,.155),(.42,.025,.29))
save(a,'pink-double-console',(1.065,1.60,.385))

a=Asset('PINK / baie de télémétrie')
a.box('dark',(0,.092,0),(.85,.18,.70))
for x in [-.389,.389]:
    for z in [-.31,.31]:a.box('steel',(x,1.02,z),(.059,1.88,.059))
a.box('slate',(0,1.07,-.186),(.739,1.77,.229))
a.box('steel',(0,1.98,-.001),(.848,.119,.715))
a.bevel=False
for i in range(7):
    y=.34+i*.217
    a.box('dark',(0,y,.175),(.704,.184,.22))
    a.box('screen',(.20,y+.023,.296),(.16,.033,.012))
    a.box('steel',(-.228,y+.003,.299),(.101,.028,.016))
    for j in range(3): a.box('slate',(-.051+j*.045,y-.019,.297),(.013,.049,.015))
a.cyl('dark',(0,2.079,-.104),.09,.083,seg=10)
save(a,'pink-telemetrie',(.428,2.13,.365))

a=Asset('PINK / établi des coupleurs')
for x in [-.88,.88]:
    for z in [-.294,.294]:a.box('steel',(x,.48,z),(.065,.95,.066))
a.box('steel',(0,.944,0),(1.88,.104,.785))
a.box('slate',(-.46,.52,-.044),(.69,.68,.62))
a.bevel=False
for j in range(4):
    a.box('dark',(-.46,.301+j*.124,.274),(.60,.097,.041))
    a.box('steel',(-.46,.303+j*.124,.302),(.216,.025,.025))
for x in [-.54,-.16,.27,.63]:
    a.cyl('dark',(x,1.051,.11),.097,.114,seg=10)
    a.cyl('steel',(x,1.118,.11),.070,.035,seg=10)
    a.cyl('slate',(x,1.137,.11),.048,.017,seg=9)
a.box('slate',(0,1.014,.094),(1.57,.053,.313))
a.box('paper',(-.33,1.012,-.238),(.60,.028,.22))
save(a,'pink-coupleurs',(.95,1.155,.401))

a=Asset('PINK / boucle de conditionnement')
a.box('dark',(0,.094,0),(1.38,.18,1.06))
a.box('steel',(0,.235,-.032),(1.29,.107,.84))
for x in [-.355,.355]:
    a.bevel=False
    a.cyl('slate',(x,.931,.06),.236,1.35,seg=14)
    a.cyl('steel',(x,.381,.06),.273,.165,seg=14)
    a.cyl('steel',(x,1.563,.06),.263,.138,seg=14)
    a.cyl('dark',(x,1.674,.06),.111,.10,seg=12)
    a.bevel=False
    a.pipe('steel',[(x,1.68,.06),(x,1.789,.06),(x*.83,1.839,-.12),(x*.83,1.83,-.427)],.048,bend=.12,seg=7)
    a.pipe('dark',[(x,.43,.218),(x,.37,.374),(x*.54,.30,.369),(x*.54,.29,.23)],.027,bend=.078,seg=7)
    for j in range(4):a.box('steel',(x-.09+j*.06,.98,.304),(.026,.338,.035))
    a.bevel=True
a.box('dark',(0,1.83,-.439),(1.13,.112,.154))
a.box('steel',(0,1.81,-.403),(1.13,.09,.07))
save(a,'pink-conditionnement',(.70,1.91,.54))
