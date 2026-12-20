# Jetpack allégé · bouton principal de l'accueil (20 décembre 2026)

## Jetpack : ce qui ralentissait
**Mesure** (ligne 9, tenue 6, jetpack forcé, profil CPU du navigateur en rendu logiciel) : tout le surcoût du jetpack venait
de `player-ceiling.js`, la sonde « plafond » appelée à chaque pas de physique tant que le héros monte
(`clipAscent` → `ceiling` → `sample` → `Mesh.raycast`). Chaque appel lançait 5 rayons verticaux (contours de la tête) contre
**tous les triangles** de chaque gros maillage au-dessus du héros : **≈ 8,8 ms par appel**, soit plus d'une image entière à 60 i/s.
Les effets visuels du jetpack (flammes, fumée, rotors) coûtent moins de 0,4 ms par image et ne pèsent pas sur la
cadence dans le banc : je n'y ai pas touché, hors un correctif mineur (ci-dessous).

**Correction** (`player-ceiling.js`) : pour les maillages de plus de 1 500 triangles, une **grille au sol de 2 m** (construite une
fois par maillage, refaite si sa matrice change) ne laisse tester que les triangles dont la projection contient le point.
Résultat identique à `Mesh.raycast` (double face, rayon vertical, mêmes filtres : murs et nervures à plus de 73° ignorés, verre
et pentes gardés). **≈ 0,5 ms par appel** (≈ 17 fois moins), rendu inchangé.
- `jetpack-fx.js` : les dix voyants de réserve ne sont réécrits et renvoyés au GPU que lorsque leur état visible change.
- Test `494` : 600 points aléatoires comparés au rayon Three.js sur tout le maillage (écart nul), reconstruction à la
  matrice modifiée, arrêt sous un plafond bosselé, accélération mesurée. `player-ceiling`, `411` et `412` passent.

**Limites.** Mesure en rendu logiciel, sur un niveau : le gain sur iPhone, Dell ou Quest n'est pas chiffré. La grille se construit
au premier survol d'un gros maillage (≈ quelques ms à 30 ms) ; la remise à jour des plafonds se fait toujours toutes
les 1,6 s (≈ 3,5 ms). Je n'ai pas relevé les autres niveaux un par un.

## Bouton principal de l'accueil
Le bouton annonce où il mène (`menu-play-label.js`, testé) :
- campagne : **DÉMARRER LE NIVEAU 0X** (X = le chapitre de la suite logique en mode Histoire) ; **CONTINUER LE NIVEAU 0X** si une partie
  est en cours ;
- stand : **ALLER AU STAND** ; planque : **ALLER À LA PLANQUE** ; arène et laboratoire NOX-1 : libellés inchangés.
- La tuile planque devient un choix (comme le stand et l'arène) : un toucher la sélectionne (texte et titre de la planque), le bouton
  principal y mène. Avant, elle ouvrait la planque directement ; son lien reste valide.
- Un mode inconnu ne se fait plus passer pour le niveau 1. Test `495`, vérifié dans un vrai navigateur (accueil → stand, arène,
  planque, clic sur le bouton → `planque.html`).
