"""Stone foundations and six weather-roofed modules on the actual AEGIS rock spurs."""
import bpy,bmesh,json,math,pathlib,subprocess,sys
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G
root=pathlib.Path(__file__).resolve().parents[2]
sites=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import * as T from './dist/vendor/three.webgpu.min.js';import {planM12ExteriorModules} from './dist/m12-outpost-foundations-plan.js';console.log(JSON.stringify(planM12ExteriorModules(T)))"],cwd=root,text=True))
a=Asset('M12 / modules de versant');a.bevel=False
def hull(mat,rings):
    bm=a.bm(mat)
    rings=[[bm.verts.new(G(*p)) for p in ring] for ring in rings]
    for low,high in zip(rings,rings[1:]):
        for i in range(len(low)):
            j=(i+1)%len(low)
            bm.faces.new([low[i],low[j],high[j],high[i]])
    bm.faces.new(rings[0][::-1]);bm.faces.new(rings[-1])
def rect(x,y,z,w,d):
    a,b=w/2,d/2
    c=min(w,d)*.11
    return [(x+u,y,z+v) for u,v in [(a-c,b),(-a+c,b),(-a,b-c),(-a,-b+c),(-a+c,-b),(a-c,-b),(a,-b+c),(a,b-c)]]
for p in sites:
    x,y,z,w,d,h=(p[k] for k in ('x','y','z','w','d','h'))
    for f in p['feet']:
        u,v,foot=f['x'],f['z'],f['bottom']
        hull('concrete',[rect(u,foot,v,1.98,1.98),rect(u,foot+.46,v,1.98,1.98),rect(u,foot+.78,v,1.48,1.48),rect(u,y-.27,v,1.23,1.23),rect(u,y-.08,v,1.61,1.61)])
    hull('concrete',[rect(x,y-.55,z,w+.45,d+.45),rect(x,y-.06,z,w+.45,d+.45),rect(x,y,z,w+.64,d+.64)])
    a.box('deck',(x,y-.09,z+d*.52),(2.72,.18,.81))
    for side in [-1,1]:
        a.bar('galv',(x+side*1.14,y-.48,z+d*.42),(x+side*1.14,y-.10,z+d*.65),.073,square=True)
    s=p['roof']; ridge={'shed':.32,'ridge':.0,'offset':-.24}[s]
    section=[(-.54,.12),(ridge,.85 if s=='shed' else 1.49),(.54,.18 if s!='offset' else .43)]
    a.box('galv',(x,y+h-.12,z),(w+.11,.24,d+.12))
    for (u,H),(v,J) in zip(section,section[1:]):
        u,v=x+u*w,x+v*w
        A,B=y+h+H,y+h+J
        f,g=z-d*.54,z+d*.54
        hull('roof',[[(u,A-.18,f),(u,A-.18,g),(v,B-.18,g),(v,B-.18,f)],[(u,A,f),(u,A,g),(v,B,g),(v,B,f)]])
        for z0 in [f+.37,f+d*.28,z,z+d*.28,g-.37]:
            a.bar('galv',(u,A+.015,z0),(v,B+.015,z0),.029,square=True)
        for t in [-1,1]:
            end=z+t*d*.497
            hull('galv',[[(u,y+h-.035,end-.035),(v,y+h-.035,end-.035),(v,B-.075,end-.035),(u,A-.075,end-.035)],
                         [(u,y+h-.035,end+.035),(v,y+h-.035,end+.035),(v,B-.075,end+.035),(u,A-.075,end+.035)]])
    for u,H in (section[0],section[-1]):
        xx=x+u*w; yy=y+h+H-.07
        a.bar('galv',(xx,yy,z-d*.548),(xx,yy,z+d*.548),.068,square=True)
        v=z+d*.412
        a.pipe('galv',[(xx,yy,v),(x+math.copysign(w*.507,u),yy-.45,v),(x+math.copysign(w*.507,u),y+.30,v)],.046,.10,6)
    if p['index']%2==0:
        u=x+w*.31;zz=z-d*.31
        a.box('deck',(u,y+h+.32,zz),(.75,.46,.91))
        a.box('roof',(u,y+h+.58,zz),(.87,.098,1.02))
pal={'concrete':(.33,.31,.29),'deck':(.25,.32,.38),'galv':(.27,.30,.32),'roof':(.36,.39,.39)}
objs=[]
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
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objs.append(o)
print(json.dumps(export_pwm(objs,root/'dist/assets/m12/outpost-foundations.pwm.gz',{m:{'alpha':1} for m in pal},'m12_outpost_foundations.py')))
