# Pink Wars : deuxième revue des bâtiments

La [première passe](PASSE_BATIMENTS_2026-12-05.md) a touché les vingt niveaux.
Cette revue se concentre sur les édifices individuels encore génériques,
en distinguant le bâti visitable du décor distant.

| Niveau | Secteurs à vérifier en priorité |
|---|---|
| 01 | Quartier intermédiaire : 14 édifices remodelés. Suite : façades des îlots jouables et raccords avec les rues. |
| 02 | Îlots résidentiels et annexes techniques autour des rampes. |
| 03 | Clinique et atelier ; conserver la lecture du convoi. |
| 04 | Façades de l’atelier et du relais à l’est. |
| 05 | Salles techniques du métro et débouchés de station. |
| 06 | Annexes et façades latérales de la fonderie. |
| 07 | Cour des archives et bâtiments sur l’axe d’extraction. |
| 08 | Ateliers, archives et cage d’ascenseur. |
| 09 | Serres secondaires et pieds des terrasses ; préserver les retrouvailles. |
| 10 | Laboratoires orientaux et attaches au pont. |
| 11 | Édicules hydrauliques et étages secondaires ; vérifier les escaliers. |
| 12 | Bâtiments ordinaires du refuge, indépendamment du dôme. |
| 13 | Logements et voisinage commercial. |
| 14 | Volumes d’appui en périphérie de Convergence. |
| 15 | Extérieurs du laboratoire et volumes d’accès. |
| 16 | Locaux d’archives, médicaux et de maintenance. |
| 17 | Tissu civil hors des trois toitures principales. |
| 18 | Façades et baies sous les sept toitures. |
| 19 | Bâtiments annexes de la citadelle. |
| 20 | Volumes secondaires autour des galeries et du premier matin. |

Avant chaque livraison : inventaire des édifices effectivement touchés,
comparaison dans le jeu à cadrage constant, test de passage et des collisions
si le joueur peut les atteindre, contrôle des triangles et lots de matériaux
sur le profil mobile. Ne pas modifier le parcours, la cinématique ou les
objectifs pour faciliter un cadrage. Livraison GitHub uniquement.

## Vesper : quartier intermédiaire livré

Les quatorze bâtiments conservent leurs emprises. Les hangars reçoivent
des sheds, les logements des silhouettes étagées et des balcons,
et les annexes des toits à pans irréguliers. Les fenêtres sont en retrait.
En profil Performance : 15 726 à 13 734 triangles pour le lot de décor
environnemental, toujours onze regroupements de matériaux. Onze tests
ciblés réussis, dont les escaliers et l’ascenseur.

## Vesper : atelier et laboratoire

La toiture de l’atelier reçoit un profil en sheds ; le laboratoire
reçoit une couverture métallique repliée, à six pans. Les deux reposent
sur les anciennes dalles : aucun changement de hauteur libre ou d’accès
pour le joueur. Pas de nouvelle texture ni de matériau supplémentaire.

## Suite dans les rues de Vesper

L’inventaire géométrique distingue huit îlots jouables des quatorze
bâtiments en retrait déjà livrés. Les huit grandes carcasses ont des pans
écroulés et des étages incomplets : ne pas leur poser de dalles pleines
uniformes. Revoir d’abord les façades en vis-à-vis rue de la clinique
et du laboratoire (centres de plan −24,59 et 27,63), puis les îlots
au nord et le raccord avec les Archives. Reprendre N02 ensuite.

### Rue de la clinique

Les deux façades en vis-à-vis ont reçu 32 bandeaux pliés en relief :
symétriques côté clinique, asymétriques en face. Ils sont calés
sur les linteaux existants et interrompus devant les ouvertures.
Les dalles, vitrages et accès ne bougent pas. 704 triangles de modelé
répartis dans les matériaux existants, sans nouveau lot de rendu.
Les vingt tests ciblés passent ; les nouveaux maillages s’affichent
sur le moteur WebGPU logiciel.

## Les Bas-Niveaux : trois annexes de l’enclave

Le dispensaire dispose d’une voûte basse, le local radio d’un toit
tronqué et le monte-charge d’un petit shed décentré. Les 17 pans
s’assoient sur les dalles existantes, sans modifier la géométrie
des itinéraires et des portes. Onze tests ciblés passent, dont
les accès au marché et au quai. Reste à reprendre les façades des
dortoirs et l’insertion des annexes dans le quartier.

### Dortoirs de l’enclave

Trois auvents aux plis et avancées distincts, repris sur les dalles
des dortoirs et séparés de leurs coffrets techniques. Les portes restent
dégagées, les matériaux réemployés ; 120 triangles de plus sur le même
cadrage, sans coût en appels de rendu supplémentaires. Treize tests
ciblés réussis. Reprendre ensuite les façades des îlots jouables du N02.

### Les douze tours résidentielles

Quatre familles de couronnements remplacent les équipements de toit
répétés : plis, gradins, voûte et volume à pans coupés. Les emprises,
dalles de service, vitrages et accès restent inchangés. Le maillage
des douze couvertures totalise 256 triangles ; les nouveaux volumes
remplacent une partie du matériel technique au lieu de s’y empiler.

Avant : `088288a868532f2979d7b697605513e2a54b30ff`. Comparatif du jeu
en profil bas, WebGL logiciel, à caméra identique : sur l’avenue,
578 782 → 572 988 triangles, 1 245 → 1 206 appels de rendu.
Les nombres d’obstacles, de surfaces et de baies restent identiques.
Les quatre formes sont aussi rendues sur WebGPU logiciel isolé.
Quinze tests ciblés passent. La suite élargie : 31/33, deux échecs
préexistants sur les commandes clavier et manette, non modifiées.
Pas de mesure de FPS sur iPhone ou MacBook.

Suite de la revue architecturale : dispensaire et atelier du N03,
au-delà des portiques déjà repris, en préservant la traversée du convoi.

## Le Convoi : les socles du dispensaire et de l’atelier

Les tours existantes occupent le dessus des socles : une nouvelle
toiture de pleine emprise aurait été cachée. Le changement se concentre
donc sur les deux façades accessibles depuis l’avenue. Marquise
au profil arrondi au dispensaire, pans d’acier pliés à l’atelier.
Les appuis sont sur les murs pleins, de part et d’autre des ouvertures.
La marquise du dispensaire passe au-dessus de la plateforme existante.
Aucun appui ne descend dans la circulation et aucun collider n’a été
modifié. Les deux ensembles ajoutent 266 triangles et utilisent quatre
lots de matériaux existants. Avant : `8d6e3ea17ea3be5084e6107a4d1f6df0fbe42be2`.

Vues du moteur en profil bas et WebGL logiciel à cadrage constant ;
les deux maillages s’affichent également seuls en WebGPU logiciel.
Suite : façades de l’atelier serveur et du relais est de JANUS (N04),
sans toucher aux ouvertures du hangar déjà repris.
Dix-huit tests ciblés réussis, dont le parcours et l’échangeur.
Le nombre d’obstacles est identique dans les trois vues avant/après.

## JANUS : aile est

