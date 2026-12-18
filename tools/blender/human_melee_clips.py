"""Coups de poing et de pied pour les humains Rocketbox de Pink Wars (mouvements libres CC0).

  python human_melee_clips.py <UAL1_Standard.glb> <Rig_Medium_CombatMelee.glb> <sortie.glb>

Sources (toutes deux CC0, aucune connexion requise) :
  - Quaternius, « Universal Animation Library [Standard] » : Punch_Jab, Punch_Cross.
  - Kay Lousberg (KayKit), « Character Animations 1.1 » : Melee_Unarmed_Attack_Kick, Melee_Unarmed_Attack_Punch_A.

Le transfert reprend l'algorithme de `human_roster.py` (os par os, dans le repère du monde) :

    R_cible(t) = D(t) · Q · R_repos_cible          avec  D(t) = R_src(t) · R_repos_src⁻¹

La cible est le squelette « Bip01 » des corps Rocketbox déjà dans le jeu (lu dans `ordre_m1.glb`, maillage retiré) ;
les clips sortent donc à côté de `human-clips.glb` et s'appliquent à tous les corps. Un os qui n'existe pas dans la source
(KayKit n'a ni cou ni clavicule) garde la pose de repos. Le bassin reste en place (translation moyenne retirée), seule sa hauteur
est reprise ; aucun mouvement n'est inventé.
"""
import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import human_roster as HR  # noqa: E402  (BONES, LOWER, TERMINAL_PARENT, reset, log, alignment, compact_clips)

REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
BODY_GLB = os.path.join(REPO, 'dist', 'assets', 'humans', 'ordre_m1.glb')

# os Mixamo (nom du tableau BONES de human_roster) -> os de chaque bibliothèque libre
MIXAMO = [b[1] for b in HR.BONES]

UAL = {
    'mixamorig:Hips': 'pelvis', 'mixamorig:Spine': 'spine_01', 'mixamorig:Spine1': 'spine_02', 'mixamorig:Spine2': 'spine_03',
    'mixamorig:Neck': 'neck_01', 'mixamorig:Head': 'Head',
    'mixamorig:LeftShoulder': 'clavicle_l', 'mixamorig:LeftArm': 'upperarm_l', 'mixamorig:LeftForeArm': 'lowerarm_l',
    'mixamorig:LeftHand': 'hand_l', 'mixamorig:RightShoulder': 'clavicle_r', 'mixamorig:RightArm': 'upperarm_r',
    'mixamorig:RightForeArm': 'lowerarm_r', 'mixamorig:RightHand': 'hand_r',
    'mixamorig:LeftUpLeg': 'thigh_l', 'mixamorig:LeftLeg': 'calf_l', 'mixamorig:LeftFoot': 'foot_l', 'mixamorig:LeftToeBase': 'ball_l',
    'mixamorig:RightUpLeg': 'thigh_r', 'mixamorig:RightLeg': 'calf_r', 'mixamorig:RightFoot': 'foot_r', 'mixamorig:RightToeBase': 'ball_r',
}
KAYKIT = {
    'mixamorig:Hips': 'hips', 'mixamorig:Spine': 'spine', 'mixamorig:Spine1': 'chest', 'mixamorig:Spine2': None,
    'mixamorig:Neck': None, 'mixamorig:Head': 'head',
    'mixamorig:LeftShoulder': None, 'mixamorig:LeftArm': 'upperarm.l', 'mixamorig:LeftForeArm': 'lowerarm.l', 'mixamorig:LeftHand': 'hand.l',
    'mixamorig:RightShoulder': None, 'mixamorig:RightArm': 'upperarm.r', 'mixamorig:RightForeArm': 'lowerarm.r', 'mixamorig:RightHand': 'hand.r',
    'mixamorig:LeftUpLeg': 'upperleg.l', 'mixamorig:LeftLeg': 'lowerleg.l', 'mixamorig:LeftFoot': 'foot.l', 'mixamorig:LeftToeBase': 'toes.l',
    'mixamorig:RightUpLeg': 'upperleg.r', 'mixamorig:RightLeg': 'lowerleg.r', 'mixamorig:RightFoot': 'foot.r', 'mixamorig:RightToeBase': 'toes.r',
}
# KayKit n'a que deux os de tronc : le « enfant » de direction de la poitrine est la tête.
KAYKIT_CHILD = {'mixamorig:Spine1': 'head'}

