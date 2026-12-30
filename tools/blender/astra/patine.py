"""Textures répétables, éraflures et ombres des pièces voisines en pose de repos."""
import bpy,numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
from math import *
from formes import *

def grain(dest):
 rng=np.random.default_rng(706)
 n=512
 y,x=np.mgrid[0:n,0:n]/n
 def cloud(k):
  values=rng.standard_normal((k,k))
  u,v=x*k,y*k;i,j=u.astype(int),v.astype(int);a=u-i;b=v-j
  a*=a*(3-2*a);b*=b*(3-2*b)
  return ((1-a)*values[j,i]+a*values[j,(i+1)%k])*(1-b)+b*((1-a)*values[(j+1)%k,i]+a*values[(j+1)%k,(i+1)%k])
 speck=rng.standard_normal(x.shape)
 rust=.4*cloud(5)+.28*cloud(14)+.18*cloud(41)+.22*cloud(98)
 dust=np.clip(.89+.073*speck+.123*rust-.42*(speck>2.33)-.58*np.maximum(0,cloud(152)-1.8),.12,1)
 for _ in range(390):
  a=rng.uniform(-pi,pi);d=int(rng.lognormal(2.2,.9));u,v=rng.integers(0,n,2)
  l=np.arange(d);i=(u+l*cos(a)).astype(int)%n;j=(v+l*sin(a)).astype(int)%n
  dust[j,i]-=rng.uniform(.18,.57)*np.sin(pi*l/d)
  dust[(j+1)%n,i]+=.14*np.sin(pi*l/d)
 # Texture neutre de laque, masquage par matériau dans le moteur.
 rgb=np.stack([dust,dust-.01,dust-.013,np.ones_like(dust)],axis=2)
 image=bpy.data.images.new('Patine · frottements',n,n,alpha=False)
 image.colorspace_settings.name='Non-Color'
 image.pixels.foreach_set(np.clip(rgb,0,1).astype('float32').ravel())
 image.file_format='PNG';image.filepath_raw=dest+'/astra-patine.png';image.save();image.pack()
 return image

def ambient(objects,dest):
 img=grain(dest)
 allv=[];faces=[]
 for ob,keys in objects:
  mesh=ob.data
  offset=len(allv)
  allv.extend(v.co.copy() for v in mesh.vertices)
  faces.extend([offset+i for i in p.vertices]for p in mesh.polygons)
 tree=BVHTree.FromPolygons(allv,faces,all_triangles=True)
 result={}
 dirs=[Vector((sqrt(1-t*t)*cos(a),sqrt(1-t*t)*sin(a),t))for j in range(22)for t,a in [(1-2*(j+.5)/22,2.4*j)]]
 for ob,keys in objects:
  mesh=ob.data
  colors=mesh.color_attributes.new(name='Occlusion',type='FLOAT_COLOR',domain='POINT')
  uv=mesh.uv_layers.new(name='Developpe')
  for face in mesh.polygons:
   axis=max(range(3),key=lambda j:abs(face.normal[j]))
   for l in face.loop_indices:
    p=mesh.vertices[mesh.loops[l].vertex_index].co
    uv.data[l].uv=[p[k]/.17 for k in range(3) if k!=axis]
  for i,v in enumerate(mesh.vertices):
   score=0;other=0;total=0
   for d in dirs:
    t=d.dot(v.normal)
    if t<.08:continue
    def cast(dir):
     dst=tree.ray_cast(v.co+dir*.00055,dir,.048)[3]
     return max(0,1-dst/.048)**1.45 if dst!=None else 0
    score+=t*cast(d);other+=t*cast(-d);total+=t
   occ=max(.17,1-1.38*min(score,other)/max(.01,total));colors.data[i].color=(occ,occ,occ,1)
  result[ob.name]=[round(255*t.color[0]) for t in colors.data]
 for m in bpy.data.materials:
  if not m.name.startswith('Astra · ')or m.name.split(' · ')[1] in (V,R,G):continue
  links=m.node_tree.links;nodes=m.node_tree.nodes;bs=nodes.get('Principled BSDF')
  tex=nodes.new('ShaderNodeTexImage');tex.image=img;tex.location=(-970,60)
  vc=nodes.new('ShaderNodeVertexColor');vc.layer_name='Occlusion';vc.location=(-910,-320)
  mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1;mix.location=(-540,60)
  links.new(tex.outputs['Color'],mix.inputs[1]);links.new(vc.outputs['Color'],mix.inputs[2])
  tint=nodes.new('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=1;tint.inputs[1].default_value=m.diffuse_color;tint.location=(-310,90)
  links.new(mix.outputs[0],tint.inputs[2]);links.new(tint.outputs[0],bs.inputs['Base Color'])
 return result