L’atelier serveur a une toiture asymétrique en bac acier, à cinq pans.
Le local du relais reçoit un volume plus bas, aux angles rabattus,
sur sa propre dalle. Une marquise sans poteaux signale l’entrée de
l’atelier depuis la cour. Le linteau, le passage de quatre mètres, les
colliders, plafonds intérieurs et ouvertures du hangar sont inchangés.
Les nouveaux volumes utilisent les lots existants de matériaux.
Avant : `a1b14461640fc02fbd076093e4a740ae20f7cc85`.

Vingt-quatre tests ciblés réussis, y compris les accès et le lecteur
du sas. Le modèle a été rendu séparément en moteur WebGPU logiciel.
Les comparatifs utilisent le vrai jeu, profil bas, WebGL logiciel.
Suite : volumes techniques de la Ligne 9 (N05), hors de la zone
du pupitre P9 et des surfaces de crue.

## Ligne 9 : chambre JANUS-9 et poste Orme

Dans la chambre, les épaules à pans coupés et quatre nervures
remplacent le simple plafond plat. Le cœur JANUS-9 conserve son
dégagement et sa lumière magenta ; les repères cyan restent en rive.
Au poste Orme, le plafond est en retrait sur les côtés, avec
trois traverses et des lignes blanches intégrées. Les canalisations,
la crue, les portes et les objectifs n’ont pas changé.
Avant : `ae19e370bb2b14a071a65e0b621393ff1910f4f7`.

Comparatifs en jeu, à cadrage constant et éclairage de secours du jeu
rétabli dans les deux versions. Aucune nouvelle source de lumière
dynamique. Sur ces vues en profil bas, 88 à 100 triangles supplémentaires
selon la pièce. Rendu WebGPU logiciel isolé et 13 tests ciblés sur la
version finale ; les contrôles de crue et le parcours de Ligne 9 passent.
Suite : volumes latéraux et annexes de la fonderie (N06).

## Fonderie : cabine de coulée et quai AEGIS

La cabine de contrôle a un capot incliné en acier patiné. Les cinq
travées du quai ont une couverture à pans arrondis dont le profil
varie légèrement d’une travée à l’autre. Chaque tôle s’arrête au bord
de sa dalle : les percées de lumière restent ouvertes. Les hauteurs
de passage, les rampes et les collisions existantes restent intactes.
Trente-cinq pans sur six travées, dans les lots de matériaux existants.
Avant : `3f59176a8b6f9818158aae4427c7671fb039122e`.

Vingt tests ciblés réussis. Comparatifs du vrai jeu en WebGL logiciel,
profil bas ; les annexes passent également un rendu WebGPU logiciel
isolé. Suite : cour des archives et bâtiments sur l’axe d’extraction
du centre médical (N07).
Les trois cadrages conservent le même nombre de colliders et d’appels
de rendu, pour 366 triangles affichés en plus.

## Centre de la Cascade : archives et sortie de cour

L’annexe des archives reçoit un couronnement à pans, au-dessus du
plafond et de la baie visitable existants. Un portique plié signale
la sortie vers l’aqueduc. Ses supports s’appuient sur le muret,
à l’extérieur du passage de dix mètres ; le sol et les obstacles
du trajet restent inchangés. Avant : `38792e23c51b86b5c54d8da7db36bef747d29cef`.

Comparatifs dans le jeu, profil bas, WebGL logiciel. Les deux ensembles
s’affichent également dans un rendu WebGPU logiciel isolé.
Dix-sept tests sur dix-huit réussis : le seul échec, sur le budget de
durée de l’épisode, est reproduit à l’identique sur la version avant.
Suite : façades des ateliers et volumes de service de JANUS (N08).
Les trois cadrages gardent les mêmes obstacles et appels de rendu,
pour 224 triangles affichés en plus.

## JANUS : ateliers et archives HELIX

Deux lignes de toiture différencient les grands volumes : deux crêtes
décalées en bac acier sur chaque travée des ateliers, et un profil
en béton plus bas et asymétrique sur les archives. Chaque pièce repose sur une bande
existante. Les dix bandes gardent libres leurs ouvertures entre
travées ; ni la passerelle ni l’ascenseur ne changent.
Avant : `ec303153076622827cb306fc775c195afdadb452`.

Vingt et un tests ciblés réussis. Élévations rendues dans le jeu en
profil bas, WebGL logiciel, et vérification WebGPU logicielle isolée.
Suite : volumes secondaires des serres et des terrasses du N09,
en préservant la séquence des retrouvailles.

## Jardins suspendus : socles des serres et du pavillon

Le socle des serres de recherche reçoit un épaulement rentrant plus prononcé
et rythmé ; celui du pavillon a un pli plus court et plus doux.
Le pli se raccorde progressivement à l’ancienne peau avant chaque
passerelle. Les anneaux haut et bas, les terrasses jouables, les joints
des passages et la séquence des retrouvailles restent inchangés.
Le changement remodèle les points de la façade issue de Blender :
aucun vertex, triangle ni matériau ajouté.
Avant : `5f4ac634dfd581f669abe036f16e795f0e031be5`.

Trente-quatre tests réussis, dont les retrouvailles, les liaisons et
les contrôles sur les deux versions du modèle. Comparatifs issus
du vrai jeu (WebGL logiciel) et rendu WebGPU logiciel isolé.
Suite : façades des laboratoires et raccords au pont de HELIX
(N10), sans modifier la continuité passerelle-quai.
En profil bas, 218 points remaniés ; le nombre de triangles et
d’appels de rendu est identique dans les deux vues comparées.
Le pli reste à l’intérieur de l’enveloppe radiale pour laisser
les vitrages et la végétation de façade lisibles.

## Couronne HELIX : façades des laboratoires et passerelle AEGIS

Deux marquises à pans distincts et fixées au-dessus des anciens linteaux,
sans masquer les portes, la signalétique ni les vitrages. Sous le pont,
un profil replié à deux longerons remplace les anciennes croix ; les appuis
restent sous les deux dalles. Les piles du quai, son éclairage et son
raccord sans double surface restent inchangés. Avant : `1ede602f506a0cf31827bc206aa31bf8600684e9`.

Quarante-neuf tests réussis, dont le passage continu de la terrasse au quai,
les ouvertures et les cotes. Trois comparatifs dans le jeu sur profil bas
(WebGL logiciel) : mêmes obstacles, +268 triangles affichés et +1 appel de
rendu par cadrage. Le lot s’affiche en WebGPU logiciel isolé. Pas de mesure
sur téléphone physique. Suite : toitures des bâtiments de secours du N11,
sans modifier leurs accès ni la traversée du Poste C.

## La Traversée : triage, accueil civil et Poste C

Les trois petits bâtiments jouables du quartier de secours reçoivent chacun
une toiture distincte : profil bombé et facetté au triage, pans décalés à
l’accueil et pli bas au Poste C. Elles prennent appui sur les dalles en place,
sans dépasser les façades. Les accès restent ouverts, les panneaux lisibles,
et le raccourci traversant du Poste C est inchangé.
Avant : `5efb4e228169ac6d4cb926ad7835d0beb919ec85`.

