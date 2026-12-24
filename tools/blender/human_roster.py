"""Humains réalistes de Pink Wars : corps Rocketbox (MIT) + mouvements Mixamo/NOX.

Deux commandes (Blender 5.x, module `bpy`) :

  python human_roster.py bodies  <config.json>   # corps skinnés .glb (maillage + textures)
  python human_roster.py clips   <config.json>   # bibliothèque de mouvements .glb (squelette seul)

Le squelette est celui de Rocketbox (« Bip01 », 80 os, identique pour tous les avatars) :
un seul jeu de mouvements sert donc tous les corps. Les mouvements viennent de
`dist/assets/nox/nox-1.glb` (clips Mixamo déjà nettoyés pour NOX-1, 56 os `mixamorig:`),
transférés os par os dans le repère du monde :

    R_cible(t) = D(t) · Q · R_repos_cible          avec  D(t) = R_src(t) · R_repos_src⁻¹

Q aligne la direction de chaque os cible sur celle de l'os source au repos (Rocketbox est
en A à 45°, NOX bras le long du corps). Aucun mouvement n'est inventé : tout provient des
clips sources ; seuls le choix du haut / bas du corps (marche fusil) et l'échelle du
bassin diffèrent.
"""
import json
import math
import os
import sys

import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
NOX_GLB = os.path.join(REPO, 'dist', 'assets', 'nox', 'nox-1.glb')

# (os Rocketbox, os source NOX, os « enfant » pour la direction, os enfant source)
BONES = [
    ('Bip01 Pelvis', 'mixamorig:Hips', 'Bip01 Spine', 'mixamorig:Spine'),
    ('Bip01 Spine', 'mixamorig:Spine', 'Bip01 Spine1', 'mixamorig:Spine1'),
    ('Bip01 Spine1', 'mixamorig:Spine1', 'Bip01 Spine2', 'mixamorig:Spine2'),
    ('Bip01 Spine2', 'mixamorig:Spine2', 'Bip01 Neck', 'mixamorig:Neck'),
    ('Bip01 Neck', 'mixamorig:Neck', 'Bip01 Head', 'mixamorig:Head'),
    ('Bip01 Head', 'mixamorig:Head', 'Bip01 Head', 'mixamorig:Head'),  # direction cou -> tête
    ('Bip01 L Clavicle', 'mixamorig:LeftShoulder', 'Bip01 L UpperArm', 'mixamorig:LeftArm'),
    ('Bip01 L UpperArm', 'mixamorig:LeftArm', 'Bip01 L Forearm', 'mixamorig:LeftForeArm'),
    ('Bip01 L Forearm', 'mixamorig:LeftForeArm', 'Bip01 L Hand', 'mixamorig:LeftHand'),
    ('Bip01 L Hand', 'mixamorig:LeftHand', 'Bip01 L Hand', 'mixamorig:LeftHand'),
    ('Bip01 R Clavicle', 'mixamorig:RightShoulder', 'Bip01 R UpperArm', 'mixamorig:RightArm'),
    ('Bip01 R UpperArm', 'mixamorig:RightArm', 'Bip01 R Forearm', 'mixamorig:RightForeArm'),
    ('Bip01 R Forearm', 'mixamorig:RightForeArm', 'Bip01 R Hand', 'mixamorig:RightHand'),
    ('Bip01 R Hand', 'mixamorig:RightHand', 'Bip01 R Hand', 'mixamorig:RightHand'),
    ('Bip01 L Thigh', 'mixamorig:LeftUpLeg', 'Bip01 L Calf', 'mixamorig:LeftLeg'),
    ('Bip01 L Calf', 'mixamorig:LeftLeg', 'Bip01 L Foot', 'mixamorig:LeftFoot'),
    ('Bip01 L Foot', 'mixamorig:LeftFoot', 'Bip01 L Toe0', 'mixamorig:LeftToeBase'),
    ('Bip01 L Toe0', 'mixamorig:LeftToeBase', 'Bip01 L Toe0', 'mixamorig:LeftToeBase'),
    ('Bip01 R Thigh', 'mixamorig:RightUpLeg', 'Bip01 R Calf', 'mixamorig:RightLeg'),
    ('Bip01 R Calf', 'mixamorig:RightLeg', 'Bip01 R Foot', 'mixamorig:RightFoot'),
    ('Bip01 R Foot', 'mixamorig:RightFoot', 'Bip01 R Toe0', 'mixamorig:RightToeBase'),
    ('Bip01 R Toe0', 'mixamorig:RightToeBase', 'Bip01 R Toe0', 'mixamorig:RightToeBase'),
]
# Pour les os terminaux (tête, mains, orteils) la direction est celle de l'os parent -> os.
TERMINAL_PARENT = {
    'Bip01 Head': 'Bip01 Neck', 'Bip01 L Hand': 'Bip01 L Forearm', 'Bip01 R Hand': 'Bip01 R Forearm',
    'Bip01 L Toe0': 'Bip01 L Foot', 'Bip01 R Toe0': 'Bip01 R Foot',
}
SRC_TERMINAL_PARENT = {
    'mixamorig:Head': 'mixamorig:Neck', 'mixamorig:LeftHand': 'mixamorig:LeftForeArm',
    'mixamorig:RightHand': 'mixamorig:RightForeArm', 'mixamorig:LeftToeBase': 'mixamorig:LeftFoot',
    'mixamorig:RightToeBase': 'mixamorig:RightFoot',
}
LOWER = {'Bip01 Pelvis', 'Bip01 L Thigh', 'Bip01 L Calf', 'Bip01 L Foot', 'Bip01 L Toe0',
         'Bip01 R Thigh', 'Bip01 R Calf', 'Bip01 R Foot', 'Bip01 R Toe0'}

