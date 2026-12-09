# Chapitre 03 · intégration de la reconstruction Blender

**But** : remplacer le chapitre 3 dans le parcours de campagne, sans superposer la reconstruction à l’ancien décor. Cette branche ne bascule pas encore le jeu public. L’entrée `niveau3-reconstruction.html` charge uniquement les deux premiers secteurs avec le moteur du chapitre. Le reste de la campagne n’est pas raccordé à cette géographie. Ne pas publier l’entrée normale avant les deux parcours complets.

## Générer l’ouverture

1. Préparer l’ambulance CC0 comme indiqué dans le README d’art. Construire la scène via `build_avenue.py -- SORTIE --validate-only` sans `--rail` (sinon l’ambulance serait attachée au train).
2. `blender -b SORTIE/vesper-avenue.blend -P art/m03-reconstruction/export_opening.py -- GLB`
3. Placer `ouverture.json` dans `dist/assets/m03-reconstruction`. Compresser séparément les trois GLB (avenue, annexe et ambulance) avec `gltfpack -cc -kn -km -ke`, puis placer les sorties du même nom dans ce dossier. Le moteur utilise son décodeur Meshopt existant. Les trois GLB et le manifeste versionnés peuvent être régénérés par ces commandes.
4. Lancer le serveur local et visiter `niveau3-reconstruction.html?character=ghju` et `?character=lylu`. Les coordonnées de scène sont en mètres ; conversion Blender (x,y,z) vers Three (x,z,−y).

## Vérifier

- `node --test tests/m03-reconstruction-opening.test.mjs` : règles inchangées, réarmement et restauration, document, kit et déclenchement de l’embuscade pour les deux personnages.
- `node art/m03-reconstruction/check-opening-walk.mjs dist/assets/m03-reconstruction/ouverture.json` : déplacement du personnage dans le moteur physique, du trottoir au coffret, puis archives et kit, sans saut.
- Tester le rendu WebGPU et WebGL, le guidage, la lumière avant/après réarmement et les collisions en conditions réelles. Un test de logique seul ne valide pas les images, les performances ou un appareil réel.
- Prochain lot : exporter l’atelier et le dépôt, placer le manifeste et le vérin, puis raccorder les prisonniers, l’escorte, les chronos et le train sanitaire. Conserver un retour au chapitre précédent jusqu’à validation des deux parcours et de la transition au chapitre 4.

## Lot atelier et dépôt

- `blender -b SORTIE/vesper-avenue.blend -P art/m03-reconstruction/export_opening.py -- GLB --logistics-only` exporte le nouveau lot, sans rebâtir les GLB de l’ouverture.
- Préserver les UV avec `gltfpack -cc -kn -km -ke -kv -vt 16` pour la pierre, le béton et l’acier. Le dépôt peut emporter `-si 0.65 -se 0.002` pour alléger les rayonnages sans refaire les collisions. Le manifeste logistique garde les limites et les sources de lumière.
- `node art/m03-reconstruction/check-logistics-walk.mjs dist/assets/m03-reconstruction/ouverture.json dist/assets/m03-reconstruction/logistique.json` : marche et reprise pour GHJU et LYLU ; neutralisation des unités simulée pour le test.
- `node art/m03-reconstruction/check-logistics-glb.mjs dist/assets/m03-reconstruction dist/assets/m03-reconstruction` : décodage Meshopt et disparition/rétablissement des objets récupérables.
- La carte de validation s’ouvre par `index.html?mode=campaign3&screen=chapters&m03=reconstruction`. Elle place les premiers objectifs sur le nouveau tracé ; « Voir l’ancien chapitre » préserve le point de comparaison. Sans ce paramètre, la carte et la route en production gardent leur comportement. Le bouton de fin du futur chapitre conserve le personnage et le profil de rendu vers le niveau 4, mais le dernier objectif et la sortie restent à raccorder au quai.

## Raccordement complet et coordonnées

- Exporter `--relay-only` et `--terminal-only` depuis la scène d’ouverture. Le lot terminal ajoute une rampe de quai au modèle Blender pour rendre la cabine accessible à pied. Compresser avec Meshopt en gardant les noms et UV (`-cc -kn -km -ke -kv -vt 16`).
- Les noms `PW_*` isolent les portes, bras du barrage, remorque, tablier, rampe ferroviaire et train. Le moteur anime ces groupes en suivant les états de mission ; la position de l’ambulance suit la pente pendant les 45 secondes.
- Le chapitre utilise sa propre sauvegarde par personnage. L’ancienne partie n’est pas écrasée ; le retour au chapitre historique conserve un accès séparé.
- `node art/m03-reconstruction/check-mission-full.mjs dist/assets/m03-reconstruction/{ouverture,logistique,relais,terminus}.json` parcourt la mission avec GHJU et LYLU, y compris les cinq compteurs, la sauvegarde, l’escorte dans la physique et le registre. Le harnais neutralise les unités avec une commande QA ; ce n’est ni une mesure de difficulté ni un test matériel.
- `node art/m03-reconstruction/check-terminus-glb.mjs dist/assets/m03-reconstruction dist/assets/m03-reconstruction dist/assets/m03-reconstruction` contrôle les transformations des GLB après décodage, sans simuler un rendu.
- L’entrée d’essai demeure disponible sur la branche avant publication pour contrôler carte, captures et lien de fin.

## Mur rampant du périmètre

