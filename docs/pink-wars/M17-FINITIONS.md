# Chapitre 17 — Passe des neuf zones

Référence : planche « Le soulèvement des hommes » (Barrage des Épars → sortie vers HELIX). Cette passe conserve les neuf maquettes Blender et la mission existante. Les finitions sont des maillages Blender supplémentaires groupés par matière, pas des éclairages ou objets interactifs de substitution.

| Zone | Retouches |
|---|---|
| 1 · Barrage | Projecteurs à bras et câblage, coffrets des tours, grilles et raccords de chaussée. |
| 2 · Ateliers | Trumeaux, portes et impostes en retrait, câblage des coffrets et petits outils sur établi. |
| 3 · Place AEGIS | Projecteurs sur candélabres, menuiseries des façades et détails de drainage côté place. |
| 4 · Abri des civils | Lampes suspendues aux colonnes, allée centrale dégagée, pierres et seuils. |
| 5 · Relais | Coffrets, descentes et chemins de câble en partie haute, façade côté cour. |
| 6 · Fret | Peinture et boulons au vrai niveau du quai, drains et finitions du pourtour. |
| 7 · Carrefour ORDRE | Coffrets montés sur les poteaux, optiques des miradors, menuiseries et écoulements. |
| 8 · Résistance | Petites pièces de bronze et joints du mémorial, traces au sol, façades et accès dégagés. |
| 9 · Sortie HELIX | Projecteurs et coffrets fixés aux tours, guidage de chaussée, raccords de façades. |

Les finitions ne changent ni collisions, ni objectifs, ni sauvegardes. Le drone officiel charge les mêmes zones et propose les neuf cadrages ; le mode Créateur charge la géométrie à mesure que sa caméra circule. Le jeu limite les zones chargées hors inspection aérienne. Les contrôles automatisés vérifient les 21 stations, les routes principales et secondaires dans la physique et la taille réelle des modèles.

Régénération : `blender -b -t 2 -P art/m17/refinement.py`.

## Densification abri → relais → fret

- Abri : pans plissés autour du poste de soins, croix, rangements de réserves, couvertures pliées, sabots de colonnes et lampes de nef fixées en hauteur.
- Relais : fronts de ventilation des baies, coffrets de brassage desservis par câbles, traverses et luminaires métalliques.
- Fret : six palettes arrimées sur le quai avec collision au-dessus de la dalle, nez peint, pièces d'essieu et d'attelage sur cinq wagons.
- Les objectifs et leurs emplacements ne changent pas. Les palettes sont hors des passages testés. Cette passe est locale.

Pour régénérer uniquement ces trois lots : `blender -b -t 2 -P art/m17/refinement.py -- 4 5 6`.

## Repère 01 : Barrage des Épars

Reconstruction de la tête des deux tours et de leurs projecteurs, bannière et drapeau plissés sur le vrai portique, rechargement du premier plan (étal, cassures de maçonnerie, pieds et abat-jour et débris aux abords). Les découpes, les toiles et le mobilier restent en dehors de la chicane jouable ; les collisions de la zone 1 sont celles générées par la géométrie d'origine. Le ciel de tempête réutilise le panorama couvert déjà licencié ; les lueurs sur les pavés s'appuient sur huit sources et une seule maille instanciée, pas un rendu miroir supplémentaire. Le drone propose un axe moins symétrique pour le Barrage.

### Passe des éléments du premier plan

Devanture et rayonnages derrière marquise, casiers et loquets, gravats à éclats irréguliers, tirants, fissures et passages piétons effacés. Les blocs de pierre et de béton réutilisent des textures CC0 avec patine générée ; reproductible par `python art/m17/barrage_textures.py` puis `blender -b -t 2 -P art/m17/build.py -- 1 /tmp/m17-blend`. La silhouette irrégulière des toits en sortie et le profil de ville restent purement décoratifs derrière le parcours. La chicane garde les largeurs de circulation testées.

Sur WebGL non compact, sept flaques utilisent un reflet de la scène proche à 256² et au plus 32 000 triangles par passe hors XR. WebGPU, mobile et le profil compact conservent les lueurs du matériau, sans ce second rendu.

### Portique et devantures

