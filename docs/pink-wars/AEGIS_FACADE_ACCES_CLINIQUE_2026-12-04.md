# AEGIS : façade, accès intérieurs, commandement et clinique

- La façade a trois entrées, pas cinq : sas central, aile commandement et aile clinique.
  Les anciennes ouvertures directes des salles intérieures sont devenues des
  baies fermées. Montants, parements et retours de niveau ont des volumes physiques
  alignés sur la façade. Une arche à pans marque le sas central.
- Les quatre portes coulissantes ouvrent depuis l'appartement sur l'armurerie,
  les tenues, l'atelier des robots et le gym. Les deux ailes opérationnelles
  se rejoignent également par des passages intérieurs après les salles, sans
  ouvrir une brèche donnant dans les pièces privées.
- Commandement : table en relief et pupitres cadrés, états de services et liaisons,
  faisceaux montés au mur ; nouveau béton de sol adapté à la circulation.
- Clinique : trois postes avec raccords fixés, éclairages d'examen et moniteurs,
  deux écrans de confidentialité et un lave-mains. Les lits et leur accès frontal
  sont conservés. Une seule lumière d'appoint est réutilisée entre les deux salles.

Les éléments sont modélisés dans Three.js. Le commandement réutilise le scan
[Concrete Floor de Poly Haven](https://polyhaven.com/a/concrete_floor), CC0,
déjà documenté dans `dist/assets/cc0/sources.json`. La clinique réutilise
le carrelage antidérapant du jeu. Organisation visuelle inspirée du schéma
de [salle de traitement NHS](https://www.england.nhs.uk/wp-content/uploads/2021/05/HBN_00-03_Final.pdf#page=65),
sans reprise d'image, de modèle ou de données réelles.

Contrôles ciblés : navigation intérieure vers l'atelier, les robots, le gym, les
tenues, l'armurerie, le commandement et la clinique ; dix poussées contre la
façade bloquées et trois entrées franchissables dans le moteur, profil iPhone émulé.
49 tests ciblés réussis. Pas de mesure de performance sur téléphone physique.
La revue de production n'est pas modifiée et la branche de reprise n'est pas
déployée automatiquement.