Quarante-neuf tests réussis, dont le trajet principal, les deux portes du
Poste C et l’escalier voisin. Trois comparatifs dans le vrai jeu, profil bas,
WebGL logiciel : mêmes obstacles, +366 à +378 triangles et au maximum un
appel de rendu supplémentaire. Vérification WebGPU logicielle isolée.
Suite : silhouettes des bâtiments extérieurs du refuge du N12, sans retoucher
le dôme de Résonance ni les espaces de soins visitables.

## La Nuit d’ORDRE : silhouettes des quatorze bâtiments extérieurs

Six familles de toits remplacent le même assemblage de dalles, antennes et
coffres sur les quatorze blocs du refuge. Les accès et le quai ont des pans
plus bas ; les volumes civils et de contrôle sont lisibles à distance.
La forme est regroupée en quatre maillages par matière, sans éclairage ou
texture supplémentaire. Les trois abris de soins visitables, le dôme de
Résonance et les surfaces de circulation restent en place. Avant : `a19425ad23b541573aa6aab816f6813458779c8b`.

Cinquante-six tests réussis, notamment le parcours jusqu’à l’évacuation et
la séquence de Résonance. Trois cadrages dans le jeu, profil bas, WebGL
logiciel : mêmes obstacles, 1 008 à 1 980 triangles en moins à l’écran,
0 à 2 appels de rendu en plus. Le lot passe le rendu WebGPU logiciel isolé.
Suite : les abris des quatre annexes techniques du N13 (les volumes
principaux et le quartier civil sont conservés).

## Tour de convergence : cinq bâtiments de secteur

L’administration, le laboratoire, les archives, le contrôle du réseau et la
baie de transfert ont des volumes de toit propres à leur usage : acier plié,
coque céramique, gradins, crêtes décalées et pan bas. Ils prennent appui sur
les dalles existantes sans les remplacer. Accès, plafonds, cage d’ascenseur,
passerelles et noyau inchangés. Avant : `d05c2f4e50ce8d0f33399382fe9ad39180b4f440`.

Trente-deux tests réussis, notamment les accès de l’ascenseur et les 61 points
de progression à pied. Quatre cadrages dans le jeu sur profil bas (WebGL
logiciel) : mêmes obstacles, +164 à +224 triangles et +2 à +5 appels de
rendu. Les cinq toits s’affichent en WebGPU logiciel isolé. Suite : formes
extérieures des galeries qui relient le laboratoire et ses annexes au N15,
sans changer la scène de Gabrielle et Carla.

## Les quatre enfants : les trois galeries du site PINK

La galerie des archives reçoit un profil à nervures, le transfert une
couverture claire à pente brisée, la galerie de service une toiture sombre
et plus basse. Une seule feuille par pan sur toute la portée remplace la
répétition par travée ; les luminaires gardent leurs suspentes physiques.
Les sols, les passages, les sons et les accès des trois galeries ne changent
pas. Les capsules et la scène de Gabrielle et Carla ne sont pas modifiées.
Avant : `ebdcc10788aaa90d96c0740f3b1ad4f51ab14167`.

Soixante-deux tests réussis, notamment les accès de la salle bleue, les
circulations et la scène familiale. Trois comparatifs dans le vrai jeu, au
même cadrage et à la même phase des éléments animés : mêmes obstacles,
216 à 396 triangles en moins à l’écran, entre −1 et +1 appel de rendu
sur profil bas. Rendu WebGPU logiciel isolé des panneaux.
Suite : les trois bâtiments visitables des cours de service du N16.

## Ce qui reste de nous : trois bâtiments des cours de service

Les trois bâtiments visitables sont différenciés : réception des archives
sous un toit à pans, maintenance médicale sous une coque claire, logistique
AEGIS sous un profil bas et plié. Les formes prennent appui sur les dalles
existantes, sans dépasser les murs ni modifier les portes ou l’aménagement.
La Salle des mémoires garde sa voûte, ses vitrages et ses écrans.
Avant : `8fe6da2f1f556870d2f2b732e39e878c04e1ee5f`.

Trente-six tests ciblés réussis, notamment les accès de ces pièces et les
passages de la Salle des mémoires. Trois comparatifs dans le vrai jeu au
même cadrage, profil bas WebGL logiciel : mêmes obstacles, +36 à +104
triangles et +2 à +6 appels affichés. Rendu WebGPU logiciel isolé.
Suite : les silhouettes lointaines du N17, sans toucher les bâtiments
jouables déjà revus ni la séquence de rassemblement.

## Le soulèvement des hommes : horizon de Vesper

Les quarante bâtiments lointains n’ont plus la même dalle de toit :
les couronnements alternent pans, arêtes brisées et gradins. Les dalles
exposées sont reliées aux noyaux par des appuis et les fenêtres éclairées
reçoivent leur propre encadrement. Le décor reste hors des surfaces
jouables. Ni l’abri des civils, ni le relais, ni la gare de fret ou
le rassemblement n’ont changé. Avant : `c116dced12ff09791f7da872d926e430105f2d84`.

Vingt-neuf tests réussis, notamment les accès de la gare et la séquence
du rassemblement. Trois vues du vrai jeu, profil bas WebGL logiciel :
mêmes obstacles, +1 174 à +1 374 triangles et +3 à +6 appels affichés.
Les nouveaux toits forment quatre maillages et s’affichent en WebGPU
logiciel isolé. Suite : entrée HELIX et accès au cœur au N18.

## Complexe HELIX : le seuil et l’accès au cœur

L’entrée reçoit un auvent clair et asymétrique sur son linteau, et
l’accès au cœur une couverture d’acier plissée sur les appuis de sa
structure. Les panneaux, les consoles, la transmission et les zones
de déplacement ne changent pas. Avant : `5968510b8fe28bfbb80c4ee65fba96de1805d950`.

Trente-deux tests réussis, notamment les accès principal et secondaire
et l’approche des 21 stations. Deux comparatifs dans le vrai jeu, profil
bas WebGL logiciel : mêmes obstacles, +28 ou +40 triangles et +2 appels
de rendu. Soixante-huit triangles au total, vérifiés en WebGPU logiciel
isolé. Suite : ailes de la Citadelle du N19, au-dessus des soubassements
existants et hors de l’ouverture centrale.

## Citadelle d’ORDRE : huit contreforts sur quatre socles

Huit profils biseautés renforcent le bas des ailes à proximité du
joueur, à partir des quatre soubassements existants. La chaussée
centrale et ses 19 mètres d’ouverture, le seuil, les couronnes et le
fonctionnement du noyau restent inchangés. Avant : `bac7b0db91387f83ce86bc151be75fc91be3a28e`.

Quarante-deux tests réussis, notamment les accès de la citadelle et la
séquence du noyau. Trois cadrages dans le vrai jeu, profil bas WebGL
logiciel : mêmes obstacles et appels de rendu, +704 triangles. Rendu
WebGPU logiciel isolé sur la citadelle complète. Suite : couverture
continue de la Chambre PINK au niveau 20, sans toucher à la scène finale.

## La Dernière Veille : coque de la Chambre PINK

La Chambre PINK, distincte du futur lieu de séparation, reçoit une
coque continue à onze pans à la place des dalles étagées. Les pignons
sont continus et l’équipement du toit reste en place. Mêmes passages
et supports intérieurs ; le sacrifice, l’aube et la scène post-générique
ne sont pas modifiés. Avant : `498bf709e2eabb92f0c1d99c26cda8e7165ecda9`.

