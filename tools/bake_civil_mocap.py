#!/usr/bin/env python3
"""Recible des captures de mouvement Mixamo (squelette « mixamorig: ») sur le squelette civil de GHJU / LYLU et les
ajoute au GLB sous les noms attendus par la planque (civil_idle, civil_walk, …). Le maillage, les poids et les morphes
du GLB ne sont pas touchés : seules des animations sont ajoutées (anciennes animations « civil_* » remplacées).

Méthode (par image, en repère monde glTF) :
  W_cible(os) = W_source(os, t) · W_source_repos(os)⁻¹ · A(os) · W_cible_repos(os)
où A(os) aligne la direction de repos de l'os cible sur celle de l'os source (pose en A contre pose en T) : la cible
reproduit l'attitude de la source, et garde sa propre torsion de repos. Le bassin suit la source à l'échelle de la
hauteur de hanche ; la dérive horizontale (avancée du personnage) est retirée, le jeu déplace lui-même le héros.

Sources : GLB obtenus par `fbx2glb` (Blender) à partir des FBX Mixamo du dépôt public webaverse/app (révision et
empreintes dans dist/assets/motion/mixamo-sources.json). Usage :
  python3 tools/bake_civil_mocap.py <dossier des GLB source> <civil.glb> [sortie.glb]
"""
import json, math, os, struct, sys
import numpy as np

# nom du jeu -> (fichier source, images/s de sortie, lecture inversée)
CLIPS = {
    'civil_idle': ('idle', 12, False),
    'civil_walk': ('walking', 30, False),
    'civil_run': ('running', 30, False),
    'civil_walkBack': ('walking_backwards', 30, False),
    'civil_runBack': ('running_backwards', 30, False),
    'civil_walkLeft': ('left_strafe_walking', 30, False),
    'civil_walkRight': ('right_strafe_walking', 30, False),
    'civil_runLeft': ('left_strafe', 30, False),
    'civil_runRight': ('right_strafe', 30, False),
    'civil_crouchIdle': ('Crouch_Idle', 15, False),
    'civil_crouchWalk': ('Sneaking_Forward', 30, False),
    'civil_crouchBack': ('Sneaking_Forward', 30, True),
    'civil_crouchLeft': ('Crouched_Sneaking_Left', 30, False),
    'civil_crouchRight': ('Crouched_Sneaking_Right', 30, False),
}
SKIP = {'WeaponR', 'Jaw', 'LeftEye', 'RightEye'}
# Cou et tête : la source « idle » garde la tête penchée d'environ 20° (vers le sol), et la direction absolue recopiée
# faisait baisser les yeux du héros et ouvrait son col. Pour ces os on transfère l'écart à la posture neutre de la
# source (moyenne du clip idle) : au repos le héros regarde droit devant (sa pose de repos), et les hochements de la
# marche, de la course ou de l'accroupi restent ceux de la capture.
NEUTRAL_BONES = ('Neck', 'Head')
NEUTRAL_CLIP = 'idle'
# enfant qui donne la direction de l'os (alignement des poses de repos)
AIM = {'Hips': 'Spine', 'Spine': 'Spine1', 'Spine1': 'Spine2', 'Spine2': 'Neck', 'Neck': 'Head', 'Head': 'HeadTop_End'}
for s in ('Left', 'Right'):
    AIM.update({s + 'Shoulder': s + 'Arm', s + 'Arm': s + 'ForeArm', s + 'ForeArm': s + 'Hand', s + 'Hand': s + 'HandMiddle1',
                s + 'UpLeg': s + 'Leg', s + 'Leg': s + 'Foot', s + 'Foot': s + 'ToeBase', s + 'ToeBase': s + 'Toe_End'})
    for f in ('Thumb', 'Index', 'Middle', 'Ring', 'Pinky'):
        for k in (1, 2, 3):
            AIM[f'{s}Hand{f}{k}'] = f'{s}Hand{f}{k + 1}'

COMP = {5126: (np.float32, 4), 5125: (np.uint32, 4), 5123: (np.uint16, 2), 5121: (np.uint8, 1)}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def read_glb(path):
    b = open(path, 'rb').read()
    assert struct.unpack('<I', b[:4])[0] == 0x46546C67, path
    n = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + n])
    rest = b[20 + n:]
    bin_ = rest[8:8 + struct.unpack('<I', rest[:4])[0]] if rest else b''
    return j, bytearray(bin_)


