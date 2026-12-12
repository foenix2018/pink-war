"""Original model for Pink Wars 18 bis / researcher room cot. Blender 4.3."""
import bpy, math, sys, tempfile, gzip
from mathutils import Vector
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
palette={
 'acier':((.32,.37,.38),.62,.49),'pieds':((.055,.066,.069),.29,.74),
 'dormant':((.149,.179,.176),.36,.63),'matelas':((.48,.46,.39),.02,.92),
 'toile':((.33,.35,.32),.0,.90),'drap':((.51,.49,.43),.01,.92),
 'bord':((.24,.266,.245),.01,.86),
}
def xyz(p):return (p[0],-p[2],p[1])
def bind(k,o):
 m=bpy.data.materials.get(k)
 if m is None:
  rgb,metal,rough=palette[k]
  m=bpy.data.materials.new(k);m.use_nodes=True;s=m.node_tree.nodes.get('Principled BSDF')
  s.inputs['Base Color'].default_value=(*rgb,1);s.inputs['Metallic'].default_value=metal;s.inputs['Roughness'].default_value=rough
  if k=='veille':
   s.inputs['Emission Color'].default_value=(1,.72,.36,1);s.inputs['Emission Strength'].default_value=2.1
 o.data.materials.append(m)
def box(k,p,d,r=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=xyz(p));o=bpy.context.object;o.scale=(d[0],d[2],d[1])
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if r:
  mod=o.modifiers.new('arêtes de tôle','BEVEL');mod.width=min(r,min(d)*.30);mod.segments=1
  bpy.ops.object.modifier_apply(modifier=mod.name)
 bind(k,o)
def rod(k,a,b,r=.04,n=7):
 v=Vector(xyz(b))-Vector(xyz(a))
 bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=v.length,location=Vector(xyz(a))+v/2)
 o=bpy.context.object;o.rotation_euler=v.to_track_quat('Z','Y').to_euler();bind(k,o)
# HELIX rest cot. +Z points from the wall toward the aisle.
for x in [-.54,.54]:
 for z in [-1.02,1.02]:
  rod('acier',(x,.11,z),(x,.66,z),.045,9)
  box('pieds',(x,.105,z),(.14,.20,.14),.028)
 for y in [.49,.68]:
  rod('acier',(x,y,-1.02),(x,y,1.02),.043,9)
for s in [-1,1]:
 z=s*1.16;h=1.09 if s<0 else .97
 for x in [-.54,.54]:
  rod('acier',(x,.51,z),(x,h-.055,z),.039,9)
  rod('acier',(x,h-.055,z),(x*.91,h,z),.033,9)
 rod('acier',(-.49,h,z),(.49,h,z),.034,9)
 for y in [.59,.81]:rod('dormant',(-.51,y,z),(.51,y,z),.029,9)
 for i in range(5):rod('acier',((i-2)*.176,.58,z),((i-2)*.176,h-.035,z),.021,8)
box('dormant',(0,.603,0),(1.05,.146,2.24),.036)
box('matelas',(0,.755,0),(1.073,.223,2.211),.083)
box('drap',(0,.912,-.819),(.835,.166,.455),.079)
for s in [-1,1]:
 rod('bord',(.382*s,.874,-1.017),(.391*s,.889,-.641),.013,8)
# Cotton blanket with local folds and actual drape over the frame.
nx,nz=26,38;v=[];polys=[]
for j in range(nz+1):
 z=-.60+j/nz*1.70
 for i in range(nx+1):
  u=(i/nx-.5)*1.235
  side=max(0,(abs(u)-.496)/.124)
  end=max(0,(z-.986)/.12)
  t=math.sin(z*12+u*5)+.38*math.sin(z*33-u*23)+.29*math.sin(u*29+z*2)
  y=.887+.021*t-.199*side**1.25-.113*end**1.20
  v.append(xyz((u+.014*math.cos(z*6),y,z+.015*math.cos(u*11))))
for j in range(nz):
 for i in range(nx):
  n=j*(nx+1)+i;polys.append((n,n+nx+1,n+nx+2,n+1))
me=bpy.data.meshes.new('Drap froissé');me.from_pydata(v,[],polys);me.update()
o=bpy.data.objects.new('Drap à plis',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
for face in me.polygons:face.use_smooth=True
mod=o.modifiers.new('épaisseur tissu','SOLIDIFY');mod.thickness=.006
bpy.ops.object.modifier_apply(modifier=mod.name);bind('toile',o)
for i in range(7):
 x=-.444+i*.148
 rod('bord',(x,.911,-.598),(x+.145,.913,-.599),.008,6)
items={}
for o in bpy.context.scene.objects:items.setdefault(o.data.materials[0].name,[]).append(o)
for k,group in items.items():
 bpy.ops.object.select_all(action='DESELECT')
 for o in group:o.select_set(True)
 bpy.context.view_layer.objects.active=group[0];bpy.ops.object.join();bpy.context.object.name=k
with tempfile.TemporaryDirectory() as d:
 p=Path(d)/'chambre-lit.glb'
 bpy.ops.export_scene.gltf(filepath=str(p),export_format='GLB',export_animations=False,export_cameras=False,export_lights=False)
 (out/'chambre-lit.glb.gz').write_bytes(gzip.compress(p.read_bytes(),compresslevel=9,mtime=0))
