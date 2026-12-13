# AEGIS • Vie quotidienne

Branche de revue `art/refuge-aegis-lumiere`. Le lot réunit la cour de `29a57f13` et les changements de chargement, d’eau et d’ombres du tronc commun `a55901a1`. Le scénario, les inventaires, les voix, la sauvegarde et les actions des stations ne changent pas. Le mobilier est décoratif et les objets au sol sont solides.

## Examiner le travail

- [29 comparaisons dans le jeu](Comparateur-AEGIS.html). Télécharger le fichier puis l’ouvrir dans un navigateur. Sélectionner la pièce et faire glisser la séparation. Les deux images sont intégrées.
- [Sélection de quatre vues](selection.jpg) et [caméras et compteurs](mesures.json).
- [Collection 3D autonome](Mobilier-AEGIS.html). Choisir un modèle, glisser pour le tourner et utiliser la molette pour l’examiner. La vue studio emploie le GLB et les deux textures du jeu sous un éclairage de présentation distinct de celui du refuge.
- [Fichier Blender avec textures incorporées](../../../art/refuge-vie/AEGIS-Vie.blend) et [sources et licences](../../../dist/assets/aegis-blender/VIE-CREDITS.md).
- Pour l’inspection libre, lancer le serveur du jeu puis ouvrir `/planque.html`. Le menu Planque propose le drone et le plan général.

## Répartition

| Lieu | Travail sur les volumes |
| --- | --- |
| Appartement | Portemanteaux à tasseaux et badges, étagères hautes, bancs, paquetages distincts de GHJU et LYLU, affaires de toilette, linge et fleurs |
| Gymnase, tenues, armurerie et atelier | Rangement des serviettes, gourde, vestes et bottes, matériel de contrôle, dévidoir et caisses sous le moniteur |
| Commandement, transmissions et infirmerie | Chariots de dossiers et de soins, matériel de secours, classeurs et rangements techniques |
| Ingénierie et bibliothèque | Stations de contrôle, fauteuils réglables, lampes articulées, chariot de retours et documents |
| Cour et espaces de repos | Bacs de culture étagés, irrigation, bancs de repos, bibliothèque et fournitures du forum |
| Cuisine et réfectoire | Vitrine de distribution, conserves, plateaux de service, bols de soupe et boissons |
| École, bureau et archives | Affaires des élèves, casiers de classement, postes de veille et porte-documents |
| Maintenance et logistique | Pompes avec manomètre, flexibles sur dévidoir, matériel de réparation et réserves |
| Sous-sol | Mobilier du vestiaire, de l’armurerie collective et des accès au stand et aux missions |

## Fabrication

Depuis la racine du projet, avec Pillow, la police DejaVu Sans, curl et Blender 4.3.2.

```sh
python tools/blender/aegis_sources.py /tmp/refkit
blender -b -t 2 -noaudio -P tools/blender/aegis_vie.py -- /tmp/refkit
python tools/blender/aegis_studio.py
```

Le téléchargement des quatre originaux est épinglé à une révision GitHub du dépôt Khronos et contrôlé par SHA-256. Le générateur Blender produit les maillages en mètres, les UV, le GLB compressé, les limites locales et la scène éditable. Le réfrigérateur est passé à 3 784 triangles en conservant la carrosserie et la porte et en remplaçant le chargement de bouteilles par les provisions du refuge.

Les 30 modèles partagent un atlas WebP 1 024 × 1 024 avec masque de découpe et une carte de rugosité et métallicité. Le téléchargement des trois fichiers du jeu pèse environ 674 Kio. Les fichiers de revue et la scène Blender restent hors du répertoire déployé. Le chargement facultatif est lancé en parallèle. Sans le kit complet, aucun nouveau volume de collision n’est installé.

Les 153 placements sont regroupés par zone et matériau, avec 27 lots statiques pour les trois étages réunis. Les 185 207 triangles du lot correspondent à toutes les zones ouvertes en même temps. En visite, la distance et l’étage sélectionnent les groupes avant le test du champ de vision. Sur profil léger, la distance est réduite et le nouveau mobilier ne projette pas d’ombres dynamiques. Les 94 emprises de sol servent à la navigation et à l’occlusion de contact. Les accessoires sur une table utilisent son volume existant.

## Contrôles