Cinquante et un tests réussis, notamment les accès de la campagne, le
sacrifice et le dernier silence. Deux comparatifs dans le vrai jeu au
même cadrage, profil bas WebGL logiciel : mêmes obstacles et appels de
rendu, −8 triangles par vue. Coque vérifiée en WebGPU logiciel isolé.

La deuxième passe a touché les vingt chapitres, sans prétendre avoir
revu chaque édifice. L’[inventaire des reprises restantes](INVENTAIRE_BATI_RESTANT_2026-12-05.md)
ouvre la passe suivante, en commençant par l’aile technique et les
vestiaires de la Caserne 07 au N01.

## Troisième passe · Vesper : aile de la Caserne 07

Trois profils distincts sur les dalles du local électrogène, de la
salle de radio et des vestiaires. Aucun débord sur la ligne du couloir
ou sur le hangar à sheds. Les toits suivent les salles réelles ;
intérieurs, portes et installations sont conservés. Avant : `b4c561eca729282cfb864f03029fe5710a4fe382`.

Quatorze tests ciblés réussis. Comparatifs dans le vrai jeu au même
cadrage, profil Performance, WebGL logiciel : mêmes obstacles,
+96 triangles et +6 appels affichés. Trois formes vérifiées en
WebGPU logiciel isolé. Suite : ailes des registres et des herbiers,
sans masquer les vrais lanternaux du hall ni modifier la serre.

## Troisième passe · Vesper : ailes des Archives végétales

Les registres reçoivent un profil étagé ; les herbiers une toiture
à pente plus douce, sur les dalles existantes. Les deux vrais lanternaux
du hall et la serre indépendante restent dégagés. Aucun changement de
sol, de portes ou de collisions. Avant : `52cbde676d24dbf49cc0419d42166b37df9d0215`.

Quatorze tests ciblés réussis. Deux cadrages dans le vrai jeu, profil
Performance WebGL logiciel : mêmes obstacles, +72 triangles et +4
appels affichés. Les deux toitures sont vérifiées en WebGPU logiciel
isolé. Suite : façades hautes des deux îlots jouables de la rue
entre le triage et le viaduc, sans masquer les vitrages ni modifier
les réparations de façade déjà présentes près du sol.

## Troisième passe · Vesper : façades hautes des îlots jouables

Vingt-huit pièces sur supports existants : bandeaux pliés en brique
à l’atelier ouest et bandeaux de béton à l’îlot est. Les vitrages, les
travées ouvertes, les rues et les finitions basses gardent leur
géométrie. Avant : `5643e92700304311063984c0ba7ed906d170dd3f`.

Vingt et un tests ciblés réussis. Deux prises dans le vrai jeu au
même cadrage, profil Performance WebGL logiciel : mêmes obstacles,
+724 à +750 triangles affichés et +1 à +4 appels. Le lot rassemble
724 triangles en quatre maillages et s’affiche en WebGPU logiciel
isolé. Suite : couverture et façades visibles du quai de chargement
des Bas-Niveaux au N02, en préservant le convoi.

## Troisième passe · Bas-Niveaux : halle du quai de chargement

Une coque opaque à huit pans sur la dalle existante distingue le quai
du marché vitré. À l’intérieur, quatre fermes métalliques reprennent le
volume de la halle sans changer le plafond, ses lampes, la console ou
l’ouverture du convoi. Avant : `3cd3c1c54894f45260c17358551a5146fe335160`.

Dix-huit tests ciblés réussis. Comparatifs dans le vrai jeu au même
cadrage, depuis le parvis et à l’intérieur : mêmes obstacles,
+376 triangles et +3 appels affichés en WebGL logiciel. Coque et
charpente validées en WebGPU logiciel isolé. Suite : vérifier les
façades du quai visibles depuis le parcours, et reprendre les accès
du dépôt et de l’usine au N03 sans gêner le convoi.

## Troisième passe · Convoi : façades hautes des édifices de fret

Deux habillages pliés en saillie sur la maçonnerie, au-dessus des
marquises existantes : pli long en tôle nervurée pour le dépôt,
décroché à ressaut pour la longue façade de l’usine. Les deux
culées de toiture, les portiques, les portes et le passage du convoi
ne changent pas. Avant : `b980f954a71b3d2a1c58c4187c004586ef2cee15`.

Vingt-quatre tests réussis, notamment placement, franchissement et
parcours. Comparaisons au même cadrage dans le moteur WebGL ; le
lot de 148 triangles et trois maillages s’affiche en WebGPU logiciel
isolé. Aucune mesure sur appareil physique. Suite : couvertures du
sas d’inspection et du passage de maintenance à JANUS.

## Troisième passe · JANUS : toits du sas et du passage de maintenance

Le sas d’inspection reçoit une couverture à double pente inversée,
avec un creux central. Celle du passage de maintenance suit un
profil compact en tôle nervurée. Les deux coiffent les dalles
existantes : les plafonds équipés, la verrière du hangar, les portes,
le lecteur du sas et le passage au réacteur gardent leur géométrie.
Avant : `49f7e8f2175a89729b597451ca762d9c060fd85f`.

Vingt et un tests réussis, notamment progression, station et vitrage.
Deux comparatifs au même cadrage dans le moteur WebGL ; 64 triangles
insérés dans les lots de matériaux existants, sans nouvelle texture.
Deux profils vérifiés en WebGPU logiciel isolé. Suite : le bâti visible
depuis la rue des Tanneurs au-dessus de la Ligne 9.

## Troisième passe · Ligne 9 : immeubles de la rue des Tanneurs

Deux anciens plans de façade remplacés au-dessus du soubassement
jouable par des étages en retrait, des corniches en volume et
27 ouvertures avec vitrage en retrait, appui et meneau. Les deux
hauteurs et les trames de façade diffèrent. On conserve la marquise
vitrée, l’escalier, les graffitis et l’implantation de la bouche.
Avant : `b04af77890b8b8c363fd8b825b214e7b29f0eb1e`.

Seize tests réussis, y compris le trajet de la rue au monte-charge,
les pompes, les vidanges et la crue. Deux vues avant/après dans le
moteur WebGL logiciel, même position et mêmes obstacles. Les façades
ajoutent 614 triangles et deux appels dans les vues de contrôle ;
rendu WebGPU logiciel isolé vérifié. Suite : le bâti visible depuis
le parc à ferraille et le quai d’AEGIS à la Fonderie (N06).

## Troisième passe · Fonderie : façades de service

Trois grandes tôles à plis oxydés animent le long côté de la halle
de coulée, au-dessus du parc à ferraille et sous le bandeau vitré.
Deux travées plus basses et à profil différent se raccordent au mur
du quai AEGIS. Les pans se replient dans le mur ; les vraies verrières,
les percées entre toits, les rampes et les machines ne changent pas.
Avant : `287ba61a6589e9d1b70cab2361ae35802fb52df8`.

