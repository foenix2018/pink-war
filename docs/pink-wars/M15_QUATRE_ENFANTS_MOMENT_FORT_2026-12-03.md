# Chapitre 15 · Les quatre enfants
     
Cette passe remplace les anciennes cuves de la chambre PINK par quatre caissons inclinés, sans modifier la campagne ni ses 23 objectifs. Les références avant dessin sont le concept de la salle clinique fourni par Antony, le chapitre 15 des _Héritiers du Silence_, [la réserve de Tilda](https://www.guerrilla-games.com/read/preserving-art-through-tilda-s-vault-in-horizon-forbidden-west) pour la mise en scène des souvenirs, et [la Palm House de Kew](https://www.kew.org/kew-gardens/whats-in-the-gardens/palm-house) pour la structure cintrée et la végétation située en marge.
     
- Un GLB original Blender, quatre matériaux PBR, est instancié aux quatre emplacements connus. Les vitrages inclinés s’ouvrent sur des projections corporelles. Les risques de collision restent traités par les empreintes des caissons.
- Trois écrans montés dans la chambre dévoilent les parents puis les signatures distinctes rose et bleue. L’enregistrement est une projection de portraits originaux fixes avec enchaînement à l’écran et répliques sous-titrées ; il ne s’agit pas d’une vidéo doublée. Le contrôle n’est pas retiré au joueur.
- Le meuble de souvenirs est ancré, avec photographie de famille fictive, dessin et peluche. Le point d’interaction de la révélation est orienté vers la chambre sans couper son itinéraire.
- Les portraits partagent un WebP. Les cadres, fixations et nervures sont fusionnés par matériau. Les lumières de proximité passent par l’allocation existante.
     
## Vérification
     
`node --test tests/m15-*.test.mjs` : 25/25, dont le chemin réel aux 76 points, les quatre sorties de sentier, l’accès aux consoles et les phases de la révélation. Les comparatifs sont des images du moteur aux mêmes caméras. L’émulation iPhone et WebGPU logiciel ne mesurent pas les performances sur un appareil physique.

En Chromium émulant l’iPhone 14 Pro, le jeu a exécuté les 23 objectifs, les quatre journaux et la reprise de sauvegarde. La révélation a affiché les parents puis les deux empreintes et s’est terminée en laissant une trace visible. Le test WebGPU logiciel utilise le vrai moteur avec les deux ressources chargées, sans erreur JavaScript. Le GLB et l’atlas totalisent 346 922 octets.
