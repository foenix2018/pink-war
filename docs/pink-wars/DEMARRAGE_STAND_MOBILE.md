# Recette mobile : stand et planque

Le stand lancé directement depuis le menu ou la planque instancie son décor et ses collisions sans construire la carte Survie. Les maillages et obstacles de Survie restent disponibles à la demande, notamment au retour au menu et à l’ouverture de Survie. La récupération du moteur graphique conserve le mode actif. Le ciel de Vesper est demandé seulement quand la campagne classique est préparée. Les modèles des cibles, le plafond, les matériaux et les règles de qualification du stand ne sont pas modifiés.

## Contrôles de périmètre

- Stand : charger en profil Auto, déplacer la visée sur la partie droite de l’écran, vérifier le retour à l’entrée du refuge.
- Planque : commencer en civil avec GHJU puis LYLU. Au nano-cylindre, récupérer puis ranger la tenue du personnage, sans quitter la scène. Les deux parcours ont passé ce contrôle pour le premier palier en Chromium/WebGL avec format tactile iPhone. Cela ne couvre ni les tenues des autres paliers ni Safari sur téléphone physique.
- La mesure physique du débit d’images et des pauses de chargement suit [le protocole mobile](STANDARD_FPS_MOBILE.md). Le temps de démarrage en rendu logiciel ne constitue pas un résultat iPhone.
- Suite ciblée : 52 tests, dont collisions du stand, armes/cibles, ombres, VR, reprise, décodage des textures et nano-cylindres.
