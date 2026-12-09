# Les Profondeurs — édition 2 bis

Comparatif jouable à l'adresse `niveau2bis.html`, distinct de `level2-test.html` et de la campagne stable. Sauvegardes séparées de la campagne et du 1 bis, avec un emplacement pour GHJU et un pour LYLU.

## 01 · Arrivée aux Bas-Niveaux

- Monte-charge physique, sortie à pied et couloir de service jusqu'au dispensaire, aux coordonnées de `m02-extension-layout.js`. Vantaux mobiles avec collision bloquée jusqu'à ouverture complète. Pas de cercle d'objectif ni de nouveau véhicule.
- Modèles Blender : guidages de la cage, caillebotis affleurants, réseaux suspendus avec ancrages, six lits sur roulettes, potences, rideaux, poste de lavage, armoires et rack de bouteilles. Le bureau porte le registre d'Inès. Les principaux axes de marche restent libres.
- Textes tirés de `m02-extension-story.js` pour les deux personnages. Le registre valide l'étape du dispensaire ; le sas du local radio peut alors s'ouvrir.
- Un GLB meshopt de 445 820 octets. Matières texturées partagées et éclairage local borné sans passes dynamiques d'ombres. Rendu WebGPU selon le profil, chemin compatible WebGL.
- Régénération : `blender -b -t 4 --python-exit-code 1 -P art/m02bis/build_arrival.py -- /tmp/build` ; `gltfpack -i /tmp/build/arrivee-bas-niveaux.glb -o dist/assets/m02bis/arrivee-bas-niveaux.glb -cc -kn -km -ke -kv -vtf -vp 15 -vn 7 -si 0.96 -se 0.0005 -slb`.
- Tests : `node --test tests/m02bis-arrival.test.mjs` (parcours, rayons de sol, sas animé et coordonnées canoniques).

## 02 · Local radio

- Le sas se lève une fois le GLB chargé, sur le couloir canonique x=34, z=90. Au sol, aucun saut ni changement de scène. À la reprise, une ressource indisponible ne fait pas écraser le point de sauvegarde.
- Banc à quatre batteries au point de connexion canonique (31 ; 87,4). Fiche mobile et câblage apparent, établir l'alimentation permet ensuite d'allumer le poste. La radio est alignée sur (32 ; 82,4) et restitue la transmission d’Inès et la mémoire des derniers messages (147.3). Éclairage des écrans lié à l'état de la radio.
- Modèles Blender : récepteurs à molettes, housses de câble, microphone, table renforcée, casiers, éclairage, volets de ventilation et panneaux acoustiques. Pas de nouveau véhicule. GLB chargé à la demande : 230 944 octets.
- Régénération avec `art/m02bis/build_radio.py`, mêmes options Blender et gltfpack que pour l'arrivée. Tests rayons de sol au seuil et porte cinématique, accès au raccordement puis à la radio ; les clés de reprise du 2 bis restent inchangées.
- Prochaine passe : marché couvert, commande mécanique de la grille, puis combat et poste de soins avant la rue. Pas de branchement campagne avant vérification et nouvelle consigne.
