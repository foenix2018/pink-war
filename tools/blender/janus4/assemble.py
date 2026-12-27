"""Reopen the architectural .blend and append all the editable Blender props.
The game's live figures, controls and shader inputs belong to the game.
"""
from pathlib import Path
import bpy
import sys
import json
from math import radians
from mathutils import Vector

source, destination = [Path(p).resolve() for p in sys.argv[sys.argv.index('--')+1:]]
bpy.ops.wm.open_mainfile(filepath=str(source/'station-hd.blend'))
scene = bpy.context.scene
for name in ['quai', 'sas', 'cour', 'hangar', 'atelier', 'relais-est', 'maintenance',
             'anneau', 'portique', 'archive', 'face-quai', 'face-cour', 'horizon']:
    coll = bpy.data.collections.new('JANUS • ' + name)
    scene.collection.children.link(coll)
    before = set(scene.objects)
    bpy.ops.import_scene.gltf(filepath=str(source/(name+'.glb')), merge_vertices=False)
    objects = set(scene.objects)-before
    assert any(o.type=='MESH' for o in objects),name
    for ob in objects:
        for old in list(ob.users_collection):old.objects.unlink(ob)
        coll.objects.link(ob)
rig = bpy.data.collections.new('Repères de visite • hors export')
scene.collection.children.link(rig)
for index, spec in enumerate(json.loads((source/'views.json').read_text())):
    lens=bpy.data.cameras.new(spec['title'])
    camera=bpy.data.objects.new(f"{index+1:02d} • {spec['title']}",lens)
    rig.objects.link(camera)
    def coord(v):return Vector((v[0],-v[2],v[1]))
    camera.location=coord(spec['eye'])
    camera.rotation_euler=(coord(spec['target'])-camera.location).to_track_quat('-Z','Y').to_euler()
    lens.sensor_fit='VERTICAL'
    lens.angle=radians(66)
    lens.clip_start=.06
    lens.clip_end=820
    if not index:scene.camera=camera
    marker=scene.timeline_markers.new(spec['id'],frame=index+1)
    marker.camera=camera
scene.frame_start=1
scene.frame_end=10
scene.frame_set(1)
scene.render.resolution_x=1920
scene.render.resolution_y=1080
scene.render.resolution_percentage=100
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.shading.color_type='MATERIAL'
            area.spaces.active.shading.show_cavity=True
            area.spaces.active.overlay.show_overlays=False
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
print('JANUS READY',len(scene.objects),'objects,',len(scene.timeline_markers),'cameras')
bpy.ops.wm.save_as_mainfile(filepath=str(destination),compress=True)
