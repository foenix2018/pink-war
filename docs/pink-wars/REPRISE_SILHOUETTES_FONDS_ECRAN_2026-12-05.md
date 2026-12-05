# Pink Wars : passer du fond d’écran au volume du jeu

Le fond d’écran sert à décrire des rapports de masse, de hauteur et de
profondeur. Les images du jeu restent séparées : même angle avant/après,
pas de référence éditée pour imiter un rendu. Priorité aux grands volumes
et aux objets au premier plan ; une texture ou un cadre seul ne remplace
pas un élément architectural.

## N11 — La Traversée : deux tours qui font corps avec le barrage

Référence : `dist/art/chapters/chapter-11.webp`. L’image agence l’ouvrage
par les grandes verticales, les cabines éclairées en porte-à-faux et les
passerelles. Le jeu possédait les arches, les cascades et les portiques ;
il manquait deux masses lisibles de chaque côté des déversoirs.

Deux volumes distincts prolongent des contreforts existants : vigie biaisée
à l’ouest et cabine polygonale à l’est. Vingt baies ont un vitrage en retrait,
avec une épaisseur de cadre. En toiture, un mât fin et une petite antenne
ajourée remplacent la lecture d’un bloc plat. Aucun nouvel obstacle sur
la crête ou dans la montée. Les 22 contrôles ciblés passent, dont la montée
du N11 sous collisions. Mesure en rendu logiciel à cadrage identique ;
les essais sur iPhone et MacBook physiques restent séparés.

## N06 — Le Cœur d’Acier : la poche du pont roulant

Référence : `dist/art/chapters/chapter-06.webp` (une poche suspendue
au-dessus de la coulée, avec des maillons lisibles). L’ancien cylindre
ouvert et ses simples tiges sont remplacés sous le pont existant. Le
profil a un bec creusé, des couches de fonte et de réfractaire, des
nervures, des tourillons et une charge sous le bec. Les treize maillons
partagent leur maillage par instanciation ; l’enveloppe seule compte
512 triangles en mode bas. Le balancement et la position restent les
mêmes. Deux avant/après en jeu, 19 tests ciblés réussis.

## N18 — Le Prix de la Liberté : laboratoire avec poste vitré en hauteur

Référence : `dist/art/chapters/chapter-18.webp`. Au lieu d'une paroi
intérieure plate, un poste de supervision en saillie et onze verrières
en retrait occupent une aile du laboratoire de séparation. Le dessous
est plié en biseau ; deux supports rentrent dans la maçonnerie. Des postes
intérieurs restent visibles derrière les vitrages, sans console factice
devant la paroi. 328 triangles en six groupes. Rien de nouveau au sol ;
la mission et la circulation ne changent pas. Deux comparatifs dans le
jeu et 17 tests ciblés réussis.

## Prologue — Vesper : rétablir les grandes masses du boulevard

Référence : `dist/art/prologue/01-vesper.webp`. Deux galeries aériennes
vitrées sur piles évasées réunissent quatre immeubles et une tour
civique cylindrique à couronne ferme la perspective du vrai boulevard.
Le trafic et l’écran de transmission restent dégagés. La structure
reste la même dans les tableaux avant la Chute et sept ans plus tard.
Trois avant/après en jeu au même temps et au même cadrage. Seize tests
ciblés réussis, nouveau maillage vérifié en WebGPU logiciel isolé.

## Stand AEGIS — Le volume de la voûte, du sas aux travées

Référence : `dist/art/loading/stand-de-tir-hq.avif`. La dalle
étanche est conservée, mais douze nervures pliées et les retours
acoustiques dessinent une voûte à l’échelle de la salle. Les chiffres
des cinq travées restent seuls sur leurs pancartes. Les 87 collisions
sont strictement inchangées. Le décor statique du profil Bas passe de
156 708 à 150 816 triangles. Onze tests ciblés et rendu de la scène
complète en WebGL et WebGPU logiciels réussis ; le parcours interactif
complet du stand après modification n’a pas été confirmé.

## N14 — Convergence : la flèche centrale

Référence : `dist/art/chapters/chapter-14.webp`. Le cylindre droit et les anneaux flottants deviennent une flèche en treize tronçons décalés et cinq anneaux techniques, chacun ancré à des consoles. Le relief compte 2 752 triangles en cinq lots. En logiciel au même cadrage, le décor visible passe de 325 330 à 317 550 triangles. Les 788 obstacles restent en place. Treize tests ciblés, passage des 61 points de guidage sous collisions hors ascenseur, deux rendus de scène 3D hors combat.

## Planque AEGIS — Quatre seuils ménagés dans l’appartement

Référence : `dist/art/planque.webp`. Gym, atelier, tenues et armurerie
ont quatre profils d’embrasure distincts. Les lecteurs et conduits sont
dégagés dans un retrait du jambage ; les portes et boutons d’origine
ne bougent pas. 528 triangles, cinq lots, pas de texture ou d’éclairage
supplémentaire. Vingt-six tests, maillage WebGPU logiciel et quatre
trajets réels en profil iPhone émulé vérifiés : tous passent par
l’intérieur. Le démarrage différé de la ville et du personnage reste
en place. Le gym illustre le lot par un avant/après en jeu.
