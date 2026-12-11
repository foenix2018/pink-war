"""Original lightweight Blender models for the gallery service rooms."""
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
    print(name,export_pwm(objs,OUT/(name+'.pwm.gz'),{m:{'alpha':1} for m in PALETTE},'m20_gallery.py'))



a=Asset('CONVERGENCE / cellules de distribution isolées')
a.box('dark',(0,.084,0),(2.89,.165,.80))
a.box('steel',(0,1.18,-.12),(2.81,2.14,.54))
a.box('slate',(0,2.29,-.07),(2.86,.115,.61))
a.bevel=False
for x in [-.94,0,.94]:
    a.box('slate',(x,1.25,.210),(.887,1.89,.145))
    a.box('dark',(x,1.93,.288),(.69,.33,.032))
    a.box('paper',(x-.10,2.00,.310),(.41,.092,.009))
    a.box('screen',(x+.16,1.86,.310),(.17,.069,.009))
    a.box('dark',(x-.282,1.22,.296),(.102,.28,.041))
    a.box('steel',(x-.282,1.22,.324),(.038,.192,.027))
    for j in range(6):
        a.box('dark',(x,.42+j*.048,.287),(.58,.016,.013))
    for d in [-.397,.397]:
        for y in [.35,2.1]: a.box('steel',(x+d,y,.29),(.038,.105,.029))
    a.cyl('dark',(x,2.38,-.117),.103,.10,seg=10)
save(a,'galerie-cellules',(1.45,2.44,.41))

a=Asset('CONVERGENCE / console de diagnostic murale')
for x in [-.72,.72]:
    for z in [-.28,.28]: a.box('steel',(x,.46,z),(.073,.92,.067))
    a.box('slate',(x,.47,0),(.071,.044,.65))
a.box('dark',(0,.95,0),(1.61,.095,.78))
a.box('slate',(-.39,1.07,-.064),(.68,.18,.51))
a.box('dark',(-.39,1.177,-.11),(.60,.066,.37))
a.box('steel',(.33,1.33,-.286),(.12,.70,.12))
a.box('slate',(.33,1.58,-.255),(.67,.429,.101))
a.bevel=False
a.box('dark',(.33,1.58,-.197),(.604,.374,.026))
for i in range(4):
    a.box('screen',(.33,1.69-i*.074,-.177),(.52-i*.063,.027,.008))
for i in range(5): a.box('screen',(-.62+i*.11,1.217,-.05),(.042,.012,.077))
a.box('paper',(.32,1.006,.142),(.415,.007,.277))
for i in range(4): a.box('dark',(.30,1.012,.065+i*.04),(.294,.004,.006))
a.pipe('dark',[(.33,1.46,-.298),(.35,1.13,-.365),(.35,1.01,-.34)],.016,bend=.045,seg=6)
save(a,'galerie-diagnostic',(.81,1.805,.40))

a=Asset('CONVERGENCE / établi de réparation')
for x in [-.98,.98]:
    for z in [-.317,.317]: a.box('steel',(x,.47,z),(.078,.94,.077))
a.box('tan',(0,.94,0),(2.14,.092,.86))
a.box('dark',(.62,.50,-.02),(.70,.76,.71))
a.bevel=False
for i in range(5):
    a.box('slate',(.62,.25+i*.124,.352),(.637,.10,.052))
    a.box('steel',(.62,.253+i*.124,.385),(.26,.026,.022))
a.box('slate',(0,1.035,-.158),(.78,.077,.36))
a.box('dark',(0,1.085,-.151),(.66,.040,.30))
for u in [-.24,0,.22]:
    a.box('steel',(u,1.134,-.162),(.098,.061,.232))
a.bevel=True
a.box('slate',(-.77,1.05,.20),(.35,.14,.29))
for s in [-1,1]:
    a.box('steel',(-.77+s*.076,1.18,.20),(.087,.15,.24))
a.bevel=False
a.cyl('dark',(-.697,1.118,.20),.041,.176,seg=10,axis='x')
a.pipe('steel',[(-.61,1.05,.28),(-.61,1.17,.28),(-.61,1.28,.28)],.015,bend=.02,seg=7)
a.box('dark',(.53,1.025,-.15),(.67,.054,.36))
a.box('paper',(.56,1.06,-.15),(.47,.013,.26))
save(a,'galerie-etabli',(1.075,1.31,.44))

a=Asset('CONVERGENCE / station d’essai')
a.box('dark',(0,.093,0),(1.20,.164,.71))
a.box('slate',(0,.58,-.02),(1.12,.86,.68))
a.box('steel',(0,1.03,0),(1.23,.098,.76))
a.box('dark',(0,1.24,-.055),(1.04,.31,.51))
a.box('slate',(0,1.26,.208),(1.00,.255,.047))
a.bevel=False
a.box('screen',(-.25,1.28,.240),(.39,.137,.012))
for i in range(5):
    a.box('steel',(-.37+i*.057,1.278,.252),(.014,.028+i*.015,.007))
for x in [.13,.30]:
    a.cyl('dark',(x,1.29,.244),.044,.024,seg=12,axis='z')
for x in [-.35,-.12,.11,.34]:
    a.box('steel',(x,.52,.333),(.128,.37,.028))
    for i in range(3): a.box('dark',(x,.43+i*.046,.354),(.084,.018,.013))
a.pipe('dark',[(.38,1.215,.230),(.47,1.14,.262),(.39,1.088,.279),(.22,1.092,.23)],.013,bend=.04,seg=6)
a.box('tan',(.19,1.102,.210),(.081,.036,.104))
save(a,'galerie-essai',(.62,1.41,.39))