`blender -b --python-exit-code 1 -P art/m03-reconstruction/build_perimeter.py -- SORTIE` produit le GLB et la source Blender éditable. Emballer le GLB avec gltfpack 1.3.0 (`-cc -kn -km -ke -kv -vt 16`) pour le placer dans `dist/assets/m03-reconstruction/perimetre.glb`.

Le parement incliné en béton, les drains, le couronnement et l’accotement reprennent les limites existantes de la carte. La galerie nord couvre le faisceau sans boucher les trois voies : largeur libre de 23,45 m et passage d’au moins 5,25 m sous le portail. Les collisions, le chemin du véhicule et les états de mission ne changent pas. Le béton et le métal sont regroupés par tronçons pour conserver le découpage du rendu et réutiliser les textures du chapitre.

## Usine : animation de la chaîne dans le jeu

- Générer la scène via `build_avenue.py -- SORTIE --factory-only --validate-only`, puis `blender -b SORTIE/vesper-avenue.blend -P art/m03-reconstruction/export_opening.py -- GLB --factory-only`. Emballer `usine.glb` avec gltfpack 1.3.0 (`-cc -kn -km -ke -kv -vt 16 -si 0.69 -se 0.003`).
- Les noms `PW_Factory*` gardent les bras, la navette et les étincelles séparés des décors statiques. Les bras gardent des longueurs fixes. La chaîne n’est animée qu’à proximité ; l’éclair de soudure réutilise un emplacement du budget de lumières.
- Usine : 107 450 triangles contre 121 232, 2 204 176 octets contre 2 337 772. Le découpage passe de 49 à 66 maillages ; ce bilan ne mesure pas les FPS sur appareil physique.
- L’arrêt physique fige la navette, replie les bras, coupe l’ambiance mécanique et garde les balises de secours. Reprendre le chapitre conserve l’arrêt grâce à l’état de mission existant. Les sons sont les enregistrements déjà attribués dans `dist/audio/cc0-machinery`.
- `node art/m03-reconstruction/check-factory-motion.mjs` vérifie les GLB réels et leur réaction au pupitre. Les collisions, le chemin du convoi et les durées des objectifs restent inchangés.

## Chargement d’entrée

Les quatre manifestes démarrent ensemble. Au plus deux GLB sont téléchargés en
parallèle, puis décodés un par un dans le même ordre. Les 12 modèles (dont le
mur rampant) sont disponibles avant le premier rendu ; le mur n’a pas été
différé pour éviter un décor incomplet à la reprise ou au drone. Sa tolérance
aux erreurs est inchangée. Les 332 collisions des manifestes et les limites
additionnelles restent identiques.

Test à froid dans Chromium, serveur local avec délai de 180 ms sur chaque
requête des manifestes et modèles, trois essais par version en alternant les
ordres : médiane de 3 496 ms à 1 437 ms entre l’appel de chargement du décor
et le retour des scènes (16 requêtes, mêmes octets). Ce n’est ni le temps
complet d’ouverture du niveau sur Vercel, ni une mesure sur iPhone ou Mac.
`node --test tests/m03-reconstruction-preload.test.mjs` vérifie les limites
de concurrence et les erreurs réseau/décodage.

Les douze destinations du drone de la reconstruction sont converties au
format `[libellé, position, cible]` du panneau partagé, sans toucher aux
destinations du niveau historique et du 3bis.

## Éclairage ponctuel du périmètre

Quatre projecteurs sur les retours du mur et deux sur les joues du portail
ferroviaire. Platines, étriers, visière et façade lumineuse sont modélisés ;
les six appareils partagent leurs géométries et matériaux. Un seul projecteur
dynamique à pénombre douce, sans carte d’ombres, éclaire l’accotement du
luminaire le plus proche. Il s’éteint en s’éloignant du périmètre, sans
éclairer l’ensemble de la ville ni modifier les collisions. Aucun nouveau
GLB n’est requis au démarrage.

`node --test tests/m03-perimeter-lights.test.mjs tests/m03-reconstruction-perimetre.test.mjs`
vérifie l’orientation des faisceaux, le dégagement du portail dans le GLB
et l’inactivité de la lumière loin du mur.

## Réseau d’ORDRE et retrait des versions précédentes

Le menu et les anciens liens ouvrent le chapitre reconstruit, seul niveau 3
jouable. L'ancien code de décor est conservé comme référence de fabrication ;
il n’est plus chargé par la mission. Les points de contrôle de la
reconstruction ne sont ni déplacés, ni réinitialisés.

Deux avis publics, sur l’avenue et près d’A3, signalent le couvre-feu et le
barrage. Deux baies dans l’usine disposent de tiroirs ventilés, connecteurs,
six faisceaux ancrés et voyants raccordés à l’état de la chaîne. Les lignes
bleues restent localisées. Les trois sources réutilisent les lampes de
proximité déjà présentes dans le niveau plutôt que d’augmenter leur nombre.
Seul le pied des deux baies, hors de l’allée de mission, reçoit un volume
de collision. Aucun étage, point de contrôle ou objectif n’est déplacé.

## Faisceaux rouges suspendus

Trois reprises du modèle rouge des salles de serveurs : au-dessus du
rayonnage du dépôt, entre les deux transformateurs du poste et des baies
d’ORDRE vers l’alimentation murale de l’usine. Les gaines noires, manchons
rouges, bagues et embases sont les mêmes que dans les chapitres précédents.
Les deux circuits commandés s’atténuent selon l’état du poste électrique
et de la chaîne. Aucun obstacle ni projecteur supplémentaire ; le passage
sous les gaines conserve plus de trois mètres de hauteur.
