"""ORDRE-07 : repack the N1 optical relay shell; live cable axes stay in JS."""
import bpy, math, sys, random
from array import array
from pathlib import Path
from mathutils import Vector

X,Z=74.4,-86.12
rng=random.Random(74156)
bpy.ops.wm.read_factory_settings(use_empty=True)
bins={}
STONE='Relais · pierre composite'; BODY='Relais · émail graphite'; METAL='Relais · acier usé'
stone=(.124,.145,.164); dark=(.037,.049,.063); grey=(.096,.127,.148); zinc=(.210,.247,.269); faded=(.135,.098,.101)
def world(x,y,z):return (X+x,-(Z+z),y)
def polar(deg,y,r,t=0,ratio=1):
 a=math.radians(deg);c,s=math.cos(a),math.sin(a)
 return world(r*c-t*s,y,r*s*ratio+t*c)
def add(mat,verts,faces,col,amp=.13):
 p,f,c=bins.setdefault(mat,([],[],[]))
 i=len(p);p.extend(verts);f.extend([[i+j for j in q] for q in faces])
 for j,v in enumerate(verts):
  noise=1+amp*(rng.random()-.5)+.055*math.sin(v[0]*2.05+v[1]*.72)
  c.append(tuple(k*noise for k in col)+(1.,))
def profile(mat,runs,col,n=12,start=15):
 v=[polar(start+360*i/n,y,r,0,z/r) for y,r,z in runs for i in range(n)]
 f=[list(range(n))]
 for q in range(len(runs)-1):
  for i in range(n):
   a=q*n+i;b=q*n+(i+1)%n;f.append([a,a+n,b+n,b])
 f.append(list(range(len(v)-1,len(v)-n-1,-1)));add(mat,v,f,col)
def skin(mat,deg,runs,col,thick=.09):
 # Side panel drafted to a faceted outline. Runs are y, axis distance, half-width.
 v=[polar(deg,y,r+(thick*.5 if k%4>1 else -thick*.5),(-1 if k%2==0 else 1)*w)
    for y,r,w in runs for k in range(4)]
 f=[[0,1,3,2],[len(v)-2,len(v)-1,len(v)-3,len(v)-4]]
 for j in range(len(runs)-1):
  a=j*4;b=a+4
  f+= [[a,b,b+1,a+1],[a+2,a+3,b+3,b+2],[a,a+2,b+2,b],[a+1,b+1,b+3,a+3]]
 # Keep outward winding for this local panel coordinate space.
 add(mat,v,[list(reversed(q)) for q in f],col)
def outward_trim(deg,ya,yb,r1,r2,w,c=grey,thick=.105):
 skin(METAL,deg,[(ya,r1,w*.86),(ya+.025,r1,w),(yb-.025,r2,w),(yb,r2,w*.86)],c,thick)
def bar(mat,a,b,r,c,segments=6):
 a,b=Vector(a),Vector(b);d=b-a
 q=d.to_track_quat('Z','Y')
 vs=[tuple(a+q@Vector((r*math.cos(j*2*math.pi/segments),r*math.sin(j*2*math.pi/segments),z)))
     for z in (0,d.length) for j in range(segments)]
 fs=[tuple(range(segments-1,-1,-1)),tuple(range(segments,segments*2))]
 fs +=[(j,(j+1)%segments,(j+1)%segments+segments,j+segments) for j in range(segments)]
 add(mat,vs,fs,c)

# Broad, anchored base with real lips, staggered paving joints and flow slots.
profile(STONE,[(.004,3.43,3.22),(.16,3.48,3.27),(.29,3.34,3.15),(.39,3.28,3.07),(.49,3.12,2.95)],stone)
profile(METAL,[(.43,3.11,2.95),(.59,3.16,2.95),(.67,3.02,2.81)],grey)
profile(BODY,[(.61,2.94,2.79),(1.24,2.93,2.72),(2.28,2.70,2.53),(2.54,2.26,2.11),(2.79,2.19,2.03)],dark)
for i,n in enumerate([20,72,126,198,270,324]):
 skin(STONE,n,[(.12,3.18,.44),(.30,3.28,.46),(.37,3.28,.41),(.56,2.98,.32),(.72,2.92,.26)],stone,.12)
 skin(METAL,n,[(.48,2.92,.63),(.72,2.99,.64),(1.21,2.99,.58),(2.20,2.72,.45),(2.36,2.59,.41)],(zinc if i%3==0 else grey),.085)
 # Deep angled cassette set into the skirt; frame and fins catch light differently.
 skin(BODY,n,[(.79,3.021,.44),(.96,3.02,.52),(1.90,2.814,.41),(2.07,2.75,.34)],dark,.05)
 for j in range(5):
  h=.993+j*.161
  outward_trim(n,h,h+.086,3.039-(h-.993)*.211,3.024-(h-.993)*.211,.457-j*.019,grey,.050)
 for h,r,w in [(.79,3.01,.44),(2.06,2.757,.37)]:
  outward_trim(n,h,h+.062,r,r,w,zinc,.061)
 for t in [-.48,.48]:
  bar(METAL,polar(n,.89,2.984,t),polar(n,1.98,2.753,t*.79),.040,zinc)