# nom -> {'lower': (clip, mode), 'upper': (clip, mode), 'stride': n}
# mode : 'loop' (rejoue en boucle) ou 'hold' (dernière pose)
CLIPS = {
    'idle': dict(all=('nox_idle', 'loop'), stride=4, max=150),
    'rifle_idle': dict(all=('nox_rifleIdle', 'loop'), stride=3, max=120),
    'rifle_aim': dict(all=('nox_rifleAim', 'loop'), stride=2),
    'walk': dict(all=('nox_walk', 'loop')),
    'run': dict(all=('nox_run', 'loop')),
    'sprint': dict(all=('nox_sprint', 'loop')),
    'rifle_walk': dict(lower=('nox_walk', 'loop'), upper=('nox_rifleAim', 'loop')),
    'rifle_walk_back': dict(lower=('nox_walkBack', 'loop'), upper=('nox_rifleAim', 'loop')),
    'rifle_strafe_l': dict(lower=('nox_walkLeft', 'loop'), upper=('nox_rifleAim', 'loop')),
    'rifle_strafe_r': dict(lower=('nox_walkRight', 'loop'), upper=('nox_rifleAim', 'loop')),
    'rifle_run': dict(lower=('nox_run', 'loop'), upper=('nox_rifleAim', 'loop')),
    'rifle_run_l': dict(lower=('nox_runLeft', 'loop'), upper=('nox_rifleAim', 'loop')),
    'rifle_run_r': dict(lower=('nox_runRight', 'loop'), upper=('nox_rifleAim', 'loop')),
    'crouch_idle': dict(all=('nox_crouchIdle', 'loop')),
    'crouch_walk': dict(all=('nox_crouchWalk', 'loop')),
    'crouch_down': dict(all=('nox_crouchDown', 'hold')),
    'crouch_up': dict(all=('nox_crouchUp', 'hold')),
    'hit': dict(all=('nox_hit', 'hold')),
    'knockback': dict(all=('nox_knockback', 'hold')),
    'reload': dict(all=('nox_pistolReload', 'hold')),
    'pistol_aim': dict(all=('nox_pistolAim', 'loop')),
    'roll': dict(all=('nox_roll', 'hold')),
    'punch': dict(all=('nox_punch', 'hold')),
    'jump': dict(all=('nox_jump', 'hold')),
    'death_a': dict(all=('janus_back_fall_0', 'hold')),
    'death_b': dict(all=('janus_back_fall_1', 'hold')),
    'death_c': dict(all=('janus_back_fall_2', 'hold')),
}