def accessor(j, bin_, i):
    a = j['accessors'][i]
    bv = j['bufferViews'][a['bufferView']]
    dt, size = COMP[a['componentType']]
    n = NCOMP[a['type']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    stride = bv.get('byteStride', size * n)
    raw = np.frombuffer(bytes(bin_), dtype=np.uint8)
    out = np.empty((a['count'], n), dtype=np.float64)
    for k in range(a['count']):
        out[k] = np.frombuffer(raw[off + k * stride: off + k * stride + size * n].tobytes(), dtype=dt)
    return out


def quat_to_mat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


def mat_to_quat(m):
    t = np.trace(m)
    if t > 0:
        s = math.sqrt(t + 1) * 2
        q = [(m[2, 1] - m[1, 2]) / s, (m[0, 2] - m[2, 0]) / s, (m[1, 0] - m[0, 1]) / s, .25 * s]
    elif m[0, 0] > m[1, 1] and m[0, 0] > m[2, 2]:
        s = math.sqrt(1 + m[0, 0] - m[1, 1] - m[2, 2]) * 2
        q = [.25 * s, (m[0, 1] + m[1, 0]) / s, (m[0, 2] + m[2, 0]) / s, (m[2, 1] - m[1, 2]) / s]
    elif m[1, 1] > m[2, 2]:
        s = math.sqrt(1 + m[1, 1] - m[0, 0] - m[2, 2]) * 2
        q = [(m[0, 1] + m[1, 0]) / s, .25 * s, (m[1, 2] + m[2, 1]) / s, (m[0, 2] - m[2, 0]) / s]
    else:
        s = math.sqrt(1 + m[2, 2] - m[0, 0] - m[1, 1]) * 2
        q = [(m[0, 2] + m[2, 0]) / s, (m[1, 2] + m[2, 1]) / s, .25 * s, (m[1, 0] - m[0, 1]) / s]
    q = np.array(q)
    return q / np.linalg.norm(q)


def from_to(a, b):
    a = a / np.linalg.norm(a)
    b = b / np.linalg.norm(b)
    v = np.cross(a, b)
    c = float(np.dot(a, b))
    if c < -.9999:
        p = np.cross(a, [1, 0, 0]) if abs(a[0]) < .9 else np.cross(a, [0, 1, 0])
        p /= np.linalg.norm(p)
        return 2 * np.outer(p, p) - np.eye(3)
    k = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])
    return np.eye(3) + k + k @ k / (1 + c)


def ortho(m):
    u, _, vt = np.linalg.svd(m)
    r = u @ vt
    if np.linalg.det(r) < 0:
        u[:, -1] *= -1
        r = u @ vt
    return r


def trs(node):
    m = np.eye(4)
    s = np.array(node.get('scale', [1, 1, 1]))
    m[:3, :3] = quat_to_mat(node.get('rotation', [0, 0, 0, 1])) * s
    m[:3, 3] = node.get('translation', [0, 0, 0])
    return m


def parents(j):
    p = {}
    for i, n in enumerate(j['nodes']):
        for c in n.get('children', []):
            p[c] = i
    return p


def rest_world(j):
    par = parents(j)
    cache = {}

    def w(i):
        if i not in cache:
            cache[i] = (w(par[i]) if i in par else np.eye(4)) @ trs(j['nodes'][i])
        return cache[i]
    return w, par


