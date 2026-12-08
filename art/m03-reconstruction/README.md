# Le Convoi des Oubliés · Reconstruction indépendante

Le décor est généré dans une scène Blender vide ; aucun maillage de l'ancien
chapitre 3 ou du 3bis ne sert de fond. La planche d'Antony est la référence
visuelle. Cette branche ne remplace ni ces entrées ni le déploiement public.

## Lot 01 · Avenue des Secours

```sh
blender -b -t 8 -P art/m03-reconstruction/build_avenue.py -- /tmp/vesper-avenue
```

Le script produit un fichier Blender éditable et deux véritables rendus de
la scène, sol et aérien. L'axe de l'ambulance (16 m), les trottoirs, les
appuis du viaduc, le retrait des étages et l'ouverture sous l'auvent sont
construits dans des volumes distincts. L'éclairage orange vient de chaque
candélabre. La lumière froide vient du ciel ; l'asphalte a une rugosité
variable et les zones d'eau ont un matériau à part.

Ce lot est du décor Blender, pas un niveau jouable. L’animation et les collisions du convoi ainsi que les optimisations de rendu
restent à construire ou raccorder. Les objectifs, dialogues, sauvegardes
et temporisations canoniques devront être reliés à la nouvelle géométrie
sur un point d'entrée de test indépendant, sans modifier les pages actuelles.
Les matériaux procéduraux devront être cuits pour WebGPU/glTF : le rendu
Blender n'est pas une mesure de performance du jeu.

## Ambulance d’Inès · modèle détaillé

