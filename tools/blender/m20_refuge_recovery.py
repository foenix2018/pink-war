"""Original lightweight Blender models for the AEGIS recovery bay."""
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
    print(name,export_pwm(objs,OUT/(name+'.pwm.gz'),{m:{'alpha':1} for m in PALETTE},'m20_refuge_recovery.py'))




a=Asset('AEGIS / lit de camp')
a.bevel=False
for u in [-.84,.84]:
    a.bar('steel',(u,.046,-.29),(u,.58,.29),.032)
    a.bar('steel',(u,.046,.29),(u,.58,-.29),.032)
    a.cyl('slate',(u,.31,0),.046,.072,10,axis='x')
    for n in [-.29,.29]:
        a.box('dark',(u,.026,n),(.11,.043,.12))
for n in [-.314,.314]:
    a.bar('steel',(-1.06,.57,n),(1.06,.57,n),.027)
for u in [-1.04,1.04]:
    a.bar('steel',(u,.57,-.314),(u,.57,.314),.027)
a.bevel=True
a.box('slate',(0,.611,0),(2.073,.081,.620))
a.box('paper',(-.77,.692,0),(.39,.127,.53))
a.box('tan',(.41,.669,0),(1.18,.063,.60))
a.box('tan',(.85,.606,.306),(.37,.154,.034))
a.bevel=False
for u in [-.96,-.72,.44,.69,.92]:
    a.box('slate',(u,.65,.31),(.021,.055,.013))
save(a,'refuge-lit-camp',(1.095,.77,.36))

a=Asset('AEGIS / desserte du refuge')
a.bevel=False
for u in [-.47,.47]:
    for n in [-.244,.244]:
        a.bar('steel',(u,.065,n),(u,.87,n),.027)
        a.cyl('dark',(u,.052,n),.050,.046,10,axis='x')
a.bevel=True
for y in [.24,.76]:
    a.box('steel',(0,y,0),(1.05,.049,.56))
    for n in [-.272,.272]:
        a.box('slate',(0,y+.034,n),(1.05,.045,.026))
for x,y,n,w,h,d,m in [(-.22,.33,-.03,.46,.13,.32,'tan'),(.29,.34,.02,.31,.16,.35,'dark'),(-.24,.854,0,.49,.136,.38,'paper'),(.25,.826,-.07,.27,.078,.22,'tan')]:
    a.box(m,(x,y,n),(w,h,d))
a.bevel=False
for u in [-.39,-.10]:
    a.box('slate',(u,.83,.197),(.061,.039,.017))
a.box('slate',(-.24,.935,-.014),(.17,.032,.041))
for n in [.028,.16]:
    a.cyl('screen',(.405,.854,n),.035,.13,12)
    a.cyl('paper',(.405,.926,n),.026,.018,10)
save(a,'refuge-desserte',(.56,.96,.31))

a=Asset('AEGIS / pare-vue de convalescence')
a.bevel=False
for u in [-1.12,0,1.12]:
    a.bar('steel',(u,.061,0),(u,1.79,0),.026)
    a.box('dark',(u,.028,0),(.125,.054,.54))
    a.box('steel',(u,.071,0),(.102,.043,.48))
for u in [-.56,.56]:
    a.bar('steel',(u-.56,1.76,0),(u+.56,1.76,0),.021)
    for j in range(10):
        x=u-.515+j*.1144
        a.box('slate',(x,1.04,.015*(-1)**j),(.114,1.29,.041))
    for j in range(4):
        a.box('paper',(u-.36+j*.24,1.713,0),(.027,.096,.033))
save(a,'refuge-paravent',(1.19,1.82,.28))
