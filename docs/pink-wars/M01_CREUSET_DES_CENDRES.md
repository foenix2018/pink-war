# Le Creuset des Cendres — plan directeur

> Le décor, les collisions et les fichiers `m01-creuset-*` décrits ici ont été remplacés le 23 décembre 2026 par le décor Blender : voir `M01_CREUSET_BLENDER_2026-12-23.md`. Restent valables : l'ordre des huit secteurs, les durées visées, les trois hauteurs des passerelles, les échanges radio, la prime du boss et la sauvegarde.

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

### Bascule de la grande cuve
Les deux anciens supports génériques sont remplacés par des paliers coaxiaux en fer noir. Les axes étagés rejoignent la cuve sur sa ligne de rotation ; les flasques, renforts triangulés et semelles d’ancrage reprennent le porte-à-faux. Les deux appuis partagent un seul maillage Blender statique. La cuve, la coulée, les rigoles, la circulation et la commande de la Fonderie ne changent pas.

### Bords des trois rigoles
Des lèvres biseautées en fer noir, des joints et de petites fixations suivent exactement les coupes du plancher. La face exposée à la coulée est plus sombre. Le revêtement partage le lot d’affichage de la rigole : pas de nouvel éclairage, de collision ou de changement de profondeur ou d’activité thermique.

### Passe des parois de la Descente aux Archives
Chaque secteur reçoit des pièces adaptées à sa fonction : évacuations de la Descente, protections du sas, dérivations d’Assemblage, plaques thermiques de Fonderie, raccords du Contrôle, attaches de culée, renforts de couronne et guides du monte-charge. Elles suivent les murs existants et restent en dehors des portes et de la bande de déplacement. Pas de nouveau bouton, indicateur interactif ou éclairage. Les 16 ensembles sont répartis en huit maillages fixes, avec un seul matériau partagé et moins de pièces fines pour mobile.

### Faux plafonds des sept passages
Les transitions reçoivent deux joues de plafond de part et d’autre du vantail, avec des cassettes séparées, longerons latéraux, chemins de câbles et trappe d’entretien. Leur profondeur et finition épousent la fonction du sas ; le départ de la Descente suit la pente. Leur fente centrale libère toute la course du portail. Les pièces réutilisent les maillages des plafonds existants : aucun lot de rendu, éclairage, obstacle ou changement de scénario ajouté.

### Cassettes des grands plafonds
Les grands plafonds des huit salles réutilisent une carte de tôle noire : joints décalés, plis emboutis et points de fixation sont lisibles dans les reflets. Les semelles des traverses existantes sont élargies, sans descendre plus bas que leurs âmes. La grande cheminée de l’arène garde son ouverture et son profil. Pas de nouvelle source lumineuse ni de lot d’affichage ; une seule carte couleur partagée de 16 Kio en qualité basse, sans les deux prélèvements de rugosité et de métal du matériau général.

### Conduites de ceinture de l’arène
Les quatre arrivées techniques restent distinctes. Les cylindres disjoints et leurs supports carrés sont remplacés par des conduites continues, des coudes arrondis, des colliers et des consoles ancrées à la couronne. L'extension visible s'arrête côté maintenance, au-dessus des trajectoires ordinaires, sans modifier la cuvette de combat ni le Cerbère.

### Câbles et gaines dans les huit secteurs
Les seize équipements des parois sont reliés à des coffrets scellés par des câbles moulés, leurs manchons et des chemins de câbles fixés au mur. La Descente suit la pente, les gaines près de la coulée restent en hauteur, et la couronne de l’arène garde la circulation au centre libre. Chaque chemin est arrêté avant un portail ou un angle et partage le maillage mural de sa salle. Aucun bouton, source lumineuse ou volume de collision supplémentaire.

### Détail du secteur 06 — chaleur et brume
Les neuf voiles sont regroupés en un matériau transparent et une géométrie indexée. Le dégradé chaud épouse la coulée existante en profondeur ; les nappes grises restent sous les voies. Les quatre balises de rive et les deux paires de fanions sous les travées sont purement visuelles. Aucun nouveau point lumineux, aucune collision et aucun changement de tracé. La texture de la coulée réutilise le résultat de la même fonction de bruit pour les nœuds de la grille : le contenu de l’atlas est identique octet pour octet.