Nouveau portique resserré avec châssis rivetés, potelets et contreventements, poste haut ajouré à droite, nouvel auvent en toile et vrai câblage en traversée. Les caisses de la chicane ont des loquets et une emprise de collision à droite hors de l'axe. Corniches courbes et fenêtres à petits bois en avant-plan, vitrage texturé plutôt qu'émissif uniforme ; détails géométriques simplifiés aux étages et dans les tronçons les plus éloignés. Les sources du portique gardent leur place dans le budget existant de quatre lumières sur le profil non compact. Les silhouettes parisiennes derrière la rue sont décoratives. Blender : environ 73 000 triangles dans la zone de base, hors lot de finitions.

### Relief des éboulis et profondeur

Les deux nouveaux éboulis prolongent les pans de mur vers la rue par une pente minérale, des plaques basculées à ferraille apparente, du mortier sombre et des éclats à géométrie simplifiée. Les collisions restent en bord de chaussée. Après le portique, les fronts bâtis sont en retrait par tronçons ; des toits et lucarnes étagent la silhouette lointaine. Le voile froid reprend le brouillard de scène (aucun rendu supplémentaire) et revient au réglage initial en quittant le Barrage. Les reflets non compacts et le repli mobile de la passe précédente restent en place.

### Bâches, attaches et ancrage sous les objets

Bâche du portique, drapeaux et tissu du poste haut rendus plus souples avec fronces, attaches et ourlets arrachés ; atlas patiné relu uniquement pour ces pièces, emblèmes et transparence inchangés. Renforts en éventail aux extrémités et retouches de béton en pied. Dix ombres de contact sous les obstacles documentés en une maille instanciée : aucune lumière ni caméra supplémentaires, aucune nouvelle collision. Cette passe est encore locale.

### Barrage : composition du flanc droit et profondeur
- La loge de contrôle ouverte prend le relais des panneaux plats : couverture textile sur poteaux, comptoirs, rayonnages et éclairage de travail. Deux murets latéraux et leur câblage donnent une lecture oblique du premier plan. Aucun de ces volumes ne mord sur la voie centrale.
- Trois toitures étagées occupent désormais le fond de la perspective. Le voile des Épars a été réduit pour distinguer le fond de rue sans modifier l’atmosphère ailleurs.
- Export Blender principal : 74 761 triangles, 1 229 654 octets compressés ; le reflet est interrompu par les joints des pavés, sans passe de rendu supplémentaire.

### Barrage : caisses et commande du passage
- Les piles du premier plan et de la chicane utilisent des caisses en bois et en métal à angles taillés, couvercles séparés, patins, charnières et poignées. Les collisions suivent les nouvelles piles, hors de la voie centrale.
- Le poste « Ouvrir le passage » est boulonné au montant droit, accessible depuis la chaussée. Le socle au milieu de la route disparaît. Même identifiant de mission, même délai de 22 secondes et même compatibilité des sauvegardes.

### Candélabres et rue des ateliers
- Les candélabres du Barrage ont un pied de fonte ancré, un fût bagué et un bras cintré. Les lanternes séparant chapeau, cage, verre et ampoule remplacent les anciens volumes lumineux. Les appuis au sol restent hors de la traversée.
- Rue des ateliers : huit travées de travail ou comptoirs adossés à la façade, avec marquises rapiécées sur leur ossature. On distingue les établis de mécanique, les bancs de mesure, les pièces de menuiserie et les caisses de fournitures. Les ouvertures vers l'exploration et vers la place AEGIS ne changent pas.
- La chaussée humide reçoit des regards affleurants et des reflets brisés alignés sur les luminaires. Le WebGL utilise au plus un miroir de 256 px, actif dans la zone courante ; WebGPU, XR et profil compact gardent les lueurs sans ce coût.
- Le retrait des ressources se fait désormais dans une armoire câblée côté façade, au lieu d’un pupitre sur la chaussée. Identifiant et délai de mission préservés.
- Les carreaux des candélabres ont une carte de verre et une carte d’émission distinctes, avec suie, verre nervuré et coeur de filament. Les lampadaires et les postes de travail n’ont plus la même température de couleur. Le nombre de lumières simultanées reste inchangé.
- Les marquises de la rue utilisent deux textiles à trame et usure, garance et chanvre, avec des plis différents d’une travée à l’autre.