Le fourgon courant utilise [Ambulance par Tevy](https://tevy.dev/models/ambulance), [LOD1 v1](https://tevy.dev/models/ambulance/v1/lod1.glb), [CC0 1.0 universel](https://creativecommons.org/publicdomain/zero/1.0/). Le modèle 3DAssets.dev n’est plus utilisé dans la scène. Les portes avant, latérale et arrière ainsi que les roues gardent leurs pivots. Le fourgon mesure environ 7,28 × 2,54 × 3,00 m. Livrée d’Inès : CAM olive délavé, poussière, marquage ivoire de secours. Les textures d’origine et les équipements intérieurs restent présents, la teinte est ciblée sur la caisse extérieure.

### Préparer le GLB compatible Blender

Depuis ce dossier, avec Node.js :

```sh
curl -fL https://tevy.dev/models/ambulance/v1/lod1.glb -o tevy.glb
base=https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/libs
curl -fL "$base/basis/basis_transcoder.js" -o basis.cjs
curl -fL "$base/basis/basis_transcoder.wasm" -o basis_transcoder.wasm
curl -fL "$base/meshopt_decoder.module.js" -o meshopt.mjs
node prepare_ambulance.cjs
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-avenue
```

Le convertisseur vérifie les quatre fichiers par SHA-256, décompresse les maillages et convertit les textures KTX2 en PNG sans changer les UV ou les pivots. Le modèle d’origine compressé est plus adapté au moteur ; cet export sert au travail Blender. La livrée procédurale devra être cuite avant l’intégration jouable. Cette branche ne touche ni à la campagne publique ni à Vercel.

## Lot 02 · Annexe médicale

L’annexe n’est plus un volume plein. Le nouveau sas relie la chaussée à un hall avec admission et attente, à la salle de soins vitrée et aux archives. Plafond sur ossature, vinyle médical gris froid, brancards à roulettes, oxygène, défibrillateur et valises roses sont modélisés dans une collection indépendante. Le coffret, les kits et le dossier forment les futurs points d’interaction, non encore câblés au jeu.

```sh
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-avenue --clinic
```

Le mode annexe rend le hall à cadrage identique hors tension et éclairé après réarmement, puis la salle de soins. Hors tension, seul le circuit autonome reste allumé. Le script vérifie les passages géométriques du hall vers les soins et les archives à deux hauteurs, en plus des fenêtres et du stationnement de l’ambulance. Cela ne remplace pas un test de collisions dans le moteur. Les deux états lumineux sont de la prévisualisation Blender.

## Lot 03 · Atelier technique du convoi

Nouvelle entrée de plain-pied en face de l'annexe : porte sectionnelle en position haute,
allée de manutention libre et extension couverte par une vraie charpente. Le pont roulant
est constitué de ses chemins de roulement, d'une poutre ocre, d'un palan à tambour et
d'un crochet. Le banc possède deux glissières, des mors, une tige chromée et deux flexibles.
Le vérin est un groupe indépendant et le manifeste 02 a un pupitre accessible. Les
servantes et les rayonnages restent sur les bords. Noms et points de raccordement sont
enregistrés dans la scène ; les deux objectifs ne sont pas encore reliés au moteur.

```sh
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-avenue --workshop
```

Huit tests géométriques vérifient la porte, l'allée, l'accès au pupitre et au banc à deux
hauteurs. Le script produit deux rendus Blender (intérieur dans l'axe du passage et détail
du vérin), sans modification du niveau jouable ou du déploiement.

## Lot 04 · Dépôt du Directoire

Le dépôt remplace un immeuble de fond sur le côté est de l'avenue. Une porte
sectionnelle relevée ouvre sur une allée de manutention libre, un quai à deux
postes et des rangées de racks sur trois hauteurs. Les palettes ont patins,
dés et planches ; les caisses ont panneaux, sangles et prises. Le transpalette
est garé sur le côté. Les cellules ont une grille de protection et leurs
témoins magenta restent localisés sur le chariot de transfert. La charpente,
la toiture et les luminaires sont modélisés, pas peints sur un fond.

```sh
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-avenue --depot
# Revue locale du dépôt sans charger le modèle d'ambulance :
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-depot --depot-only
```

Dix rayons de contrôle vérifient le seuil, les allées et l'accès aux cellules ;
quatre autres vérifient la présence d'une couverture. Le point de collecte est
repéré dans la scène mais pas raccordé à un objectif jouable. Cette passe ne
modifie pas le jeu en production.

## Lot 05 · Cour de rétention

La cour prolonge réellement l'allée de l'atelier par une ouverture de plain-pied
dans son mur arrière. Deux modules indépendants en acier ardoise, R-01 et R-02,
possèdent un rail, un vantail séparé et un pupitre latéral. La guérite, les
clôtures, l'armoire électrique et les projecteurs sont modélisés. Les larges
passages restent lisibles dans les reflets du béton humide.

```sh
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-cour --cour
# Même revue, sans dépendance au modèle d'ambulance :
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-cour --cour-only
```

Dix rayons à deux hauteurs contrôlent le retour des deux modules dans
l'atelier ; huit vérifient que chaque porte bloque ou libère le passage selon
son état. Les voyants passent au vert à l'ouverture. Ces deux états sont des
aperçus Blender : la libération des quatre soignants et l'escorte restent
à raccorder au scénario existant. Aucun changement de production.

## Lot 06 · Relais A3 et barrage 03

Le relais possède une volée de 19 marches avec limons, garde-corps et un palier
joint sans ressaut à la dernière marche. Au-dessus : un banc de transmission,
un rack de brouillage et une antenne. En bas, deux bras de barrière pivotent
sur leurs bases ; corps et tige des vérins suivent l'ouverture. Une fracture
rose ramifiée est visible à distance et ne touche aucun cheminement.

```sh
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-relais --relay
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-relais --relay-only
```

Le script vérifie les 19 hauteurs de marche, quatre points du palier et quatre
lignes de la chaussée dans chacun des deux états de la barrière. Les points
d'interaction sont placés mais ne sont pas encore reliés à la mission. Ordre
canonique à conserver : relais, brouillage, poste électrique, arrêt de
l'usine, réparation de la barrière. La branche ne modifie pas le jeu en ligne.

## Lot 07 · Poste électrique sous le viaduc

Le poste remplace un immeuble de fond à l'ouest. Il est relié au trottoir
par un seuil affleurant et couvert par le prolongement du tablier, avec
joint, longerons, piles et chevêtres. Deux transformateurs distincts ont
leurs propres cuves, brides, radiateurs et isolateurs ; les gaines longent
la clôture. L'allée conduit au véritable coffret modélisé, sans ornement
qui bloque la circulation. Le témoin rouge/vert représente l'état de la
séquence ; le réarmement et la défense de 28 s restent à câbler au jeu.

```sh
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-poste --power
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-poste --power-only
```

Dix rayons contrôlent le trajet à deux hauteurs, trois la couverture et deux
états le témoin. Les vues sont issues de Blender, pas du moteur de jeu.

## Lot 08 · Usine de reconditionnement

Une halle neuve prolonge le boulevard : structure en treillis, convoyeur
à rouleaux, carters, trois bras articulés, postes de diagnostic et accès
protégé au pupitre d'arrêt. Le châssis exposé sur le berceau est issu du
vrai modèle SE-04 du dépôt ; le fichier source n'est pas modifié. Les
pièces inactives sont en réserve le long de la chaîne.

```sh
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-usine --factory
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-usine --factory-only
```

Le script retrouve le modèle canonique dans
`dist/assets/enemies/se04-sentinel-v3.glb` du dépôt. Si les scripts sont
copiés hors dépôt, passer `--sentinel /chemin/vers/se04-sentinel-v3.glb`.
Les bras, la navette du convoyeur et les effets ont des images clés Blender. La vue active et la vue
arrêtée reprennent exactement le même cadrage. Six rayons vérifient le
passage jusqu'au pupitre ; la pose de travail change et les étincelles
s'éteignent à l'arrêt. L'objectif et le son ne sont pas encore reliés au
moteur. Production inchangée.

## Lot 09 · Échangeur effondré et voie d'approche

La route basse est prolongée jusqu'à la voie de fret, sous deux bretelles
superposées et leurs appuis. La rampe de service rejoint le tablier ouest ;
béton fracturé, joints, glissières et armatures visibles sont modélisés.
La remorque dégage la voie en suivant le câble du treuil, puis un tronçon
du tablier nord bascule. Les gravats de bord ne ferment pas le passage bas.

```sh
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-echangeur --interchange
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-echangeur --interchange-only
```

27 rayons contrôlent la voie basse obstruée, dégagée puis sous la bretelle
affaissée. Le déplacement, le câble et le basculement ont des clés dans
le .blend. Le compte à rebours de 30 s et l'apparition distante et non
confirmée de l'autre armure restent canoniques ; un repère de mise en scène
est placé, mais ni cette apparition ni l'escorte ne sont encore jouables
dans cette reconstruction. Aucun déploiement.

## Lot 10 · Gare de fret de l'Anneau logistique

La voie basse de l'échangeur débouche sur la gare : voies ballastées,
aiguillage, portiques, quai et cabine de régulation avec son registre.
Le train sanitaire 7 comprend locomotive, wagon et plateau porte-véhicule.
Dans la prévisualisation, le fourgon Tevy vert CAM suit le profil de la
rampe, s'arrête sur le plateau puis reste solidaire du train au départ.
Le système ne double pas l'ambulance : le mode gare déplace le modèle
utilisé dans l'avenue. Sans ce mode, elle reste devant le dispensaire.

```sh
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-gare --rail
blender -b -t 8 -P build_avenue.py -- /tmp/vesper-gare --rail --validate-only
```

Le contrôle Blender vérifie le plan de rampe, la cabine, la largeur du
véhicule sur le plateau, son assiette en pente et le départ du convoi.
Les 45 s d'arrimage et le titre du chapitre suivant sont conservés comme
repères ; ni le timer ni l'assaut ne sont jouables sur cette branche.
La suite est le raccordement des décors et des objectifs sur un point
d'entrée indépendant ; les versions publiques restent intactes.