### Les tabliers des passerelles
Les trois travées et leurs raccords conservent leurs hauteurs et collisions. Les travées ont un caillebotis d’acier noir ajouré, avec reflets sur les bords, rails continus en rive, douze têtes de fixation et couvre-joints pleins. Les paliers restent opaques. L’atlas de découpe ne demande ni tri de transparence ni géométrie par barre. Les rails sous les travées sont désormais d’un seul tenant entre les changements de direction et de pente : les segments colinéaires ont été supprimés sans modifier leur tracé.

### Vérification du parcours et coût des contacts
La projection des points sur les lignes des passerelles et des canaux s'exécute sans tableaux temporaires. Sur les paliers, une seule recherche retrouve la voie proche et calcule le même raccord à la pente. La vérification compare les hauteurs, zones marchables et dangers à la version précédente, y compris les pentes et les bandes voisines des coulées. Aucun changement de géométrie, de sauvegarde ou de combats dans cette passe.

### Parois de la Descente
Le volume rocheux rectiligne est remplacé par une coupe de schiste en bancs inégaux : ressauts, fissures mates, poussière au pied, crête ébréchée et appuis près des fixations existantes. La roche garde un seul lot de rendu et reprend les cartes existantes. Le gabarit reste dans l’enveloppe intérieure des anciennes parois, sans nouvelles collisions ni éclairages ; le portail du sas reste libre. Le calcul du dégagement latéral ne recalcule plus la largeur de sécurité pour chaque arête candidate.

### Battant du sas de la Descente
Le battant rigide a deux peaux d’acier noir embouties, quatre traverses, des patins latéraux et un regard d’entretien non interactif. Les deux faces sont regroupées dans une seule géométrie indexée au lieu des quatre objets de la version précédente. La hauteur de levée, le déclenchement et le volume de collision sont inchangés. Aucun éclairage dynamique ni action supplémentaire.

### Sas de transfert des ateliers
La porte de l’Assemblage reçoit deux grilles de ventilation par face, chacune devant un fond fermé. L’écran de la Fonderie a trois rangées de plaques thermiques et deux nervures verticales par face. Traverses, vis et marquages passifs sont solidaires du battant dans les deux cas. Chaque vantail remplace ses quatre anciens objets par un lot indexé. Poteaux, trajectoires, seuils et commandes ne changent pas.

### Sas de la Fonderie côté Contrôle et Passerelles
Le battant de maintenance comporte une colonne de capots et des panneaux d’inspection. Le sas des passerelles reçoit cinq déflecteurs horizontaux à joints et deux renforts verticaux par face. Toute la quincaillerie est solidaire de son battant en acier noir. Les géométries décoratives restent dans les volumes d’origine et chaque battant est rendu d’un seul tenant, sans nouveau point lumineux ni modification de l’ouverture.

### Fin du Creuset : battants de l’Arène et de la Remontée
L’Arène reprend l’acier noir embouti de la couronne avec deux incrustations roses sur chaque face du battant. La Remontée distingue sa porte de transfert du monte-charge par des panneaux protégés et des repères ambrés. Les deux portes sont des géométries indexées solidaires de leur groupe mobile. Le scellement de l’Arène et la commande du monte-charge restent indépendants, comme sur le parcours d’origine.

### Contreforts du ravin
Les six masses cubiques ont laissé place à des contreforts de basalte enracinés au niveau du fond du ravin, avec silhouettes fracturées, cinq bancs et reflets très discrets vers la coulée. Leur géométrie est groupée : le nombre de lots ne change pas. Les berges, le chenal, la brume et les trois travées restent indépendants. Une carte de grille inutilisée au chargement et une copie de texture aussitôt remplacée ont aussi été retirées ; les cartes des autres objets restent identiques.

