# Pink Wars : passe de fluidité MacBook M2

Base de comparaison : `e3b52b4db8a656795477e9051c39bce0d6b18db6`.

## Changements

- Le mode Automatique plafonne le tampon 3D des MacBook à 720 000 pixels, hors contraintes particulières d'une scène. Le HUD reste en résolution native. Le mode Performance descend à 580 000 pixels et le mode Haute qualité reste disponible.
- Les vingt entrées de campagne appliquent le profil du moteur au décor. Les chapitres 13 à 18 n'utilisaient pas le niveau de détail allégé du profil Mac. Ils chargent aussi des textures de personnages réduites lorsque les variantes sont disponibles.
- Les grands lots de décors fixes opaques des chapitres 13 à 18 et 20 sont découpés en secteurs de rendu. Ils gardent les mêmes géométries, matériaux et transformations. Les systèmes de collision et les objectifs n'utilisent pas ces lots.
- Le calcul précis de visée n'est lancé que lorsque requis, pas à chaque image au repos. Les directions de tir VR restent indépendantes.
- Le préréglage Mac allégé ne compile ni ne dessine une seconde fois toute la scène pour préparer le portail au démarrage. Les portails restent préalloués.
- La Planque conserve son panorama de Vesper sans charger la ville 3D en même temps lors d'une visite en profil Mac léger. Le drone et la VR conservent le décor 3D prévu. Le stand n'anime plus ses éléments lorsque le joueur est dans un autre mode.

## Vérification

Les mesures de rendu ci-dessous sont prises dans le jeu, sous Chromium avec WebGL logiciel, profil Mac simulé et fenêtre 1280 × 800 à DPR 2. Elles ne constituent ni des FPS ni un test Safari ou Metal.

- Chapitre 2, au départ : **900 000 → 718 910 pixels** rendus, avec le même nombre de triangles et d'appels de rendu (555 498 triangles, 1 069 appels).
- Chapitres 13 et 20, Planque et stand : premiers rendus observés après correction.
- Suite ciblée (rendu, routes, commandes, VR et ombres) : 66/70 tests réussis, avec les mêmes quatre échecs que sur la base de comparaison.

## Validation physique à faire

Sur MacBook M2, essayer d'abord Automatique puis Performance. Comparer les mêmes scènes après un rechargement complet, avec Safari et, si nécessaire, le paramètre de compatibilité WebGL sur la même version. Essayer de la marche et du combat dans les zones denses, le chargement d'une tenue à la Planque et une série au stand. Noter le navigateur, le réglage, la scène et la durée des saccades éventuelles ; une première image ne valide pas une mission entière.
