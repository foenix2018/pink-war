# Héros d'après planche

Python avec `bpy`, numpy, scipy, opencv, pillow ; mediapipe pour les repères du visage. Lancer depuis une copie du dossier où
se trouvent les planches de l'utilisateur (`g.png` corps, `gt.png` tête, `q.png` trois quarts), qui ne sont pas dans le dépôt.

1. Corps : `ghju.py`, `vol.py`, `nets.py`, `plan.py`, `maille.py`, `fin.py`, `atlas.py`, `cuire.py`.
2. Tête : `base.py`, `cam2.py`, `tete.py ghju` (copier `ghju-tete.npz` en `ghju-tete0.npz`), puis `tout.sh`
   (`paupiere.py`, `oeil.py`, `cuire_tete.py`, `monter.py`).
3. Tête nue des tenues : `tete_nue.py ghju-civil-v6.glb ghju-tete-v6.glb .106`.

## LYLU
Planches : `l.png` (corps), `lq.png` (trois quarts). `planche_l.py`, `cam3.py`, puis `maille.py`, `fin.py`, `atlas.py`, `cuire.py`
et `tete.py` avec l'argument `lylu` (copier `lylu-tete.npz` en `lylu-tete0.npz`), puis `tour_lylu.sh`.
`base-ghju.npz` sert de base à la tête, `bras-lylu.npz` (sortie de `base.py` sur la v10) aux mains.
Tête nue : `tete_nue.py lylu-civil-v11.glb lylu-tete-v11.glb .135 .42`.