La référence est `ff6db012` avant branchement du mobilier. Les vues de `c0614a34` ont été complétées à la révision `30ea4900` après correction du dégagement de l’écran nano et du luminaire près de la vitrine. Le champ `revision` donne la version par vue. Les caméras sont fixes à l’intérieur de `planque.html`. Le pilote Playwright suspend la boucle interactive et appelle le rendu du refuge au même temps de scène pour chaque paire. Les présentoirs et personnages différés peuvent apparaître à des instants différents. Les images du comparateur sont recompressées en JPEG. Aucun décor n’a été ajouté aux captures.

Pour refaire une série sur la version servie localement avec Playwright installé, utiliser `node tools/verify-refuge-objects.mjs http://127.0.0.1:4185/ captures`. Le troisième argument facultatif restreint les caméras, par exemple `bureau,atelier`.

Sur 29 points de vue WebGL à 960 × 540 sous Chromium Linux et SwiftShader, le nombre médian d’appels de rendu est de 433 dans les deux séries. La médiane des triangles soumis passe de 386 881 à 434 471. Le maximum relevé après intégration atteint 1 023 appels et 1 141 402 triangles dans la chambre de GHJU. Ces compteurs de scène incluent les autres composants du refuge, dont les présentoirs chargés en différé. Les valeurs de chaque paire dans le JSON donnent les appels, puis les triangles. Une image par vue ne permet pas de mesurer la fluidité.

Le comparateur a chargé ses 58 images et bouclé sur les 29 paires dans un viewport de 393 pixels de largeur. La visionneuse a parcouru les 30 entrées en WebGPU logiciel. Après réouverture du fichier de travail dans Blender, les 30 maillages et les deux images incorporées sont présents. Une seconde génération isolée a reproduit les deux textures, le GLB compressé et le catalogue à l’octet près. Sous émulation mobile iPhone 14 Pro, le menu tactile a permis de passer de la visite au drone puis au plan avec GHJU. Ce contrôle WebGL sur `c0614a34` a chargé les 151 placements d’alors, avant la substitution d’une étagère par une banquette et deux mallettes. Voir [visite](visite.png), [drone](drone.png) et [plan](plan.png).

[Bureau du refuge en WebGPU](bureau-webgpu.png). Le jeu a chargé le lot final de 153 placements sur le moteur WebGPU logiciel de Chromium. La capture par lecture directe de la cible 448 × 252 a été vérifiée visuellement. Le premier essai à 480 pixels présentait des lignes décalées, car le lecteur WebGPU de cette version de Three.js conserve le remplissage des lignes à 256 octets. L’outil de contrôle utilise donc une largeur de 448 pixels, soit 1 792 octets par ligne. Les compteurs de la passe hors écran sont exclus du bilan WebGL. Pour refaire ce contrôle, lancer `AEGIS_WEBGPU=1 node tools/verify-refuge-objects.mjs http://127.0.0.1:4185/ captures-gpu bureau`.

Le test de déplacement lance le personnage au repos dans la cour à chaque trajet, avec la physique ArenaGame à 60 pas de simulation par seconde, les deux escaliers et les vantaux mobiles. Le pilote commande les ouvertures manuelles lorsqu’il approche. Les 36 destinations sont atteintes. Les contrôles de grille passent pour GHJU et LYLU. Les cinq tests du lot comprennent aussi l’import réel du GLB, la libération des ressources et le cas d’un téléchargement interrompu.

```sh
node --test tests/aegis-vie.test.mjs
node --test --test-concurrency=2 $(ls tests/*.test.mjs | grep -E 'refuge|aegis|hideout|planque|hub-performance|432-civil-mocap|lylu-civil-retarget|shadow-reach|soft-shadow')
```

Résultat sur le code de `30ea4900` pour la sélection élargie, 350 tests réussis sur 354. Les quatre échecs ont aussi été reproduits sur `ff6db012` avant activation du mobilier. Ils concernent les attentes de deux tests de menu et de caméra VR (`420-planque-vr`), la version CSS de l’écran de chargement (`424-planque-wallpaper`) et la recherche du code du bouton d’atelier (`planque-immersion-hud`). Ils restent ouverts. Le contrôle du nombre de téléchargements facultatifs attend maintenant 23 lots, dont le nouveau kit.

Ces tests ne valident ni la tenue thermique, ni les performances sur iPhone 14 Pro et MacBook M2 physiques, ni la réalité virtuelle. Le contrôle artistique sur les appareils cibles et l’approbation de publication restent à faire.
