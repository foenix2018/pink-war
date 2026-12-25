"""Textures « téléphone » des décors cuits : ASTC, le format que lit directement la puce graphique d'un iPhone.

Une image WebP de 1024² occupe 5,6 Mo une fois décodée ; la même en ASTC 5×5 en occupe 0,9, sans décodage.
Couleur et rugosité d'une matière partagent un seul fichier (rugosité dans le canal alpha).

    pip install astc-encoder-py==0.1.12 pillow numpy
    python textures_iphone.py dist/assets/m01 [dist/assets/m18 …]     (ne refait que ce qui a changé)

Fichier `.pwt.gz` : « PWT1 », largeur u16, hauteur u16, bloc u8, niveaux u8, sRGB u8, 0, puis chaque niveau de détail.
"""
import astc_encoder as A, numpy as np, gzip, struct, sys, os, re, time, hashlib, json
from PIL import Image
QUALITE = int(getattr(A.ASTCQualityPreset, 'THOROUGH', 98))

def lin(v): return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
def srgb(v): return np.where(v <= .0031308, v * 12.92, 1.055 * np.maximum(v, 1e-9) ** (1 / 2.4) - .055)

def reduire(a):
    h, w = a.shape[:2]
    if h > 1: a = (a[0:h // 2 * 2:2] + a[1:h // 2 * 2:2]) / 2
    if w > 1: a = (a[:, 0:w // 2 * 2:2] + a[:, 1:w // 2 * 2:2]) / 2
    return a

def coder(px, bloc, est_srgb):
    h, w = px.shape[:2]
    cfg = A.ASTCConfig(A.ASTCProfile.LDR_SRGB if est_srgb else A.ASTCProfile.LDR, bloc, bloc, 1, QUALITE, A.ASTCConfigFlags(0))
    ctx = A.ASTCContext(cfg)
    return ctx.compress(A.ASTCImage(A.ASTCType.U8, w, h, 1, px.tobytes()), A.ASTCSwizzle.from_str('RGBA'))

def ecrire(sortie, image, bloc, est_srgb=True, mips=True, moitie=False):
    """image : H×L×4, 0 à 255. Les niveaux de détail sont moyennés en lumière linéaire, comme le ferait la carte graphique."""
    v = image[::-1].astype(np.float64) / 255                       # origine en bas à gauche, comme les textures du jeu
    a = np.dstack([lin(v[..., :3]) if est_srgb else v[..., :3], v[..., 3:]])
    if moitie: a = reduire(a)                                      # dix-huit pièces, dix-huit reflets : la moitié suffit sur un téléphone
    niveaux, h, w = [], *a.shape[:2]
    while True:
        px = np.dstack([srgb(a[..., :3]) if est_srgb else a[..., :3], a[..., 3:]])
        niveaux.append(coder((np.clip(px, 0, 1) * 255 + .5).astype(np.uint8), bloc, est_srgb))
        if not mips or max(a.shape[:2]) <= 1: break
        a = reduire(a)
    tete = b'PWT1' + struct.pack('<HHBBBB', w, h, bloc, len(niveaux), est_srgb, 0)
    with open(sortie, 'wb') as f: f.write(gzip.compress(tete + b''.join(niveaux), 9, mtime=0))

def rvba(f):
    return np.array(Image.open(f).convert('RGBA'))

def travaux(d):
    noms = sorted(os.listdir(d)); L = []
    for n in noms:
        if m := re.fullmatch(r'mat-(\w+)-c-m\.webp', n):
            L.append((f'mat-{m[1]}-m', [n, f'mat-{m[1]}-r-m.webp'], dict(bloc=5)))
        elif re.fullmatch(r'.+-l[mv]-m\.webp', n): L.append((n[:-5], [n], dict(bloc=5)))
        elif n.endswith('-env.webp'): L.append((n[:-5] + '-m', [n], dict(bloc=4, mips=False, moitie='planque' in d)))
        elif re.fullmatch(r'img-.+\.webp', n): L.append((n[:-5], [n], dict(bloc=5)))          # affiches, écrans, photos : une image de 1000×640 occupait 3,4 Mo
        elif n == 'mat-macro.webp': L.append(('mat-macro', [n], dict(bloc=6, est_srgb=False)))
        elif re.fullmatch(r'ciel(-\w+)?\.webp', n) and not n.endswith('-m.webp'): L.append((n[:-5] + '-m', [n], dict(bloc=6, mips=False)))
        elif n in ('feuillage.webp', 'lierre.webp', 'fleur.webp', 'caillebotis.webp'): L.append((n[:-5], [n], dict(bloc=4)))
        elif n == 'lave-m.webp': L.append(('lave-m', [n], dict(bloc=5)))
    return L

if __name__ == '__main__':
    for d in sys.argv[1:]:
        jrn = os.path.join(d, 'textures-iphone.json')
        vu = json.load(open(jrn)) if os.path.exists(jrn) else {}
        for nom, sources, opt in travaux(d):
            brut = b''.join(open(os.path.join(d, s), 'rb').read() for s in sources) + repr(sorted(opt.items())).encode()
            cle, sortie = hashlib.sha256(brut).hexdigest()[:16], os.path.join(d, nom + '.pwt.gz')
            if vu.get(nom) == cle and os.path.exists(sortie): continue
            t = time.time(); im = rvba(os.path.join(d, sources[0]))
            if len(sources) > 1: im[..., 3] = rvba(os.path.join(d, sources[1]))[..., 1]
            ecrire(sortie, im, **opt); vu[nom] = cle
            print(f'{d[-10:]}/{nom} {im.shape[1]}×{im.shape[0]} bloc {opt["bloc"]} : {os.path.getsize(sortie) // 1024} Ko, {time.time() - t:.1f} s', flush=True)
        json.dump(vu, open(jrn, 'w'), indent=0, sort_keys=True)