Seize tests réussis, notamment progression, toiture et chaîne
d’assemblage. Comparatifs au même cadrage dans le moteur WebGL :
176 triangles supplémentaires sans nouvel appel de rendu, avec les
mêmes 292 obstacles dans les deux vues relevées. WebGPU logiciel
isolé vérifié. Suite : façade du local de service du Centre (N07).

## Troisième passe · Centre de la Cascade : local de service

Une vraie réservation dans la maçonnerie reçoit un rideau métallique
fermé, avec coulisses, appui et lames en retrait. Sa protection haute
est un chaperon plié qui se raccorde au mur sur les deux côtés. Le local
reste condamné ; ni les collisions, ni les archives, ni la sortie vers
l’aqueduc ne sont modifiées. Avant : `9f76efa67c1f6db7680aa9c659f8667df351d8f3`.

Douze tests réussis, dont le contrôle du véritable percement et du
rideau fermé. Deux vues à cadrage constant dans le moteur WebGL,
1 178 obstacles inchangés. Sur la vue de biais, +220 triangles et
aucun appel supplémentaire. Rendu WebGPU logiciel isolé vérifié.
Suite : couronnements du centre d’interconnexion JANUS (N08).

## Troisième passe · JANUS : hall d’interconnexion

Deux coques en tôle pressée donnent au hall des épaules asymétriques
et une crête décalée, visibles depuis le quai. Chacune repose sur sa
propre bande de toiture ; les deux mètres ouverts entre travées,
la façade vitrée, les installations et l’ascenseur restent libres.
Avant : `a2a22e1a71f13f12734948231de5c5ec7b046011`.

Quatorze tests réussis, notamment parcours et ouvertures entre
les bandes de toiture. Deux prises au même cadrage dans le moteur
WebGL : mêmes 256 obstacles. L’ajout architectural de 146 triangles
s’affiche en WebGPU logiciel isolé. Suite : les volumes d’entrée
des Jardins suspendus, sans toucher à la scène des retrouvailles.

## Troisième passe · Jardins suspendus : piliers du sas biotech

Les deux montants du sas reçoivent des cimes différentes, ancrées
dans les trois points du profil Blender d’origine. Elles restent
sur les montants, sans recouvrir l’enseigne, les commandes, les
rails du sas ou l’ouverture. Aucun changement dans les serres,
les terrasses ni la séquence des retrouvailles. Avant : `847c1ff3a3c2ba6eb65500583ce8a731cb1983f5`.

Vingt-quatre tests réussis, notamment signalétique et retrouvailles.
Deux prises à cadrage constant dans le moteur WebGL, avec les mêmes
1 076 obstacles et +64 triangles répartis en trois maillages.
Rendu WebGPU logiciel isolé vérifié. Suite : couverture de la
colonnade ouest de l’esplanade HELIX (N10).

## Troisième passe · Couronne HELIX : colonnade ouest

La dalle rectiligne est coiffée d’une couverture en céramique et
acier : arête longitudinale, creux drainant et pente plus basse
côté extérieur. Les sept colonnes, l’éclairage sous la dalle et
le passage de plain-pied sont conservés. Le mode historique hors
campagne n’est pas modifié. Avant : `f39f9840c90dcf57533dac245aacebadbdfba89f`.

Vingt-sept tests réussis, notamment parcours de la Couronne et
fixations. Deux vues d’inspection dans le vrai jeu au même cadrage ;
244 obstacles inchangés. La coque comporte 214 triangles et deux
lots de matériau, vérifiés en WebGPU logiciel isolé. Suite : façades
de la sortie HELIX et du bâtiment des vannes du barrage (N11).

## Troisième passe · La Traversée : sortie HELIX et bâtiment des vannes

Reprise de deux façades dans leur épaisseur : un long pli à la sortie
HELIX, entre les vraies fenêtres, et deux ailes métalliques plus courtes
de part et d’autre de la plaque des vannes. Les vitrages, inscriptions,
cheminements et escaliers sont maintenus. Avant : `787a9dc33b644877ec61f8db8b51d32af43471c9`.

Vingt-deux tests réussis, dont le trajet jusqu’à l’extraction
et le dégagement de la volée près de l’annexe. Deux prises en jeu
à cadrage constant, mêmes 320 obstacles. Les 128 triangles des
nouvelles formes s’affichent en WebGPU logiciel isolé. Suite : façades
et vitrages des bâtiments extérieurs du refuge (N12).

## Troisième passe · Refuge : façades des bâtiments extérieurs

Sur les quatorze façades sud, les fenêtres plaquées cèdent la place
à 55 réservations en maçonnerie, inclinaisons de jambage distinctes,
vitrages en retrait, appuis métalliques et portes fermées en creux.
Les autres façades et les trois abris jouables ne sont pas dans ce lot.
Plaques, trajets, dôme et déclenchement de la Résonance inchangés.
Avant : `d4b9c0b7b3ec8c51091c040e05f15dcd3f7a98d9`.

Vingt et un tests réussis, dont traversée de l’ouverture jusqu’au
vitrage et maintien du dôme. Deux vues d’inspection en WebGL logiciel,
mêmes 611 obstacles, de 282 à 1 270 triangles affichés en moins
selon l’angle, avec davantage d’appels (2 et 11 sur ces images).
Ouvertures et ébrasements rendus en WebGPU logiciel isolé.
Suite : les quatre socles des annexes du N13.

## Troisième passe · Vesper : les quatre assises des annexes

Les quatre anciens blocs rectangulaires deviennent des assises
à pans désaxés, chacune différente, avec une tête large qui
porte la dalle et les équipements en rive. Les huit petits abris,
les raccords de rampe, la signalétique, les rochers et le quartier
habité restent en place. Avant : `12747ddfbfd01f31466a68bcc1a4ce1fb1399820`.

Dix-sept tests réussis, notamment accès, logements et balisage.
Quatre comparatifs sous les mêmes angles dans le moteur WebGL,
mêmes 648 obstacles. La roche masque une partie des assises, surtout
près de l’Unité de transfert. Les 368 triangles des surfaces
porteuses sont vérifiés en WebGPU logiciel isolé. Suite : abris
des postes techniques extérieurs à CONVERGENCE (N14).

## Troisième passe · CONVERGENCE : postes techniques extérieurs

Deux abris bas sur le parvis administratif et deux couvertures plus
hautes et bombées au-dessus des transformateurs. Les seize pieds
restent dans l’emprise des équipements existants ; les cours, leurs
accès et les circulations ne changent pas. Le noyau et l’ascenseur
restent intacts. Avant : `4f69ab5955b726fe1123ba045fece5304f8c0f8c`.

Seize tests réussis, notamment ascenseur, cœur et balisage. Deux
prises d’inspection dans le moteur WebGL, mêmes 788 obstacles et
192 triangles pour les quatre enveloppes hors supports. Enveloppes
vérifiées en WebGPU logiciel isolé. Suite : parements des ailes
Données et Effacement au N15, sans retoucher le laboratoire bleu.

## Troisième passe · Les quatre enfants : ailes Données et Effacement

