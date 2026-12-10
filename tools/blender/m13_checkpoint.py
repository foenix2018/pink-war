"""Two integrated inspection towers and the overhead ORDRE checkpoint portal."""
import json,math,pathlib,subprocess,sys
import bpy,bmesh
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
root=pathlib.Path(__file__).resolve().parents[2]
towers,gantry=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {CHECKPOINT_TOWERS,CHECKPOINT_GANTRY} from './dist/m13-checkpoint-plan.js';console.log(JSON.stringify([CHECKPOINT_TOWERS,CHECKPOINT_GANTRY]))"],cwd=root,text=True))
a=Asset('M13 / sas de contrôle ORDRE');a.bevel=False
def hull(mat,rings):
    bm=a.bm(mat)
    rings=[[bm.verts.new(G(*p)) for p in ring] for ring in rings]
    for low,high in zip(rings,rings[1:]):
        for i in range(len(low)):
            j=(i+1)%len(low)
            bm.faces.new([low[i],low[j],high[j],high[i]])
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
def rect(x,y,z,w,d,c=.17):
    m,n=w/2,d/2
    return [(x+u,y,z+v) for u,v in [(m-c,n),(-m+c,n),(-m,n-c),(-m,-n+c),(-m+c,-n),(m-c,-n),(m,-n+c),(m,n-c)]]
def stack(mat,x,z,y,p):
    hull(mat,[rect(x,y+q,z,w,d,c) for q,w,d,c in p])
for i,t in enumerate(towers):
    x,y,z,w,d,h=(t[k] for k in ('x','y','z','w','d','h'))
    B=lambda mat,u,h,v,a0,b,c:a.box(mat,(x+u,y+h,z+v),(a0,b,c))
    stack('concrete',x,z,y,[(0,2.77,4.87,.22),(.19,2.77,4.87,.22),(.38,2.54,4.61,.14)])
    stack('armor',x,z,y,[(.34,2.50,4.56,.23),(.86,2.56,4.55,.23),(6.37,2.35,4.35,.17),(6.71,2.58,4.60,.26)])
    stack('steel',x,z,y,[(6.71,2.58,4.60,.26),(7.13,2.75,4.86,.34)])
    stack('steel',x,z,y,[(8.81,2.70,4.70,.29),(9.05,2.77,4.81,.32),(9.59,2.39,4.49,.18)])
    B('armor',0,9.73,0,2.33,.24,4.20)
    # Panes sit behind the structural mullions. Each inspection booth has visible machinery inside.
    for s in [-1,1]:
        B('glass',0,7.99,s*2.151,2.14,1.58,.036)
        B('glass',s*1.075,7.99,0,.036,1.58,4.25)
        for q in [-1,1]:
            B('steel',s*1.109,7.98,q*2.155,.145,1.65,.145)
        B('steel',s*1.112,8.0,0,.12,1.49,.104)
        B('steel',0,8.0,s*2.18,.104,1.49,.103)
        B('armor',0,7.43,s*1.68,1.36,.44,.47)
        B('lens',s*.34,7.76,s*1.57,.44,.165,.05)
    B('armor',0,7.61,0,.83,.88,1.83)
    B('steel',0,8.12,0,.91,.15,1.91)
    for s in [-1,1]:
        B('steel',0,.19,s*2.34,1.66,.08,.28)
        B('steel',0,5.74,s*2.195,2.20,.14,.12)
        for j in range(5):B('armor',0,5.91+j*.145,s*2.182,1.58,.083,.086)
        B('armor',0,1.59,s*2.268,1.12,2.19,.13)
        B('steel',0,2.69,s*2.34,1.20,.095,.13)
        for q in [-1,1]:
            B('steel',q*.554,1.59,s*2.34,.075,2.15,.105)
            a.cyl('steel',(x+q*.96,y+.39,z+s*2.0),.071,.078,seg=6)
        B('steel',.41,1.58,s*2.37,.1,.25,.08)
        a.pipe('steel',[(x+s*.91,y+.48,z+s*1.92),(x+s*1.035,y+4.9,z+s*1.92),(x+s*.78,y+6.01,z+s*1.92)],.052,.09,6)
    for s in [-1,1]:
        # Strengthened sloping cheek follows the wall rather than floating outside it.
        poly=[(s*1.24,.42,-1.92),(s*1.21,.73,-1.42),(s*1.18,6.34,-.88),(s*1.18,6.53,-1.78)]
        hull('armor',[[(x+u,y+k,z+v) for u,k,v in poly],[(x+u-s*.105,y+k,z+v) for u,k,v in poly]])
        B('steel',s*.90,9.28,1.71,.13,.28,.96)
    a.cyl('steel',(x,y+9.88,z-1.11),.18,.21,seg=10)
    a.cyl('lens',(x,y+9.98,z-1.11),.14,.11,seg=10)
x,y,z=(gantry[k] for k in ('x','y','z'))
outline=[(-.78,-.44),(-.78,.07),(-.46,.38),(.46,.38),(.78,.07),(.78,-.44)]
hull('steel',[[(x+u,y+h,z+v) for v,h in outline] for u in (-gantry['width']/2,gantry['width']/2)])
# Wide beam attached to both upper collars. Its dull plates support the original plaques on each face.
for s in [-1,1]:
    a.box('armor',(x,y,z+s*.746),(5.16,.60,.115))
    a.box('steel',(x,y-.45,z+s*.52),(31.96,.07,.29))
for u in [-13.7,-9.6,-5.22,5.22,9.6,13.7]:
    for s in [-1,1]:
        a.box('armor',(x+u,y-.16,z+s*.778),(.54,.24,.046))
        a.box('steel',(x+u,y-.26,z+s*.806),(.41,.049,.043))
for u in [-12,-6,6,12]:
    a.box('armor',(x+u,y-.50,z),(.88,.16,.41))
    a.box('lens',(x+u,y-.59,z),(.70,.044,.27))
pal={'concrete':(.35,.34,.30),'armor':(.22,.26,.30),'steel':(.34,.38,.42),
     'glass':(.18,.32,.38),'lens':(.52,.38,.23)}
obs=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free();me.update()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
    uv=me.uv_layers.new()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.39,(v if axis==2 else h)*.39)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);obs.append(o)
path=root/'dist/assets/m13/ordre-checkpoint.pwm.gz';path.parent.mkdir(parents=True,exist_ok=True)
print(json.dumps(export_pwm(obs,path,{m:{'alpha':1} for m in pal},'m13_checkpoint.py')))