### Rue des ateliers : architecture et profondeur
- Trois baies ont de vrais arcs segmentés, des claveaux apparents et des pilastres appuyés au sol. Les quatre pignons près des débouchés ont maintenant des encadrements, des fenêtres en retrait, des balconnets et des descentes de zinc.
- La façade opaque au fond est remplacée par une grille et deux murets. Derrière, les bâtiments et les deux clochers se lisent sur des plans distincts ; la grille n’ouvre pas une fausse sortie.
- Les objets de mission, les matières travaillées et les lanternes des passes précédentes sont conservés. Le maillage de la rue coûte moins de triangles qu’avant malgré les volumes nouveaux.

### Limite jouable de Vesper
- Les quatre côtés sont désormais fermés par des remparts d’environ 14 m, assis dans le terrain, avec des parements de pierre nuancés, contreforts et chaperons de zinc. Dix-neuf tours de guet s’intègrent à l’enceinte.
- Le passage secondaire longeant la face ouest, les axes de mission et l’extraction HELIX restent à l’intérieur et accessibles. Les murs visibles bloquent aussi réellement le personnage.
- Quatre lots Blender séparés, chacun inférieur à 180 Ko compressé. Les projecteurs des tours utilisent le groupe de lumières déjà existant, sans ajouter de points lumineux simultanés.
- Parement en pierre de taille à joints creusés, usure et rugosité séparées ; aucune texture unie ni motif détourné d’une autre zone.
- Premier plan des ateliers : lierre à feuilles découpées à la place des cartes en losange, râteliers vissés, casiers de petites pièces et bacs près des murs. Les objets restent hors de l’axe jouable.
- Reprises de pavés, caniveaux et fragments de marquage induisent des variations de matière réelles. Relief de surface uniquement, sans bosse de collision ni déplacement de l’axe.

### Place AEGIS · podium et hôtel de ville
- L’estrade a deux accès latéraux, des cadres porteurs, des armoires reliées, un auvent en deux textiles et un mât radio plus lisible. Deux tours de projecteurs et des lanternes à verre nuancé la cadrent, sans prendre la place de l’assemblée.
- L’hôtel de ville a un vrai perron, des arcades épaisses, des fenêtres en retrait et des balcons en fonte. Les caisses et coffres sont détaillés et câblés en périphérie de la place.
- Les commandes de relais et de diffusion sont fixées à leurs armoires au lieu d’encombrer la place. Les délais de 22 et 34 secondes, les dialogues publics et les passages restent inchangés. L’emblème au sol et le mouillé restent lisibles ; il n’y a jamais plus d’un miroir actif.
- Les deux escaliers se montent et se descendent à pied, sans utiliser le saut. Les points de reprise, l’arrivée depuis les ateliers et le raccord vers l’abri restent au même endroit.

### Place AEGIS · silhouette et premier plan
- Antenne radio concave à panneaux, avec récepteur, trois tirants et balcon de maintenance contreventé. Les câbles suivent le support ; aucune nouvelle lumière dynamique. Le mât garde son emprise.
- Le comble de l'hôtel de ville a deux pentes en zinc à joints debout, des lucarnes encadrées et un dôme arrondi par sections au lieu d'un toit parallélépipédique. Aluminium et zinc reprennent des cartes partagées de teinte et de rugosité ; les projecteurs ont des lentilles ambre et ivoire, sans nouvelle source dynamique.
- Caisses de secours et lanternes posées de part et d'autre de l'arrivée, housses en chanvre et ancrages métalliques. La voie centrale et les deux bifurcations restent ouvertes. Les films d'eau du premier plan couvrent davantage les pavés sans ajouter de rendu de réflexion.
- 60 640 triangles, 46 matériaux et 820 920 octets compressés pour le secteur. La suite de 53 tests utilise le contrôleur réel pour les trajets et vérifie les deux commandes de la place.

### Place AEGIS · marché et profondeur
- Les maisons qui ferment le cadrage changent de pierre, de hauteur de toiture et d'étage à balcon. Le zinc descend en pignon, les lucarnes ont un encadrement et un vitrage séparés. Derrière la grille, des toitures étagées remplacent le vide, sans ajouter de sortie.
- Les deux marquises ne sont plus des copies : toiles tendues et rapiécées différemment, huit bases ancrées hors des traversées, lanternes suspendues et deux usages de comptoir pour les secours. Les bidons provisoires sont remplacés par des caisses et des gourdes modelées.
- Des nappes d'eau disjointes laissent le pochoir et les joints lisibles. Dans cette seule zone, l'échantillonnage du reflet est corrigé et son intensité ajustée. Un seul miroir WebGL de 256 px ; profils compacts, WebGPU et XR inchangés.
- 60 826 triangles, 46 matériaux et 842 425 octets compressés dans le lot Blender de la place.

