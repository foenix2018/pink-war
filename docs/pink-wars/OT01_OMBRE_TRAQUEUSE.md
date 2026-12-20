# OT-01 · Ombre traqueuse

La planche fournie par le créateur montre le châssis de trois quarts et de dos. Les épaulières ventilées remplacent les grandes plaques verticales. Le casque possède une visière rouge encastrée, les antennes dorsales sont en V et la taille est formée de plaques emboîtées. Chaque main possède trois doigts et un pouce. Les deux lames héritées du jeu se rétractent dans les avant-bras. Le genou et le jarret se plient séparément, les griffes des pieds gardent le contact au sol en appui.

La clé de sauvegarde `spectre`, la courbe de vie (160 PV de base), les dégâts de base et les zones de dégâts restent identiques. SP-09 et P-07 ont leurs propres modèles. Les deux niveaux de détail utilisent chacun cinq lots de rendu partagés. Le niveau haut compte 17 570 triangles, le niveau bas 11 106. Ces valeurs ne mesurent pas la fréquence d’affichage.

## Détection et corps à corps

L’OT-01 marche à 1,28 m/s. La poursuite à 4,65 m/s exige une vue directe dans un cône frontal de 110°, y compris à très courte distance. La portée du secteur, les obstacles, l’obscurité et le délai de réaction de la campagne restent actifs. Un bruit, un tir reçu ou une alerte alliée ne déclenchent pas la poursuite. La perte de vue annule immédiatement la préparation du coup et la poursuite.

À 2,35 m, elle range ses lames et ferme les deux poings. Chaque direct nécessite un armement de 340 ms à moins de 1,28 m. Après la frappe, elle récupère pendant 640 ms. La direction du coup est verrouillée au début du mouvement. Une esquive latérale, la distance, un obstacle, une IEM ou un étourdissement permettent d’éviter l’impact.

## Revue

- Ouvrir `/ot01.html` pour faire pivoter le modèle, observer le dos, la visière, la marche, la course et les directs. Le paramètre `?webgl` force le choix WebGL 2. Sans accélération, la visionneuse réutilise le rendu logiciel de la présentation du P-07.
- Ouvrir `/galerie.html?model=OT-01` et vérifier la présence de la visière de face et du bloc dorsal au dos. La fiche et les miniatures utilisent la même fabrique que la campagne.
- Comparer à la révision b51870d9883324004a4454144356b841dde4340c. Le comparatif livré séparément montre la pose de veille avec un éclairage Blender puis les mêmes maillages animés dans le mode compatible à caméra commune.
- Lancer `node --test tests/ot01-chassis.test.mjs tests/ot01-contact.test.mjs tests/p07-infantry.test.mjs`. Contrôles effectués sur les articulations, les appuis, le déploiement des lames, les ordres du chasseur et le P-07. Les six modes de la visionneuse ont été exercés hors navigateur en rendu logiciel.
- Restent à vérifier en situation la campagne et les performances WebGPU et WebGL sur les appareils cibles. Aucun changement de niveau, d’audio, d’objectifs ni de progression.