class Source:
    def __init__(self, path):
        self.j, self.bin = read_glb(path)
        j = self.j
        self.name = {n['name'].split(':')[-1]: i for i, n in enumerate(j['nodes'])}
        self.rest, self.par = rest_world(j)
        anim = j['animations'][0]
        self.tracks = {}
        times = None
        for ch in anim['channels']:
            smp = anim['samplers'][ch['sampler']]
            t = accessor(j, self.bin, smp['input'])[:, 0]
            v = accessor(j, self.bin, smp['output'])
            self.tracks[(ch['target']['node'], ch['target']['path'])] = (t, v)
            times = t if times is None or len(t) > len(times) else times
        self.times = times
        self.duration = float(times[-1] - times[0])

    def sample(self, node, path, t, default):
        tr = self.tracks.get((node, path))
        if tr is None:
            return np.array(default, float)
        ts, v = tr
        if len(ts) == 1:
            return v[0]
        k = int(np.clip(np.searchsorted(ts, t) - 1, 0, len(ts) - 2))
        a = float(np.clip((t - ts[k]) / max(ts[k + 1] - ts[k], 1e-9), 0, 1))
        if path == 'rotation':
            q0, q1 = v[k], v[k + 1]
            if np.dot(q0, q1) < 0:
                q1 = -q1
            q = q0 * (1 - a) + q1 * a
            return q / np.linalg.norm(q)
        return v[k] * (1 - a) + v[k + 1] * a

    def world(self, t):
        j = self.j
        cache = {}

        def w(i):
            if i not in cache:
                n = j['nodes'][i]
                m = np.eye(4)
                s = self.sample(i, 'scale', t, n.get('scale', [1, 1, 1]))
                m[:3, :3] = quat_to_mat(self.sample(i, 'rotation', t, n.get('rotation', [0, 0, 0, 1]))) * s
                m[:3, 3] = self.sample(i, 'translation', t, n.get('translation', [0, 0, 0]))
                cache[i] = (w(self.par[i]) if i in self.par else np.eye(4)) @ m
            return cache[i]
        return w


