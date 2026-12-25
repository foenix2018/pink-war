"""Empaquetage du maître final après la cuisson du fond. blender -b master.blend -P ... -- assets"""
import bpy,sys
from pathlib import Path
src=Path(sys.argv[sys.argv.index('--')+1]);sc=bpy.context.scene
for name in ['massif.webp','ombre-sol.png']:
 im=bpy.data.images.load(str((src/name).resolve()),check_existing=True);im.pack()
 if name.endswith('.webp'):
  wo=sc.world;wo.use_nodes=True;nt=wo.node_tree;bg=nt.nodes.get('Background');tx=nt.nodes.new('ShaderNodeTexEnvironment');tx.image=im;nt.links.new(tx.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.65
q=bpy.data.objects.get('vue-lab-suite-0')
if q:sc.camera=q
bpy.context.preferences.filepaths.save_version=0;bpy.ops.wm.save_as_mainfile(filepath=bpy.data.filepath,compress=True)
