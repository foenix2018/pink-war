# LYLU : visage, cheveux et teint d'après la planche — 22 décembre 2026

Demande : « Modélisation parfaite de ce visage pour LYLU » (planche « LYLU · tenue civile / AEGIS »), puis « Couleur de peau méditerranéenne. Je préfère ».

- **Visage** : déformé pour suivre les 468 repères relevés sur le portrait (mâchoire, nez, yeux, lèvres, arcades), cou d'athlète. Squelette, 34 expressions et animations de la V7 inchangés.
- **Peau** : portrait projeté sur un nouvel atlas après retrait de ses ombres, de ses reflets bleus et des mèches ; sourcils, grains de beauté et lèvres viennent de la planche. Hâle méditerranéen, identique sur le cou, les bras et les mains.
- **Cheveux** : environ 550 mèches (raie décalée, frange ouverte, volume, pointes, nuque dégradée), bords adoucis par `alphaToCoverage`.
- **T-shirt** gris clair chiné, comme sur la planche. Duvet de moustache du modèle d'origine retiré.
- Fichiers : `lylu-civil-v9.glb` (planque, galerie ; 93 000 triangles, V7 : 45 600), `lylu-epilogue-speech-v2.glb.gz` (tête nue en 3P, épilogue ; 42 000 triangles).
- La V7 et l'ancienne tête restent dans le dépôt : la chaîne Blender en part. Ne pas remettre de couleur multiplicatrice sur les matières `Skin` et `Hair` (la V7 teintait la peau en orange et les cheveux en bleu nuit).

Limite : le visage derrière la visière de la tenue 6 (`face_lylu.pwm`) vient encore de l'ancien modèle. Rendu logiciel seulement, aucun iPhone physique.

## Corps et posture

Demandes : « Gabarit musclé, fit et tonique. Avec une belle posture », puis « Cherche de proportion humaine, là on dirait qu'il a des seins. Il a pas de trapèzes. Pas d'épaule, pas de bras ».

- **Cause du premier essai raté** : le t-shirt d'origine était un tube droit sans corps dessous, gonflé au chargement par des formules. Cette déformation est supprimée ; **ne pas la remettre**.
- **Corps V9** (`tools/blender/lylu_visage/anatomie.py`) : muscles posés un par un sur le squelette (trapèzes, trois faisceaux du deltoïde, pectoraux plats, dorsaux, biceps, triceps, avant-bras, cuisses). Mesures du corps : 1,83 m, bras 36 cm, avant-bras 28 cm, épaules ≈ 50 cm. T-shirt neuf coupé dessus, avec col côtelé, ourlets et plis.
- Bas du t-shirt et pantalon suivent les mêmes os, comme la peau du cou et le col : contrôlé à l'arrêt, en course et accroupi.
- `lylu-civil-fit.js` ne garde que la progression à la salle de sport, avec un seul champ de déplacement pour la peau et les tissus.
- `lylu-civil-posture.js` : la capture d'attente partait bassin en avant et buste en arrière ; le torse revient d'aplomb, épaules ouvertes, regard horizontal. Actif debout, atténué en marche et en course, nul assis, accroupi et au sport.
- Tests 431 (mesures du corps, poitrine plate, trapèzes, couches) et 502 (posture).
