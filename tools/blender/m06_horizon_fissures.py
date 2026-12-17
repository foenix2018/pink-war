"""Model shallow slag fractures as two static surfaces; Blender y profile is local to the grade."""
import bpy,math,random,sys
from pathlib import Path
from collections import defaultdict
dest=Path(sys.argv[sys.argv.index('--')+1])
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
# The five authored heaps are unchanged. Only the exposed cooling seams are replaced.
HEAPS=[(-175,95,34),(190,-120,40),(-150,-200,30),(210,150,26),(20,-230,36)]
rng=random.Random(606104);d=defaultdict(list)
def emit(mat,pts,faces,c):
    d[mat].append((pts,faces,c))
for hi,(x,z,r) in enumerate(HEAPS):
    for branch in range(3 if hi==0 else 2):
        a=(hi*.79+branch*2.15)+.25*rng.random()
        u,v=math.cos(a),math.sin(a);dx,dz=math.cos(a+1.57),math.sin(a+1.57)
        cx=x+dx*(4.4-branch*6.28)+u*(branch*1.6-3.24)
        cz=z+dz*(4.4-branch*6.28)+v*(branch*1.6-3.24)
        length=rng.uniform(3.2,5.85);w=rng.uniform(.19,.35)
        n=8;centers=[]
        for i in range(n):
            t=i/(n-1);turn=math.sin(t*7+a)*.34+math.sin(t*16.5+hi)*.135
            centers.append((cx+u*(t-.5)*length+dx*turn,cz+v*(t-.5)*length+dz*turn,t))
        for i in range(n-1):
            # Rhythmic sealed and open segments prevent a line of uniformly glowing orange.
            for j,s in enumerate((-1,1)):
                x0,z0,t=centers[i];x1,z1,t1=centers[i+1]
                width0=w*(.28+math.sin(t*math.pi)*.91);width1=w*(.28+math.sin(t1*math.pi)*.91)
                inner=.08 if (i+j+hi)%4 else .137
                lip=.20+rng.random()*.14
                out0=width0+.11+rng.random()*.16;out1=width1+.10+rng.random()*.16
                l=[(x0+s*dx*inner,.071,z0+s*dz*inner),(x1+s*dx*inner,.087,z1+s*dz*inner),
                   (x1+s*dx*out1,.14+lip*.62,z1+s*dz*out1),(x0+s*dx*out0,.155+lip,z0+s*dz*out0),
                   (x1+s*dx*(out1+.21),-.16,z1+s*dz*(out1+.21)),(x0+s*dx*(out0+.17),-.15,z0+s*dz*(out0+.17))]
                idx=[(0,1,2),(0,2,3),(3,2,4),(3,4,5)]
                lum=rng.uniform(.68,1.08);emit('Scorie',l,idx if s<0 else [t[::-1] for t in idx],(.095*lum,.080*lum,.066*lum))
            if (i+branch*2+hi)%5 in (0,1,3) and i not in (0,n-2):
                x0,z0,t=centers[i];x1,z1,t1=centers[i+1]
                q0=.072+rng.random()*.022;q1=.045+rng.random()*.035
                pts=[(x0-dx*q0,.025,z0-dz*q0),(x1-dx*q1,.031,z1-dz*q1),
                     (x1+dx*q1,.031,z1+dz*q1),(x0+dx*q0,.025,z0+dz*q0)]
                col=rng.choice([(.38,.112,.028),(.64,.210,.064),(.53,.139,.032)])
                emit('Chaleur résiduelle',pts,[(0,1,2),(0,2,3)],col)
        # Loose angular spalls, only near the fault.
        for j in range(6):
            px,pz,_=centers[rng.randint(1,n-2)];px+=dx*rng.choice([-1,1])*.68;pz+=dz*rng.choice([-1,1])*.65
            size=rng.uniform(.12,.27);turn=rng.uniform(-math.pi,math.pi)
            pts=[(px+math.cos(turn+k*1.57)*size,-.025,pz+math.sin(turn+k*1.57)*size) for k in range(4)]
            pts.append((px+.014,size*.61,pz-.062))
            emit('Scorie',pts,[(4,(k+1)%4,k) for k in range(4)],(.078,.069,.061))
for mat,pieces in d.items():
    verts=[];colors=[];faces=[]
    for pp,ff,c in pieces:
        i=len(verts);verts.extend((x,-z,y) for x,y,z in pp)
        faces.extend(tuple(i+j for j in f) for f in ff)
        colors.extend([(*c,1)]*len(pp))
    m=bpy.data.meshes.new(mat);m.from_pydata(verts,[],faces);m.update()
    lay=m.color_attributes.new(name='Phases thermiques',type='FLOAT_COLOR',domain='POINT');lay.data.foreach_set('color',[v for c in colors for v in c])
    o=bpy.data.objects.new(mat,m);bpy.context.collection.objects.link(o)
    paint=bpy.data.materials.new(mat);paint.diffuse_color=(.27,.20,.14,1);paint.use_nodes=True;paint.use_backface_culling=False
    n=paint.node_tree.nodes.new('ShaderNodeVertexColor');n.layer_name=lay.name;p=paint.node_tree.nodes.get('Principled BSDF')
    paint.node_tree.links.new(n.outputs['Color'],p.inputs['Base Color'])
    if mat!='Scorie':
        paint.node_tree.links.new(n.outputs['Color'],p.inputs['Emission Color']);p.inputs['Emission Strength'].default_value=.40
    o.data.materials.append(paint)
bpy.ops.wm.save_as_mainfile(filepath=str(dest.with_suffix('.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_animations=False)
