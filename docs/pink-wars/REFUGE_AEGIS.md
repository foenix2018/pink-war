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

## Vérification

- 43 tests ciblés passent. Ils couvrent les stations existantes, les deux escaliers dans les deux sens, les portes et les collisions, les sauvegardes, le choix du chapitre, l’équipement, la salle de sport et les commandes VR simulées.
- Chromium a chargé le stand actif depuis son sas, puis ramené GHJU au palier du stand. Le pupitre du sas de surface a enregistré l’équipement et ouvert l’URL du chapitre 1. Le rendu du refuge a aussi été exécuté dans Chromium avec WebGPU.
- Les captures comparent `44cfe5a` et `24df2e0` aux mêmes positions et réglages avec GHJU, WebGL Performance, résolution 1 140 × 705. Les secteurs ajoutés sont également documentés par des vues rapprochées. [Captures avant/après](REFUGE_AEGIS_AVANT_APRES.jpg)
- La scène emploie les matériaux PBR et les ambiances enregistrées du jeu. Les nouvelles pièces répétées sont instanciées par matériau et secteur. Le profil compact réduit les chanfreins et le nombre de lumières. Les captures logicielles ne mesurent pas la fluidité sur iPhone, MacBook M2 ou Quest.
