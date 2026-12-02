# Refuge AEGIS

Le refuge est une extension jouable de la planque. L’appartement de GHJU et LYLU conserve son aménagement Blender, ses sauvegardes, ses capsules, l’atelier nano et la salle de sport. L’ancien seuil de mission ouvre sur la coursive de l’étage supérieur. [Source Blender](../../assets/hideout/PinkWars_Planque.blend)

| Niveau | Espaces et usages |
| --- | --- |
| Niveau supérieur | Appartement, bibliothèque des événements vécus et ailes techniques existantes |
| Cour | Cerisier, forum de briefing, réfectoire et salle de repos avec régénération |
| Services | Sas du stand de tir, armurerie, vestiaire, réserves et porte de départ vers la surface |

Le stand charge le mode de qualification par son entrée habituelle et conserve le héros sélectionné. Quitter la qualification ramène au palier du stand. Le pupitre du sas de surface utilise la préparation de campagne et les sauvegardes existantes. Les plaques et les huisseries identifient les accès dans la scène. [Plan métrique et collisions](../../dist/aegis-refuge-layout.js) · [Modèles du refuge](../../dist/aegis-refuge-art.js)

## Inspection locale

`planque.html?drone=1` ouvre la caméra d’inspection dans le vrai refuge. ZQSD ou WASD déplace le drone, le glisser oriente la caméra, Espace monte, Ctrl descend, Maj accélère. La molette ou le curseur règlent la vitesse. Les boutons de montée, de descente et le joystick tactile servent sur écran tactile. Le bouton Capture enregistre l’image du moteur.

## Mouvements de LYLU

En armure, LYLU utilise le squelette animé de la campagne. En civil, ses 17 articulations reprennent en direct les poses de ce squelette et les adaptent aux proportions de la tenue. Le transfert s’appuie sur la pose de référence complète de la peau, indépendamment de l’ordre des os. La version civile utilise le mouvement calculé avant le placement des mains sur l’arme, limite la rotation des poignets et ajuste le contact de ses propres semelles. Les déplacements, l’accroupissement, le saut et la réception suivent le même contrôleur. Les poses assises, allongées et les exercices de la salle de sport gardent leurs propres animations.

Espace ou J au clavier, A à la manette et le bouton SAUT à l’écran déclenchent le saut. En VR, le bouton B de la manette droite sert au saut et la poignée droite à la course. Le double saut et le jetpack dépendent du stade d’armure équipé.

Le comparatif du squelette compare la pose de `4f9ad52` à la pose corrigée, à la même position et sous le même angle pour chacune des quatre phases. Les images du moteur ont été prises en WebGL Performance à 830 × 620, puis recadrées autour du corps pour la planche. [Comparatif du squelette](REFUGE_LYLU_RIG_AVANT_APRES.jpg)

La marche et la course civiles utilisent la cadence de campagne. La semelle garde son point de contact pendant l’appui, puis le pied reprend la foulée à mesure que le contact se relâche. Les chaînes de jambe gardent leur longueur et les mains suivent le balancement des bras en restant à l’extérieur du torse. Le comparatif est pris sur la passerelle du refuge, aux mêmes positions et angles. [Comparatif marche et course](REFUGE_LYLU_MARCHE_COURSE.jpg)

Les contrôles ont été réalisés dans Chromium en WebGPU logiciel et en WebGL. Le saut tactile a été déclenché sur une émulation iPhone 14 Pro. Les essais sur appareils physiques et la mesure de fluidité restent à faire.

## Vérification

- 43 tests ciblés passent. Ils couvrent les stations existantes, les deux escaliers dans les deux sens, les portes et les collisions, les sauvegardes, le choix du chapitre, l’équipement, la salle de sport et les commandes VR simulées.
- Chromium a chargé le stand actif depuis son sas, puis ramené GHJU au palier du stand. Le pupitre du sas de surface a enregistré l’équipement et ouvert l’URL du chapitre 1. Le rendu du refuge a aussi été exécuté dans Chromium avec WebGPU.
- Les captures comparent `44cfe5a` et `24df2e0` aux mêmes positions et réglages avec GHJU, WebGL Performance, résolution 1 140 × 705. Les secteurs ajoutés sont également documentés par des vues rapprochées. [Captures avant/après](REFUGE_AEGIS_AVANT_APRES.jpg)
- La scène emploie les matériaux PBR et les ambiances enregistrées du jeu. Les nouvelles pièces répétées sont instanciées par matériau et secteur. Le profil compact réduit les chanfreins et le nombre de lumières. Les captures logicielles ne mesurent pas la fluidité sur iPhone, MacBook M2 ou Quest.


## Passe structure, HUD et acoustique — 1er décembre 2026

- `84680bf` : module acoustique AEGIS, neuf bouches physiques sur trois niveaux ; atténuation par distance, étage et occlusion ; deux sources actives au maximum ; son de ventilation enregistré déjà présent dans le jeu. Pas différenciés métal/béton. Les ambiances propres à la vie collective (vaisselle, conversations) et la réverbération par pièce ne sont pas encore réalisées.
- `73c7ffb` : caissons ventilés, grilles, raccords et fixations, renforts de rive, chemins de câbles et équipement de cuisine et lecture. Les positions et volumes de collision de la structure existante sont conservés. Pas de modification du fichier Blender d'origine ni des logements.
- `c30c85b`, `be46f1c`, `3592e7e`, `77d49f6` : HUD de campagne monté dans le refuge avec les données réelles, portraits, inventaire, interaction, rechargement, changement d'arme et accroupissement en armure. FPS/TPS selon la préférence de campagne ; plan et drone toujours disponibles. Le tir, la mêlée, les grenades, la visée et le saut ne sont pas activés dans le refuge sécurisé ; le stand reste accessible. Les menus VR existants sont conservés.
- `f36632b` : tests acoustiques ajoutés. Le dépôt n'est pas monté localement et le réseau du terminal ne résout pas github.com : tests et rendu réel non exécutés dans cette session. Contrôles sur iPhone/Quest, captures avant/après et validation de la géométrie à réaliser. GitHub indique un échec Vercel lié à la limite de fréquence des builds, pas une erreur de compilation constatée.