Les trente-six travées extérieures de ces deux ailes n’utilisent
plus le même empilement de formes droites. Les panneaux bas et
hauts sont pliés dans des profils différents, clair et patiné côté
Données, plus sombre et angulaire côté Effacement. Les baies
d’accès, les galeries, le laboratoire bleu, les capsules et la
séquence familiale restent inchangés. Avant : `22893aa7d2d7c81f555d8efff2ce0140b06facea`.

Dix-huit tests réussis, dont les 76 points de circulation et les
quatre sentiers. Deux vues d’inspection dans le moteur WebGL,
1 455 obstacles inchangés, de 2 420 à 2 504 triangles affichés en
moins avec 3 à 7 appels de plus sur ces vues. Les quatre lots de
matériaux sont vérifiés en WebGPU logiciel isolé.
Suite : façades des cours de service des archives et du médical (N16).

## Troisième passe · Ce qui reste de nous : façades des cours de service

Deux corniches à pans sur les murs des archives côté cour, et deux
retours plus bas en acier au bâtiment médical. Les plis s’ancrent
dans les maçonneries existantes et s’arrêtent avant les passages.
Les vraies fenêtres, le sas, les terrasses et la Salle des mémoires
ne changent pas. Avant : `252803f5920990a55accc71d6dc810cfb70215b0`.

Dix-huit tests réussis, notamment parcours et ouvertures réelles.
Deux vues d’inspection au même cadrage dans le moteur WebGL,
avec les mêmes 2 945 obstacles. Les 288 triangles des parements
hors supports s’affichent en WebGPU logiciel isolé.
Suite : les abris de quartier au niveau 17.

## Troisième passe · Le Soulèvement : trois abris de quartier

La Rue des ateliers reçoit un toit à plis industriels, la place
AEGIS un capot arrondi en pans et la place de la Résistance deux
crêtes distinctes. Les trois bâtiments sont visitables : leurs
portes, leurs postes lumineux et l’espace de leur passage ne
changent pas. Les quarante silhouettes lointaines et la séquence
du soulèvement ne sont pas modifiées. Avant : `b0de386db00b2e872d3af4078d4977f7bfafaad5`.

Douze tests réussis, notamment circulation et rassemblement.
Trois vues d’inspection dans le vrai jeu au même cadrage, mêmes
335 obstacles. Les 114 triangles des enveloppes sont regroupés
en quatre lots, vérifiés en WebGPU logiciel isolé.
Suite : façades des bâtiments et dépendances HELIX (N18).

## Troisième passe · HELIX : six dépendances extérieures

Les douze blocs inclinés des six dépendances lointaines sont
remplacés par des toitures continues, chacune avec une coupe
différente. Les bases et les conduits sont conservés. Bâti de décor
hors zone jouable : accès, coques principales et témoignage HELIX
inchangés. Avant : `924eb20055f21ed9d6591761eea6296133e65236`.

Treize tests réussis, notamment parcours et commandes d’ancrage.
Deux vues d’inspection dans le moteur WebGL, mêmes 474 obstacles,
+126 à +138 triangles affichés et deux appels supplémentaires dans
ces vues. 186 triangles des six nouvelles formes, vérifiés en WebGPU
logiciel isolé.
Suite : façades des ailes de service de l’Anneau et des Sentinelles, N19.

### N19 — Ailes de service de l’Anneau et des Sentinelles

Quatre pans sud reçoivent deux profils distincts : refends profonds
sur l’Anneau de données et capots nervurés sur la salle des
Sentinelles. Les ouvertures centrales, les volumes praticables,
le cœur de la Citadelle et les accès ne bougent pas.
Avant : `40127428b6df40b57c1a512c05b86b489222e67e`.

Quinze tests ciblés réussis. Deux prises dans le moteur WebGL, à
cadrage constant : 547 obstacles inchangés, −32 et −332 triangles
affichés, respectivement +3 et 0 appels sur ces prises. Les quatre
nouveaux pans totalisent 240 triangles, vérifiés en WebGPU logiciel
isolé. Ces prises ne mesurent pas la fluidité sur iPhone.
Suite : couvertures des deux derniers abris au N20.

### N20 — Deux derniers abris

Le Dernier refuge et la Dernière ligne ont deux profils de toiture
différents, en tôle pliée, et un petit débord porté au-dessus de
chaque entrée. Les deux dalles d’origine et les 614 obstacles
ne changent pas. La Chambre PINK, le sacrifice, l’aube et la scène
post-générique sont hors de ce lot.
Avant : `8c155e9b551d100ef05f141245e906b249d48837`.

36 tests N20 réussis, dont le sacrifice et la scène post-générique.
Dans les deux captures au même cadrage : +72 et +84 triangles,
respectivement +3 et +4 appels. Les deux toitures totalisent
84 triangles et ont aussi été rendues en WebGPU logiciel isolé.

La troisième passe ciblée couvre désormais N01 à N20. Cela ne vaut
pas une réception de chaque bâtiment ni un essai sur iPhone/Mac
physiques. L’inventaire par chapitre distingue ce qui reste à voir.
Prochain contrôle : les autres volées du N11, puis les façades basses
jouables de la Caserne au N01.

## Contrôle N11 · volées et arrivée sur les paliers

Huit prises depuis la caméra du joueur : départs des rampes civiles,
volée de l’annexe, montée à la crête et palier, puis les deux dernières
montées et l’arrivée à l’extraction AEGIS. Les paliers existent et
l’accès au barrage puis à la plateforme d’extraction se poursuit sans
traverser de mur. Dix-huit tests réussis, dont le trajet complet de
l’amorce à l’extraction sous les collisions et la vérification du mur
de l’annexe. Aucun mesh du N11 modifié dans ce contrôle. La passe
visuelle a été faite en rendu logiciel, pas sur appareil physique.

## Revue des façades jouables · N01 : Caserne 07

L’entrée de service reçoit deux jambages maçonnés et un auvent fin
métallique, au-dessus du linteau éclairé existant. Au hangar, le
cadre formé évacue l’eau vers l’extérieur au-dessus de la grande
porte. Les deux passages conservent leurs dimensions, leurs
commandes et leur signalétique. Avant : `bf1a1cc1f8c0a3eb39cfff438d86d51b2a8e36f5`.

17 tests ciblés réussis, dont tout le cheminement de la Caserne et
ses deux portes. Sur les deux prises en jeu au même cadrage :
3 424 obstacles inchangés, +88/+28 triangles et +4/+1 appels.
Les deux nouveaux encadrements totalisent 124 triangles et ont été
vérifiés en WebGPU logiciel isolé. Suite : façade intérieure et
porte du convoi au quai du N02.

## Revue des façades jouables · N02 : halle du quai

Le mur intérieur visible depuis la voie de chargement reçoit quatre
caissons pliés avec de vraies lames devant un fond en retrait. La
porte du convoi est coiffée d’une traverse en tôle, portée au-dessus
du panneau et des voyants existants. La façade extérieure est cachée
par le quartier d’origine ; aucun ajout hors parcours n’a été retenu.
Avant : `8930ef83a29807fe7870087244717b42e4d36808`.

35 tests ciblés réussis, notamment l’ouverture du quai, la fermeture
du convoi et les reprises de parcours. Dans les deux prises en jeu :
1 217 obstacles inchangés, +120/+124 triangles et +4/+6 appels.
Le nouveau lot totalise 124 triangles et a aussi été rendu en WebGPU
logiciel isolé. Suite : façades arrière du dispensaire et du dépôt
au N03.

