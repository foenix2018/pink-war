"""Street furniture on the residential podium: stone trays, timber and ground-rooted foliage."""
import json,math,random,pathlib,subprocess,sys
import bpy,bmesh
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
root=pathlib.Path(__file__).resolve().parents[2]
y,plan=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {STREET_LEVEL,STREET_FIXTURES} from './dist/m13-civic-street-plan.js';console.log(JSON.stringify([STREET_LEVEL,STREET_FIXTURES]));"],cwd=root,text=True))
a=Asset('M13 / mobilier du secteur civil');a.bevel=False
def point(x,z,yaw,u,h,v):
    c,s=math.cos(yaw),math.sin(yaw)
    return (x+u*c+v*s,y+h,z-u*s+v*c)
def outline(rx,rz,c=.11):
    return [(-rx+c,-rz),(rx-c,-rz),(rx,-rz+c),(rx,rz-c),(rx-c,rz),(-rx+c,rz),(-rx,rz-c),(-rx,-rz+c)]
def tub(x,z,rot,mat,sections,cap=False):
    bm=a.bm(mat)
    rings=[[bm.verts.new(G(*point(x,z,rot,u,h,v))) for u,v in outline(w,d)] for w,d,h in sections]
    for r,s in zip(rings,rings[1:]):
        for j in range(len(r)):
            k=(j+1)%len(r);bm.faces.new([r[j],r[k],s[k],s[j]])
    if cap:
        if len(rings)>1:bm.faces.new(rings[0][::-1])
        bm.faces.new(rings[-1])
def leaf(x,z,rot,o,length,angle,w,lean,mat):
    bm=a.bm(mat)
    ux,uz=math.cos(angle),math.sin(angle);s,v,h=o
    def p(x0,y0,z0):return bm.verts.new(G(*point(x,z,rot,x0,y0,z0)))
    base=p(s,h,v);end=p(s+ux*lean,h+length*(.66 if lean>.29 else 1),v+uz*lean)
    v1=p(s+ux*lean*.45-uz*w,h+length*.62,v+uz*lean*.45+ux*w)
    v2=p(s+ux*lean*.45+uz*w,h+length*.62,v+uz*lean*.45-ux*w)
    rib=p(s+ux*lean*.49,h+length*.70,v+uz*lean*.49)
    for face in [[base,v1,rib],[base,rib,v2],[v1,end,rib],[v2,rib,end]]:bm.faces.new(face)
for i,(x,z,rot) in enumerate(plan['planters']):
    tub(x,z,rot,'concrete',[(.60,.48,0),(.66,.53,.055),(.74,.59,.56),(.75,.60,.59),(.66,.51,.59),(.63,.48,.41)])
    tub(x,z,rot,'earth',[(.64,.49,.465)],True)
    # A recessed weep slot and a band of cast trim, not a featureless pot.
    a.box('iron',point(x,z,rot,0,.104,-.53),(.49,.062,.025),rot)
    random.seed(13027+i*37)
    for j in range(8):
        u=(j%4-1.5)*.255+random.uniform(-.08,.08);v=(-.20 if j<4 else .18)+random.uniform(-.07,.07)
        for k in range(8):
            angle=k*.77+random.uniform(0,.35)
            L=random.uniform(.26,.64)*(1.12 if i in (0,4) else .90)
            leaf(x,z,rot,(u,v,.47),L,angle,random.uniform(.045,.104),random.uniform(.14,.28),'leaf' if (j+k+i)%3 else 'leafLight')
for i,(x,z,rot) in enumerate(plan['seats']):
    P=lambda u,h,v:point(x,z,rot,u,h,v)
    for s in [-1,1]:
        a.box('iron',P(s*.57,.034,0),(.27,.064,.47),rot)
        a.bar('iron',P(s*.57,.062,-.132),P(s*.57,.46,.115),.060,square=True)
        a.bar('iron',P(s*.57,.061,.17),P(s*.57,.514,-.14),.054,square=True)
        a.bar('iron',P(s*.57,.45,.22),P(s*.57,.98,.30),.054,square=True)
        for v in [-.15,.15]:a.cyl('iron',P(s*.57,.082,v),.033,.033,seg=6)
    for j in range(5):a.box('wood',P(0,.494,-.216+j*.104),(1.60,.052,.082),rot)
    for j in range(3):a.box('wood',P(0,.686+j*.11,.242+j*.017),(1.60,.088,.050),rot)
    if i!=1:
        for s in [-1,1]:a.pipe('iron',[P(s*.62,.50,-.20),P(s*.62,.68,-.20),P(s*.62,.68,.26)],.027,.065,6)
for x,z,rot in plan['bins']:
    tub(x,z,rot,'iron',[(.24,.21,0),(.268,.233,.06),(.277,.245,.74),(.246,.219,.81)])
    tub(x,z,rot,'wood',[(.277,.245,.15),(.282,.249,.63),(.277,.245,.65)])
    a.box('iron',point(x,z,rot,0,.813,0),(.48,.037,.43),rot)
    a.box('earth',point(x,z,rot,0,.836,0),(.29,.013,.112),rot)
pal={'concrete':(.49,.48,.42),'earth':(.08,.07,.055),'iron':(.19,.23,.25),
     'wood':(.42,.27,.12),'leaf':(.16,.27,.14),'leafLight':(.28,.39,.18)}
objects=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
    uv=me.uv_layers.new();me.update()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j: abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.39,(v if axis==2 else h)*.39)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
path=root/'dist/assets/m13/civic-street.pwm.gz';path.parent.mkdir(parents=True,exist_ok=True)
print(json.dumps(export_pwm(objects,path,{m:{'alpha':1} for m in pal},'m13_civic_street.py')))