### Place AEGIS · ombres douces
- Les ombres au sol sont calculées dans Blender à partir des façades, marquises, tours, estrade, caisses et autres volumes réels : cinq directions pour la pénombre et deux séries de rayons courts pour le couvert et les points d'appui.
- Une carte de 384 × 384 (40 268 octets) suit le réglage « Ombres douces » et ne se dessine que près de la Place AEGIS. Un seul appel de dessin, pas de projecteur, de caméra ni de passe de rendu d'ombre supplémentaire ; le profil compact garde cette carte sans miroir ni nouvelle lumière. Les collisions, le cheminement et les ombres dynamiques existantes restent inchangés.

### Place AEGIS · abords de l'estrade
- Châssis de podium en retrait, sabots et lisses sous le bois, cinq panneaux de service, pupitre remonté avec micro et voyants. Deux projecteurs à lentilles différentes sont fixés aux extrémités, avec câble, sans ajouter de source dynamique.
- Les caisses de secours et les lanternes encadrent désormais le premier plan à gauche et à droite du parcours. Les deux escaliers, la place de l'assemblée et les deux commandes conservent leurs accès.
- Ombres recalculées depuis les nouveaux volumes. Secteur Blender : 60 950 triangles et 846 143 octets compressés ; même nombre de matériaux et de collisions.

### Abri des civils · première passe d'après le panneau 4
- Nef dallée en ardoise et joints affleurants, eau ramenée dans les travées. Vitraux en relief et encastrés dans la pierre, douze baies à montants et petits plombs, voûte rompue sur un bord irrégulier. Les seuils restent continus et les vantaux sont repliés contre les pans fixes.
- Lits de campagne à piètements croisés et couvertures drapées, paravents en toile, accueil, caisses de secours et poste de soins en bois avec brancard, rangement et oxygène. Le chœur reçoit un dais et une statue drapée.
- Lanternes ancrées dans les piliers et lumière distincte au poste de soins. Ombres de contact calculées depuis la géométrie (texture de 50 219 octets) et option existante conservée. Le miroir WebGL de 256 px est partagé avec les autres secteurs ; ni miroir dans le profil compact ni passe d'ombre supplémentaire.
- 52 856 triangles, 45 matières, 722 285 octets compressés dans le lot Blender. Les chemins AEGIS–Abri–Relais et le cycle « Sécuriser les civils » sont inchangés.

### Abri des civils · matériaux, cadrage et lumière de nef
- Trois rendus de pierre partagent des cartes de teinte, de relief et de rugosité réalisées pour la nef : joints irréguliers, variations de blocs et traînées d'humidité. La voûte a reçu six paires de nervures ; l'ancienne grille pastel a laissé place à des vitraux patinés à petits plombs, médaillons et meneaux.
- Le poste de soins se trouve désormais dans la première travée droite, comme dans le cadrage de référence. Les lits restent visibles à gauche, avec du linge plus clair. Les réserves et les lits de la rangée droite sont déplacés à l'arrière ; les vieux drapés, plaques de signalisation et fournitures suspendues du poste d'origine ont été retirés. Aucun chemin ni objectif modifié.
- Un voile de poussière discret est placé sous la brèche. Les flaques sont allongées et fractionnées le long des dalles. Les ombres sont recalculées depuis les nouveaux volumes. Maximum un miroir de 256 px et quatre sources dynamiques simultanées ; les matériaux ont des cartes partagées et le compact conserve ses lueurs sans miroir.
- 51 478 triangles, 46 matières et 680 759 octets compressés dans le lot Blender principal. Cartes nouvelles hors masque d'ombres : 193 693 octets.

