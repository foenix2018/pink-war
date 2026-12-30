# Astra au laboratoire R&D

La troisième vitrine des cellules d’essai expose la tenue 7 dès le chapitre 15. Les trois emplacements présentent alors Bastion pour GHJU, Ultimate Carbon pour LYLU et Astra pour GHJU. Lorsque le personnage joué est LYLU, les porteurs sont inversés. Astra est en développement aux chapitres 15 et 16, puis validée à partir du chapitre 17. Une reprise d’un ancien chapitre conserve les recherches déjà validées.

La console « Recherche — nouvelles armures » propose les finitions Ivoire et Noir brillant pour le personnage exposé. Les coques, les gants et les chaussures PW-B06 changent immédiatement. La visière ambrée et les balises suivent les matériaux approuvés. Le choix partage la sauvegarde du vestiaire et du personnage porté.

La recherche conserve son rôle d’exposition. Les plans, le solde de nanoparticules, la fabrication et la tenue équipée ne changent pas en consultant les prototypes ou en sélectionnant une finition.

## Comparaison visuelle

La référence précédente est le commit `222cf57d`. La révision fonctionnelle du laboratoire est `1d83b908`. Les captures utilisent les mêmes maillages Blender du laboratoire, une caméra perspective de 54°, un cadre de 1500 × 1000 et le même éclairage d’inspection. Elles sont rendues sous Chromium WebGL avec le profil compact. La capture de chaque modèle vient du personnage du jeu en pose d’inspection.

[Avant](astra-rd/avant.png) · [Après](astra-rd/apres.png) · [Astra ivoire](astra-rd/ivoire.png) · [Astra noire](astra-rd/noir.png) · [Vue dans le jeu](astra-rd/en-jeu.png) · [Console en jeu](astra-rd/console.png) · [Console au format mobile](astra-rd/console-mobile.png)

Les trois socles et les cellules d’essai existantes sont conservés. Le bas de la capture est placé à 0,31 m au-dessus du sol du laboratoire, à la hauteur du lit d’étalonnage Blender. Aucun obstacle ni accès supplémentaire n’est créé.

## Vérifications

Les 22 tests ciblant le laboratoire, sa géométrie, sa navigation et Astra sont passés. Les 23 tests des sas, du hangar et des déplacements de NOX sont également passés. Les tests de matériaux vérifient le changement de finition sans recréer la capture, la conservation de la géométrie, l’indépendance des porteurs et la fin des abonnements après destruction des vitrines.

Le modèle exposé d’Astra comporte 50 059 triangles et 20 lots de rendu avec les chaussures et les gants, pour une source de 186 612 triangles. Le chargement est séquentiel et limité à la proximité du laboratoire. Les captures sont libérées douze secondes après le départ. Ce décompte est un budget géométrique et ne mesure pas la cadence sur iPhone.

Les contrôles navigateur portent sur la console physique, les modèles natifs, les finitions et la conservation des données de progression. Le contrôle 393 × 852 simule le format mobile. Le rendu WebGPU et les performances sur iPhone physique restent à vérifier.

Pour reproduire les contrôles ciblés, lancer les commandes depuis la racine du dépôt. Le script navigateur utilise un contexte isolé et un état de campagne de test.

```sh
node --test tests/aegis-rd-research.test.mjs tests/aegis-rd.test.mjs tests/hero-astra.test.mjs tests/aegis-rd-airlock.test.mjs tests/aegis-rd-hangar.test.mjs tests/aegis-rd-nox.test.mjs tests/aegis-rd-nox-recall.test.mjs
python3 -m http.server 4181 --bind 127.0.0.1 --directory dist
node tools/verify-astra-rd.cjs ../astra-rd
```
