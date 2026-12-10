"""Fabricated I-girders, gussets and chamfered concrete piers below the real M12 deck."""
import bpy,bmesh,json,math,pathlib,subprocess,sys
from mathutils import Vector
sys.path.insert(0,str(pathlib.Path(__file__).parent))
from pwm_export import export_pwm
from m04_assets import Asset,G

root=pathlib.Path(__file__).resolve().parents[2]
plan=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {m12BridgePlan} from './dist/m12-bridge-structure-plan.js';console.log(JSON.stringify(m12BridgePlan()))"],cwd=root,text=True))
a=Asset('M12 / ossature des passerelles');a.bevel=False
def shifted(p,h):
    return [p[0],p[1]-h,p[2]]
def mix(p,q,t):
    return [u+(v-u)*t for u,v in zip(p,q)]
def sweep(mat,p,q,outline):
    bm=a.bm(mat)
    P,Q=G(*p),G(*q)
    tangent=(Q-P).normalized()
    right=tangent.cross(Vector((0,0,1)))
    if right.length<.05:right=Vector((1,0,0))
    right.normalize()
    up=right.cross(tangent).normalized()
    front,back=[[bm.verts.new(at+u*right+v*up) for u,v in outline] for at in [P,Q]]
    for i in range(len(outline)):
        j=(i+1)%len(outline)
        bm.faces.new([front[i],front[j],back[j],back[i]])
    bm.faces.new(front[::-1]);bm.faces.new(back)
def girder(mat,p,q,w,h):
    u,v=w*.5,h*.5
    k,j=w*.19,h*.22
    outline=[(-u,-v),(u,-v),(u,-v+j),(k,-v+j),(k,v-j),(u,v-j),(u,v),(-u,v),(-u,v-j),(-k,v-j),(-k,-v+j),(-u,-v+j)]
    sweep(mat,p,q,outline)
def plate(mat,p,q,u):
    sweep(mat,p,q,[(-u,-.065),(u,-.065),(u,.065),(-u,.065)])
def pier_rect(x,z,y0,y1,yaw,w1,d1,w2,d2,mat):
    bm=a.bm(mat)
    def ring(y,w,d):
        w,d=w*.5,d*.5
        t=min(w,d)*.23
        c,s=math.cos(yaw),math.sin(yaw)
        outline=[(w-t,d),(-w+t,d),(-w,d-t),(-w,-d+t),(-w+t,-d),(w-t,-d),(w,-d+t),(w,d-t)]
        return [bm.verts.new(G(x+u*c+v*s,y,z-u*s+v*c)) for u,v in outline]
    low,high=ring(y0,w1,d1),ring(y1,w2,d2)
    for i in range(8):
        j=(i+1)%8
        bm.faces.new([low[i],low[j],high[j],high[i]])
    bm.faces.new(low[::-1]);bm.faces.new(high)
for row in plan['spans']:
    sides,depth,n=row['sides'],row['depth'],row['n']
    for i,(p,q) in enumerate(sides):
        girder('galv',shifted(p,.19),shifted(q,.19),.38,.30)
        girder('galv',shifted(p,depth+.26),shifted(q,depth+.26),.31,.25)
        for k in range(n):
            u,v=k/n,(k+1)/n
            start,end=mix(p,q,u),mix(p,q,v)
            v1,v2=(.25,depth+.20) if (k+i)%2==0 else (depth+.20,.25)
            a.bar('zinc',shifted(start,v1),shifted(end,v2),.081,square=True)
            at=shifted(start,.20)
            a.bar('zinc',at,shifted(start,depth+.24),.075,square=True)
            for h in [.22,depth+.21]:
                U,V=mix(p,q,max(0,u-.023)),mix(p,q,min(1,u+.023))
                plate('zinc',shifted(U,h),shifted(V,h),.23)
    for k in range(n+1):
        u=k/n
        p,q=[mix(*side,u) for side in sides]
        # Lateral crossmember welded into the two side girders.
        girder('galv',shifted(p,.23),shifted(q,.23),.24,.23)
        if k%2==1:
            a.bar('zinc',shifted(p,depth+.23),shifted(q,depth+.23),.091,square=True)
for p in plan['piers']:
    x,z,yaw,top,base=p['x'],p['z'],p['axis'],p['top'],p['foot']
    if top-base<1.6:continue
    bearing=[shifted(v,.13) for v in p['saddle']]
    girder('galv',bearing[0],bearing[1],.58,.42)
    for v in bearing:
        a.box('zinc',shifted(v,.15),(.72,.12,.87),yaw)
    pier_rect(x,z,base,base+.63,yaw,3.8,3.08,3.5,2.81,'concrete')
    pier_rect(x,z,base+.63,top-.87,yaw,2.40,1.81,1.76,1.37,'concrete')
    pier_rect(x,z,top-.87,top-.39,yaw,1.77,1.38,4.75,1.68,'concrete')
    pier_rect(x,z,top-.39,top-.29,yaw,4.75,1.68,4.75,1.68,'zinc')
pal={'galv':(.28,.34,.38),'zinc':(.43,.43,.38),'concrete':(.28,.26,.24)}
objects=[]
for (mat,_),bm in a.parts.items():
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    me=bpy.data.meshes.new(mat);bm.to_mesh(me);bm.free()
    m=bpy.data.materials.new(mat);m.diffuse_color=(*pal[mat],1);me.materials.append(m)
    uv=me.uv_layers.new();me.update()
    for poly in me.polygons:
        axis=max(range(3),key=lambda j:abs(poly.normal[j]))
        for li in poly.loop_indices:
            u,v,h=me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv=((v if axis==0 else u)*.39,(v if axis==2 else h)*.39)
    o=bpy.data.objects.new(a.name+' / '+mat,me);bpy.context.collection.objects.link(o);objects.append(o)
print(json.dumps(export_pwm(objects,root/'dist/assets/m12/bridge-supports.pwm.gz',{m:{'alpha':1} for m in pal},'m12_bridge_supports.py')))
