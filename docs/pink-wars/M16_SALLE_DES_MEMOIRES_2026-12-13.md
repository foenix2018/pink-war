# Niveau 16 · Salle des mémoires

Le panneau 04 de la planche originale gouverne la composition : Gabrielle à gauche en bleu, Carla à droite en rose, deux fauteuils d'écoute, leurs écrans et leurs faisceaux de câbles, une verrière en fond et l'emblème PINK au sol. Le point de vue principal suit l'entrée depuis les soins.

Les coques, coussins et pièces principales des fauteuils viennent du lot Blender ci-dessous. Les éléments d'appui, la visserie, les pupitres, les supports des écrans et les faisceaux sont des volumes distincts. Les conduites relient les pieds au cadre des optiques ; les montants rejoignent la toiture existante. Les écrans reprennent le nom des deux témoins et le témoin lumineux change quand le souvenir correspondant est entendu. Les gestes de jeu et les enregistrements restent dans la logique existante.

Les modules vitrés du fond conservent les baies de circulation existantes. Une partie de la voûte reprend le tracé d'origine et ouvre la vue vers le massif déjà présent sur la carte. Le béton humide, le marquage patiné et les faisceaux bleus/roses ne dépendent pas de ressources externes. Le couloir couvert des soins remplace les marquises décoratives par une galerie continue où l'éclairage se teinte vers le seuil des mémoires. L'entrée, les deux souvenirs, le dialogue au centre et la sortie vers la maintenance restent aux mêmes positions.

## Validation et reproduction

- Géométrie : `blender -b --factory-startup -t 2 -P tools/build-m16-memory-seats.py -- /chemin/vers/dist/m16-memory-seats.js`.
- Comparaison : scènes normales au même angle et à la même exposition ; captures WebGL à partir des modules du jeu. Vues inspectables dans Drone et Créateur.
- Tests ciblés : `tests/m16-memory-full.test.mjs`, `tests/m16-campaign-complete.test.mjs`, `tests/m16-revue.test.mjs`, `tests/m16-full-density.test.mjs`, `tests/m16-gallery-roof.test.mjs` et `tests/m16-medical.test.mjs`.
- Avant : base publique `2074510aa276c5d00ffcab40ae4d85bba18d4289` plus corrections locales du sas, des Archives et des soins. Après : correctif cumulatif local, non publié. Aucun résultat de performance sur appareil physique.