# Terrestrial shoulder and visibly layered, leaner spine. Respect all three
# working cable lanes by keeping the center inside their inner clearance.
profile(METAL,[(2.56,2.345,2.19),(2.68,2.335,2.17),(2.84,2.19,2.05),(3.04,2.02,1.88)],zinc,12,15)
profile(BODY,[(2.88,2.01,1.84),(3.16,1.95,1.77),(4.13,1.81,1.61),(4.35,1.71,1.53),
 (5.24,1.54,1.40),(5.38,1.60,1.45),(6.36,1.48,1.31),(7.13,1.43,1.29),
 (7.31,1.32,1.20),(8.85,1.14,1.03),(9.63,1.04,.95),(10.56,.94,.84),(11.09,.88,.79)],grey,10,18)
for n in [34,87,162,234,307]:
 skin(METAL,n,[(3.0,1.93,.19),(3.33,1.92,.27),(4.09,1.82,.31),(4.24,1.65,.23),(4.63,1.59,.16)],zinc,.11)
 skin(METAL,n,[(4.71,1.60,.15),(5.01,1.58,.22),(5.48,1.61,.29),
  (5.74,1.54,.31),(7.19,1.42,.27),(7.50,1.37,.18),(7.68,1.27,.13)],grey,.105)
 for y,r,w in [(3.38,1.967,.23),(5.44,1.661,.19),(5.71,1.604,.22),(7.21,1.463,.16)]:
  outward_trim(n,y,y+.061,r,r,w,(faded if n in [34,234] else zinc),.044)
# Socket brackets behind the cuttable cords, not in line of sight.
for n in [126,198,270]:
 ratio=.9
 for h,r1,r2,w in [(3.16,1.86,2.39,.103),(4.762,1.60,2.08,.075),(6.57,1.38,1.83,.061),(9.10,1.08,1.49,.066)]:
  if h!=3.16: r2-=.12
  a=math.radians(n);xx=math.cos(a);zz=math.sin(a)
  bar(METAL,world(r1*xx,h-.17,r1*zz*ratio),world(r2*xx,h,r2*zz*ratio),w,grey,7)
# Chevêche optique: four tapered fins and a lighter bracketed frame.
for i,n in enumerate([4,73,163,231,314]):
 skin(BODY,n,[(7.94,1.12,.12),(8.31,1.30,.26),(8.75,1.61,.36),
  (9.13,1.74,.44),(9.70,1.85,.39),(10.28,1.86,.26),(10.52,1.99,.13)],grey,.16)
 outward_trim(n,9.28,10.03,1.777,1.910,.22,zinc,.10)
 bar(METAL,polar(n,10.12,.94),polar(n,10.76,2.145),.095,zinc,8)
 bar(METAL,polar(n,10.86,2.10),polar(n,11.44,2.105),.052,grey,7)
profile(BODY,[(10.66,.84,.80),(10.9,.98,.91),(11.26,1.17,1.08),(11.55,1.29,1.20),
 (11.85,1.15,1.03),(12.04,.79,.70),(12.22,.58,.54)],grey,12,15)
profile(METAL,[(11.22,1.16,1.08),(11.33,1.25,1.16),(11.51,1.32,1.22),(11.60,1.27,1.18)],zinc,12,15)
for n in [14,70,133,193,253,309]:
 skin(METAL,n,[(11.43,1.24,.089),(11.64,1.27,.12),(11.89,1.10,.095),(12.09,.73,.081),(12.32,.56,.052)],grey,.10)

out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
for mat,(vs,fs,colors) in bins.items():
 g=bpy.data.meshes.new(mat);flat=[i for face in fs for i in face]
 g.vertices.add(len(vs));g.vertices.foreach_set('co',array('f',[v for p in vs for v in p]))
 g.loops.add(len(flat));g.loops.foreach_set('vertex_index',array('i',flat))
 offsets=[];n=0
 for face in fs:offsets.append(n);n+=len(face)
 g.polygons.add(len(fs));g.polygons.foreach_set('loop_start',array('i',offsets));g.polygons.foreach_set('loop_total',array('i',map(len,fs)));g.update(calc_edges=True)
 tint=g.color_attributes.new(name='Patine de fabrication',type='FLOAT_COLOR',domain='POINT');tint.data.foreach_set('color',array('f',[v for c in colors for v in c]));g.color_attributes.active_color=tint
 uv=g.uv_layers.new(name='SurfaceUV')
 for p in g.polygons:
  axis=max(range(3),key=lambda j:abs(p.normal[j]));a,b=[i for i in range(3) if i!=axis]
  for l in p.loop_indices:
   co=vs[g.loops[l].vertex_index];uv.data[l].uv=(co[a]*.73,co[b]*.73)
 o=bpy.data.objects.new(mat,g);bpy.context.scene.collection.objects.link(o)
 m=bpy.data.materials.new(mat);m.use_nodes=True;node=m.node_tree.nodes.get('Principled BSDF')
 node.inputs['Metallic'].default_value={STONE:.03,BODY:.44,METAL:.74}[mat]
 node.inputs['Roughness'].default_value={STONE:.88,BODY:.68,METAL:.56}[mat]
 a=m.node_tree.nodes.new('ShaderNodeVertexColor');a.layer_name=tint.name;m.node_tree.links.new(a.outputs['Color'],node.inputs['Base Color'])
 g.materials.append(m);o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(out/'viaduc-relais-habillage.glb'),export_format='GLB',export_animations=False,use_selection=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Vesper_ORDRE_07_Relais.blend'),compress=True)