## Revue des façades jouables · N03 : revers du dispensaire et du dépôt

Les deux façades arrière étaient planes. Le dispensaire reçoit trois
prises d’air à capots inclinés et le dépôt trois capotages plus courts
en métal galvanisé. Le relief et les lames sont modélisés, sans
simuler de faux vitrages ni toucher aux passages, à l’ambulance ou
au convoi. Avant : `104e38220e3760177ae7020b43bdcf3cbbb803aa`.

27 tests réussis, dont le trajet du convoi. Deux vues appariées :
1 225 obstacles inchangés, +108/+102 triangles et +3 appels dans
chaque vue. Les deux façades totalisent 210 triangles, rendus aussi
en WebGPU logiciel isolé. Suite : entrées du hangar et de l’atelier
depuis la cour JANUS au N04.

## Revue des façades jouables · N04 : cour JANUS

Deux profils dessinent les accès depuis la cour : un arc en tôle
au hangar et un volume plié plus court à l’atelier serveur. Les
nouvelles pièces restent au-dessus du chemin de câbles et ne
recouvrent aucun panneau, passage ou portique de gameplay.
Avant : `30e1a7a119403f9b25c7c2bbecf590bd50f015cf`.

15 tests réussis, dont la traversée de JANUS et la fixation des
panneaux. Sur les deux vues dans le moteur : 202 obstacles,
+86 triangles et le même nombre d’appels qu’avant, car la géométrie
rejoint les groupes de matériaux existants. Les 86 triangles ont
aussi été rendus en WebGPU logiciel isolé.
Suite : débouchés de la rue et seuil du monte-charge du N05.

## Revue des façades jouables · N05 : rue et monte-charge

La grande image plate au fond de la rue des Tanneurs est remplacée
au-dessus du mur bas par cinq étages en retrait et douze baies
vitrées avec tableaux et sous-faces. Au poste Orme, un linteau de
tôle couvre l’entrée du monte-charge en laissant son panneau, ses
voyants et son ouverture libres. Les pompes et le parcours inondé
ne changent pas. Avant : `17cbf10c9a0713f16f4f9b033a16ced189989205`.

19 tests ciblés réussis, plus un nouveau passage des deux tests de
forme après fermeture des dessous d’étage. Les prises appariées
conservent 251 obstacles. La façade et le linteau totalisent
respectivement 214 et 28 triangles, vérifiés en WebGPU logiciel.
Suite : paroi est de la Chaîne lourde du N06.

## Revue des façades jouables · N06 : est de la Chaîne lourde

Les anciens assemblages de boîtes du bandeau supérieur ont été
remplacés par des caissons coudés à lames inclinées. Les huit
travées du profil bas (onze en profil haut) gardent leurs points
d’appui. Les boîtiers électriques, les rails du pont, les ouvertures
et les circulations ne changent pas.
Avant : `8b5807867e109a398a1f3394609b94b2c161bb4a`.

16 tests ciblés réussis. En profil bas, 104 boîtes retirées (1 248
triangles à 12 par boîte) et 384 triangles nouveaux, soit 864 de
moins pour ce lot. Les deux prises comparables ont 292 obstacles
inchangés, huit appels de moins et, sur les images capturées,
−1 288/−1 368 triangles affichés ; la scène contient aussi des
éléments animés. Le maillage seul a été rendu en WebGPU logiciel.
Suite : raccord du Centre de la Cascade au relief au N07.

## Revue des façades jouables · N07 : ancrage au sol du Centre

Six tronçons de socle moulé, avec un pied incliné et un larmier
métallique, raccrochent les façades du Centre et du bâtiment
technique au terrain réel. Les points d’assise suivent la hauteur
locale, à moins de 16 cm des murs, dans la marge des collisions
existantes. Le passage entre les ailes, l’ancienne entrée de service,
les archives et l’aqueduc ne bougent pas.
Avant : `37504e097497921bdc2c93af293b0da68e2ae44b`.

Vingt tests ciblés réussis. L’ancienne vérification du menu, qui
attendait une liste de modes datant des dix premiers niveaux, vérifie
désormais la présence du mode Forêt sans dépendre des autres modes.
Aucun code de navigation du menu n’a changé. Les deux prises dans le
moteur gardent les 1 178 obstacles et le même nombre d’appels, avec
+328 triangles. Ces mêmes socles ont été rendus isolément en WebGPU
logiciel. Suite : pieds de mur du quai JANUS au N08.

## Revue des façades jouables · N08 : socles du quai JANUS

Le bandeau extérieur plat est remplacé par des soubassements
biseautés sur trois pans des ateliers et au pied du hall vitré.
Les appuis métalliques et les insertions respectent les seuils
du portique et du sas. Le vitrage, les collisions et les chemins
du quai restent en place. Avant : `354746dd36c8f75c329f4ee81c97e508c670fb3e`.

18 tests réussis. Les quatre socles totalisent 122 triangles et
reprennent les matériaux déjà chargés ; contrôle aussi en WebGPU
logiciel isolé. Deux vues dans le jeu : mêmes 256 obstacles,
respectivement +1 et 0 appel. Les compteurs de ces images incluent
la pluie, les personnages et tout le reste du cadre.
Suite : volumes de service en bordure des Jardins suspendus au N09.

## Revue des façades jouables · N09 : trois abris de terrasse

Les trois abris de service plats ne partagent plus la même forme :
voûte facettée au poste botanique, toiture trapézoïdale au relais
de contrôle, doubles pans décalés à la logistique AEGIS. Ils portent
sur leurs vraies dalles. Les entrées, les panneaux, les serres et
la scène des retrouvailles ne bougent pas.
Avant : `8d0f06821db9a44485dae6938dc1e8591a6c0779`.

23 tests ciblés réussis. Les trois vues appariées gardent les
1 076 obstacles, avec +36/+32/+64 triangles et +2/+2/+4 appels
sur les images. Les trois formes totalisent 96 triangles et ont
également été rendues en WebGPU logiciel isolé.
Suite : les ailes latérales vitrées de la Couronne HELIX au N10.

## Revue des façades jouables · N10 : ailes vitrées HELIX

Deux rives aux laboratoires et deux autres aux archives terminent
les côtés des verrières au-dessus de leurs cadres. Le profil des
laboratoires est arrondi par facettes, celui des archives est plié
par paliers. Les vitrages, fenêtres, auvents centraux, panneaux et
la liaison AEGIS restent en place.
Avant : `0d9d96a54db12d64967f50013f99707db849c851`.

22 tests ciblés réussis. Les quatre pièces totalisent 192 triangles
dans les groupes de matériaux existants et ont été rendues aussi
en WebGPU logiciel isolé. Les prises latérales comparatives sont
dans le moteur ; elles ne mesurent pas les performances mobiles.
Suite : façades du quartier civil N11, hors rampes déjà validées.

## Revue des façades jouables · N11 : quartier civil