### Murs de soutènement du ravin
Les quatre écrans longitudinaux ont désormais des panneaux pliés, des joints verticaux, des lisses interrompues aux raccords et des renforts qui descendent vers la roche sur le côté extérieur. Les panneaux font partie du lot existant des attaches de culée. Aucun ajout de plateforme ni de collision, aucune modification du chenal ou des traverses. Le repérage de secteur rejette d’abord les polygones dont le rectangle ne contient pas le point, avec les mêmes résultats aux frontières et aux seuils.

### Appuis porteurs des travées
Les extrémités des trois travées prennent appui sur douze pieds fixés aux deux rives froides du fond. Les anciens tirants sans about sous les travées sont remplacés par des jambes de force et des contreventements qui rejoignent les socles. Plaques, semelles et têtes d’ancrage réutilisent les lots et matériaux existants. La lave, les hauteurs marchables et les garde-corps restent inchangés. Le test de proximité des travées écarte désormais les points hors de leur rectangle de recherche avant de calculer les projections détaillées.

### Raccordement des consoles des passerelles

Les deux lignes sous chaque travée ont maintenant une dérivation vers le pied du
pupitre correspondant. Les tés et colliers réutilisent les lots de métal noir
existants. La traversée reste sous le caillebotis et ressort uniquement dans le
socle, sans collision ni source lumineuse ajoutée. L'ordre des commandes (basse,
médiane, haute) et l'allumage des balises ne changent pas.

### Retour du Contrôle vers les Passerelles

Après avoir coupé l'alimentation, le joueur ressort par la même porte, repasse
par la Fonderie et entre par le sas des Passerelles. Le HUD précise l'étape selon
la zone où se trouve le joueur, puis rend la main au premier poste du palier bas.
Les deux plaques sur les montants sont fixes : ambre tant que le battant
bloque le passage, vert lorsque la collision s'en retire. Elles partagent
l'atlas des consoles et n'ajoutent aucune lumière ou flèche au sol.

### Arrivées sur les trois hauteurs

Le bas et le haut n'avaient qu'un point d'arrivée chacun ; la progression
ramenait donc leurs premières vagues à un seul robot. Chaque hauteur dispose
maintenant de trois points distincts, éloignés de son pupitre et au contact du
caillebotis. Les conditions de départ et les plafonds de robots actifs ne
changent pas.

### Passerelles : raccords et renforts sur les trois hauteurs

Les six jonctions rive–tablier reçoivent des couvre-joints en fer noir,
des bandes d’appui en relief, des retours latéraux et leurs boulons. La
surface reste presque affleurante ; les collisions, les lampes et le
tracé ne changent pas. Les renforts restent sur le palier du poste actif :
si les emplacements de ce palier sont occupés, le jeu réessaie sans faire
apparaître de renforts sur une autre hauteur. La géométrie des points
d’arrivée ne se vérifie qu’une fois par palier ; leur occupation reste
évaluée à chaque tentative.

Le réacteur de l’arène doit être mis sous tension avant l’arrivée de
Cerbère. L’activation est accessible dès l’entrée et la traversée vers
le monte-charge reste verrouillée tant que le gardien est actif.

### Raccords sous les trois passerelles

- Les anciens profils transversaux de traction sont retirés : ils dépassaient du caillebotis et du platelage incliné. Les six couvre-joints affleurants restent en place.
- Les 52 traverses visibles travaillent sous le platelage au point le plus bas de leur emprise ; 13 traverses masquées côté rive ne sont plus dessinées. Sabots de rive ajoutés et appuis bas du kit Blender descendus de 5 cm, sans changer l’empreinte au sol.
- Les garde-corps en acier noir gardent les poteaux et suivent les ruptures de pente : 88 → 46 tronçons, chacun avec deux tubes ; 26 sabots. Le longeron de pied visible ne double plus le bord des dalles pleines.
- Chromium WebGL, profil léger, mêmes cadrages : 4 064 triangles soumis en moins sur chacune des trois vues. Les 260 lots du monde, les 8 lumières et les 68 volumes de collision sont inchangés. Aucun FPS n’a été mesuré sur appareil physique.
- Les six vagues sont toujours déclenchées aux trois hauteurs. Test de circulation dans le moteur avec les éliminations simulées, de la rive basse à l’entrée de l’Arène.

