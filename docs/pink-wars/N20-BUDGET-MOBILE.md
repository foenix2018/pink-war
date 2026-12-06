# Chapitre 20 — budget en jeu mobile

Ce lot modifie le chapitre 20 officiel, pas le 20 bis. Il ne modifie ni le
layout, ni les colliders, ni les objectifs et points de reprise, ni le film.

- Auto sur téléphone et sur Mac économique : détails fixes soumis à un
  seuil de distance avec hystérésis (panneaux, mobilier et petites pièces).
  Les structures de la halle, le relief, les acteurs et les commandes
  interactives restent en place. Le mode Créateur, la vue aérienne, la VR
  et la séquence d’adieu ne subissent pas la coupure de détail.
- Les deux personnages chargent les variantes compactes déjà livrées pour
  la Planque sur les profils concernés. Leur géométrie est inchangée.
- Budget initial de la surface 3D réduit, interface et commandes intactes.
  La résolution adaptative existante continue de fonctionner. Le profil
  Haute qualité ne prend pas ce plafond.
- Le rayon de visée n’est calculé que lorsqu’il est utilisé pour tirer ou
  charger un tir. La logique de tir et la collision ne changent pas.
- Les états matériels de la halle (adieu, silence, voyant d'engagement)
  sont appliqués à la transition plutôt que réécrits à chaque image. La
  scène de jeu n’est plus animée derrière le film; le film conserve sa boucle.

## Mesures reproductibles

Chromium WebGL avec rendu logiciel, iPhone 14 Pro émulé, viewport 852 × 393,
GHJU, profil Auto. Même entrée et mêmes positions et angles de vue.
Dans un cadrage du refuge : 1 373 → 1 058 appels (−23 %), 886 026 → 775 664
triangles soumis (−12 %). Sur le cadrage dense des archives : 1 083 → 839 appels
(−23 %), 896 848 → 806 432 triangles (−10 %). Surface initiale : 852 × 393 →
749 × 345, soit −23 % de pixels. Ce ne sont pas des mesures de FPS sur iPhone
ou Mac réels.
