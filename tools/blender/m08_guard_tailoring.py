"""Small articulated textile panels projected onto the fitted Rocketbox meshes."""
import math
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import barycentric_transform

class Tailor:
 def __init__(self,body,prefix,unit=1):
  self.body=body;self.prefix=prefix;self.unit=unit
  self.vertices=[v.co.copy() for v in body.data.vertices]
  self.weights=[{body.vertex_groups[g.group].name:g.weight for g in v.groups} for v in body.data.vertices]
  self.cache={}

 def sampler(self,includes):
  key=tuple(includes)
  if key not in self.cache:
   me=self.body.data;me.calc_loop_triangles()
   valid=[]
   for tr in me.loop_triangles:
    verts=tuple(tr.vertices)
    mean=sum(sum(v for n,v in self.weights[i].items() if any(n.endswith(k) for k in key)) for i in verts)/3
    if mean>.65:valid.append(verts)
   self.cache[key]=(BVHTree.FromPolygons(self.vertices,valid,all_triangles=True),valid)
  return self.cache[key]

 def sheet(self,name,center,normal,right,up,width,height,fabric,edge,profile,lift=.009,bones=()):
  tree,triangles=self.sampler(bones)
  n=Vector(normal).normalized();r=Vector(right).normalized();v=Vector(up).normalized()
  c=Vector(center)
  # Four beveled rings: the outside stitches lie close to the source
  # cloth and the top panels round up toward a thin sewn keyline.
  # Densify long borders, including the center. A flat cap across the
  # projected knee would pierce the garment when the knee compresses.
  outline=[]
  for i,(x,y) in enumerate(profile):
   xx,yy=profile[(i+1)%len(profile)]
   outline.extend([(x,y),((x+xx)*.5,(y+yy)*.5)])
  rings=[(.985,.012),(.84,lift+.009),(.41,lift+.010)]
  coords=[];skin=[];faces=[];slots=[];uv=[]
  for scale,h in rings+[(0,lift+.011)]:
   for x,y in outline if scale else [(0,0)]:
    sample=c+r*(x*width*scale)+v*(y*height*scale)
    at,norm,face,_=tree.ray_cast(sample+n*(.48/self.unit),-n,.70/self.unit)
    if at is None:return None
    ids=triangles[face]
    weights=barycentric_transform(at,*[self.vertices[i] for i in ids],Vector((1,0,0)),Vector((0,1,0)),Vector((0,0,1)))
    row={}
    for i,w in zip(ids,weights):
     for k,value in self.weights[i].items():row[k]=row.get(k,0)+max(0,w)*value
    coords.append(at+n*(h/self.unit));skin.append(row);uv.append((.5+x*scale,.5+y*scale))
  N=len(outline)
  for j in range(len(rings)-1):
   for i in range(N):
    k=(i+1)%N
    faces.append((j*N+i,j*N+k,(j+1)*N+k,(j+1)*N+i));slots.append(1 if j==0 else 0)
  for i in range(N):
   faces.append(((len(rings)-1)*N+i,(len(rings)-1)*N+(i+1)%N,len(coords)-1));slots.append(0)
  me=bpy.data.meshes.new(name);me.from_pydata(coords,[],faces);me.update()
  ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob)
  ob.data.materials.append(fabric);ob.data.materials.append(edge)
  channel=me.uv_layers.new(name='Coutures UV')
  for l in me.loops:channel.data[l.index].uv=uv[l.vertex_index]
  for p,slot in zip(me.polygons,slots):
   p.material_index=slot;p.use_smooth=slot==0
  groups={}
  for i,row in enumerate(skin):
   weights=sorted(row.items(),key=lambda x:-x[1])[:4]
   norm=sum(x[1] for x in weights)
   for bone,w in weights:
    if w<.001:continue
    if bone not in groups:groups[bone]=ob.vertex_groups.new(name=bone)
    groups[bone].add([i],w/norm,'REPLACE')
  return ob

OCT=[(-.36,-.5),(.36,-.5),(.5,-.35),(.5,.31),(.34,.5),(-.34,.5),(-.5,.31),(-.5,-.35)]
KNEE=[(-.27,-.50),(.27,-.50),(.43,-.33),(.49,.27),(.29,.50),(-.29,.50),(-.49,.27),(-.43,-.33)]
TAB=[(-.5,-.33),(.5,-.33),(.47,.45),(-.40,.50)]

