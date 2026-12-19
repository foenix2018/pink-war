# Le Creuset des Cendres — plan directeur
Remplace le précédent circuit expérimental du Creuset. Ce segment fait la jonction entre la serre du niveau 1 et le monte-charge des Archives du niveau 2. Le plan fourni est la source de l'ordre des espaces, des trois hauteurs des passerelles, de l'arène circulaire et de l'éclairage industriel. L'échelle 3D de travail est de 350 m ; elle reste à valider par un parcours complet.

| Secteur | Fonction | Cible |
| --- | --- | ---: |
| 01 Descente | Entrée et point de contrôle | 1 min |
| 02 Sécurité | Premier affrontement | 2 min |
| 03 Assemblage | Lignes robotiques, combats intensifs | 5 min |
| 04 Fonderie | Combats et dangers thermiques | 4 min |
| 05 Contrôle | Désactivation de la fonderie | 2 min |
| 06 Passerelles | Combats sur trois hauteurs | 4 min |
| 07 Arène | Cerbère-Ω, boss original du niveau 1 | 6 min |
| Sortie | Remontée vers le niveau 2 | 1 min |

**Total cible : 25 min.** Les durées sont des cibles de design, pas un chrono garanti. La ligne bleue appartient uniquement au plan de présentation ; le jeu ne peint pas de trajet au sol. Des itinéraires d'appoint permettent de contourner les obstacles et changent la hauteur des prises de vue.

Le boss conserve son maillage V16, ses hitboxes, ses animations et sa prime de 450 nanoparticules, créditée une fois par personnage. L'ancien combat du mode N1 bis autonome reste disponible séparément. Ni les autres niveaux ni leurs sauvegardes n'ont été écrasés par la refonte du Creuset.

Les échanges radio de la Descente, de la Fonderie, des Passerelles et de l'arène font réagir la compagne active : Gaby verbalise sa peur, Carla essaie de la contenir. Les héroïnes ou héros leur répondent. La projection holographique réutilise l'expression d'inquiétude native et le signal sonore de la compagne, si le son est activé. Aucun enregistrement vocal n'est ajouté.

## Relevé de la planche
La deuxième maquette replace les limites, portes et éléments repérables d'après la planche originale de 1 536 × 864 px. Les positions en plan sont tracées avant le passage à l'échelle de jeu. La géométrie de référence comprend la Descente incurvée, la Sécurité décalée, les trois bras visibles, les coulées, la salle Contrôle en dérivation avec retour au même passage, les traversées du puits, l'arène circulaire à pilier excentré et la sortie courte. L'apparence des parties masquées et la hauteur totale du pilier (sommet hors cadre) ne sont pas déductibles de cette seule image ; la source Blender jointe distingue ce relevé d'un volume estimé. Aucune ligne bleue n'est rendue pendant la partie.

## Finition d'après la planche
Les tôles, joints, incrustations, marques de circulation, patines et équipements visibles sont répartis d'après la vue fournie. Le contraste reste local : Sécurité grise, Fonderie chaude, Contrôle et Arène teintés de rose. Aucun volume de collision, portail, point de contrôle ou chemin du joueur n'est déplacé pour la finition.
Dans l'arène du Creuset uniquement, le Cerbère V16 est redimensionné ×7,2 pour approcher la silhouette projetée de la planche. Ses zones d'impact suivent le squelette animé ; le sol et les obstacles restent utilisables. Il n'y a pas de disque de dégâts autour du grand modèle : une patte avant doit atteindre le joueur, et un couvert peut bloquer le contact. Le boss garde 2 000 PV et 450 nanoparticules, ainsi que l'échange radio. La variante du niveau 1 bis autonome reste aux proportions précédentes.

## Volumes complémentaires des huit secteurs
Les cinq premières zones reçoivent les pièces visibles manquantes : fixations de descente, guichets et fanions, bâtis et charge bridée des bras, alimentation et articulations du creuset, pupitres inclinés et écrans du contrôle. Dans les trois derniers secteurs, les appuis et pavois du puits, les cassettes et raccords de l'arène et les limons et le seuil du monte-charge sont modélisés. Les compléments restent des éléments fixes par zone et ne créent ni volume de collision, ni passage, ni nouvelle source lumineuse temps réel.

La planche fournie est une coupe ouverte. En jeu, l'enveloppe haute suit le contour des salles pour fermer les vues verticales impossibles entre la fonderie, les passerelles et l'arène. La vue de plan coupe cette enveloppe. Les parties de plafond que la planche ne montre pas restent une fermeture architecturale de jeu ; leur aspect d'origine n'est pas connu.

