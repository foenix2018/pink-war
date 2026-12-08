# Haute qualité sur iOS — planque et stand

Sélectionner **Haute qualité** dans les options, puis ouvrir le stand de tir ou
la planque. Changer de profil depuis le stand demande de le rouvrir pour
remplacer les textures. Le profil de la campagne, les autres appareils et le
mode de dépannage WebGL léger restent inchangés.

- Planque : cartes de relief et de rugosité de l’acier et du béton. Elles sont
  partagées et facultatives. Une carte d’ombre locale de 512 px suit le secteur
  actif et n’est pas redessinée à chaque image. La mise en mémoire progressive,
  le chargement à la demande de la tenue et l’aperçu à 256 px restent actifs.
- Stand : cartes de relief pour le béton et l’acier, géométrie mobile conservée,
  architecture regroupée par travée, et quatre cartes d’ombre de 512 px
  invalidées par les mouvements plutôt que recalculées à chaque image.
- WebGL 2 sur iOS. Le rendu interne 3D est limité à 520 000 pixels ; sous charge
  prolongée, sa résolution peut s’ajuster jusqu’à 70 % par axe sans couper les
  ombres ou redimensionner le HUD. Respect du réglage « Ombres douces ».

Le test navigateur avec écran mobile simulé valide le démarrage et le chemin
de rendu, pas les FPS ni la stabilité thermique d’un iPhone physique. Pour
valider sur iPhone 14 Pro, jouer en Haute qualité de 10 à 15 minutes en
alternant les deux zones et essayer la récupération et le retour d’une tenue.
