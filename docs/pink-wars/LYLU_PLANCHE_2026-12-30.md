# LYLU d'après ses planches — 30 décembre 2026

Demande : modèles de LYLU et GHJU fidèles aux planches « pour le jeu complètement », puis « reprends les lignes du menton, du
cou, la hauteur du cou, l'oreille ».

- `lylu-civil-v11.glb` remplace la v10 partout où `LYLU_CIVIL_ASSET` est lu (planque, galerie, vallée). La v10 reste au dépôt.
- `lylu-tete-v11.glb` : la même tête casque retiré, tenues 1 à 6 et épilogue (`hero-head.js`).
- Visage : repères de la planche à environ 5 unités près de face (visage ≈ 250 unités) ; menton et cou calés sur le contour de profil.
- Cou : une seule surface du menton au col, normales fondues sous la mâchoire (`raccord_cou`) ; ne pas remettre de marche.
- Oreille : pavillon d'origine déplacé et mis à l'échelle (`oreille2`), jamais étiré point par point.
- Avant-bras : tube modelé sur les largeurs de la planche, raccordé à la main d'origine au poignet (`monter.py`).
- Cheveux : mèches à deux faces, 29 392 triangles ; la face posée sur le crâne n'est pas créée.
- Tenues de combat : tête à l'échelle 1,22 et relevée de 4,6 cm pour que le menton ne s'enfonce pas dans l'écharpe ; le bas du
  cou est resserré pour ne pas dépasser derrière le col.
- Salle de sport : la prise de muscle est conservée sur le nouveau corps (`lylu-civil-fit.js` lit une géométrie par matière).

## Non vérifié
Captures en rendu logiciel seulement : ni iPhone, ni Dell, ni Mac, ni casque ; aucune cadence mesurée. Un petit jour sombre
reste de chaque côté du col du t-shirt. Le visage vu à travers la visière (`face_lylu.pwm`) est encore l'ancien.
