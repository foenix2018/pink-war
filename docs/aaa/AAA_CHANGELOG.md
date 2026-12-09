# Journal AAA

## 2026-12-07 — Phase 00
- Audit du dépôt, de la production (empreintes identiques pour les fichiers du préquel), des outils disponibles ; création de `docs/aaa/`.
- Constat majeur : scène 3D du préquel présente mais non branchée ; voir `AAA_KNOWN_ISSUES.md`.

## 2026-12-07 — Phase 01, incrément 1 (prologue)
- Scène 3D de Vesper branchée derrière le lecteur du préquel (chargement différé, repli, `?prologue3d=0`), dix entrées → six tableaux, mise en page vitrée (colonne / feuille basse).
- Albédo des façades : béton neutre à la place du sable beige.
- `story-map-data.js` régénéré (objectifs N19 / N20 reformulés en amont).
- Détail : `AAA_PHASE_01_PROLOGUE.md`.

## 2026-12-07 — Phase 01, incrément 2 (prologue)
- Façades : encadrement en saillie des baies (linteau, jambages, meneau, appui), calcaire éclairci, panorama du ciel en carte d'environnement pour les reflets.
- Captures `apres-*` mises à jour ; note provisoire 63/100.

## 2026-12-08 — Décision du créateur : préquel en images fixes
- Fond 3D animé du préquel retiré ; lecteur et images fixes rétablis à l'identique. Test `prologue-still-images` garde cette décision.
- Priorité suivante : saut graphique du niveau 1 sur iPhone, sans perte de performances.

## 2026-12-09 — GHJU et LYLU d'après les planches du créateur
- GHJU civile V4 et LYLU civil V7 modélisés dans Blender ; cape et tabard réservés à la tenue 6, casque noir en tenue 1.
- Mouvements des héros sans tenue : captures Mixamo sans arme (dépôt public webaverse/app) recibrées par `tools/bake_civil_mocap.py` (14 animations par héros, test `432-civil-mocap`).
- Détail : `docs/pink-wars/HEROS_CIVILS_PLANCHE_2026-12-09.md`.