## Équipements des salles
Cette passe détaille les équipements visibles de chaque zone sans déplacer les portes, la circulation, les postes de mission ou leurs volumes de collision. Les pièces statiques exportées de Blender sont regroupées par salle et réutilisent les matériaux du Creuset. Les lots fixes ne recalculent plus leur matrice locale pendant chaque rendu ; ni les portes mobiles ni les bras d'assemblage ne sont figés.

Les anciens blocs des guichets, des pupitres et des caisses de l'arène ont été retirés au profit de volumes Blender complets, pas recouverts par une deuxième peau. Les volumes de couvert restent identiques. Les pièces fixes des vantaux et des nouveaux objets gardent une matrice locale constante ; la matrice du portail parent reste animée.

## Fluidité et transitions
Les vantaux immobiles ne sont plus mis à jour à chaque image. Leur masque de collision conserve le seuil physique de dégagement et change seulement lorsque le passage le permet ; le verrou du boss reste prioritaire. Les bras d'assemblage et le défilement thermique ne sont calculés que dans les salles déjà rendues. Les effets visibles utilisent toujours le temps absolu, sans retard au retour dans la salle.

## Écrans du Contrôle
Les moniteurs et les pupitres affichent l'état réel du circuit thermique : « EN SERVICE » ou « ISOLÉE ». Le tracé se tasse au moment où le poste de commande coupe la fonderie. Tous partagent le même atlas ; la texture est mise à jour seulement au changement d'état, sans nouvel éclairage ni nouvel appel de rendu.

## Rivière du puits
L'ancien ruban polygonal sous les passerelles est remplacé par un lit incurvé de largeur variable, des berges de basalte striées et des plaques de croûte. Les fissures incandescentes glissent dans le sens du courant. Le lit reste sous les trois hauteurs jouables du pont et n'ajoute ni collision ni lumière. Les commandes de la fonderie coupent toujours ses propres chenaux ; la rivière profonde du puits est un décor distinct.

La cuve déverse maintenant un voile continu depuis sa lèvre dans le bassin d'impact. Les chenaux ondulent à l'intérieur de leurs limites thermiques existantes. La fermeture de la vanne escamote la partie qui tombe et laisse un dépôt sombre au fond des rigoles ; l'ensemble partage une géométrie et un seul appel de rendu.

Les six jonctions des trois passerelles ont des chapes, caissons et sabots de rive différenciés. Les raccords se trouvent sous la hauteur jouable et partagent le lot de rendu des anciens appuis. Le maillage de circulation et les garde-corps n'ont pas changé.

## Repérage des postes
Les trois écrans d'Assemblage indiquent le convoyeur, le portique et le sas. Les écrans des Passerelles repèrent les paliers bas, médian et haut, sans marquage au sol. Le panneau local passe à l'ambre quand l'interaction est possible, et au turquoise après validation. La signalétique reste masquée par les obstacles. Les couleurs ne sont transférées au moteur que si l'état change, et le suivi de mission n'écrit plus à chaque image dans les champs HTML inchangés.

Au sas de sécurité, les affichages CENTRAL et DERIV. sont tous deux disponibles au départ. Seul l'accès choisi passe au turquoise ; le verrou devient disponible après les vagues déjà prévues. La dérivation conserve son avantage d'une vague évitée. Les neuf afficheurs de ces trois zones partagent un seul atlas, sans texture distincte pour les deux accès.

## Mobilier de commande
Les consoles monobloc d'origine de la Sécurité, de l'Assemblage, des Passerelles et des Archives sont remplacées par des châssis Blender distincts : socles ancrés, ferrures, trappes techniques, commandes en relief et visières. Les nouveaux cadres ménagent la même ouverture pour les afficheurs. Les collisions, décalages et points d'interaction d'origine restent en place. Les sommets exactement identiques des exports sont indexés sans lisser leurs arêtes.

L'approche du pupitre du portique a été dégagée : un doublon de caisse décorative masquait son écran à hauteur du joueur. Les rayons d'approche de face et en diagonale visent maintenant le même écran, sans changer l'implantation du poste, son rayon d'interaction ni les collisions.

Les trois volumes d'atelier qui entouraient cet accès sont remplacés en Blender par un coffre bas, un compresseur à deux corps et une armoire de servocommande. Ils restent dans leurs emprises existantes et en dessous de 1,10 m. Le vide devant le portique est conservé.

## Commandes réellement accessibles
Les pupitres de mission correspondent aux quatorze commandes du scénario, plus la dérivation facultative du sas. Les neuf boîtiers d'origine sans commande sont retirés, ainsi que leurs petits volumes de collision. Les postes de secours, les deux choix au sas et les commandes de progression restent accessibles, avec le même ordre de mission.