### Abri des civils · lumière de l'allée et première travée
- Trois lanternes suspendues aux vrais piliers font arriver la lumière ambrée jusqu'au milieu de l'allée. Le poste de soins conserve une lumière ivoire distincte, la brèche une teinte froide. Les huit lueurs au sol suivent les sources correspondantes. Il n'y a pas de lumière dynamique supplémentaire active simultanément : quatre au maximum, deux en compact.
- Deux chariots occupent les flancs sans gêner le chemin : linge et effets personnels à gauche, fournitures du poste de soins à droite. Les lits et paravents partagent un tissu clair à trame et rugosité dédiées, 44 139 octets. Ombres recalculées depuis ces volumes.
- 52 486 triangles, 46 matières et 695 509 octets compressés dans le lot Blender principal. Test de retour depuis la Place AEGIS et de la sortie vers le Relais inchangé.

### Abri des civils · première travée et portail de soins
- Deux caisses fonctionnelles au premier plan : linge plié à gauche, fournitures de triage à droite. Volumes testés hors de l'allée, des lits, des chariots et des paravents. Le dais de confidentialité est fixé à l'arcade gauche et ses drapés ne touchent pas le trajet.
- Au poste de soins, le signe est cousu dans le tissu plutôt que plaqué sur une surface brillante. Deux retours de pierre cadrent les sorties latérales sans réduire l'ouverture. Aucun nouvel objectif ni source lumineuse.
- Ombres recalculées depuis les nouveaux volumes. Secteur Blender : 52 982 triangles, 46 matières, 702 115 octets compressés ; masque d’ombres : 51 355 octets. Les trajets et la reprise de la mission restent vérifiés.

### Abri des civils · correction du rideau
- La croix a été retirée du rideau du poste de soins. Tissu, attaches et accès conservés ; la correction est dans le maillage et non un masque posé devant le signe.

### Relais des insurgés · première passe d'après le panneau 5
- Salle radio en brique, baies hautes et pans de verrière, bras de parabole réel et silhouette du quartier derrière la cour. Le plan de Vesper est imprimé et les écrans de signal, réseau, antennes et journal utilisent des contenus distincts créés pour le jeu.
- Rangées de baies ventilées, deux bureaux, caisses de puissance et chariots reliés aux conduites. Les couches décoratives redondantes ont été retirées du mur de commande ; les câbles sont suspendus ou protégés dans les tranchées.
- Les deux stations de mission sont boulonnées aux armoires latérales. Les conditions de combat, les sauvegardes et les 22 secondes de diffusion ne changent pas. Accès Abri–Relais–Gare conservés.
- Ombres au sol calculées depuis la géométrie, lueurs reliées aux sources et miroir partagé limité à 256 px ; aucun miroir dans le profil compact. 34 688 triangles et 437 214 octets compressés dans le lot Blender principal.

### Relais des insurgés — charpente et cour radio
Les poteaux de cour s'appuient sur des dés revêtus de brique, les linteaux sur des goussets et contreventements. Une bannière en tissu plissé et lacéré remplace le panneau plat de la première travée. Les faisceaux aériens rejoignent des boîtiers fixés aux poteaux. Le pignon est percé de quatre baies hautes et l'allée se distingue du béton d'atelier par son appareillage de pavés. Trois groupes de flight cases et un récepteur extérieur sur socle donnent une fonction à la rive ouverte sans déplacer les commandes de mission. 38 594 triangles, 495 983 octets compressés (base de la zone).

### Relais des insurgés — écrans dégagés
La gaine passe au-dessus du mur de commande, les descentes restent sur les bords et les câbles des bureaux passent sous les plateaux. Un test contrôle 135 lignes de vue sur le plan et les quatre écrans directement dans le GLB : il échoue sur l'export précédent et réussit sur celui-ci. Trois annexes maçonnées avec portes et vitrages forment le fond de la cour sans fermer sa voie de maintenance. L'export reste sous les plafonds de la zone : 38 746 triangles et 498 374 octets compressés.

### Relais des insurgés — fond de cour
Le contrôle par rayons dans le rendu a identifié deux pans de façade de l'ancien secteur 4 qui masquaient les annexes. Ils sont retirés de la construction visuelle (leurs collisions n'étaient déjà plus actives). La voie reste libre entre les façades. Le pavage rejoint la cour et le contraste du motif de reflet est réduit uniquement au Relais.

