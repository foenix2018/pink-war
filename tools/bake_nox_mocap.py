#!/usr/bin/env python3
"""Recible des captures de mouvement sur le squelette de NOX-1 (squelette Mixamo « mixamorig: », ≈ 1 m de haut) et les
ajoute à son GLB sous les noms « nox_* » (le maillage, les poids et les clips d'origine ne sont pas touchés).

Même méthode que tools/bake_civil_mocap.py (alignement des poses de repos os par os, torsion de repos de la cible
conservée, bassin mis à l'échelle de la hauteur de hanche, avancée retirée : le jeu déplace le personnage), avec en plus :
  - deux familles de sources : FBX Mixamo (convertis par tools/blender/fbx2glb_mixamo.py) et « Universal Animation
    Library » de Quaternius (CC0, noms d'os convertis en noms Mixamo) ;
  - des mouvements à jouer une fois (saut, roulade, glissade, escalade) : la course du bassin (avancée « travel »,
    montée « rise », en mètres à l'échelle de NOX) est publiée dans extras pour que le jeu déplace NOX en conséquence ;
  - un écartement des bras (« arm_out », degrés, autour de l'axe avant) : NOX a un torse large et des bras courts, les
    balancements de bras d'un humain traversent son buste.

Usage : python3 tools/bake_nox_mocap.py <dossier GLB Mixamo> <UAL1.glb> <UAL2.glb> <nox.glb> [sortie.glb]
"""
import json, math, os, struct, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bake_civil_mocap as B  # noqa: E402

UAL_ALIAS = {'pelvis': 'Hips', 'spine_01': 'Spine', 'spine_02': 'Spine1', 'spine_03': 'Spine2', 'neck_01': 'Neck',
             'Head': 'Head'}
for _s, _S in (('l', 'Left'), ('r', 'Right')):
    UAL_ALIAS.update({f'clavicle_{_s}': _S + 'Shoulder', f'upperarm_{_s}': _S + 'Arm', f'lowerarm_{_s}': _S + 'ForeArm',
                      f'hand_{_s}': _S + 'Hand', f'thigh_{_s}': _S + 'UpLeg', f'calf_{_s}': _S + 'Leg',
                      f'foot_{_s}': _S + 'Foot', f'ball_{_s}': _S + 'ToeBase', f'ball_leaf_{_s}': _S + 'Toe_End'})
    for _f, _F in (('index', 'Index'), ('middle', 'Middle'), ('ring', 'Ring'), ('pinky', 'Pinky'), ('thumb', 'Thumb')):
        for _k in (1, 2, 3):
            UAL_ALIAS[f'{_f}_0{_k}_{_s}'] = f'{_S}Hand{_F}{_k}'
        UAL_ALIAS[f'{_f}_04_leaf_{_s}'] = f'{_S}Hand{_F}4'

