# LYLU d'après la planche à trois vues — 30 décembre 2026

Demande : « Reprends le profil de LYLU. Ça c'est le vrai » (face, profil, trois quarts). **Cette planche est la référence du
visage, du cou et de la coupe de LYLU ; elle remplace la planche précédente pour la tête.** Corps et tenue inchangés.

- `lylu-civil-v12.glb` (`LYLU_CIVIL_ASSET`) et `lylu-tete-v12.glb` (`hero-head.js`). La v11 reste au dépôt.
- Mesures : les trois vues ont la même échelle, 1 unité = 1/0,8473 pixel, yeux à y = 356 px, cornée du profil à x = 1049 px.
- Profil : ligne médiane (front, nez, lèvres, menton) ramenée sur le contour de la planche dans `paupiere.py`. Écart du front au
  menton : environ 0,5 mm, 2,6 mm au dessous du menton (`nprof.py`, échelle exacte, tête droite à 0,25° près). La frange n'est
  pas de la peau : le relevé du front est borné dans `profil()`.
- Peau : face et profil de la planche, éclairage retiré ; sourcils, ombre de moustache et oreille en viennent directement.
- Œil : globe calculé (`GLOBE`), plus aucune image de GHJU ; coin extérieur reculé de 13 unités (`recul_oeil`), sinon l'œil
  disparaît de profil.
- Oreille : pavillon mis à la taille de la planche (114 unités) et remonté.
- Cheveux : coupe courte châtain foncé, épi à l'arrière du sommet, épis dressés, sous-couche pleine ; 29 300 triangles.
  **Rester sous 126 000 triangles pour le personnage entier.**

## Non vérifié
Rendu logiciel seulement : ni iPhone, ni Dell, ni Mac, ni casque. Le visage à travers la visière (`face_lylu.pwm`) est encore l'ancien.