### Dalles de rive des passerelles

Les deux dalles pleines suivent maintenant les épaulements évalués par la hauteur jouable. À l’ouest, le raccord épouse la courbe de la voie haute et la descente de la voie basse. À l’est, la pente rejoint le plat au lieu de créer une bosse triangulaire. Les six lèvres d’union avec le caillebotis conservent leurs positions, tout comme les surfaces de déplacement et les collisions.

44 479 sondages sur le maillage : 6 525 écarts supérieurs à 11 cm avant, aucun après. Écart maximal ouest 34,3 → 5,8 cm, est 44,6 → 5,3 cm. Aucun trou détecté dans le périmètre sondé. La dalle et les couvre-joints passent de 2 212 à 1 686 triangles (−526). Six vagues et accès à l’Arène vérifiés dans le moteur, avec éliminations simulées ; pas de mesures sur appareil physique.

## Caisses de transfert de l’Assemblage
Les onze grands couverts gardent leur place et leur collision. Une coque Blender à coins rabattus, une lèvre de fermeture et un pied replié remplacent les anciens blocs. Les poignées et estampilles sont gravées dans une texture commune d’acier noir brossé et ne coûtent pas de polygones. Le petit bloc qui doublait la caisse du sas est supprimé. Les onze caisses partagent un groupe instancié : −138 triangles sur la salle et un appel de rendu supplémentaire, sans nouvelle lumière. Les autres volumes, les appareils et les interactions sont conservés.

## Socles des trois manipulateurs
Les trois emplacements et toutes les animations sont conservés. Une embase noire à plis et fixations et un fût porteur relient désormais le sol au véritable dessous du palier rotatif. Les fûts sont ajustés séparément à la hauteur des trois modèles et restent à l’intérieur de l’emprise du socle existant. Ce lot ne change pas les volumes de collision ni leur hauteur. Les nervures très fines des sept platelages voisins sont désormais des bandes de surface dans le même lot de rendu, sans modifier la hauteur du plancher. Le matériau existant d’acier noir brossé et sa texture de rugosité sont partagés ; aucun éclairage n’est ajouté.

## Commande d’accès à la Fonderie
Au dernier pupitre d’Assemblage, une goulotte fermée descend dans le plancher et remonte par deux colliers d’entrée sous les coffrets de dérivation. Les quatre coffrets prennent la place de blocs décoratifs, avec plaques de service, évents et attaches différenciés. Le caniveau et ses deux trappes restent au niveau de la circulation : aucune flèche ni lumière n’est ajoutée. Ni le point du pupitre, ni la commande du sas, ni les obstacles ne sont déplacés.

Les deux murs du sas de Fonderie sont maintenant découpés à la même largeur. Les guides pliés, le linteau en deux joues et les deux bandes de seuil font partie des parois d’Assemblage. Le métal noir est texturé et les fixations restent sur la partie immobile. Le profil redessiné laisse le vantail libre lorsqu’il remonte ; l’ordre d’ouverture, la lumière et les collisions ne bougent pas. Les attaches cachées de l’auvent sont simplifiées sans masquer leurs faces visibles.

Les six blocs de service les plus proches du seuil de la Fonderie sont remplacés par deux bancs d’écrans ventilés en acier noir. Les capots inclinés et leurs lèvres sont géométriques, les grilles, étiquettes et fixations partagent une texture. Chaque banc garde sa gaine basse de retour, séparée de l’autre par l’allée du sas. Aucun nouvel obstacle, branchement actif ou changement du réseau thermique de mission.

Les quinze caissons de manutention qui font office de couverts en Fonderie adoptent une coque pliée, un couvercle à inserts isolants et des lèvres de prise. Leur acier noir, leurs fermetures et leurs marquages passifs partagent un lot instancié. Les emprises, hauteurs de collision et chenaux restent identiques. Le carter spécifique dans le fond de la Fonderie garde son modèle.
Les exports des guides, socles et coffrets précédents ont aussi été refaits pour garder les coordonnées de texture et la patine distinctes après le passage Blender. Les modèles et leur disposition ne changent pas ; les dominantes vertes et violettes parasites ne font pas partie du matériau.