# nom → (source, images/s, lecture inversée, mode, écartement des bras en degrés)
#   source : « fichier » (GLB Mixamo du dossier) ou « UAL1:Animation » / « UAL2:Animation »
#   mode   : loop = cycle ; once = mouvement joué une fois ; air = joué une fois, montée du bassin retirée
CLIPS = {
    'nox_idle': ('idle', 10, False, 'loop', 0),
    'nox_walk': ('walking', 30, False, 'loop', 7),
    'nox_run': ('running', 30, False, 'loop', 12),
    'nox_sprint': ('fast_run', 30, False, 'loop', 14),
    'nox_ninjaRun': ('naruto_run', 30, False, 'loop', 0),
    'nox_walkBack': ('walking_backwards', 30, False, 'loop', 7),
    'nox_runBack': ('running_backwards', 30, False, 'loop', 12),
    'nox_walkLeft': ('left_strafe_walking', 30, False, 'loop', 7),
    'nox_walkRight': ('right_strafe_walking', 30, False, 'loop', 7),
    'nox_runLeft': ('left_strafe', 30, False, 'loop', 12),
    'nox_runRight': ('right_strafe', 30, False, 'loop', 12),
    'nox_crouchIdle': ('crouch_idle', 15, False, 'loop', 4),
    'nox_crouchWalk': ('sneaking_forward', 30, False, 'loop', 7),
    'nox_crouchBack': ('sneaking_forward', 30, True, 'loop', 7),
    'nox_crouchLeft': ('crouched_sneaking_left', 30, False, 'loop', 7),
    'nox_crouchRight': ('crouched_sneaking_right', 30, False, 'loop', 7),
    'nox_crouchDown': ('standing_to_crouched', 30, False, 'once', 4),
    'nox_crouchUp': ('crouched_to_standing', 30, False, 'once', 4),
    'nox_jump': ('jump', 30, False, 'air', 0),
    'nox_doubleJump': ('jump_double', 30, False, 'air', 0),
    'nox_fall': ('falling_idle', 15, False, 'loop', 0),
    'nox_land': ('landing', 30, False, 'once', 0),
    'nox_landHard': ('landing_2', 30, False, 'once', 0),
    'nox_hit': ('pain_back', 30, False, 'once', 0),
    'nox_rifleAim': ('rifle_aiming_idle', 15, False, 'loop', 0),
    'nox_rifleIdle': ('rifle_idle', 10, False, 'loop', 0),
    'nox_pistolAim': ('pistol_aiming_idle', 15, False, 'loop', 0),
    'nox_roll': ('UAL1:Roll', 30, False, 'once', 0),
    'nox_slideStart': ('UAL2:Slide_Start', 30, False, 'once', 0),
    'nox_slideLoop': ('UAL2:Slide_Loop', 30, False, 'loop', 0),
    'nox_slideExit': ('UAL2:Slide_Exit', 30, False, 'once', 0),
    'nox_climb': ('UAL2:ClimbUp_1m_RM', 30, False, 'once', 0),
    'nox_flipStart': ('UAL2:NinjaJump_Start', 30, False, 'once', 0),
    'nox_flipLoop': ('UAL2:NinjaJump_Idle_Loop', 30, False, 'loop', 0),
    'nox_flipLand': ('UAL2:NinjaJump_Land', 30, False, 'once', 0),
    'nox_knockback': ('UAL2:Hit_Knockback', 30, False, 'once', 0),
    'nox_pistolReload': ('UAL1:Pistol_Reload', 30, False, 'once', 0),
    'nox_punch': ('UAL1:Punch_Cross', 30, False, 'once', 0),
}
SKIP = B.SKIP | {'Toe_End'}
ARM_CHAIN = {s + k for s in ('Left', 'Right') for k in
             ('Arm', 'ForeArm', 'Hand') + tuple(f'Hand{f}{n}' for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky')
                                                for n in (1, 2, 3))}


def rot_z(deg):
    a = math.radians(deg)
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])


class Source(B.Source):
    """GLB Mixamo (une animation) ou animation nommée d'un pack UAL (noms d'os convertis)."""

    def __init__(self, path, anim=None):
        self.j, self.bin = B.read_glb(path)
        j = self.j
        self.name = {}
        for i, n in enumerate(j['nodes']):
            nm = n.get('name', '').split(':')[-1]
            self.name[UAL_ALIAS.get(nm, nm)] = i
        self.rest, self.par = B.rest_world(j)
        if anim:
            anims = [a for a in j['animations'] if a['name'] == anim]
            assert anims, f'{anim} absente de {path}'
            a = anims[0]
        else:
            a = j['animations'][0]
        self.tracks = {}
        times = None
        for ch in a['channels']:
            smp = a['samplers'][ch['sampler']]
            t = B.accessor(j, self.bin, smp['input'])[:, 0]
            v = B.accessor(j, self.bin, smp['output'])
            self.tracks[(ch['target']['node'], ch['target']['path'])] = (t, v)
            times = t if times is None or len(t) > len(times) else times
        self.times = times
        self.duration = float(times[-1] - times[0])