### Gare de fret — verrière, voies et portique G-06
La couverture et deux pans de l'ancien local ont été retirés; il reste la halle ferroviaire, son arc maçonné, ses horloges et ses travées en fonte. Le portique ochre G-06 conserve son emprise et porte un conteneur nervuré sur une traverse. La voie de service est pavée avec drains au niveau du sol, le ballast est distinct; les wagons, rails et silhouettes du fret sont conservés. Une carte d'ombres optionnelle et un miroir WebGL borné rehaussent les sols humides sans activer de passe miroir en profil compact, WebGPU ou XR. Les couleurs de métal sont dérivées de la texture CC0 de métal peint déjà utilisée, avec partage des cartes de relief; le ballast est procédural. Les deux parcours ont validé le déverrouillage d'accès de 22 secondes et la marche vers le Carrefour.

### Gare de fret — hauteur de halle et lumière du quai
Naissance des arcs à 8,95 m au lieu de 7,40 m, verrière culminant à un peu plus de 15 m, alignée sur le pignon. Assemblages obliques, couronnement maçonné à trois baies et suspensions visibles sur les fermes. Les anciennes guirlandes sont remplacées par huit luminaires suspendus; les files d'eau et lueurs discontinues prolongent les sources autour des voies. Les reflets restent une seule passe WebGL sur les profils compatibles, les lueurs instanciées restent sans passe miroir. Export repassé à 44 986 triangles et 583 113 octets gzip.

### Gare de fret — portique et profondeur
Portique G-06 rehaussé et repris : jambes renforcées, passerelle d'inspection, échelle, quatre
câbles liés au palonnier et deux projecteurs perchés. L'arrière-plan au-delà du rempart est
strictement décoratif. Les flaques du fret utilisent désormais un contour fermé plutôt que
le petit arc utilisé pour les coins mouillés. Le budget de lumières reste inchangé.

### Gare de fret — verrière et quai
Les panneaux de verre suivent désormais les arcs avec des croisillons, des réparations en
zinc et une brèche près du fond. Les marquises, lampes, bobine et chariot se tiennent hors
de la voie ferrée et de l'allée centrale de 6,4 m. Des faces invisibles ont été retirées
des traverses et des wagons pour préserver le budget de la zone.

### Carrefour ORDRE — rotonde, contrôle et chaussée
Rotonde de calcaire recréée, avec fenêtres en retrait, toit de zinc, lucarnes, cheminées et
trois bannières suspendues. Le portique annonce la vraie sortie latérale vers la Place
de la résistance, avec ses appuis hors chaussée. Deux miradors vitrés et projecteurs,
un poste de rue et du mobilier de premier plan structurent le carrefour. L'éclairage
garde le même budget : ombre de sol en un appel, reflets bornés sous WebGL et lueurs sur
les profils sans miroir. Les vagues et les étapes n'ont pas été modifiées.

### Carrefour ORDRE — abords, fumée et épave CC0
Caisses, trois chicanes latérales, débris, caniveaux et marquises fixés en bordure, avec axe et
passages préservés. Le brasero reçoit une fumée locale en un appel, sans source lumineuse ajoutée.
Le modèle Tevy « wrecked-sedan » (CC0 1.0), déjà présent et repatiné dans M01bis, remplace le
volume de secours à la même emprise. Le chargement incomplet conserve le volume de secours.

### Carrefour ORDRE — façades et perspective
La patine est une dérivation du calcaire CC0 existant, utilisée avec deux nuances ; des volets
et balcons à consoles différencient les baies, et des bandes de lierre détourées s'appuient
sur les façades. Au-delà du vrai portique, la rue conserve son gabarit sous une passerelle
à appuis mural, entre deux fronts bâtis étagés. Deux lanternes à teintes distinctes jalonnent
cette perspective sans augmenter le nombre de points allumés simultanément.

### Carrefour ORDRE — chaussée et éclairages bas
Deux projecteurs à température de couleur distincte sont montés et câblés sur les murets
existants. Le retour lumineux sur les pavés est pré-calculé avec les ombres dans la même
texture et respecte les occultations. Un redessin des marquages et des dalles de reprise
reste entièrement visuel : aucun nouvel obstacle dans la zone de combat.

### Carrefour ORDRE — préfecture et enceinte
Deux ailes en calcaire prolongent la rotonde par des lignes de mansardes continues,
des entrées en retrait, des balcons sur consoles et une série de lucarnes. Les anciennes
façades de remplissage sont retirées à cet endroit. Les panneaux en béton mat sont
marqués du pochoir ORDRE dérivé de l'atlas existant plutôt que de toiles claires,
sans déplacer le contrôle ni la véritable sortie.