def service_boot(name,side,variant,h,materials,prefix):
 """Round last, layered sole, ankle gaiter; wearable, not a rigid leg block."""
 s=1 if side=='Left' else -1
 # The bottom remains where the older sole met the floor.
 z=.003
 toe=[-.127,-.185,-.190][variant]; heel=[.126,.096,.100][variant]
 lower=[(.0,.996,.99),(.013,1.,1.),(.024,.966,.98),(.041,.918,.965),(.071,.859,.870)]
 n=12;pts=[];faces=[];slots=[]
 levels=[(z+a,s*.133,toe*tl,heel*tl,.055*w) for a,w,tl in lower]
 levels += [(.101,s*.122,toe*.50,heel*.95,.050),
            (.141,s*.116,-.053,heel*.90,.049),
            (h,s*.115,-.047,heel*.87,.047),
            (h+.018,s*.114,-.048,heel*.88,.049)]
 for zz,x,front,back,width in levels:
  for i in range(n):
   a=math.tau*i/n
   ca=math.cos(a);sa=math.sin(a)
   pts.append((x+width*math.copysign(abs(ca)**.82,ca),
     (front+back)*.5+(back-front)*.5*math.copysign(abs(sa)**.80,sa),zz))
 faces.append(tuple(range(n-1,-1,-1)));slots.append(0)
 for j in range(len(levels)-1):
  for i in range(n):
   k=(i+1)%n;faces.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
   slots.append(0 if j<2 else 1 if j in (2,3,7) else 2)
 faces.append(tuple((len(levels)-1)*n+i for i in range(n)));slots.append(2)
 me=bpy.data.meshes.new(name);me.from_pydata(pts,[],faces);me.update()
 ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob)
 for m in materials:me.materials.append(m)
 foot=ob.vertex_groups.new(name=prefix+side+'Foot');shin=ob.vertex_groups.new(name=prefix+side+'Leg')
 for j in range(len(levels)):
  blend=[0,0,0,0,0,.06,.33,.79,.91][j]
  ids=list(range(j*n,(j+1)*n))
  foot.add(ids,1-blend,'REPLACE')
  if blend:shin.add(ids,blend,'REPLACE')
 for p,k in zip(me.polygons,slots):
  p.material_index=k;p.use_smooth=len(p.vertices)==4 and k!=0
 return ob

def ordre_patch_materials():
 # Carries the existing C-01 emblem: three pale bars; outer stripes
 # start higher and end lower than the central stripe.
 def get(name,color):
  m=bpy.data.materials.get(name)
  if m:return m
  m=bpy.data.materials.new(name);m.use_nodes=True
  shader=m.node_tree.nodes.get('Principled BSDF')
  shader.inputs['Base Color'].default_value=(*color,1)
  shader.inputs['Roughness'].default_value=.94
  return m
 face=get('ORDRE · trois barres brodées',(.052,.012,.018))
 edge=get('ORDRE · liseré cousu',(.075,.033,.039))
 nt=face.node_tree
 if not any(n.type=='TEX_IMAGE' for n in nt.nodes):
  sz=96;px=[];tex=bpy.data.images.new('ORDRE · patch d’épaule',sz,sz,alpha=False)
  for y in range(sz):
   v=(y+.5)/sz
   for x in range(sz):
    u=(x+.5)/sz
    found=False
    for bar in (-1,0,1):
     if abs(u-(.5+bar*.123))<.035 and .26+abs(bar)*.064<v<.76-abs(bar)*.068:found=True
    thread=(.80,.77,.71) if found else (.27,.112,.14)
    fine=1+.09*math.sin(2.630*(x+(y%3)))+.06*math.cos(1.95*y)
    px.extend((*[c*fine for c in thread],1))
  tex.colorspace_settings.name='sRGB';tex.pixels[:]=px;tex.pack()
  node=nt.nodes.new('ShaderNodeTexImage');node.image=tex
  nt.links.new(node.outputs['Color'],nt.nodes.get('Principled BSDF').inputs['Base Color'])
 return face,edge