def bake(mx_dir, ual1, ual2, target_path, out_path):
    tj, tbin = B.read_glb(target_path)
    joints = tj['skins'][0]['joints']
    tname = {tj['nodes'][i]['name'].split(':')[-1]: i for i in joints}
    trest, tpar = B.rest_world(tj)
    ual = {'UAL1': ual1, 'UAL2': ual2}
    ref = Source(os.path.join(mx_dir, 'idle.glb'))
    neutral = {}
    for b in B.NEUTRAL_BONES:
        qs = []
        for t in np.linspace(ref.times[0], ref.times[-1], 48):
            q = B.mat_to_quat(B.ortho(ref.world(t)(ref.name[b])[:3, :3]))
            if qs and np.dot(q, qs[0]) < 0:
                q = -q
            qs.append(q)
        q = np.mean(qs, axis=0)
        neutral[b] = B.ortho(B.quat_to_mat(q / np.linalg.norm(q)))
    new_anims, report = [], {}
    for clip, (fname, fps, reverse, mode, arm_out) in CLIPS.items():
        if ':' in fname:
            pack, anim = fname.split(':')
            src = Source(ual[pack], anim)
            use_neutral = False
        else:
            src = Source(os.path.join(mx_dir, fname + '.glb'))
            use_neutral = True
        bones = [b for b in tname if b not in SKIP and b in src.name and not b.endswith('_End') and not b.endswith('4')]
        align = {}
        for b in bones:
            c = B.AIM.get(b)
            if c and c in tname and c in src.name:
                dt = trest(tname[c])[:3, 3] - trest(tname[b])[:3, 3]
                ds = src.rest(src.name[c])[:3, 3] - src.rest(src.name[b])[:3, 3]
                align[b] = B.from_to(dt, ds) if np.linalg.norm(dt) > 1e-6 and np.linalg.norm(ds) > 1e-6 else np.eye(3)
            else:
                align[b] = np.eye(3)
        Rs_rest = {b: B.ortho(src.rest(src.name[b])[:3, :3]) for b in bones}
        Rt_rest = {b: B.ortho(trest(tname[b])[:3, :3]) for b in bones}
        hs = src.name['Hips']
        k = trest(tname['Hips'])[1, 3] / src.rest(hs)[1, 3]
        n = max(2, int(round(src.duration * fps)) + 1)
        ts = np.linspace(src.times[0], src.times[-1], n)
        rot = {b: [] for b in bones}
        hip, lfoot = [], []
        sides = {b: (1 if b.startswith('Left') else -1) for b in bones if b in ARM_CHAIN}
        for t in ts:
            w = src.world(t)
            W = {}
            for b in bones:
                if use_neutral and b in neutral:
                    W[b] = B.ortho(w(src.name[b])[:3, :3]) @ neutral[b].T @ Rt_rest[b]
                else:
                    W[b] = B.ortho(w(src.name[b])[:3, :3]) @ Rs_rest[b].T @ align[b] @ Rt_rest[b]
                if arm_out and b in sides:
                    W[b] = rot_z(sides[b] * arm_out) @ W[b]

            def tworld(i):
                nm = tj['nodes'][i]['name'].split(':')[-1]
                if nm in W:
                    return W[nm]
                p = tpar.get(i)
                return (tworld(p) if p is not None else np.eye(3)) @ B.ortho(B.trs(tj['nodes'][i])[:3, :3])
            for b in bones:
                p = tpar.get(tname[b])
                pw = tworld(p) if p is not None else np.eye(3)
                rot[b].append(B.mat_to_quat(pw.T @ W[b]))
            hip.append(w(hs)[:3, 3].copy())
            lfoot.append(w(src.name['LeftFoot'])[:3, 3] - w(hs)[:3, 3])
        hip = np.array(hip)
        drift = hip[-1] - hip[0]
        u = (ts - ts[0]) / max(ts[-1] - ts[0], 1e-9)
        looping = mode == 'loop'
        speed = float(np.hypot(drift[0], drift[2]) / max(src.duration, 1e-6) * k) if looping else 0.0
        travel = [round(float(drift[0] * k), 3), round(float(drift[2] * k), 3)]
        rise = round(float(drift[1] * k), 3)
        hip_rel = hip - hip[0] + np.array([0, hip[0][1] - src.rest(hs)[1, 3], 0])
        if looping or mode in ('air', 'once'):
            hip_rel[:, 0] -= drift[0] * u
            hip_rel[:, 2] -= drift[2] * u
        if mode == 'air':
            hip_rel[:, 1] -= drift[1] * u
        if looping:
            hip_rel[:, 0] -= hip_rel[:, 0].mean()
            hip_rel[:, 2] -= hip_rel[:, 2].mean()
        else:
            hip_rel[:, 0] -= hip_rel[0, 0]
            hip_rel[:, 2] -= hip_rel[0, 2]
        hips_world = trest(tname['Hips'])[:3, 3] + hip_rel * k
        hp = tpar.get(tname['Hips'])
        hp_inv = np.linalg.inv(trest(hp)) if hp is not None else np.eye(4)
        hips_local = np.array([(hp_inv @ np.append(p, 1))[:3] for p in hips_world])
        shift = 0
        if looping and speed > .2:
            dirn = np.array([drift[0], drift[2]]) / max(np.hypot(drift[0], drift[2]), 1e-9)
            if reverse:
                dirn = -dirn
            lf = np.array(lfoot)
            lead = lf[:-1, 0] * dirn[0] + lf[:-1, 2] * dirn[1]
            if reverse:
                lead = lead[::-1]
            shift = int(np.argmax(lead))
        if reverse:
            for b in bones:
                rot[b] = rot[b][::-1]
            hips_local = hips_local[::-1]
        if shift:
            for b in bones:
                body = list(rot[b][:-1])
                rot[b] = body[shift:] + body[:shift]
                rot[b].append(rot[b][0])
            body = list(hips_local[:-1])
            body = body[shift:] + body[:shift]
            hips_local = np.array(body + [body[0]])
        for b in bones:
            q = np.array(rot[b])
            for i in range(1, len(q)):
                if np.dot(q[i], q[i - 1]) < 0:
                    q[i] = -q[i]
            rot[b] = q
        new_anims.append((clip, ts - ts[0], rot, hips_local, speed, mode, travel, rise))
        report[clip] = {'source': fname, 'duration': round(float(ts[-1] - ts[0]), 3), 'frames': n, 'speed': round(speed, 3),
                        'travel': travel, 'rise': rise, 'mode': mode, 'phase_shift': shift, 'arm_out': arm_out}
        print(f'{clip:18s} {fname:26s} {n:4d} images {report[clip]["duration"]:.2f} s  v {speed:.2f} m/s  '
              f'avancée {travel}  montée {rise}')

    tj['animations'] = [a for a in tj.get('animations', []) if not a.get('name', '').startswith('nox_')]
    blob = bytearray()

    def add(arr, typ):
        nonlocal blob
        a = np.ascontiguousarray(arr, dtype=np.float32)
        while (len(tbin) + len(blob)) % 4:
            blob += b'\0'
        off = len(tbin) + len(blob)
        blob += a.tobytes()
        tj['bufferViews'].append({'buffer': 0, 'byteOffset': off, 'byteLength': a.nbytes})
        acc = {'bufferView': len(tj['bufferViews']) - 1, 'componentType': 5126, 'count': int(a.shape[0]), 'type': typ}
        if typ == 'SCALAR':
            acc['min'], acc['max'] = [float(a.min())], [float(a.max())]
        tj['accessors'].append(acc)
        return len(tj['accessors']) - 1
    for clip, times, rot, hips_local, speed, mode, travel, rise in new_anims:
        ti = add(times.reshape(-1, 1), 'SCALAR')
        samplers, channels = [], []
        for b, q in rot.items():
            samplers.append({'input': ti, 'output': add(q, 'VEC4'), 'interpolation': 'LINEAR'})
            channels.append({'sampler': len(samplers) - 1, 'target': {'node': tname[b], 'path': 'rotation'}})
        samplers.append({'input': ti, 'output': add(hips_local, 'VEC3'), 'interpolation': 'LINEAR'})
        channels.append({'sampler': len(samplers) - 1, 'target': {'node': tname['Hips'], 'path': 'translation'}})
        tj.setdefault('animations', []).append({'name': clip, 'samplers': samplers, 'channels': channels,
                                               'extras': {'speed': round(speed, 3), 'loop': mode == 'loop',
                                                          'travel': travel, 'rise': rise, 'source': 'Mixamo / Quaternius UAL'}})
    tbin += blob
    while len(tbin) % 4:
        tbin += b'\0'
    tj['buffers'][0]['byteLength'] = len(tbin)
    js = json.dumps(tj, separators=(',', ':')).encode()
    while len(js) % 4:
        js += b' '
    out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(tbin))
    out += struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(tbin), 0x004E4942) + bytes(tbin)
    open(out_path, 'wb').write(out)
    print('écrit', out_path, len(out), 'octets')
    return report


if __name__ == '__main__':
    if len(sys.argv) < 5:
        sys.exit(__doc__)
    rep = bake(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5] if len(sys.argv) > 5 else sys.argv[4])
    print(json.dumps(rep))