def log(*a):
    print('[humans]', *a, flush=True)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.render.fps = 30


# --------------------------------------------------------------------------- corps

def import_rocketbox(folder_fbx):
    bpy.ops.import_scene.fbx(filepath=folder_fbx)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    meshes = [o for o in bpy.data.objects if o.type == 'MESH']
    for b in arm.data.bones:                            # les avatars d'enfants numérotent leur squelette « Bip02 »
        if b.name.startswith('Bip02'):
            b.name = 'Bip01' + b.name[5:]                # les groupes de sommets suivent le nouveau nom
    for e in [o for o in bpy.data.objects if o.type == 'EMPTY']:
        bpy.data.objects.remove(e)
    # l'import FBX pose une prise d'animation sur l'objet (échelle 0,01, rotation) : on la retire
    for o in [arm] + meshes:
        if o.animation_data:
            o.animation_data_clear()
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    for pb in arm.pose.bones:
        pb.location = (0, 0, 0)
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.rotation_euler = (0, 0, 0)
        pb.scale = (1, 1, 1)
    bpy.context.view_layer.update()
    return arm, meshes


def normalize(arm, meshes):
    """Armature en mètres, rotation / échelle appliquées (monde Z haut, face à -Y)."""
    bpy.ops.object.select_all(action='DESELECT')
    for m in meshes:
        m.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for m in meshes:
        m.parent = arm
        m.matrix_parent_inverse = Matrix.Identity(4)
        for mod in m.modifiers:
            if mod.type == 'ARMATURE':
                mod.object = arm
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT')


def bone_world(arm, name):
    b = arm.data.bones[name]
    return arm.matrix_world @ b.head_local


def find_tex(folder, kind, token=None):
    best = None
    for fn in sorted(os.listdir(folder)):
        low = fn.lower()
        if not low.endswith('.tga') or '_' + kind + '_' not in low:
            continue
        if token and token not in low:
            continue
        best = os.path.join(folder, fn)
        break
    return best


def load_scaled(path, size, colorspace):
    img = bpy.data.images.load(path)
    img.colorspace_settings.name = colorspace
    w, h = img.size
    if max(w, h) > size:
        img.scale(size, size)
    return img


def recolour_ordre(img, tint, spread, floor):
    """Camo ACU -> gris anthracite : on garde le motif (luminance) mais on le comprime."""
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(-1, 4)
    lin = px[:, :3]
    lum = lin @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    mean = float(np.mean(lum)) + 1e-5
    rel = lum / mean
    out = np.clip(floor + spread * (rel - 1.0), 0.0, 1.0)
    tint = np.array(tint, dtype=np.float32)
    px[:, :3] = np.clip(out[:, None] * tint[None, :] / max(float(np.mean(tint)), 1e-5), 0.0, 1.0)
    img.pixels.foreach_set(px.reshape(-1))
    img.update()


def adoucir(img, part, sombre=1.0):
    """Couleurs criardes ramenées vers un tissu lavé : les tons déjà sourds (peau, denim) ne changent presque pas."""
    w, h = img.size
    px = np.empty(w * h * 4, dtype=np.float32)
    img.pixels.foreach_get(px)
    px = px.reshape(-1, 4)
    c = px[:, :3]
    haut, bas = c.max(1), c.min(1)
    vif = np.clip(((haut - bas) / np.maximum(haut, 1e-4) - 0.62) / 0.2, 0, 1) * np.clip((haut - 0.25) / 0.2, 0, 1)
    lum = (c @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32) * 0.55 + haut * 0.45)[:, None]
    px[:, :3] = c + (lum + (c - lum) * (1 - part) - c) * vif[:, None]
    px[:, :3] *= 1 - (1 - sombre) * vif[:, None]
    img.pixels.foreach_set(px.reshape(-1))
    img.update()