# nom de clip -> (bibliothèque, action source)
CLIPS = {
    'punch_jab': ('ual', 'Punch_Jab'),
    'punch_cross': ('ual', 'Punch_Cross'),
    'kick': ('kaykit', 'Melee_Unarmed_Attack_Kick'),
    'punch_a': ('kaykit', 'Melee_Unarmed_Attack_Punch_A'),
}


def import_source(path, before):
    bpy.ops.import_scene.gltf(filepath=path)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE' and o not in before)
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and o.parent in (arm, None) and o not in before]:
        bpy.data.objects.remove(o)
    return arm


def retarget(arm, nx, smap, schild_override, wanted):
    """Ajoute à `arm` (cible) une action par clip demandé, tirée de la source `nx`."""
    scene = bpy.context.scene
    tb, sb = arm.data.bones, nx.data.bones
    Mn = nx.matrix_world
    rows = []
    for tname, sname_mx, tchild, schild_mx in HR.BONES:
        s = smap.get(sname_mx)
        sc = schild_override.get(sname_mx) or smap.get(schild_mx)
        rows.append((tname, s, tchild, sc, sname_mx))
    rest_t = {r[0]: (arm.matrix_world @ tb[r[0]].matrix_local).to_3x3() for r in rows}
    rest_s = {r[1]: (Mn @ sb[r[1]].matrix_local).to_3x3() for r in rows if r[1]}

    def jt(n):
        return arm.matrix_world @ tb[n].head_local

    def js(n):
        return Mn @ sb[n].head_local

    relaxed = {}
    src_term = {HR.BONES[i][0]: None for i in range(len(HR.BONES))}
    for tname, s, tchild, sc, mx in rows:
        if s is None or sc is None:
            relaxed[tname] = rest_t[tname]
            continue
        if tname in HR.TERMINAL_PARENT:
            par_mx = HR.SRC_TERMINAL_PARENT[mx]
            sp = smap.get(par_mx)
            if sp is None:
                relaxed[tname] = rest_t[tname]
                continue
            dt = jt(tname) - jt(HR.TERMINAL_PARENT[tname])
            ds = js(s) - js(sp)
        else:
            dt = jt(tchild) - jt(tname)
            ds = js(sc) - js(s)
        if ds.length < 1e-6 or dt.length < 1e-6:
            relaxed[tname] = rest_t[tname]
            continue
        relaxed[tname] = HR.alignment(dt, ds) @ rest_t[tname]
    hip_s = smap['mixamorig:Hips']
    hip_scale = jt('Bip01 Pelvis').z / max(js(hip_s).z, 1e-4)
    hip_rest_s = js(hip_s)
    HR.log('échelle bassin', round(hip_scale, 3))

    for pb in arm.pose.bones:
        pb.rotation_mode = 'QUATERNION'
    arm.animation_data_create()
    nx.animation_data_create()
    parent_of = {r[0]: (tb[r[0]].parent.name if tb[r[0]].parent else None) for r in rows}
    sname_of = {r[0]: r[1] for r in rows}
    order = [r[0] for r in rows]

    for cname, aname in wanted:
        act_src = bpy.data.actions[aname]
        nx.animation_data.action = act_src
        if hasattr(nx.animation_data, 'action_slot') and act_src.slots:
            nx.animation_data.action_slot = act_src.slots[0]
        f0, f1 = act_src.frame_range
        n = int(round(f1 - f0)) + 1
        act = bpy.data.actions.new(cname)
        arm.animation_data.action = act
        prev, rot_arm, hips = {}, {}, []
        for k in range(n):
            scene.frame_set(int(round(f0 + k)))
            scene.frame_set(int(round(f0 + k)))
            rot_arm.clear()
            for tname in order:
                sname = sname_of[tname]
                if sname is None:
                    R_des = relaxed[tname]
                else:
                    Rs = (Mn @ nx.pose.bones[sname].matrix).to_3x3()
                    D = Rs @ rest_s[sname].inverted()
                    R_des = D @ relaxed[tname]
                rot_arm[tname] = R_des
                par = parent_of[tname]
                Rrp = Matrix.Identity(3) if par is None else (arm.matrix_world @ tb[par].matrix_local).to_3x3()
                Rp = Matrix.Identity(3) if par is None else rot_arm[par]
                B = rest_t[tname].inverted() @ Rrp @ Rp.inverted() @ R_des
                q = B.to_quaternion()
                if tname in prev and prev[tname].dot(q) < 0:
                    q.negate()
                prev[tname] = q
                pb = arm.pose.bones[tname]
                pb.rotation_quaternion = q
                pb.keyframe_insert('rotation_quaternion', frame=k + 1, group=tname)
            hips.append((Mn @ nx.pose.bones[hip_s].head - hip_rest_s) * hip_scale)
        mx = sum(h.x for h in hips) / len(hips)
        my = sum(h.y for h in hips) / len(hips)
        pel, Rr = arm.pose.bones['Bip01 Pelvis'], rest_t['Bip01 Pelvis']
        for k, h in enumerate(hips):
            pel.location = Rr.inverted() @ Vector((h.x - mx, h.y - my, h.z))
            pel.keyframe_insert('location', frame=k + 1, group='Bip01 Pelvis')
        tr = arm.animation_data.nla_tracks.new()
        tr.name = cname
        tr.strips.new(cname, 1, act)
        arm.animation_data.action = None
        HR.log('clip', cname, n, 'images', '(' + aname + ')')


