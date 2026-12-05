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

## N02 — Les Bas-Niveaux : tour Transit

Référence : `dist/art/chapters/chapter-02.webp`. Deux volumes latéraux fuselés et vitrés donnent du relief à la tour. Les portes et la signalétique centrale restent en place. Deux vues du décor dans le moteur, hors session de combat ; géométrie et colliders vérifiés.

## N05 — La Ligne Noyée : station de pompage

Référence : `dist/art/chapters/chapter-05.webp`. Trois baies de contrôle vitrées en surplomb de la galerie P9. Le parcours et les catwalks restent en place. Vue en jeu au même cadrage, ambiance sombre en mode hors tension.

## N07 — Mémoires locales : aqueduc éventré

Référence : `dist/art/chapters/chapter-07.webp`. Cinq arcades creuses en partie haute de l’aqueduc. Les deux ruptures originales restent béantes, avec une rive ébréchée et de la mousse. Huit vérifications ciblées et deux rendus de scène 3D, colliders inchangés.

## N08 — Les Ordres de JANUS : poste de commandement

Référence : `dist/art/chapters/chapter-08.webp`. L’ancienne masse opaque devient une salle octogonale vitrée en porte-à-faux, onze baies en retrait. 336 triangles pour le volume, gain net de forme sans changer les 256 solides de jeu ; scène rendue à deux cadrages.

## N09 — Les Jardins suspendus : serres en surplomb

Référence : `dist/art/chapters/chapter-09.webp`. Deux serres facettées abritent du feuillage derrière quatorze vitrages, dans les flancs du pavillon de culture et des serres de recherche. 408 triangles, aucune nouvelle surface de circulation. Douze tests ciblés et deux captures en jeu à cadrage constant.

## N15 — Les quatre enfants : observatoire des Archives PINK

Référence : `dist/art/chapters/chapter-15.webp`. Dôme thermique à 128 facettes posé sur le toit plié des archives. Le laboratoire bleu et la séquence familiale restent intacts. 1 455 colliders inchangés ; sept tests de la version finale et deux rendus du décor hors combat.

## N19 — Débrancher un dieu : couronne du projecteur

Référence : `dist/art/chapters/chapter-19.webp`. Le visage d’ORDRE est surmonté d’une couronne annulaire et de six faisceaux de câbles qui retombent vers ses piliers. 1 120 triangles ; visibilité du visage vérifiée sur trois positions au sol et deux positions de comparaison. Avant/après de la scène réelle, sans interface ; récit et collisions inchangés.

## N20 — La Dernière Veille : galerie des mémoires

Référence : `dist/art/chapters/chapter-20.webp`. Six portiques à épaulements pliés remplacent les bandes plates de la liaison. Les anciens poteaux rejoignent les tôles sous le toit. 676 triangles, parcours gardé libre et collision inchangée. Deux rendus de la scène 3D, sans modification du sacrifice.

## N03 — Le convoi des oubliés : portique du quai

Référence : `dist/art/chapters/chapter-03.webp`. L’ancien rectangle jaune est remplacé par un treillis courbe sur dix travées et deux tours ouvertes. Le rail et le crochet d’origine restent à leur place. Deux vues du décor en logiciel sans erreur, +2 836 triangles visibles sur le plan large compact.

## N10 — La Couronne HELIX : rotondes des laboratoires et archives

Référence : `dist/art/chapters/chapter-10.webp`. Deux volumes cylindriques de hauteurs distinctes apportent 56 baies en retrait ; les rayonnages restent visibles derrière les vitrages des archives. Deux rendus de scène sans erreur, 244 solides inchangés.

## N12 — La Nuit d’ORDRE : postes de garde du refuge

Référence : `dist/art/chapters/chapter-12.webp`. Deux anciennes tours rectangulaires deviennent des masses à fruit avec cabines en porte-à-faux, 18 baies et des antennes. La porte sud et ses 611 solides restent en place. Deux vues de la scène réelle, sans interface et sans erreur.

## N16 — Archives familiales : voûte taillée dans la roche

Référence : `dist/art/chapters/chapter-16.webp`. Quatre arcs métalliques et une voûte remplacent le plafond plat des archives. Les luminaires et leurs supports suivent le nouveau plafond. Les 2 944 collisions, les 22 stations et les trajets restent préservés. Dix tests et deux plans du décor en logiciel.

## N01 — Le dernier signal : auvent du poste de secours

Référence : `dist/art/chapters/chapter-01.webp`. Auvent plié ancré dans la maçonnerie, supports rabattus vers le mur pour garder le conduit visible et dégagé. 3 322 colliders et le parcours préservés, captures du décor en logiciel.

## N04 — Station JANUS : coque du réacteur

Référence : `dist/art/chapters/chapter-04.webp`. Couronne facettée à six montants, joint lumineux intégré et brèche violette préservée. 732 triangles pour le nouveau volume en six lots. Au cadrage large le nombre de triangles soumis descend de 259 737 à 210 169 (ce n’est pas une mesure de FPS). Aucun changement de collisions ou de scénario.

## N13 — Les vies sous contrôle : entrée des archives

Référence : `dist/art/chapters/chapter-13.webp`. Arc d’acier à treize segments et panneaux encastrés. Les pieds sont ancrés en bordure et le passage et l’enseigne d’origine restent visibles. 226 triangles compacts, 648 solides inchangés, deux plans du vrai décor.

## N17 — Le Soulèvement : immeubles éventrés près de l’avenue

Référence : `dist/art/chapters/chapter-17.webp`. Trois silhouettes asymétriques, 200 baies inclinées et en partie ouvertes, toits rompus. Neuf collisions nouvelles suivent les emprises des bâtiments hors trajet. Les itinéraires et les 21 stations restent praticables au contrôleur. Dix tests et deux rendus de scène sans erreur.

## Bilan et limites de la livraison

Cette passe couvre le prologue, les niveaux 01 à 20, le stand et la planque.
Chacun a un avant/après au même cadrage, capturé en session ou directement
dans la scène 3D du niveau ; la planche précise le mode. Ce sont des lots
ciblés de reconstruction, pas une validation exhaustive de chaque objet.

- 50 contrôles de géométrie, circulation et intégration des lots passent.
- 30 vérifications transversales de la campagne et de l’architecture
  communes passent sur le même état de travail.
- Dans la revue élargie N01–N05, 268 tests sur 269 passent ; le seuil
  d’exposition en siège N01 (0,99 au lieu de 1,08) échoue aussi sur la base
  Git inchangée. Aucun correctif de combat n’a été mélangé à cette passe.
- Les mesures sont celles du rendu logiciel, non des FPS mesurés sur
  iPhone 14 Pro ou MacBook M2. La production Vercel reste inchangée.