def build_material(mat, imgs, rough, metal=0.0):
    mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    if imgs.get('color') is not None:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = imgs['color']
        nt.links.new(t.outputs['Color'], bsdf.inputs['Base Color'])
        if imgs.get('alpha'):
            nt.links.new(t.outputs['Alpha'], bsdf.inputs['Alpha'])
            for attr, val in (('blend_method', 'CLIP'), ('alpha_threshold', 0.5), ('surface_render_method', 'DITHERED')):
                try:
                    setattr(mat, attr, val)
                except Exception:
                    pass
    if imgs.get('normal') is not None:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = imgs['normal']
        n = nt.nodes.new('ShaderNodeNormalMap')
        n.inputs['Strength'].default_value = 0.7
        nt.links.new(t.outputs['Color'], n.inputs['Color'])
        nt.links.new(n.outputs['Normal'], bsdf.inputs['Normal'])


def pack_to_disk(img, path, fmt='JPEG', quality=86, rgba=False):
    scene = bpy.context.scene
    scene.render.image_settings.file_format = fmt
    scene.render.image_settings.quality = quality
    scene.render.image_settings.color_mode = 'RGBA' if rgba else 'RGB'
    img.save_render(filepath=path, scene=scene)
    out = bpy.data.images.load(path)
    out.colorspace_settings.name = img.colorspace_settings.name
    out.pack()
    return out