def main():
    ual, kaykit, out = sys.argv[sys.argv.index('--') + 1:][:3]
    HR.reset()
    bpy.ops.import_scene.gltf(filepath=BODY_GLB)
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
    for o in [o for o in bpy.data.objects if o.type == 'MESH']:
        bpy.data.objects.remove(o)
    if arm.animation_data:
        arm.animation_data_clear()
    for a in list(bpy.data.actions):
        bpy.data.actions.remove(a)
    for pb in arm.pose.bones:
        pb.location, pb.rotation_quaternion, pb.scale = (0, 0, 0), (1, 0, 0, 0), (1, 1, 1)
    bpy.context.view_layer.update()
    HR.log('cible', arm.name, len(arm.data.bones), 'os')
    for path, smap, over, lib in ((ual, UAL, {}, 'ual'), (kaykit, KAYKIT, KAYKIT_CHILD, 'kaykit')):
        before = set(bpy.data.objects)
        have = set(a.name for a in bpy.data.actions)
        nx = import_source(path, before)
        wanted = [(c, a) for c, (l, a) in CLIPS.items() if l == lib]
        # les deux bibliothèques ont des actions de même nom : on lit celles qui viennent d'être importées
        new = [a for a in bpy.data.actions if a.name not in have]
        names = {a.name for a in new}
        for c, a in wanted:
            if a not in names:
                raise SystemExit('action absente : ' + a)
        retarget(arm, nx, smap, over, wanted)
        bpy.data.objects.remove(nx)
    for a in [a for a in bpy.data.actions if a.name not in CLIPS]:
        a.use_fake_user = False
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_yup=True,
                              export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True,
                              export_frame_range=False, export_optimize_animation_size=True, export_skins=True)
    HR.compact_clips(out)
    HR.log('écrit', out, os.path.getsize(out) // 1024, 'Ko')


if __name__ == '__main__':
    main()
