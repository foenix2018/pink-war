"""Original lightweight Blender models for the watch, line and separation annex fittings."""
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
    print(name,export_pwm(objs,OUT/(name+'.pwm.gz'),{m:{'alpha':1} for m in PALETTE},'m20_watch_line_assets.py'))




def legs(a,span=.85,h=.87,depth=.28):
    for u in [-span,span]:
        for z in [-depth,depth]: a.box('steel',(u,h*.5,z),(.066,h,.063))
def screen(a,u,y,z,w,h):
    a.box('slate',(u,y,z),(w,h,.118))
    a.bevel=False
    a.box('dark',(u,y,z+.065),(w*.905,h*.875,.020))
    for i in range(8):a.box('screen',(u-w*.36+i*w*.092,y+.025*(i%3),z+.08),(w*.076,.018,.012))
    a.bevel=True
a=Asset('Salle de veille / poste d’écoute')
legs(a,.94,.84)
a.box('tan',(0,.866,0),(2.08,.091,.78))
a.box('slate',(0,.51,-.27),(1.92,.293,.122))
a.box('steel',(.18,1.08,-.24),(.08,.33,.13))
screen(a,.18,1.354,-.196,.90,.432)
a.box('dark',(-.61,1.008,-.15),(.56,.196,.413))
a.bevel=False
a.box('paper',(.73,.928,.12),(.39,.024,.274))
a.box('screen',(-.73,1.018,.063),(.199,.069,.015))
for u in [-.52,-.41]:a.cyl('steel',(u,1.016,.071),.034,.036,seg=10,axis='z')
a.torus('dark',(-.60,.965,.217),.16,.015,seg=16,tseg=6,arc=3.14)
for u in [-.746,-.454]:a.box('slate',(u,.959,.22),(.074,.10,.079))
a.pipe('dark',[(-.76,.97,.19),(-.83,.92,.19),(-.86,.93,-.018),(-.79,.991,.055)],.014,bend=.04,seg=7)
save(a,'veille-ecoute',(1.05,1.58,.40))

a=Asset('Salle de veille / établi des liaisons')
legs(a,.88,.90)
a.box('slate',(0,.934,0),(1.91,.094,.79))
a.box('dark',(-.47,.53,-.036),(.678,.72,.69))
a.box('dark',(.37,1.117,-.123),(.79,.28,.46))
a.box('steel',(.37,1.247,-.113),(.78,.087,.44))
a.bevel=False
for i in range(4):
    a.box('slate',(-.47,.32+i*.134,.319),(.615,.104,.049))
    a.box('steel',(-.47,.327+i*.134,.349),(.249,.028,.022))
a.box('screen',(.21,1.147,.119),(.32,.106,.017))
for u in [.43,.56,.67]:a.cyl('steel',(u,1.100,.120),.031,.037,seg=10,axis='z')
a.box('paper',(-.537,1.004,.105),(.511,.023,.313))
for i in range(4):a.box('slate',(-.56,1.021,.02+i*.049),(.33-i*.019,.004,.008))
a.pipe('dark',[(.67,1.08,.128),(.759,1.01,.227),(.585,.999,.307),(.35,1.01,.28)],.016,bend=.045,seg=7)
a.cyl('steel',(.31,1.007,.28),.046,.10,seg=10,axis='x')
save(a,'veille-liaisons',(.96,1.30,.40))

a=Asset('Dernière ligne / coffre de secours')
a.box('steel',(0,.10,0),(1.28,.19,.72))
a.box('dark',(0,.62,0),(1.20,.94,.65))
a.box('slate',(0,1.08,-.018),(1.25,.134,.69))
a.box('steel',(0,1.15,.011),(1.12,.068,.62))
a.bevel=False
for u in [-.47,.47]:
    a.box('steel',(u,.78,.344),(.074,.21,.057))
    a.box('dark',(u,.756,.377),(.047,.108,.022))
a.box('paper',(-.205,.687,.349),(.347,.187,.016))
a.box('slate',(-.205,.687,.365),(.214,.046,.017))
a.box('slate',(-.205,.687,.366),(.054,.141,.017))
for u in [-.41,.03,.43]:a.box('steel',(u,.193,.342),(.17,.064,.035))
a.pipe('steel',[(-.21,1.13,.28),(-.21,1.19,.33),(.21,1.19,.33),(.21,1.13,.28)],.018,bend=.034,seg=6)
save(a,'ligne-secours',(.65,1.22,.397))

a=Asset('Dernière ligne / banc de service')
for u in [-.63,.63]:
    for v in [-.22,.22]:
        a.box('steel',(u,.232,v),(.055,.455,.060))
        a.box('dark',(u,.04,v),(.13,.058,.132))
    a.box('steel',(u,.22,0),(.059,.057,.463))
a.box('slate',(0,.464,0),(1.47,.090,.55))
a.bevel=False
for v in [-.181,-.059,.063,.185]:a.box('tan',(0,.522,v),(1.44,.032,.102))
a.box('steel',(0,.636,-.251),(1.47,.093,.067))
a.box('slate',(0,.738,-.235),(1.45,.113,.065))
for u in [-.63,.63]:a.box('steel',(u,.608,-.239),(.055,.268,.062))
save(a,'ligne-banc',(.74,.80,.29))

a=Asset('Séparation / bureau de télémétrie')
legs(a,.88,.84)
a.box('slate',(0,.866,0),(1.93,.091,.80))
a.box('steel',(-.48,1.101,-.22),(.105,.395,.158))
a.box('slate',(-.48,1.39,-.18),(.74,.456,.111))
a.box('slate',(.36,1.22,-.16),(.61,.339,.36))
a.bevel=False
a.box('dark',(-.48,1.39,-.116),(.674,.387,.022))
a.box('dark',(.36,1.23,.023),(.54,.273,.022))
for i in range(8):
    a.box('steel',(-.72+i*.067,1.39+.024*(i%4),-.101),(.051,.020,.013))
for i in range(4):
    a.cyl('steel',(.23+i*.086,1.15,.054),.027,.023,seg=8,axis='z')
a.box('paper',(.32,.927,.19),(.40,.024,.29))
a.box('dark',(-.46,.931,.18),(.60,.036,.25))
for i in range(8):a.box('steel',(-.7+i*.057,.952,.18),(.033,.014,.100))
a.pipe('dark',[(.58,1.14,-.16),(.67,1.04,-.26),(.60,.92,-.34),(.54,.57,-.34)],.016,bend=.04,seg=6)
save(a,'separation-telemetrie',(.975,1.63,.41))