def process_body(spec, outdir, tmpdir):
    reset()
    folder = spec['folder']
    fbx = os.path.join(folder, 'Export', os.path.basename(folder) + '.fbx')
    tex = os.path.join(folder, 'Export')
    if not os.path.isdir(tex) or not find_tex(tex, 'body'):
        tex = os.path.join(folder, 'Textures')
    log('import', fbx)
    arm, meshes = import_rocketbox(fbx)
    log('normalisation')
    normalize(arm, meshes)
    log('normalisé')
    mesh = meshes[0]
    if len(meshes) > 1:
        bpy.ops.object.select_all(action='DESELECT')
        for m in meshes:
            m.select_set(True)
        bpy.context.view_layer.objects.active = meshes[0]
        bpy.ops.object.join()
        mesh = bpy.context.view_layer.objects.active
    log('décimation')
    tris0 = sum(len(p.vertices) - 2 for p in mesh.data.polygons)

    # décimation (avant le skinning dans la pile de modificateurs)
    ratio = spec.get('decimate', 0.5)
    if ratio < 0.999:
        mod = mesh.modifiers.new('dec', 'DECIMATE')
        mod.ratio = ratio
        mod.use_collapse_triangulate = True
        mesh.modifiers.move(len(mesh.modifiers) - 1, 0)
        with bpy.context.temp_override(object=mesh, active_object=mesh):
            bpy.ops.object.modifier_apply(modifier='dec')
    tris1 = sum(len(p.vertices) - 2 for p in mesh.data.polygons)

    log('matériaux')
    size = spec.get('tex', 1024)
    ordre = spec.get('ordre')
    for slot in mesh.material_slots:
        mat = slot.material
        low = mat.name.lower()
        kind = next((k for k in ('body', 'head', 'helmet', 'equipment', 'combat_knife', 'opacity', 'hair', 'cap', 'hat') if k in low), None)
        if kind is None:
            kind = low.split('_', 1)[-1]
        color = find_tex(tex, kind, 'color') or find_tex(tex, kind)
        normal = find_tex(tex, kind, 'normal')
        imgs = {}
        if color:
            csize = {'combat_knife': 256, 'opacity': 512, 'equipment': 768}.get(kind, size)
            c = load_scaled(color, csize, 'sRGB')
            if ordre and kind in ordre:
                recolour_ordre(c, **ordre[kind])
            if spec.get('adoucir') and kind == 'body':
                adoucir(c, *spec['adoucir'])
            if kind == 'opacity':
                imgs['color'] = pack_to_disk(c, os.path.join(tmpdir, f"{spec['id']}_{kind}_c.png"), 'PNG', rgba=True)
                imgs['alpha'] = True
            else:
                imgs['color'] = pack_to_disk(c, os.path.join(tmpdir, f"{spec['id']}_{kind}_c.jpg"), quality=84)
        if normal and kind not in ('combat_knife', 'opacity'):
            n = load_scaled(normal, min(size, 512), 'Non-Color')
            imgs['normal'] = pack_to_disk(n, os.path.join(tmpdir, f"{spec['id']}_{kind}_n.jpg"), quality=80)
        rough = {'opacity': 0.9, 'head': 0.55, 'body': 0.82, 'equipment': 0.7, 'helmet': 0.6, 'combat_knife': 0.35}.get(kind, 0.75)
        build_material(mat, imgs, rough, 0.6 if kind == 'combat_knife' else 0.0)
        mat.name = f"{spec['id']}_{kind}"

    mesh.name = spec['id']
    arm.name = 'Armature'
    bpy.ops.object.select_all(action='DESELECT')
    mesh.select_set(True)
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    out = os.path.join(outdir, spec['id'] + '.glb')
    bpy.ops.export_scene.gltf(
        filepath=out, export_format='GLB', use_selection=True, export_yup=True,
        export_image_format='JPEG', export_jpeg_quality=86, export_animations=False,
        export_skins=True, export_materials='EXPORT', export_apply=False)
    ys = [v.co.z for v in mesh.data.vertices]
    log(spec['id'], 'tris', tris0, '->', tris1, 'hauteur', round(max(ys), 2), 'sortie', out, os.path.getsize(out) // 1024, 'Ko')


# --------------------------------------------------------------------------- source étendue

def extended_nox_glb(path_out):
    """nox-1.glb + les trois chutes arrière Mixamo déjà cuites pour les gardes JANUS.

    Les clips `JANUS_BACK_FALL` (dist/m08-guard-fall-clip.js) sont des rotations locales par
    os `mixamorig:*` : on les ajoute comme animations glTF pour que l'importeur Blender fasse
    lui-même la conversion de repère (aucun calcul de rotation de notre côté).
    """
    import re
    import struct
    js = open(os.path.join(REPO, 'dist', 'm08-guard-fall-clip.js'), encoding='utf-8').read()
    data = json.loads(re.search(r'JANUS_BACK_FALL=(\[.*\]);', js, re.S).group(1))
    b = open(NOX_GLB, 'rb').read()
    jl = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + jl])
    binoff = 20 + jl + 8
    binlen = struct.unpack('<I', b[20 + jl:24 + jl])[0]
    bin_ = bytearray(b[binoff:binoff + binlen])
    names = {n.get('name'): i for i, n in enumerate(j['nodes'])}

    def add_view(arr, comp_type, typ, minmax=False):
        nonlocal bin_
        while len(bin_) % 4:
            bin_.append(0)
        off = len(bin_)
        raw = np.ascontiguousarray(arr, dtype='<f4').tobytes()
        bin_ += raw
        j['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': len(raw)})
        acc = {'bufferView': len(j['bufferViews']) - 1, 'componentType': 5126, 'count': len(arr), 'type': typ}
        if minmax:
            acc['min'] = [float(np.min(arr))]
            acc['max'] = [float(np.max(arr))]
        j['accessors'].append(acc)
        return len(j['accessors']) - 1

    for vi, clip in enumerate(data):
        frames = np.array(clip['frames'], dtype=np.float32)
        n = len(frames)
        times = np.arange(n, dtype=np.float32) / 30.0
        t_acc = add_view(times, 5126, 'SCALAR', True)
        samplers, channels = [], []
        for ji, jn in enumerate(clip['joints']):
            node = names.get('mixamorig:' + jn)
            if node is None:
                continue
            q = frames[:, 3 + ji * 4:7 + ji * 4]
            samplers.append({'input': t_acc, 'output': add_view(q, 5126, 'VEC4'), 'interpolation': 'LINEAR'})
            channels.append({'sampler': len(samplers) - 1, 'target': {'node': node, 'path': 'rotation'}})
        hn = names['mixamorig:Hips']
        rest = np.array(j['nodes'][hn].get('translation', [0, 0, 0]), dtype=np.float32)
        hip = rest[None, :] + frames[:, 0:3]
        samplers.append({'input': t_acc, 'output': add_view(hip, 5126, 'VEC3'), 'interpolation': 'LINEAR'})
        channels.append({'sampler': len(samplers) - 1, 'target': {'node': hn, 'path': 'translation'}})
        j.setdefault('animations', []).append({'name': f'janus_back_fall_{vi}', 'samplers': samplers, 'channels': channels})
    while len(bin_) % 4:
        bin_.append(0)
    j['buffers'][0]['byteLength'] = len(bin_)
    jb = json.dumps(j, separators=(',', ':')).encode('utf-8')
    while len(jb) % 4:
        jb += b' '
    out = bytearray()
    out += struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(jb) + 8 + len(bin_))
    out += struct.pack('<II', len(jb), 0x4E4F534A) + jb
    out += struct.pack('<II', len(bin_), 0x004E4942) + bytes(bin_)
    open(path_out, 'wb').write(out)
    return path_out


