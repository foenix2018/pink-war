# Héros d'après planche

Python avec `bpy`, numpy, scipy, opencv, pillow ; mediapipe pour les repères du visage. Lancer depuis une copie du dossier où
se trouvent les planches de l'utilisateur (`g.png` corps, `gt.png` tête, `q.png` trois quarts), qui ne sont pas dans le dépôt.

1. Corps : `ghju.py`, `vol.py`, `nets.py`, `plan.py`, `maille.py`, `fin.py`, `atlas.py`, `cuire.py`.
2. Tête : `base.py`, `cam2.py`, `tete.py ghju` (copier `ghju-tete.npz` en `ghju-tete0.npz`), puis `tout.sh`
   (`paupiere.py`, `oeil.py`, `cuire_tete.py`, `monter.py`).
3. Tête nue des tenues : `tete_nue.py ghju-civil-v6.glb ghju-tete-v6.glb .106`.
