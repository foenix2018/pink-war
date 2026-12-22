# LYLU : visage, cheveux et teint d'après la planche — 22 décembre 2026

Demande : « Modélisation parfaite de ce visage pour LYLU » (planche « LYLU · tenue civile / AEGIS »), puis « Couleur de peau méditerranéenne. Je préfère ».

- **Visage** : déformé pour suivre les 468 repères relevés sur le portrait (mâchoire, nez, yeux, lèvres, arcades), cou d'athlète. Squelette, 34 expressions et animations de la V7 inchangés.
- **Peau** : portrait projeté sur un nouvel atlas après retrait de ses ombres, de ses reflets bleus et des mèches ; sourcils, grains de beauté et lèvres viennent de la planche. Hâle méditerranéen, identique sur le cou, les bras et les mains.
- **Cheveux** : environ 550 mèches (raie décalée, frange ouverte, volume, pointes, nuque dégradée), bords adoucis par `alphaToCoverage`.
- **T-shirt** gris clair chiné, comme sur la planche. Duvet de moustache du modèle d'origine retiré.
- Fichiers : `lylu-civil-v8.glb` (planque, galerie ; 76 000 triangles, V7 : 45 600), `lylu-epilogue-speech-v2.glb.gz` (tête nue en 3P, épilogue ; 42 000 triangles).
- La V7 et l'ancienne tête restent dans le dépôt : la chaîne Blender en part. Ne pas remettre de couleur multiplicatrice sur les matières `Skin` et `Hair` (la V7 teintait la peau en orange et les cheveux en bleu nuit).

Limite : le visage derrière la visière de la tenue 6 (`face_lylu.pwm`) vient encore de l'ancien modèle. Rendu logiciel seulement, aucun iPhone physique.

## Gabarit et posture

Demande : « Gabarit musclé, fit et tonique. Avec une belle posture ».

- `lylu-civil-fit.js` : épaules, bras (≈ 35 cm de tour), avant-bras, dos et pectoraux développés dès le départ, taille fine ; plis de tombé sur le t-shirt ; ourlet de manche droit. Le haut du pantalon, caché sous le t-shirt, est aminci : il créait un ventre. Les **normales sont recalculées** après la déformation, sinon le relief ne prend pas la lumière. La salle de sport ajoute encore du volume, environ moitié moins qu'avant puisque le point de départ est plus haut.
- `lylu-civil-posture.js` : la capture d'attente partait bassin en avant et buste en arrière ; le torse revient d'aplomb, épaules ouvertes, regard horizontal. Actif debout, atténué en marche et en course, nul assis, accroupi et au sport.
- Tests 431 (bornes mises à jour pour ce gabarit) et 502.