# --------------------------------------------------------------------------- mouvements

def rot3(m):
    return m.to_3x3()


def alignment(d_from, d_to):
    q = d_from.normalized().rotation_difference(d_to.normalized())
    return q.to_matrix()


def build_clips(outpath, body_fbx):
    reset()
    arm, meshes = import_rocketbox(body_fbx)
    normalize(arm, meshes)
    for m in meshes:
        bpy.data.objects.remove(m)
    bpy.ops.import_scene.gltf(filepath=extended_nox_glb(os.path.join(os.path.dirname(outpath), '_nox_ext.glb')))
    nx = next(o for o in bpy.data.objects if o.type == 'ARMATURE' and o is not arm)
    scene = bpy.context.scene

    tb = arm.data.bones
    sb = nx.data.bones
    Mn = nx.matrix_world
    # repos
    rest_t = {b[0]: (arm.matrix_world @ tb[b[0]].matrix_local).to_3x3() for b in BONES}
    rest_s = {b[1]: (Mn @ sb[b[1]].matrix_local).to_3x3() for b in BONES}

    def jt(name):
        return arm.matrix_world @ tb[name].head_local

    def js(name):
        return Mn @ sb[name].head_local

    relaxed = {}
    for tname, sname, tchild, schild in BONES:
        if tname in TERMINAL_PARENT:
            dt = jt(tname) - jt(TERMINAL_PARENT[tname])
            ds = js(sname) - js(SRC_TERMINAL_PARENT[sname])
        else:
            dt = jt(tchild) - jt(tname)
            ds = js(schild) - js(sname)
        relaxed[tname] = alignment(dt, ds) @ rest_t[tname]

    hip_scale = (jt('Bip01 Pelvis').z) / max(js('mixamorig:Hips').z, 1e-4)
    log('échelle bassin', round(hip_scale, 3))
    hip_rest_t = jt('Bip01 Pelvis')
    hip_rest_s = js('mixamorig:Hips')

    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'
    arm.animation_data_create()
    nx.animation_data_create()

    def use_source(name):
        act = bpy.data.actions[name]
        nx.animation_data.action = act
        if hasattr(nx.animation_data, 'action_slot') and act.slots:
            nx.animation_data.action_slot = act.slots[0]
        return act

    def sample(act_name, frame):
        act = use_source(act_name)
        f0, f1 = act.frame_range
        scene.frame_set(int(round(frame)))
        scene.frame_set(int(round(frame)))
        poses = {}
        for tname, sname, _, _ in BONES:
            poses[sname] = (Mn @ nx.pose.bones[sname].matrix).to_3x3()
        hip = Mn @ nx.pose.bones['mixamorig:Hips'].head
        return poses, hip

    parent_of = {b[0]: (tb[b[0]].parent.name if tb[b[0]].parent else None) for b in BONES}
    order = [b[0] for b in BONES]
    sname_of = {b[0]: b[1] for b in BONES}

    nla_tracks = []
    total_keys = 0
    for cname, spec in CLIPS.items():
        picks = {}
        if 'all' in spec:
            picks['lower'] = picks['upper'] = spec['all']
        else:
            picks['lower'], picks['upper'] = spec['lower'], spec['upper']
        for a in (picks['lower'][0], picks['upper'][0]):
            if a not in bpy.data.actions:
                raise SystemExit('clip source absent : ' + a)
        main_act = bpy.data.actions[picks['lower'][0]]
        f0, f1 = main_act.frame_range
        n = int(round(f1 - f0)) + 1
        stride = spec.get('stride', 1)
        maxk = spec.get('max', 10_000)
        if (n + stride - 1) // stride > maxk:
            stride = math.ceil(n / maxk)
        frames = list(range(0, n, stride))
        # nouvelle action
        act = bpy.data.actions.new(cname)
        arm.animation_data.action = act
        prev = {}
        hip_xy = []
        hips_data = []
        keyed = []
        for k, fo in enumerate(frames):
            data = {}
            for part in ('lower', 'upper'):
                aname, mode = picks[part]
                a = bpy.data.actions[aname]
                a0, a1 = a.frame_range
                length = int(round(a1 - a0)) + 1
                fs = a0 + (fo % length if mode == 'loop' else min(fo, length - 1))
                data[part] = sample(aname, fs)
            # (le squelette source est évalué avec la bonne action à chaque appel)
            rot_arm = {}
            for tname in order:
                part = 'lower' if tname in LOWER else 'upper'
                poses, hip = data[part]
                sname = sname_of[tname]
                D = poses[sname] @ rest_s[sname].inverted()
                R_des = D @ relaxed[tname]
                rot_arm[tname] = R_des
                par = parent_of[tname]
                if par is None:
                    Rp = Matrix.Identity(3)
                    Rrp = Matrix.Identity(3)
                else:
                    Rp = rot_arm[par] if par in rot_arm else (arm.matrix_world @ tb[par].matrix_local).to_3x3()
                    Rrp = (arm.matrix_world @ tb[par].matrix_local).to_3x3()
                B = rest_t[tname].inverted() @ Rrp @ Rp.inverted() @ R_des
                q = B.to_quaternion()
                if tname in prev and prev[tname].dot(q) < 0:
                    q.negate()
                prev[tname] = q
                pb = arm.pose.bones[tname]
                pb.rotation_quaternion = q
                pb.keyframe_insert('rotation_quaternion', frame=k + 1, group=tname)
                total_keys += 1
            poses, hip = data['lower']
            d = (hip - hip_rest_s) * hip_scale
            hips_data.append(d)
        mean_x = sum(d.x for d in hips_data) / len(hips_data)
        mean_y = sum(d.y for d in hips_data) / len(hips_data)
        pel = arm.pose.bones['Bip01 Pelvis']
        Rr = rest_t['Bip01 Pelvis']
        for k, d in enumerate(hips_data):
            delta = Vector((d.x - mean_x, d.y - mean_y, d.z))
            pel.location = Rr.inverted() @ delta
            pel.keyframe_insert('location', frame=k + 1, group='Bip01 Pelvis')
        tr = arm.animation_data.nla_tracks.new()
        tr.name = cname
        strip = tr.strips.new(cname, 1, act)
        arm.animation_data.action = None
        log('clip', cname, len(frames), 'images')
    # export armature seule + clips
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(
        filepath=outpath, export_format='GLB', use_selection=True, export_yup=True,
        export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True,
        export_frame_range=False, export_optimize_animation_size=True, export_skins=True)
    compact_clips(outpath)
    log('clips', outpath, os.path.getsize(outpath) // 1024, 'Ko')


def compact_clips(path):
    """Ne garde que les rotations des 22 os pilotés + la translation du bassin (≈ 1/6 du poids)."""
    import struct
    b = open(path, 'rb').read()
    jl = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + jl])
    binoff = 20 + jl + 8
    binlen = struct.unpack('<I', b[20 + jl:24 + jl])[0]
    src = b[binoff:binoff + binlen]
    driven = {t[0].replace(' ', '_') for t in BONES}
    names = [n.get('name', '').replace(' ', '_') for n in j['nodes']]
    nb = bytearray()
    views, accs, remap = [], [], {}

    def move(ai):
        if ai in remap:
            return remap[ai]
        a = dict(j['accessors'][ai])
        bv = j['bufferViews'][a['bufferView']]
        comps = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[a['type']]
        size = a['count'] * comps * 4
        raw = src[bv.get('byteOffset', 0) + a.get('byteOffset', 0):][:size]
        while len(nb) % 4:
            nb.append(0)
        views.append({'buffer': 0, 'byteOffset': len(nb), 'byteLength': size})
        nb.extend(raw)
        a['bufferView'] = len(views) - 1
        a.pop('byteOffset', None)
        accs.append(a)
        remap[ai] = len(accs) - 1
        return remap[ai]

    kept = 0
    for anim in j['animations']:
        samplers, channels, smap = [], [], {}
        for ch in anim['channels']:
            nm = names[ch['target']['node']]
            path_ = ch['target']['path']
            if not ((path_ == 'rotation' and nm in driven) or (path_ == 'translation' and nm == 'Bip01_Pelvis')):
                continue
            si = ch['sampler']
            if si not in smap:
                sm = dict(anim['samplers'][si])
                sm['input'] = move(sm['input'])
                sm['output'] = move(sm['output'])
                smap[si] = len(samplers)
                samplers.append(sm)
            channels.append({'sampler': smap[si], 'target': dict(ch['target'])})
            kept += 1
        anim['samplers'], anim['channels'] = samplers, channels
    j['accessors'], j['bufferViews'] = accs, views
    j['buffers'] = [{'byteLength': len(nb)}]
    j.pop('skins', None)
    for n in j['nodes']:
        n.pop('skin', None)
        n.pop('mesh', None)
    while len(nb) % 4:
        nb.append(0)
    jb = json.dumps(j, separators=(',', ':')).encode()
    while len(jb) % 4:
        jb += b' '
    out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(jb) + 8 + len(nb))
    out += struct.pack('<II', len(jb), 0x4E4F534A) + jb + struct.pack('<II', len(nb), 0x004E4942) + bytes(nb)
    open(path, 'wb').write(out)
    log('compacté', path, len(out) // 1024, 'Ko', kept, 'canaux')


def main():
    argv = sys.argv[sys.argv.index('--') + 1:]
    cmd, cfgp = argv[0], argv[1]
    cfg = json.load(open(cfgp))
    out = cfg['out']
    os.makedirs(out, exist_ok=True)
    tmp = cfg.get('tmp') or os.path.join(out, '_tmp')
    os.makedirs(tmp, exist_ok=True)
    if cmd == 'bodies':
        only = set(argv[2:])
        for spec in cfg['bodies']:
            if only and spec['id'] not in only:
                continue
            spec = dict(cfg.get('defaults', {}), **spec)
            process_body(spec, out, tmp)
    elif cmd == 'clips':
        build_clips(os.path.join(out, cfg.get('clips_name', 'human-clips.glb')), cfg['clips_body'])
    else:
        raise SystemExit('commande inconnue')


if __name__ == '__main__':
    main()
