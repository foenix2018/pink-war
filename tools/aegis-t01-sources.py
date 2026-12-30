"""Depuis le fichier studio, enregistrer le pont en place et un véhicule seul.
blender -b /tmp/atelier/AEGIS-T01.blend -P tools/aegis-t01-sources.py -- /tmp/livraison
"""
import sys
import bpy
from pathlib import Path
out=Path(sys.argv[sys.argv.index('--')+1]);out.mkdir(exist_ok=True,parents=True)
scene=bpy.context.scene
stand=['Borne','Pont','Portique']
for name in stand:
    obj=bpy.data.objects[name]
    obj.hide_render=False;obj.hide_set(False)
for obj in scene.objects:
    if obj.type in ('LIGHT','CAMERA'):obj.hide_set(True)
bpy.ops.object.select_all(action='DESELECT')
scene.camera.data.ortho_scale=8.65
bpy.ops.wm.save_as_mainfile(filepath=str(out/'T01-Planque.blend'),compress=True)
for name in stand+['Impulsion','Bouclier']:bpy.data.objects.remove(bpy.data.objects[name],do_unlink=True)
scene.camera.data.ortho_scale=6.1
for obj in scene.objects:
    if obj.type=='EMPTY':obj.hide_set(True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'AEGIS-T01.blend'),compress=True)