## Audit des incohérences — deuxième passe, 1er décembre 2026

- `1890c4d`, `6fc3f7e` : suppression de la rangée de poteaux qui traversait les ouvertures des services ; éclairages déplacés au-dessus des portes et appuis liés aux murs. Treize bouches de ventilation montées aux murs, incluant les quatre ailes supérieures. Les pieds des opérateurs restent au sol.
- `4d47045`, `a734e72` : les vingt chaises du réfectoire partagent désormais les coordonnées du modèle et des colliders ; armoire latérale réorientée.
- `bf225b3`, `317954f` : convention de rotation stéréo corrigée ; occlusion des portes mobiles, reprise AudioContext suspendu, commandes neutralisées dans l'inventaire et correction du passage civil/armure. Télémétrie HUD et acoustique dans le snapshot.
- `ef4f289` : les équipements des quatre ailes (baies, lits, établis, armoires, consoles, générateurs et table tactique) utilisent des modèles fonctionnels ajustés aux anciennes enveloppes, réutilisés par modèle et matériau. Les surcouches devenues redondantes sont supprimées. Aucun asset externe ajouté.
- `2a0bf83` : mise à jour des tests acoustiques.

Contrôles exécutés dans un environnement JavaScript isolé à partir du code GitHub lu : syntaxe des six modules contrôlée hors résolution des imports ; navigation réelle sur layout d'origine étendu, 374 colliders contre 354, 20 nouvelles chaises, 18/18 stations libres, 36/36 trajets aller-retour planifiés ; 31/31 assertions acoustiques (positions, étage, occlusion simulée, panoramique et escalier). Ce n'est pas la CI Node complète ni un test de déplacement ArenaGame. Pas de navigateur/ rendu 3D, mesure FPS ou audition réelle. Logements Blender d'origine, ambiances humaines et reverb non refondus. Vercel à vérifier après la limite de fréquence signalée précédemment.


## Troisième passe — appartement, mobilier et personnel

- `2112d6e` : orientation des faces fonctionnelles des baies, armoires et machines vers les allées ; rotation avant ajustement des dimensions ; matériaux écran et caoutchouc explicités ; suppression des doublons de pupitres. Les 24 modèles de l'aile opérationnelle ont été évalués avec le vrai moteur géométrique Three.js core du dépôt, sur les deux profils normal/compact : 48 enveloppes conformes aux dimensions et centres des colliders, aucun écart supérieur à 10⁻⁵ m. Sept types de prop testés séparément sur les deux profils : 14/14 géométries finies.
- `036e106`, `e3c69cb` : couche domestique native sur l'appartement Blender conservé : cinq luminaires muraux, panneaux personnalisés GHJU/LYLU, prises, quincaillerie et serviettes de salle de bain. 97 instances réparties en 12 batches dans les deux profils ; une lumière locale pilotée par position/étage. Test géométrique et commutation de la lumière réussis. Pas de modification destructive du fichier Blender, ni déplacement des lits.
- `7f6c9bd`, `fe70112` : quatre agents partagent les mêmes coordonnées entre rendu et collision ; anatomie, poches, ceinture, visage, cheveux, bottes, articulations et animation de tête améliorées. Navigation réelle recalculée : 378 colliders, 18/18 stations accessibles, 36/36 chemins dans les deux sens.

Vérifications faites en JavaScript isolé à partir des fichiers GitHub, avec Three.js core et une adaptation minimale AbortController pour l'environnement de test. Les panneaux canvas du mobilier sont substitués uniquement dans ce banc d'essai géométrique. Pas de navigateur, de rendu WebGPU réel, de capture ni de mesure FPS. Les visages et les animations des agents restent procéduraux, pas de rig humain AAA complet. Les sons humains, la réverbération par pièce et une éventuelle redistribution architecturale de l'appartement restent en attente. Vercel : contrôler le statut de la compilation, précédemment limitée par quota.


### Relance de livraison production — 1er décembre 2026

Version à livrer : état complet de main après `b780ed8` (les trois passes AEGIS). Relance du déploiement Git intégré par ce commit documentaire, sans modification du jeu, de la configuration Vercel, des sauvegardes ni du domaine. Le connecteur Vercel reconnaît FLASHOVER X mais n'affiche aucun projet lié et retourne 404 pour pink-war ; le statut GitHub du commit précédent indique build-rate-limit. Le statut de cette relance doit être vérifié avant d'annoncer une mise en ligne.


## Quatrième passe — architecture et acoustique spatiale

Porte appartement alignée sur le mur de façade (z=11,90 m), quatre jardinières dotées de colliders et ancrages de plafond renforcés sur les salles existantes. Sélection des lumières selon l'étage réel. Réverbération de pièce par deux convolutions bornées, appliquée aux ambiances et enregistrements ; zones acoustiques de l'appartement, pas sur tapis/bois, générateurs existants de l'aile ingénierie et moteur de porte uniquement en mouvement. Enregistrements CC0 existants réutilisés ; pas de voix ni de vaisselle inventées. Contrôles isolés : 382 colliders, 18/18 stations et 36/36 trajets, 27/27 assertions de logique acoustique et bus audio simulé. Pas d'audition, de rendu navigateur ni de mesure FPS. Livraison groupée dans un seul commit pour réduire les déclenchements Vercel.
