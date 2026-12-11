"""Original lightweight Blender models for the memory archive and index rooms."""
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
    print(name,export_pwm(objs,OUT/(name+'.pwm.gz'),{m:{'alpha':1} for m in PALETTE},'m20_memory_rooms.py'))




a=Asset('Mémoires / rayonnage des supports')
a.bevel=False
for u in [-1.06,0,1.06]:
    for v in [-.275,.275]: a.box('steel',(u,1.02,v),(.057,2.025,.062))
for h in [.14,.58,1.02,1.46,1.96]:
    a.box('slate',(0,h,0),(2.16,.061,.635))
    a.box('steel',(0,h,.322),(2.16,.078,.033))
for k,h in enumerate([.164,.602,1.044,1.485]):
    for c,u in enumerate([-.81,-.49,-.17,.17,.49,.81]):
        r=.082 if (k+c)%3 else .101
        if k in [1,2] and (k+c)%2:
            a.cyl('slate' if c%2 else 'steel',(u,h+r,.12),r,.232,seg=10,axis='z')
            a.cyl('paper',(u,h+r,.241),r*.48,.016,seg=8,axis='z')
        else:
            a.box('dark' if (k+c)%2 else 'tan',(u,h+.108,-.011),(.267,.207,.506))
            a.box('paper',(u-.052,h+.112,.251),(.115,.073,.014))
save(a,'memoires-rayonnage',(1.095,2.04,.343))

a=Asset('Mémoires / table de conditionnement')
for u in [-.76,.76]:
    for n in [-.28,.28]: a.box('steel',(u,.456,n),(.059,.9,.063))
a.box('slate',(0,.916,0),(1.72,.084,.775))
a.box('steel',(0,.26,-.011),(1.51,.059,.61))
a.box('dark',(-.41,1.185,-.124),(.62,.42,.49))
a.box('slate',(-.41,1.367,-.124),(.57,.085,.45))
a.bevel=False
a.box('paper',(-.41,1.181,.126),(.42,.133,.012))
for i in range(3):a.box('dark',(-.43,1.212-i*.035,.136),(.28-i*.046,.010,.008))
a.box('tan',(.39,1.013,.044),(.62,.109,.57))
a.box('dark',(.39,1.079,.039),(.55,.029,.495))
a.cyl('steel',(.36,1.114,.062),.17,.061,seg=16)
a.cyl('paper',(.36,1.152,.062),.083,.019,seg=12)
a.pipe('dark',[(-.67,1.19,-.30),(-.74,1.09,-.34),(-.76,.91,-.36),(-.76,.48,-.36)],.013,bend=.04,seg=6)
save(a,'memoires-conditionnement',(.87,1.43,.394))

a=Asset('Mémoires / bureau de consultation')
for u in [-.94,.94]:
    for n in [-.29,.29]: a.box('steel',(u,.42,n),(.074,.828,.074))
a.box('tan',(0,.845,0),(2.01,.087,.797))
a.box('slate',(0,.52,-.30),(1.82,.31,.073))
a.box('steel',(-.43,1.062,-.228),(.108,.32,.151))
a.box('slate',(-.43,1.339,-.189),(.95,.477,.123))
a.bevel=False
a.box('dark',(-.43,1.339,-.118),(.87,.41,.020))
a.box('screen',(-.591,1.344,-.104),(.43,.285,.009))
for i in range(6):a.box('steel',(-.219,1.434-i*.041,-.103),(.228-i*.011,.014,.010))
a.box('dark',(-.42,.911,.15),(.56,.037,.251))
for i in range(10):a.box('steel',(-.65+i*.05,.936,.16),(.029,.013,.159))
a.box('slate',(.54,1.008,-.03),(.634,.238,.567))
a.box('dark',(.54,1.139,-.04),(.58,.035,.498))
a.box('paper',(.54,1.156,.027),(.43,.019,.286))
a.pipe('dark',[(-.49,1.25,-.246),(-.54,1.05,-.335),(-.55,.91,-.351)],.015,bend=.04,seg=6)
save(a,'memoires-consultation',(1.013,1.60,.407))

a=Asset('Mémoires / armoire d’index')
a.box('steel',(0,.91,0),(.91,1.77,.67))
a.box('dark',(0,.076,0),(.97,.14,.71))
a.bevel=False
for i in range(6):
    y=.32+i*.252
    a.box('slate',(0,y,.352),(.832,.223,.060))
    a.box('steel',(0,y+.031,.392),(.28,.036,.038))
    a.box('paper',(-.229,y+.041,.389),(.153,.074,.022))
a.box('paper',(0,1.807,-.026),(.61,.049,.401))
save(a,'memoires-index',(.49,1.84,.416))