### Carrefour ORDRE — ruissellement et gravats
Un plan d’eau irrégulier à masque progressif remplace les flaques isolées : l’eau longe les
caniveaux et laisse apparaître les pavés et le passage piéton. Les reflets restent bornés
sous WebGL et désactivés sur le profil compact. Les dalles éclatées en bordure ont des
chants cassés et du granulat ; seuls les deux tas lourds conservent une collision,
hors de la trajectoire principale. Aucune modification des objectifs ni des vagues.

### Carrefour ORDRE — miradors et portique
Les cabines de surveillance n'ont plus la même hauteur : celle près du portique le
domine, l'autre laisse lire la préfecture. Les embases, croisillons, échelles et
casquettes remplacent l'ancien échafaudage générique. Les projecteurs restent
raccordés aux reflets et à l'ombre précalculée, sans augmenter le nombre de points
actifs. Deux plaques distinguent l'emblème et les consignes ; les panneaux de béton
sont prolongés par des talons inclinés. Le portique conserve sa largeur de passage.

### Carrefour ORDRE — relief de la préfecture
Les baies de la rotonde ont des embrasures plus profondes, des encadrements en
calcaire, des appuis saillants et des vitrages froids texturés. Les corniches et
le soubassement sont taillés en relief ; l’entrée fermée est une porte cochère
cintrée à claveaux et grille en retrait. Aucun nouveau passage n’a été ouvert.

### Place de la résistance — monument, campements et sol
Le monument conserve son emprise mais reprend la silhouette de la planche : statue
en bronze à plis, bras levé, drapeau attaché en haut et en bas à la hampe. Le socle
a des angles travaillés, un bandeau, une couronne et des offrandes. Les postes de
campement sont équipés et éclairés, sans toucher aux usages de la mission. Les
arbres ont des branches et un feuillage d'automne détouré. Le pavé humide conserve
sa matière en dessous des reflets, avec ombres pré-calculées et miroir plafonné
sur WebGL standard seulement.

### Place de la résistance — postes aux abords
Deux marquises en canevas à coutures et plis structurent les bords de la place :
liaison radio avec carte et terminal, distribution de vivres avec réserves. Les
pieds sont ancrés, les éclairages suspendus sont reliés aux reflets et l'allée
principale reste dégagée. Les deux teintes de tissu réutilisent la même texture.
Les bannières sont ourlées et fixées sur des tringles.

### Sortie vers HELIX — portique et perspective industrielle
Deux tours à contreventement et une passerelle matérialisent l'accès, sans
appui au milieu. Le signe HELIX patiné et la banderole tendue sont indépendants.
Les projecteurs, les câbles et les regards permettent de lire la lumière et le
fonctionnement du poste. La route humide laisse voir les marquages et le
complexe industriel derrière l'ouverture. Les objectifs d'origine restent en place.

### Sortie vers HELIX — profondeur et ligne d’horizon
Au-delà du portique, la route descend puis contourne le site, entre des
garde-corps suivant la pente, les ateliers bas et un réseau de conduites latéral
sur appuis. Les halls sont étagés ; les cheminées et la coupole restent des
repères distincts. L'extension d'horizon n'ajoute ni collision ni objectif.

### Sortie vers HELIX — grain de l'enrobé et abords
Trois cartes périodiques de couleur, relief et rugosité donnent du grain à
l'enrobé. Les reprises et marquages affleurent sous l'eau. Les deux éléments de
chicane et les sacs de sable au premier plan restent en marge de la chaussée,
hors de la ligne des objectifs.

### Sortie vers HELIX — atelier et dépôt
Une guérite de service avec porte roulante et vitrage prend place derrière la
clôture en ferronnerie du dépôt. Les interruptions de clôture restent ouvertes.
En face, l'ancien atelier gagne un auvent ancré et des fenêtres à montants.
Deux sources fixes rejoignent les reflets existants ; le nombre de points
lumineux actifs reste inchangé.

### Sortie vers HELIX — repères lointains
Coupole et tambour repositionnés dans la perspective du passage, signal de
bâtiment distinct du panneau de rue, brume localisée derrière le portique.
Le halo ne prélève aucun point d'éclairage supplémentaire et n'affecte ni la
chaussée jouable ni les collisions.
