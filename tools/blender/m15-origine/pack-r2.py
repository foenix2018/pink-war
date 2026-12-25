"""Pack exact R2 floor and masonry surfaces into the editable master for material inspection."""
import bpy,sys,json
from pathlib import Path
src=Path(sys.argv[sys.argv.index('--')+1]);D=json.loads((Path(__file__).parent/'native.json').read_text());C=bpy.data.collections.get('02 / CAMPAGNE — géométrie native de référence')
def mat(q,n):
 m=bpy.data.materials.new(n);m.use_nodes=True;nt=m.node_tree;bs=nt.nodes.get('Principled BSDF')
 for ch in ('c','n','orm'):
  im=bpy.data.images.load(str((src/('r2-'+q+'-'+ch+'.webp')).resolve()),check_existing=True);im.colorspace_settings.name='sRGB' if ch=='c' else 'Non-Color';im.pack()
  tx=nt.nodes.new('ShaderNodeTexImage');tx.image=im
  if ch=='c':nt.links.new(tx.outputs[0],bs.inputs['Base Color'])
  elif ch=='n':
   node=nt.nodes.new('ShaderNodeNormalMap');node.inputs['Strength'].default_value=.76;nt.links.new(tx.outputs[0],node.inputs[1]);nt.links.new(node.outputs[0],bs.inputs['Normal'])
  else:
   sep=nt.nodes.new('ShaderNodeSeparateColor');nt.links.new(tx.outputs[0],sep.inputs[0]);nt.links.new(sep.outputs[1],bs.inputs['Roughness']);nt.links.new(sep.outputs[2],bs.inputs['Metallic'])
 return m
materials={q:mat(q,'N15 / '+q+' / scan CC0') for q in ['floor-lab','floor-archives','floor-steel','rock','concrete','paint']}
def metric(o,m,scale=2.8):
 o.data.materials.clear();o.data.materials.append(m);uv=o.data.uv_layers.new(name='Surface métrique R2')
 for p in o.data.polygons:
  for li in p.loop_indices:
   co=o.data.vertices[o.data.loops[li].vertex_index].co;ax=max(range(3),key=lambda j:abs(p.normal[j]));a,b=((1,2),(0,2),(0,1))[ax];uv.data[li].uv=(co[a]/scale,co[b]/scale)
for o in C.objects:
 if o.type!='MESH':continue
 if o.name.startswith('Relief de jeu'):metric(o,materials['rock'])
 elif o.name.startswith('Fond de massif/'):continue
 elif o.name.startswith('Fond de massif'):continue
 else:metric(o,materials['concrete'],2.5)
for room in D['bounds'][:9]:
 k=room['id'];key={'lab':'floor-lab','pods':'floor-lab','archives':'floor-archives','data':'floor-steel','destruct':'floor-steel'}.get(k)
 if not key:continue
 x,z,y,w,d=room['x'],-room['z'],room['height']+.022,room['w']-8,room['d']-8;v=[(x-w/2,z-d/2,y),(x+w/2,z-d/2,y),(x+w/2,z+d/2,y),(x-w/2,z+d/2,y)];me=bpy.data.meshes.new(k+' dalle de référence');me.from_pydata(v,[],[(0,1,2,3)]);me.update();o=bpy.data.objects.new(k+' / matière de la dalle de campagne',me);C.objects.link(o);metric(o,materials[key],2.4)
exec(compile((Path(__file__).parent/'pack-master.py').read_text(),'pack-master.py','exec'))