### Stocks de pièces réfractaires
Autour des cuves, les blocs décoratifs deviennent vingt-trois bacs bas, ouverts, avec un fond réfractaire et un rebord en acier noir. Les sept anciens blocs qui chevauchaient quatre vrais couverts sont retirés. Les bacs sont regroupés dans un lot instancié, sans nouvelle collision, interaction ni lumière. Les couverts, les chenaux et l'ouverture du sas gardent leur fonctionnement. Dans le moteur, le trajet depuis le checkpoint traverse les trois commandes de l’Assemblage et le sas, puis longe le stock jusqu’au-delà de la rive ; aucun dégât sur le trajet testé (ennemis neutralisés par le script de test).

### Chambres de magma en basalte noir
Deux parois latérales sculptées depuis les tracés de la Fonderie et une voûte raccordée à la roche au-dessus du creuset donnent de la profondeur à la chambre de coulée. Les reliefs sont issus de maillages Blender compacts ou détaillés. Le basalte a sa propre patine, séparée des surfaces de métal ou de béton. Les volumes se développent en hauteur, sans déplacer le basculeur, les chenaux, le sas, les couverts ni le trajet au sol ; les volumes de collision et les lumières sont conservés.

### Sas entre Fonderie et Contrôle
L’huisserie en acier noir est indépendante du vantail : guides à flancs pliés, linteau, deux retours qui rejoignent les parois, traverses de seuil affleurantes. L’ancien encadrement simple est retiré. Le vantail mobile, les fins de course, les panneaux de statut, le sol et les collisions gardent leurs positions. La mise hors tension n’ouvre pas un passage fictif : depuis Contrôle, revenir par le même sas, repasser par la Fonderie refroidie puis franchir la porte des Passerelles.

### Pupitre de coupure du Contrôle
Le pupitre actif garde son emplacement et le même volume physique. Son embase effilée en acier noir et sa console inclinée tournent l’afficheur vers l’arrivée. L’écran est encastré et partage le signal déjà en service avec les consoles du fond : le passage à « Fonderie isolée » n’est pas une texture indépendante. Géométrie Blender regroupée dans les deux lots existants, sans nouveau bouton, éclairage ou effet permanent. Les parcours GHJU et LYLU confirment l’ouverture, la vraie coupure et l’accès aux Passerelles après le retour par le même sas.

### Neuf écrans du fond du Contrôle
Les baies hautes ont chacune un support plaqué sur l’armoire, une coque inclinée en acier noir, une lèvre biseautée et une dalle en retrait qui ne se fait plus couper par l’avant de l’armoire. Toutes les surfaces d’affichage restent dans un lot unique et ont le même état que le pupitre de coupure ; pas de nouveau déclencheur ni de lumière. L’atlas GPU existant est conservé, mais les deux états prédessinés sont réutilisés sans copie de pixels au basculement, soit un tampon CPU de 64 Kio supprimé.

### Contrôle : fixations hautes du réseau
Les deux conduites sont soutenues par huit suspentes en acier graphite, triangulées entre deux platines au plafond et reliées à deux brides isolées. Les parois sont à plus de 9 m derrière les longues travées, d’où ce choix au lieu de consoles murales en porte-à-faux. Les points de serrage suivent les segments droits, jamais les coudes ou les écrans. Toutes les pièces reprennent un lot de rendu existant, sans lumière ni obstacle supplémentaire. Les indices du maillage sont écrits directement dans leur format final. Au profil compact, même en incluant les nouvelles suspentes, les deux assemblages de conduites allouent au total 68 496 octets de moins pour leurs indices à la construction. Captures WebGL : 54, 81 et 61 appels avant/après, avec 2 464 triangles ajoutés dans ces vues. Il ne s’agit pas d’une mesure sur appareil physique.
