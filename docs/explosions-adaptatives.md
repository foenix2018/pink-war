# Pink Wars — explosions adaptatives

Base GitHub 091e43c9. Ouvrir `/enemy-destruction-lab.html` depuis le serveur du jeu. Sélectionner la source, tourner avec le doigt ou la souris et déclencher la destruction. Pour un robot, réinitialiser avant la tentative suivante. Le disque rose fixe est le socle du laboratoire.

## Intégration

La destruction lit le type du châssis et la moyenne géométrique des échelles appliquées à sa racine. Les élites gardent ainsi leur gabarit. Les machines inconnues utilisent une empreinte de 3,8 unités avant mise à l’échelle. Le profil de présentation est limité entre 0,5 et 10 unités. Les charges reprennent le rayon transmis par le jeu, actuellement 5,5 pour le SILEX et 7,5 pour l’impulsion. Ces valeurs ne modifient ni les dégâts ni les collisions.

Les flammes, la fumée, la poussière, les traînées et les éclats partagent trois lots instanciés par détonation. Les pièces de blindage, marques et lueurs des robots conservent leurs lots dédiés. La durée dépend du profil, sauf pour la poussière basse qui suit le rayon à temps égal. Les deux masques sont générés localement et conservés en mémoire CPU.

Le mix utilise deux couches par détonation avec une variation de vitesse, une atténuation par distance et un panoramique stéréo. Les retombées métalliques des robots ont leurs propres événements. Les chapitres reconstruits 1 et 2 utilisent le même profil que le reste du jeu. La synthèse historique des charges ne subsiste que pour un contexte dépourvu de décodage. Provenance et empreintes des trois sources dans `dist/audio/blast/manifest.json`. Les métaux existants sont documentés dans `dist/audio/combat`.

## Recette

- Captures à pas fixe de 1/24 s dans le laboratoire du moteur, caméra identique par paire et résolution fixée à 768 × 432. Comparaison WebGL sur les modules de la base et de la branche. La vidéo utilise le mix Web Audio rendu séparément à 48 kHz, augmenté de 18 dB pour le visionnage. Les retombées sont aléatoires et peuvent différer du rendu.
- Chromium avec SwiftShader sous Linux, rendu WebGL et WebGPU. Profil tactile iPhone 14 Pro émulé, deux sources au déclenchement, aucune nouvelle source en mode muet, reprise après réactivation.
- Le test historique 385 attendait deux événements rupture, incompatibles avec la détonation unique du test 406. Le test 404 attendait le compteur simple du HUD antérieur aux deux modes. Les deux assertions suivent maintenant les contrats actifs.
- Les essais ne couvrent pas chaque mission en conditions réelles. Restent à valider le mix à l’écoute sur les appareils cibles, le confort en réalité virtuelle et les performances matérielles.
