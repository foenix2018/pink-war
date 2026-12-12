#!/usr/bin/env python3
"""Convertit des FBX Mixamo en GLB (squelette + animation seulement, sans maillage) pour tools/bake_nox_mocap.py.
Usage : python3 fbx2glb_mixamo.py <dossier FBX> <dossier de sortie> <nom1> [<nom2> …]
Chaque <nom> est un fichier « <nom>.fbx » du dossier ; la sortie est « <nom sans espaces, en minuscules>.glb »."""
import bpy, os, sys

src, dst, names = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(dst, exist_ok=True)
for name in names:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=os.path.join(src, name + '.fbx'), automatic_bone_orientation=False,
                             use_anim=True, ignore_leaf_bones=False)
    for o in list(bpy.data.objects):
        if o.type == 'MESH':
            bpy.data.objects.remove(o, do_unlink=True)
    out = os.path.join(dst, name.replace(' ', '_').lower() + '.glb')
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animations=True, export_skins=True,
                              export_apply=False, export_yup=True, export_force_sampling=True,
                              export_animation_mode='ACTIONS', export_optimize_animation_size=False)
    print('OK', name, os.path.getsize(out))