Deux façades de briques reçoivent des bandeaux maçonnés à profils
distincts au-dessus des vitrages existants : trois inflexions devant
la place, un profil tendu au bâtiment de la traversée. Les reliefs
s’amenuisent aux extrémités, dans le mur. Aucun changement de
vitrage, de collision, d’escalier ni de palier.
Avant : `6a7bdf0cacb99aac959df7a91d3716ac9b0bbae1`.

24 tests ciblés réussis, dont parcours et escaliers N11. Les deux
vues appariées gardent 320 obstacles. Les reliefs seuls totalisent
150 triangles et ont aussi été rendus en WebGPU logiciel isolé.
Suite : retours de façade du refuge au N12.

## Revue des façades jouables · N12 : baies latérales du refuge

Les blocs placés devant les murs sont remplacés par douze baies
encastrées et divisées par des montants sur quatre retours de
façade, du côté des logements et de la Brèche Est. Les châssis
sont dessinés différemment dans les deux secteurs. Les façades sud,
les portes, le dôme et la scène de Résonance restent intacts.
Avant : `b9a51a33b8c42f66ed42fd776d7aac8961f99137`.

22 tests ciblés réussis. Les deux vues conservent 611 obstacles.
Les quatre nouvelles peaux et leurs baies cumulent 340 triangles,
rendus aussi en WebGPU logiciel isolé. Suite : passages couverts du
quartier habité au N13, sans toucher aux commerces.

## Revue des volumes jouables · N13 : passages du quartier habité

- Les trois couvertures plates sont remplacées par un profil arrondi à
  l’entrée, un pli asymétrique côté commerces et une rive à deux inflexions
  près de la place. Les poteaux, luminaires, vitrines et logements restent en place.
- Les couvertures totalisent 84 triangles (72 avant). Trois paires de vues
  dans le jeu, à cadrage identique ; 648 obstacles avant et après. Les trois
  maillages sont aussi vérifiés en WebGPU logiciel. Dix-neuf tests ciblés passent.
- Suite : les façades des cours de Recherche et Transfert au N14, sans
  retoucher l’ascenseur ni le noyau.

## Revue des volumes jouables · N14 : cours de Recherche et Transfert

- Les murs plats donnant sur les deux cours ont quatre parements plissés :
  relief soutenu côté Recherche et pli tronqué côté Transfert. Les anciens
  ornements rectangulaires ne restent pas derrière les nouvelles peaux.
- 280 triangles en trois groupes de matériaux. Captures au même cadrage
  dans les deux cours ; 788 obstacles avant et après. Maillages vérifiés
  en WebGPU logiciel ; 18 tests ciblés passent.
- Suite : les approches du bloc B2 et des archives au N15, hors du
  laboratoire bleu et de la scène familiale.

## Revue des volumes jouables · N15 : entrées B2 et Archives PINK

- Les deux anciens encadrements sont remplacés, plutôt que doublés.
  L’entrée B2 a un bord asymétrique en métal peint ; celle des archives
  reçoit une voûte surbaissée en béton, avec un rappel rose dans l’intrados.
  L’éclairage cyan reste côté B2. Le laboratoire bleu et la séquence
  familiale n’ont pas changé.
- Deux vues dans le jeu au même cadrage. Le passage est libre sur ses trois
  axes de test et les 1 455 obstacles sont inchangés. Nouveau maillage :
  132 triangles, vérifié en WebGPU logiciel. Dix-sept tests passent.
- Suite : les silhouettes de maintenance, sécurité et secours au N16.

## Revue des volumes jouables · N16 : toitures des halls techniques

- Les trois dalles techniques portent maintenant une toiture dissymétrique
  côté maintenance, un profil à épaulement au sas de sécurité et une
  couverture segmentée aux tunnels de secours. Les couvertures de la
  Salle des mémoires, des archives et du médical restent distinctes.
- Les trois profils ajoutent 108 triangles, vérifiés en WebGPU logiciel.
  Les trois avant/après sont pris au même cadrage. Les 2 945 obstacles et
  les chemins restent inchangés. Vingt tests ciblés passent.
- Suite : l’axe civil de Vesper au N17.

## Revue des volumes jouables · N17 : axe civil de Vesper

- Six faces des trois bâtiments du parcours sont reconstruites : pli
  asymétrique à l’Abri des civils, décrochement au Relais des insurgés,
  et parois à nervures à la Gare de fret. Les profils commencent à 2,72 m
  au-dessus du sol. Les trois bâtiments et leurs matières restent distincts.
- 636 triangles pour les nouvelles faces, en remplacement des coffrages
  et ornements sur ces pans. 335 obstacles avant et après. Trois avant/
  après appariés, géométrie vérifiée en WebGPU logiciel et dix tests ciblés.
- Suite : les sept accès des bâtiments de HELIX au N18.

## Revue des volumes jouables · N18 : les sept accès HELIX

- Sept linteaux distincts renforcent la lecture des bâtiments accessibles,
  en suivant les arrivées réelles de l’Atelier JANUS aux Ancrages. Chaque
  extrémité s’appuie sur la maçonnerie et le panneau reste sous le linteau.
- 252 triangles répartis en cinq lots. Avant/après dans le jeu sur trois
  accès représentatifs ; les sept gabarits contrôlés par les tests. Les
  474 obstacles et les objectifs n’ont pas changé. Rendu WebGPU logiciel
  vérifié sur les trois ouvertures. Dix-sept tests ciblés passent.
- Suite : les façades des trois relais du N19, hors de la Citadelle.

## Revue des volumes jouables · N19 : relais Alpha, Bêta et Gamma

- Deux épaulements sculptés par relais. Alpha garde le béton brut, Bêta
  un parement de métal peint et Gamma une joue minérale claire. Chaque
  forme s’ancre dans la face du mur, au-delà des bords de l’ouverture.
  Les protections narratives et la Citadelle ne changent pas.
- Les six reliefs totalisent 240 triangles, en cinq lots. Trois vues
  avant/après en jeu, 547 obstacles inchangés. Géométrie vérifiée en
  WebGPU logiciel. Onze tests ciblés passent.
- Suite : les bâtiments d’approche du N20, hors de la Chambre PINK
  et du sacrifice.

## Revue des volumes jouables · N20 : approches de La dernière veille

- Six faces extérieures du relais de secours, de la galerie de
  séparation et de la salle de veille passent des petits panneaux
  rectangulaires à trois compositions continues en relief. Les faces
  intérieures, ouvertures et parcours restent en place.
- Les nouveaux parements totalisent 360 triangles, cinq matériaux.
  Trois avant/après dans le jeu, les mêmes 614 obstacles sur chaque
  vue. Géométrie vérifiée en WebGPU logiciel et 29 tests N20 passent,
  dont le sacrifice, l’aube et la séquence post-générique.

## Bilan de la passe N01 à N20

Les 20 niveaux ont au moins un lot architectural repris, contrôlé et
illustré ; 30 tests transversaux sur la campagne, les arrivées, la
géométrie des espaces, les extérieurs et la signalétique passent.
L’inventaire lève ou borne les points de la passe, sans accorder une
validation globale à chaque zone de jeu. Aucun déploiement Vercel ; la
branche est la référence pour reprendre et faire l’essai sur les
appareils physiques (iPhone 14 Pro et MacBook M2).
