# Blender: exact AEGIS cave portal replacement, original source retained.
import bpy,bmesh,gzip,sys,os,struct,json
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[-2]).resolve(); source=Path(sys.argv[-1]).resolve();out.mkdir(parents=True,exist_ok=True)
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
raw=out/'aile-rd-original.glb';raw.write_bytes(gzip.open(source,'rb').read())
bpy.ops.import_scene.gltf(filepath=str(raw)); names=['01 | Titane | bord machiné','02 | Schiste / 02','10 | Graphite | acier thermolaqué']
selected={n:bpy.data.objects.get(n) for n in names};assert all(selected.values()),[(o.name,o.type) for o in bpy.data.objects]
for obj in list(bpy.data.objects):
 if obj not in selected.values():bpy.data.objects.remove(obj,do_unlink=True)
# glTF local x,y,z -> Blender x,-z,y. Create aperture completely clad by room jambs.
lo=Vector((12.58,-48.75,-.08));hi=Vector((19.0,-45.25,4.14))
for name,obj in selected.items():
 assert obj.type=='MESH';obj.data.transform(obj.matrix_world);obj.matrix_world.identity()
 bm=bmesh.new();bm.from_mesh(obj.data);before=len(bm.faces)
 for i in range(3):
  norm=Vector((0,0,0));norm[i]=1
  for value in (lo[i],hi[i]):
   p=Vector((0,0,0));p[i]=value
   bmesh.ops.bisect_plane(bm,geom=list(bm.verts)+list(bm.edges)+list(bm.faces),dist=.00005,plane_co=p,plane_no=norm,clear_outer=False,clear_inner=False,use_snap_center=False)
 faces=[f for f in bm.faces if all(lo[k]-.0001<=f.calc_center_median()[k]<=hi[k]+.0001 for k in range(3))]
 if faces:bmesh.ops.delete(bm,geom=faces,context='FACES')
 loose=[v for v in bm.verts if not v.link_faces]
 if loose:bmesh.ops.delete(bm,geom=loose,context='VERTS')
 bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(obj.data);obj.data.update();bm.free()
 obj['pwNanoReplaces']=name;obj['name']='NANO_Cut_'+str(names.index(name));print(name,before,'removed faces',len(faces),'after',len(obj.data.polygons));assert len(faces)>0
# Restore the exact two embedded authored slate textures. BMesh preserves UV0;
# imported GLTF node graphs sometimes drop color/normal links on re-export.
b=raw.read_bytes();jlen=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+jlen]);bin0=20+jlen+8
mat=bpy.data.materials.get('Schiste / 02');assert mat
mat.use_nodes=True;nt=mat.node_tree;shader=next(v for v in nt.nodes if v.type=='BSDF_PRINCIPLED')
for i in [0,1]:
 imdef=j['images'][i];bv=j['bufferViews'][imdef['bufferView']];off=bin0+bv.get('byteOffset',0);p=out/('schiste-'+str(i)+'.png');p.write_bytes(b[off:off+bv['byteLength']]);im=bpy.data.images.load(str(p),check_existing=False);im.pack();tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im
 if i==0:
  im.colorspace_settings.name='Non-Color';normal=nt.nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.73;nt.links.new(tex.outputs['Color'],normal.inputs['Color']);nt.links.new(normal.outputs['Normal'],shader.inputs['Normal'])
 else:nt.links.new(tex.outputs['Color'],shader.inputs['Base Color'])
for im in bpy.data.images:
 if im.source=='FILE':
  try:im.pack()
  except RuntimeError:pass
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(out/'nano-treatment-portal.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out/'nano-treatment-portal.glb'),export_format='GLB',export_cameras=False,export_lights=False,export_extras=True,export_yup=True)
