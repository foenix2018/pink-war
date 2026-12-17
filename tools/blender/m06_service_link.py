"""Profiled quay service lane; all details are shallow, non-colliding overlays."""
import bpy,math,json,random,sys
from pathlib import Path
from collections import defaultdict
dest=Path(sys.argv[sys.argv.index('--')+1]);D=json.loads(Path(__file__).with_name('m06_service_link.json').read_text())
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
parts=defaultdict(list);S=D['spine'];y0=D['surfaceY'];rng=random.Random(606107)
def seg(a,b,c,d,t):
    return [.5*((2*b[j])+(-a[j]+c[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(-a[j]+3*b[j]-3*c[j]+d[j])*t*t*t) for j in (0,1)]
raw=[]
for i in range(len(S)-1):
    for k in range(10):raw.append(seg(S[max(0,i-1)],S[i],S[i+1],S[min(len(S)-1,i+2)],k/10))
raw.append(S[-1]);dist=[0]
for a,b in zip(raw,raw[1:]):dist.append(dist[-1]+math.dist(a,b))
def point(m,offset=0,h=y0):
    m=max(0,min(m,dist[-1]))
    i=next((i for i in range(len(raw)-1) if m<=dist[i+1]),len(raw)-2)
    a,b=raw[i:i+2];t=(m-dist[i])/(dist[i+1]-dist[i]);x=a[0]+t*(b[0]-a[0]);z=a[1]+t*(b[1]-a[1])
    back=raw[max(0,i-1)];fwd=raw[min(len(raw)-1,i+2)]
    dx,dz=fwd[0]-back[0],fwd[1]-back[1];l=math.hypot(dx,dz)
    return (x-dz/l*offset,h,z+dx/l*offset)
def face(mat,ps,section=None):
    if section is None:section=1 if ps[0][0]>-14 else 0
    a=sum(p[0]*q[2]-q[0]*p[2] for p,q in zip(ps,ps[1:]+ps[:1]))
    parts[(section,mat)].append(ps if a<0 else ps[::-1])
def rect(mat,a,b,c,d,y):
    if b<=a:return
    face(mat,[point(a,c,y),point(b,c,y),point(b,d,y),point(a,d,y)])
length=dist[-1];w=D['halfWidth']
# Main surface. Close spacing around turns keeps the worn concrete ribbon continuous.
nodes=sorted(set([0,length]+[i*.43 for i in range(1,int(length/.43)+1)]))
for a,b in zip(nodes,nodes[1:]):
    for sign in [-1,1]:
        wav=.03*math.sin(1.7*a)+.026*math.cos(.73*a)
        rect('scrapLane',a,b,(-w-.10+wav) if sign<0 else 0,0 if sign<0 else w+.10+wav,y0)
# Squares hand-laid on the bends; fine staggered joints and flush toe strips.
for i in range(15):
    a=1.09+i*2.35
    if a>length-.65:break
    for side in (-1,1):
        m=a+(.17 if (side>0)==(i%2==0) else -.13)
        rect('seal',m-.012,m+.009,-w+.08 if side<0 else .19,.15 if side<0 else w-.08,y0+.003)
    if i%2==0:rect('walkSlab',a+.36,a+1.29,-.96,-.24,y0+.002)
    else:rect('wornFloor',a+.23,a+.75,.26,.91,y0+.002)
# Only weathered, interrupted paint remains on the center-facing edge.
for i in range(23):
    pos=.6+i*1.52
    if pos>length-1.42:break
    for side in (-1,1):
        if (i+side)%8 in (2,3):continue
        edge=side*(w-.12)
        end=pos+.69+rng.uniform(-.24,.23)
        face('servicePaint',[point(pos,edge-.025,y0+.006),point(end,edge-.031,y0+.006),
                             point(end-.055,edge+.028,y0+.006),point(pos+.19,edge+.028,y0+.006)])
# A shallow drainage line sits entirely outboard, pierced only by occasional grate modules.
for i in range(21):
    a=.42+i*1.7
    if a>.0 and a<length-.78:rect('seal',a,a+1.58,w-.03,w+.1,y0+.005)
for a in [5.0,10.4,16.9,23.8,29.8,34.2]:
    if a>length-1:continue
    for j in range(6):
        d=a+j*.121
        rect('grid',d+.028,d+.104,1.10,1.40,y0+.009)
    for off in [1.10,1.38]:rect('steel',a,a+.735,off,off+.021,y0+.011)
    for off in [1.115,1.361]:
        for d in [a+.044,a+.68]:rect('plate',d,d+.028,off,off+.022,y0+.013)
# Repaired patches, laid at the intersections rather than painted as arrows.
for m,v,d in [(4.8,-.52,.38),(12.8,.72,.60),(20.5,-.51,.60),(27.5,.20,.47),(34.1,-.60,.55)]:
    pts=[point(m+d*u,v+d*b,y0+.004) for u,b in [(-1.22,-.34),(-.54,-.58),(.31,-.42),(1.13,-.09),(.66,.38),(-.43,.40)]]
    face('wornFloor',pts)
# At the departure, two iron plaques sit almost flush over the access seam.
for a in [.19,1.09]:
    for s in [-1,1]:
        lo,hi=(.67,1.14) if s>0 else (-1.14,-.67)
        rect('plate',a,a+.26,lo,hi,y0+.007)
        for t in (lo+.04,hi-.07):rect('dark',a+.055,a+.087,t,t+.027,y0+.010)
mats={}
for k in sorted(set(k for i,k in parts)):
    m=bpy.data.materials.new(k);m.diffuse_color=(.17,.19,.20,1) if k!='servicePaint' else (.52,.40,.16,1);mats[k]=m
for index in (0,1):
    vv=[];ff=[];slots=[]
    for (i,k),polys in parts.items():
        if i!=index:continue
        for ps in polys:
            p=len(vv);vv.extend((x,-z,y) for x,y,z in ps);ff.append(tuple(range(p,p+len(ps))));slots.append(k)
    n='Bretelle Ouest' if index==0 else 'Acces Grille'
    g=bpy.data.meshes.new(n);g.from_pydata(vv,[],ff);g.update()
    o=bpy.data.objects.new(n,g);bpy.context.collection.objects.link(o)
    roles=list(dict.fromkeys(slots))
    for k in roles:g.materials.append(mats[k])
    for p,k in zip(g.polygons,slots):p.material_index=roles.index(k)
bpy.ops.wm.save_as_mainfile(filepath=str(dest.with_suffix('.blend')),compress=True)
bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_animations=False)