## Monte-charge des Archives
La seule commande du palier appelle le monte-charge et fait coulisser les deux vantaux dans leurs guides, pour révéler la cabine. La transition est disponible lorsque l'ouverture est presque terminée. Aucun autre bouton n'est ajouté ; le checkpoint, les limites de circulation et le transfert du personnage choisi vers le niveau 2 restent les mêmes.

## Poste de secours de la Descente
Le seul poste de cette zone a une visière en métal, des flancs de protection fixés sur la pente et un afficheur de secours réutilisant le même atlas que les autres commandes. Ses limites de collision, son rayon d'interaction et la reprise de partie au checkpoint restent inchangés.

La commande « Arrêter le portique des vérins » arrête les manipulateurs d'Assemblage après un freinage progressif, puis les laisse au repos sans calcul d'animation supplémentaire. Ce sont les bras de décor qui cessent de bouger, pas les châssis ennemis déjà déployés.

Les quatre cassettes du premier convoyeur possèdent chacune six rouleaux qui tournent dès que l'Assemblage est visible. La commande « Isoler le premier convoyeur » les immobilise sans affecter l'arrêt séparé du portique. Les 24 rouleaux utilisent un seul groupe instancié et leur matrice n'est plus mise à jour après isolation.

### Volet thermique de la fonderie

La première commande existante actionne les quatre lamelles du plénum. Le volet ne coupe ni la chauffe ni les dégâts de la coulée : seule la commande du secteur Contrôle arrête la fonderie. Le volume de couverture est inchangé ; les lamelles instanciées ne sont plus transférées au repos.

### Tablier des passerelles et balises de garde-corps

Les rives du tablier, leurs garde-corps et leurs renforts utilisent la même altitude que l'axe de chaque passerelle, sans changer le terrain ni les collisions. Les trois commandes existantes rétablissent successivement les balises basse, médiane puis haute. Les douze pièces partagent deux lots de rendu. Aucun interrupteur supplémentaire, aucune lumière directionnelle au sol, aucune lumière temps réel ajoutée.

### Jonctions aux paliers du puits

Les six pièces Blender sont axées sur leur rampe, redimensionnées sur la largeur utile et ajustées sous la pente du tablier. Les appuis ne débouchent plus dans la circulation de la rampe basse. Les paliers partagent maintenant les sommets de leur maillage : 1 725 sommets au lieu de 6 216, sans changer les collisions ni ajouter d'appels de rendu.

### Garde-corps et treillis des trois passerelles

Les garde-corps doublés de la première patine ont été supprimés. Les mains courantes qui suivent les vrais coudes restent en place, ainsi que l'ossature métallique sous les trois tabliers. Les traverses, renforts et lèvres antidérapantes suivent la pente réellement praticable. Aucun changement de commandes, d'accès ou de collisions.

### Continuité de la ligne d’assemblage

Les quatre cassettes motrices sont reliées par trois ponts de transfert Blender. Les traverses grises qui coupaient les rouleaux au milieu ont été retirées. Les 24 rouleaux restent animés et s’arrêtent avec la commande existante ; ouverture des secteurs, positions utiles et collisions restent inchangées. Le profil mobile conserve dix facettes visibles par rouleau avec un maillage indexé, et simplifie les petits supports fixes.

### Cellule centrale d’Assemblage

Le châssis inerte est une seule modélisation Blender : coque profilée, épine, capteurs, mors d’ancrage, vérins et portique arrière. Le dispositif reste statique et ne traverse pas la ligne des rouleaux. Les trois manipulateurs existants restent indépendants et sont toujours arrêtés par leur propre commande. Aucun changement de collisions ni de chemin de campagne.

### Guichets blindés du secteur Sécurité

Les six guichets réutilisent un seul maillage Blender instancié. L’ancien lot de copies a été retiré du chargement. Le vitrage est posé dans la gorge du cadre au lieu de recouvrir la profondeur de la niche. Le comptoir, l’éclairage encastré et la console derrière la vitre sont visibles, sans ajouter de bouton. Les microbiseaux des petites persiennes sont simplifiés sur mobile ; les ouvertures et les deux voies du sas sont conservées.

### Caillebotis de la Descente

La rampe est désormais en caillebotis de fer noir, avec des ouvertures dans la couche supérieure, un fond sombre et un relief de barres dans la texture. Les anciennes traverses posées sur la pente sont retirées. La géométrie de marche, les garde-corps et le point de contrôle existants sont conservés.

