# Les Profondeurs — édition 2 bis

Comparatif jouable à l'adresse `niveau2bis.html`, distinct de `level2-test.html` et de la campagne stable. Sauvegardes séparées de la campagne et du 1 bis, avec un emplacement pour GHJU et un pour LYLU.

## 01 · Arrivée aux Bas-Niveaux

- Monte-charge physique, sortie à pied et couloir de service jusqu'au dispensaire, aux coordonnées de `m02-extension-layout.js`. Vantaux mobiles avec collision bloquée jusqu'à ouverture complète. Pas de cercle d'objectif ni de nouveau véhicule.
- Modèles Blender : guidages de la cage, caillebotis affleurants, réseaux suspendus avec ancrages, six lits sur roulettes, potences, rideaux, poste de lavage, armoires et rack de bouteilles. Le bureau porte le registre d'Inès. Les principaux axes de marche restent libres.
- Textes tirés de `m02-extension-story.js` pour les deux personnages. Le registre est le point d'arrêt de cette livraison. Le local radio, son banc de batteries, le marché et le combat canonique ne sont pas inclus dans cet aperçu.
- Un GLB meshopt de 436 188 octets. Matières texturées partagées et éclairage local borné sans passes dynamiques d'ombres. Rendu WebGPU selon le profil, chemin compatible WebGL.
- Régénération : `blender -b -t 4 --python-exit-code 1 -P art/m02bis/build_arrival.py -- /tmp/build` ; `gltfpack -i /tmp/build/arrivee-bas-niveaux.glb -o dist/assets/m02bis/arrivee-bas-niveaux.glb -cc -kn -km -ke -kv -vtf -vp 15 -vn 7 -si 0.96 -se 0.0005 -slb`.
- Tests : `node --test tests/m02bis-arrival.test.mjs` (parcours, rayons de sol, sas animé et coordonnées canoniques).
- Prochaine passe : raccorder au bout du couloir le vrai local radio (banc de batteries à 31,87.4 et radio à 32,82.4), puis le marché côté ouest. Garder la campagne et le 1 bis inchangés.