def bake(src_dir, target_path, out_path):
    tj, tbin = read_glb(target_path)
    joints = tj['skins'][0]['joints']
    tname = {tj['nodes'][i]['name']: i for i in joints}
    trest, tpar = rest_world(tj)
    report = {}
    new_anims = []
    ref = Source(os.path.join(src_dir, NEUTRAL_CLIP + '.glb'))
    neutral = {}
    for b in NEUTRAL_BONES:
        qs = []
        for t in np.linspace(ref.times[0], ref.times[-1], 48):
            q = mat_to_quat(ortho(ref.world(t)(ref.name[b])[:3, :3]))
            if qs and np.dot(q, qs[0]) < 0:
                q = -q
            qs.append(q)
        q = np.mean(qs, axis=0)
        neutral[b] = ortho(quat_to_mat(q / np.linalg.norm(q)))
    for clip, (fname, fps, reverse) in CLIPS.items():
        src = Source(os.path.join(src_dir, fname + '.glb'))
        bones = [b for b in tname if b not in SKIP and b in src.name and not b.endswith('_End') and not b.endswith('4')]
        # alignement des poses de repos
        align = {}
        for b in bones:
            c = AIM.get(b)
            if c and c in tname and c in src.name:
                dt = trest(tname[c])[:3, 3] - trest(tname[b])[:3, 3]
                ds = src.rest(src.name[c])[:3, 3] - src.rest(src.name[b])[:3, 3]
                align[b] = from_to(dt, ds) if np.linalg.norm(dt) > 1e-6 and np.linalg.norm(ds) > 1e-6 else np.eye(3)
            else:
                align[b] = np.eye(3)
        Rs_rest = {b: ortho(src.rest(src.name[b])[:3, :3]) for b in bones}
        Rt_rest = {b: ortho(trest(tname[b])[:3, :3]) for b in bones}
        hs = src.name['Hips']
        hip_h_s = src.rest(hs)[1, 3]
        hip_h_t = trest(tname['Hips'])[1, 3]
        k = hip_h_t / hip_h_s
        n = max(2, int(round(src.duration * fps)) + 1)
        ts = np.linspace(src.times[0], src.times[-1], n)
        rot = {b: [] for b in bones}
        hip = []
        lfoot = []
        for t in ts:
            w = src.world(t)
            W = {}
            for b in bones:
                if b in neutral:
                    W[b] = ortho(w(src.name[b])[:3, :3]) @ neutral[b].T @ Rt_rest[b]
                else:
                    W[b] = ortho(w(src.name[b])[:3, :3]) @ Rs_rest[b].T @ align[b] @ Rt_rest[b]

            def tworld(i):
                nm = tj['nodes'][i]['name']
                if nm in W:
                    return W[nm]
                p = tpar.get(i)
                return (tworld(p) if p is not None else np.eye(3)) @ ortho(trs(tj['nodes'][i])[:3, :3])
            for b in bones:
                p = tpar.get(tname[b])
                pw = tworld(p) if p is not None else np.eye(3)
                rot[b].append(mat_to_quat(pw.T @ W[b]))
            hip.append(w(hs)[:3, 3].copy())
            lfoot.append(w(src.name['LeftFoot'])[:3, 3] - w(hs)[:3, 3])
        hip = np.array(hip)
        drift = hip[-1] - hip[0]
        speed = float(np.hypot(drift[0], drift[2]) / max(src.duration, 1e-6) * k)
        direction = [round(float(drift[0]), 3), round(float(drift[2]), 3)]
        u = (ts - ts[0]) / max(ts[-1] - ts[0], 1e-9)
        hip_rel = hip - hip[0] + np.array([0, hip[0][1] - src.rest(hs)[1, 3], 0])
        hip_rel[:, 0] -= drift[0] * u
        hip_rel[:, 2] -= drift[2] * u
        hip_rel[:, 0] -= hip_rel[:, 0].mean()  # bassin centré sur l'appui
        hip_rel[:, 2] -= hip_rel[:, 2].mean()
        hips_world = trest(tname['Hips'])[:3, 3] + hip_rel * k
        hp = tpar.get(tname['Hips'])
        hp_inv = np.linalg.inv(trest(hp)) if hp is not None else np.eye(4)
        hips_local = np.array([(hp_inv @ np.append(p, 1))[:3] for p in hips_world])
        # boucles de déplacement calées sur « pied gauche en tête dans le sens de la marche » : les fondus
        # marche / course / pas chassés gardent le même pied d'appui
        if speed > .2:
            dirn = np.array([drift[0], drift[2]]) / max(np.hypot(drift[0], drift[2]), 1e-9)
            if reverse:
                dirn = -dirn
            lf = np.array(lfoot)
            lead = lf[:-1, 0] * dirn[0] + lf[:-1, 2] * dirn[1]
            if reverse:
                lead = lead[::-1]
            shift = int(np.argmax(lead))
            report_shift = shift
        else:
            shift = report_shift = 0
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
        # continuité des quaternions (pas de saut de signe entre images)
        for b in bones:
            q = np.array(rot[b])
            for i in range(1, len(q)):
                if np.dot(q[i], q[i - 1]) < 0:
                    q[i] = -q[i]
            rot[b] = q
        new_anims.append((clip, ts - ts[0], rot, hips_local, speed))
        report[clip] = {'source': fname + '.fbx', 'duration': round(float(ts[-1] - ts[0]), 3), 'frames': n,
                        'speed': round(speed, 3), 'drift_xz': direction, 'reverse': reverse, 'phase_shift': report_shift}
        print(f'{clip:18s} {fname:26s} {n:4d} images  {report[clip]["duration"]:.2f} s  {speed:.2f} m/s  dérive {direction}')

    # écriture : anciennes animations civil_* retirées, nouvelles ajoutées à la fin du tampon binaire
    tj['animations'] = [a for a in tj.get('animations', []) if not a.get('name', '').startswith('civil_')]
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
    for clip, times, rot, hips_local, speed in new_anims:
        ti = add(times.reshape(-1, 1), 'SCALAR')
        samplers, channels = [], []
        for b, q in rot.items():
            samplers.append({'input': ti, 'output': add(q, 'VEC4'), 'interpolation': 'LINEAR'})
            channels.append({'sampler': len(samplers) - 1, 'target': {'node': tname[b], 'path': 'rotation'}})
        samplers.append({'input': ti, 'output': add(hips_local, 'VEC3'), 'interpolation': 'LINEAR'})
        channels.append({'sampler': len(samplers) - 1, 'target': {'node': tname['Hips'], 'path': 'translation'}})
        # vitesse naturelle du cycle (m/s, à l'échelle du héros) : la planque cale la cadence des pas dessus
        tj.setdefault('animations', []).append({'name': clip, 'samplers': samplers, 'channels': channels,
                                               'extras': {'speed': round(speed, 3), 'source': 'Mixamo'}})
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
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    rep = bake(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else sys.argv[2])
    print(json.dumps(rep))