### Finition fer noir de la Descente

Rambardes, sol métallique latéral, tôles du plafond, porte, ancrages, treuils et carter du poste de secours utilisent une finition noire ou anthracite. Les témoins, éclairages et roches gardent leurs propres matériaux. Les cinq treuils reprennent le modèle Blender d'origine en un lot instancié, aux mêmes emplacements. Le profil de la rampe et le point de contrôle ne changent pas.

### Fer noir dans les huit secteurs

Le noir usé est désormais la finition de structure du Creuset : sols métalliques, mains courantes, portes, tôles, capots, outillage et monte-charge. Lave, optiques, voyants, écrans, roche et fanions conservent leurs matériaux propres. Cinq semelles en deux pièces relient les treuils au terrain, hors du caillebotis. Les tôles du plafond et les kits de structure statiques partagent leurs sommets strictement identiques, sans changer normales, UV, triangles ni appels de rendu.

### Métal liquide en Fonderie

Le cœur du jet reste incandescent et s'étire dans le sens de la coulée, avec des bords plus froids. La coupure retire le jet et remplace l'aspect liquide des chenaux par une croûte sombre, immobile. Le profil mobile utilise 36 Kio de texels pour les deux surfaces au lieu de 48 Kio pour l'ancien atlas. Le modèle Blender, l'aléa thermique, le chemin, les collisions et la lave des Passerelles restent identiques.

### Coudes des chenaux

Les rubans de métal fondu sont soudés aux coudes dans le maillage Blender. Des lèvres de fonte noire suivent maintenant les bords aux mêmes angles. Les trois chenaux restent distincts : aucun raccourci, aucune jonction chaude ajoutée et aucun changement des dégâts thermiques. La texture chaude et la croûte au repos restent celles du lot précédent.

### Impact de la coulée
Les étincelles prennent leurs couleurs dans la même palette que le métal fondu et partent du point d'impact du maillage. Une seule passe de dessin, 32 traînées en qualité basse, 56 sinon, sans lumière ni texture supplémentaire. L'effet s'arrête avec la fonderie et ne s'anime pas quand le secteur est masqué.

### Conduites de service
Quatre doubles conduites suivent la périphérie de la fonderie : coudes arrondis, brides élargies, selles et platines vissées au mur. Les conduites restent en fer noir. Un seul maillage texturé par profil, sans nouvelles collisions ni nouvelle source lumineuse.

### Armoires de Contrôle
Neuf armoires en fer noir reposent sur leurs plinthes. Les écrans secondaires sont encastrés dans les armoires et affichent le flux. Tous partagent un seul atlas, actualisé par la vraie coupure de la fonderie. Aucun nouveau bouton, changement de chemin ou de dégâts.

### Rigoles creusées
Le plancher est découpé autour des trois chenaux. Les flancs et le fond en fer noir descendent jusqu'à 66 cm, et la hauteur des appuis suit exactement ce relief. La coulée, la gerbe et le métal refroidi restent à l'intérieur du creux, sans joindre les espaces qui séparent les chenaux.

### Raccords des trois passerelles
Les deux paliers et les trois rampes se rejoignent sans superposer deux sols. Les six jonctions suivent la hauteur des appuis et conservent leurs rambardes et accès. Les petites plaques de dilatation partagent le même lot de matériau que le tablier.

### Sas A07
Le portail mobile garde sa position et ses dimensions. Son nouvel encadrement a deux traverses, des fers boulonnés aux plinthes, des goussets, des gaines qui se terminent dans leurs boîtiers et des caniveaux latéraux. Les plaques du seuil restent affleurantes. La finition mate du plancher de l'arène atténue les reflets sans éclaircir le Creuset.

### Fer noir satiné
Les équipements, montants et grilles peuvent refléter la lumière sans devenir chromés. Les micro-rayures, la rugosité et le métal usé varient dans deux cartes communes ; une petite sonde statique adoucit les faces dans l'ombre. Les sols conservent leurs joints et leur finition plus mate. Aucun changement de lumière, de géométrie ou d'interaction.

Le même acier noir satiné habille aussi les ancrages, les treuils, le poste de secours, les appuis des passerelles, le plénum et la bascule de la fonderie. La pierre et le noyau lumineux gardent leurs propres matériaux.

### Caisses de l'arène
Les dix caisses gardent leur emplacement et leurs collisions. Les deux patins ménagent un vide sous la cuve ; les poignées ont un jour derrière leur traverse, et le joint du couvercle, les attaches et les coins de protection restent lisibles. Le profil mobile passe de 968 à 812 triangles par caisse (hors stators), sans nouveau lot de dessin.

### Cabine de sortie
Les mains courantes rejoignent leurs attaches, les parois ont des plinthes et des ouïes, et les diffuseurs sont encastrés. Le témoin suit la vraie course de la porte : ambre pendant la fermeture ou l'ouverture, vert en bout de course. Le mur brut a été reculé derrière le fond de cabine. Les deux vantaux, leur trajectoire, le seuil logique et la transition vers le niveau 2 sont inchangés.

### Veilleuses de la Descente
Les gros blocs lumineux au milieu du chemin sont remplacés par des veilleuses capotées fixées aux garde-corps. La lumière se dépose sur les barres du caillebotis par une petite carte d'éclairage et laisse le vide sombre. La source principale existante couvre mieux la pente. Pas de nouvelle lumière dynamique ni de changement de checkpoint ou de chemin.

### Liaison Descente → Sécurité
Le premier portail garde sa porte et sa course. Son linteau et ses deux montants sont en acier noir satiné, avec plinthes, coffrets de service, gaines terminées, diffuseurs sous le linteau et joint affleurant sur le palier. Le checkpoint et les choix CENTRAL/DÉRIV restent inchangés.

### Guichets auxiliaires de Sécurité
Deux bancs fixes remplacent les piliers génériques. Leurs plinthes reposent au sol ; les capots, visières et ouïes sont en acier noir satiné. Un vitrage transparent et légèrement réfléchissant laisse voir les modules à l'intérieur. Les appareils partagent le même maillage, la vitre et les diffuseurs partagent les matériaux déjà chargés. Rien n'est ajouté aux commandes ni aux voies CENTRAL/DÉRIV.

### Acier noir oxydé
Le métal n'utilise plus la vieille texture grise nuageuse. Le noir oxydé porte des rayures fines discontinues, un pointillé discret et des reflets concentrés plutôt qu'un voile gris. Les caillebotis, joints, vitrages et voyants conservent leurs détails propres. Sur mobile, la couleur remplace la micro-normale ajoutée et ne gonfle pas le budget de 40 Kio.

### Entrée de l'atelier
Les coffrets et les gaines sont fixés à un nouveau portique noir qui reprend l'emprise du sas. Les diffuseurs sont protégés sous le linteau, en remplacement du luminaire flottant à l'approche. Le seuil reste affleurant et la porte et l'accès à l'Assemblage restent inchangés.
La conduite qui barrait visuellement l'entrée passe désormais au-dessus du passage et de la coursive, avec des colliers et des appuis hors du chemin.

### Fer noir : trois finitions et sol antidérapant
Les tôles et habillages sont en acier noir brossé, les conduites en acier noir tourné, les pièces épaisses en fer noir moulé et piqué. Les rayures et le grain réagissent différemment à la lumière en fonction de la pièce. Les planchers noirs gardent leurs joints, leur caillebotis et leur plan de salissures ; leur relief est renforcé sans aplanir les ombres. Aucun changement de collisions, de géométrie ou de position des éclairages. Les textures de finition restent limitées à 40 Kio hors mipmaps en qualité basse sur cette passe, et les pièces équipées ne demandent pas de texture supplémentaire à l'affichage.

### Le portique de reprise du sas Assemblage
Le tronçon remonté conserve son tracé. Les anciens manchons posés devant les coudes cèdent la place à deux poteaux sur semelles boulonnées, une poutre et des équerres, ainsi qu'à des colliers ouvrants attachés à la poutre. Les deux seuls volumes solides ajoutés épousent les poteaux de part et d'autre du sas. Le modèle Blender est statique, assemblé en un lot, avec une version mobile simplifiée qui reprend le matériau existant.

### Coudes de la conduite d’Assemblage
La conduite au-dessus du sas est une extrusion continue à quatre coudes arrondis, sans intervalles entre tronçons. Deux soudures annulaires restent visibles sur les longueurs droites basses. La conduite garde ses extrémités, son diamètre et la garde au-dessus du passage, et repose dans les colliers du portique existant. L'export Blender comporte un modèle allégé pour mobile et réutilise le matériau de l'acier noir tourné.

### Cuves tampons de la Fonderie
Les deux cylindres génériques sont remplacés par des cuves en fer noir à fond bombé, pieds de fixation, brides, trappes de visite et un raccord commun au-dessus des passages. Les cuves répètent la même pièce optimisée. Des volumes étroits épousent leurs coques circulaires pour qu'on ne passe plus au travers, sans fermer l'espace entre elles ni déplacer les objectifs, la coulée ou ses contrôles.
