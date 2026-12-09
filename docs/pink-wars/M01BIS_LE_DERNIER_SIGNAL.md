# Le Dernier Signal — nouvelle scène 1 bis

La consigne de repartir de zéro remplace la passe précédente sur le décor
du niveau 1. `niveau1bis.html` lance un monde indépendant : aucun décor GLB,
objet de scène, collision ou code de construction de l’ancien niveau n’est
chargé. La couche de rendu et les textes canoniques sont partagés ; les
coordonnées et volumes de collision sont nouveaux. Le chapitre 1 de campagne
reste accessible à son adresse habituelle, sans le décor du 1 bis.

La planche fournie par Antony représente Vesper en 2196. La station 07 est
AEGIS, pas ORDRE. Le magenta sert d’accent sur des luminaires plausibles.
Les points de contrôle de cette édition sont isolés du chapitre stable et de
l’ancienne passe.

| Référence | Lieu | État |
|---|---|---|
| 01 | Cour de la station AEGIS 07 | Modélisée dans Blender ; entrée traversable |
| 02 | Salle de veille et vestiaires | Modélisés ; journal et casier canoniques consultables |
| 03 | Local technique et hangar | Modélisé ; groupe et rideau fonctionnels |
| 04 | Quartier des secours | Première rue jouable ; poste des Épars intégré |
| 05 | Annexe médicale | À construire |
| 06 | Boutique ouest et îlot effondré | À construire |
| 07 | Carrefour sous le viaduc | À construire |
| 08 | Terrasse du relais A3 | À construire |
| 09 | Archives végétales | À construire |
| 10 | Grande serre et monte-charge | À construire, puis raccorder au chapitre 2 |

## Reproduire la station

`blender -b -t 4 --python-exit-code 1 -P art/m01bis/build_station.py -- SORTIE`
crée une scène éditable et un GLB depuis un document vide. Compresser avec
gltfpack 1.3.0 (`-cc -kn -km -ke -kv -vtf`) pour produire
`dist/assets/m01bis/aegis07-initial.glb`. La modélisation, les matériaux et
le lettrage sont originaux ; aucune photo ou image de concept n’est incluse
dans le niveau. Les textures granuleuses de surface sont générées au lancement.

Valider avec `node --test tests/m01bis-rebuild.test.mjs`, puis tester les deux
personnages dans Chromium et contrôler les vues. Cette ouverture permet la
visite à pied et la lecture, pas encore le combat ni le parcours complet. Elle
ne remplace pas le chapitre 1 de campagne avant l’intégration des dix zones,
des contrôles et rencontres prévus, et la validation de la finale.

## Matériaux par usage

La station n’utilise plus un grain uniforme. La cour et les caniveaux utilisent
l’asphalte et les dalles ; la façade, un parement de brique, le béton et
l’acier peint ; l’intérieur associe carrelage jointé, enduit mat, métal
patiné, veinage bois et papier. Le plafond ne reçoit pas la finition humide
du sol. L’acier nu, la peinture rouge et l’acier thermolaqué ont des réponses
différentes à la lumière. Les baies, l’eau et les diffuseurs conservent leurs
matériaux lisses ou émissifs.

Les scans locaux de `dist/assets/cc0` (notamment [Asphalt 03](https://polyhaven.com/a/asphalt_03),
[Concrete Floor](https://polyhaven.com/a/concrete_floor) et
[Rusty Painted Metal](https://polyhaven.com/a/rusty_painted_metal), plus les maps
de brique et d’acier déjà intégrées à Pink Wars) ne réintroduisent aucun
ancien décor. Carrelage, bois et papier sont générés pour cette scène. La
palette est réutilisable en nommant les matériaux Blender selon le profil
dans `m01bis-materials.js` ; albédo sRGB, normal et rugosité linéaires.
Les éléments de drainage, les colliers, les plinthes et les plaquettes des
casiers sont géométriques. Les textures peuvent se charger après le premier
rendu si la connexion est lente ; en cas d’erreur la couleur Blender reste.

### Fidélité à la planche : cour de la station
La planche fournie devient la référence de composition, pas seulement de palette.
La cour dispose d'un cadrage témoin en 16:9 (œil `[-12.6,1.68,22.0]`,
cible `[-4.25,4.0,2.1]`, FOV vertical 64°) pour confronter la silhouette du viaduc,
le véhicule de secours, les enseignes et les lumières de façade au premier concept.
Le véhicule et son volume de collision sont hors de l'allée desservant la porte.
L'augmentation mesurée du GLB est de 401 800 à 449 772 octets.
Cette révision n'est pas un fac-similé : ciel, richesse de la façade, végétation
et reflets restent à rapprocher du concept. La salle de veille et le hangar
doivent faire l'objet de leur propre comparaison.

### Secteur 03 : local technique et hangar
Le couloir neuf débouche maintenant sur la remise. Le groupe jaune est monté sur
socle, avec alternateur à ailettes, tuyau d'échappement, protections et coffret.
Les dalles humides, les grilles, les tuyaux et les portiques suivent le concept 03.
Le gazole, le démarreur puis la commande du rideau sont trois objets distincts ;
le rideau monte dans ses rails et la collision reste active sous 2,20 m de passage.
Le témoin du groupe s'allume et le dialogue canonique de mise en route varie selon
GHJU et LYLU. Les combats, l'escorte des Épars et le quartier au-delà de
l'avant-cour ne font pas partie de cette livraison.
Cadrage témoin : œil `[-4.0,1.68,-17.25]`, cible `[-1.3,2.75,-34]`.
L'aménagement correspond aux volumes principaux, mais les reflets, la patine et
l'arrière-plan au-delà de la porte restent à affiner. Aucun élément de
l'ancienne scène de campagne n'est incorporé.
Le GLB compressé (695 696 octets) utilise `-cc -kn -km -ke -kv -vtf -vp 16`.
Les maillages du hangar sont groupés séparément et masqués hors de la zone
d'approche pour limiter les appels de rendu à l'entrée.

### Détail du concept 03
Le groupe reçoit trois marches antidérapantes avec limons et rampes ancrées,
des goujons et un collecteur ; la distribution du fond regroupe armoires
ventilées, voyants, support de câbles et portes à barres de poussée. L'établi
porte clés et étaux, et les bacs de stockage sont hors du trajet. Le béton du
hangar est refroidi, structuré par des joints et reçoit des accents de reflets
fixes en un seul plan texturé léger (pas de seconde passe de rendu).
Les trois commandes et le parcours au sol restent inchangés. Le GLB de cette
itération pèse 816 860 octets.

### Grande porte et palette du concept 03
Le tablier mobile utilise des lames profilées en acier strié, une traverse
basse à bandes de sécurité et un joint continu. Le coffre, les attaches des
rails, l’axe, le motoréducteur et sa gaine sont fixes. Le repère 3 et le lettrage
AEGIS 07 sont intégrés au mur de la baie. La collision de fermeture et le
dégagement à 2,20 m restent synchronisés sur le déplacement du tablier.
La lumière du hangar est plus froide et le magenta reste près de la baie :
le groupe garde son jaune de sécurité. Le plafond a reçu de la ventilation
et des berceaux suspendus. Le GLB de cette édition pèse 902 892 octets ; le
quartier et la campagne stable ne sont pas modifiés.

### Patine et outillage du hangar
Les marques sont placées selon l'usage : traces de pneus en sortie, huile sous
le groupe, usure aux appuis et coulures sur les murs. Les surfaces sont des
décalques locaux, limités au hangar, sans modification de l'éclairage extérieur.
Le magenta de la baie a été réduit au profit d'une lumière blanche froide.
La servante à tiroirs porte lampe, clés, câble et dévidoir ; la petite aire
déjà visible derrière le rideau reçoit bornes et claire-voie, sans nouveau
secteur ni nouveau parcours. La voie de service reste libre.
Le GLB compressé pèse 935 692 octets et les meshes de la remise restent masqués
à l'entrée du chapitre. Le quartier des secours n'est ni construit ni ouvert.

### Sol mouillé et profondeur du seuil
Les éclats fixes au sol suivent plusieurs luminaires et non un seul halo.
Les flaques de la remise sont plus sombres ; l'atlas d'éclats est limité au
hangar et ne déclenche pas de rendu de réflexion en temps réel. Un tracteur
de manutention, des guides et les appliques donnent de la profondeur à la
desserte existante derrière la porte. La lumière de desserte n'est active
que lorsque l'ouverture et la position permettent de la voir. Aucun secteur
supplémentaire ni volume franchissable n'a été ajouté. Le GLB pèse 967 912 octets.

### Portiques et maintenance du hangar
Les portiques ont des jambes de force et deux échelles à câbles suspendues :
l’une rejoint les armoires du fond, l’autre distribue la travée. Renforts,
colliers d’échappement, pompe de service et manomètres détaillent le groupe
et la servante. Le râtelier de rechange et les coffrets de secours restent
hors de la circulation et de l’accès au coffret de porte. La maçonnerie
grise conserve sa texture avec un ton plus froid que la station. Les
anciennes flaques polygonales sont retirées au profit des éclats et
coulures existants. Pas de nouvelle lumière dynamique ni de nouvelle
texture téléchargée. GLB compressé : 1 040 384 octets. Campagne et autres
secteurs inchangés.

### Éclairage de service et sous-face du hangar
L’établi est éclairé localement par une réglette suspendue au portique,
avec verre dépoli et grille métallique. La lampe chaude se distingue du
blanc plus froid du groupe et de la baie magenta. La sous-face plate est
habillée de tôle anthracite nervurée et de pannes secondaires. Le jaune
du groupe reprend les textures d’acier peint usé déjà présentes dans le jeu.
La lampe d’établi et l’applique d’avant-cour ne sont jamais actives en même
temps. Pas de nouvelle texture téléchargée ; GLB compressé : 1 069 476
octets. Aucun changement de collision, d’objectif ni d’autre zone.

### Porte principale AEGIS 07
Le fronton est plus large et plus lisible : lettrage et emblème en relief,
bords pliés et reprises de charge. Le coffret de commande est protégé par
un carter, avec boutons cerclés, vis captives et câbles raccordés. Le
rideau conserve ses lames articulées : sa peinture gris acier est moins
contrastée et les rayures sont plus discrètes. Ni le passage, ni la
cinématique de levage, ni le checkpoint n’ont changé. Le GLB de toute
la scène pèse 1 087 120 octets ; aucun téléchargement de texture ajouté.

### Vue depuis la porte ouverte
La desserte existante a des piliers, une couvertine et des évents crédibles.
Au-delà du mur infranchissable, les façades en retrait et leurs fenêtres
encadrées donnent de la profondeur sans créer de zone accessible. L’éclairage
de la desserte est visible depuis l’intérieur au fur et à mesure du levage ;
il réutilise la même lampe, sans ajouter de source dynamique. Le décor ajouté
est masqué quand le rideau est fermé. Modèle compressé : 1 148 160 octets,
sans texture supplémentaire. Passage, limite et sauvegardes inchangés.

### Concept 04 : première rue du quartier des secours
Le raccord de droite au-delà du hangar mène à une rue distincte, sans
téléportation. Le porche à claveaux, ses reflets magenta, les vitrines
fermées, la signalisation, les lanternes et le véhicule sanitaire sont
construits dans Blender à partir des volumes du concept 04. Les réponses
du poste des Épars reprennent le dialogue canonique du quartier et
enregistrent la progression pour chaque héros. L’annexe médicale reste
fermée et la campagne stable n’est pas changée. La rue est chargée après
activation du rideau (GLB indépendant de 313 848 octets). Si le modèle
n’est pas prêt, on ne peut pas traverser vers une rue vide.

### Concept 04 : pluie et chaussée patinée
Le sol de l’avenue reçoit des nappes humides irrégulières, des fissures
localisées et des éclats étirés sous les lanternes et le porche. Deux
petits atlas déterministes remplacent la bande uniforme de reflets,
sans caméra de réflexion ni nouvelle texture à télécharger. Les gouttes
sont dessinées en un lot, masquées hors de la rue. Une épave et des
éclats de bordure meublent les accotements sans fermer la voie centrale
ou le passage au poste des Épars. Le GLB de la rue pèse 355 976 octets.
Le hangar, le dialogue, le checkpoint et la fermeture de l’annexe restent
inchangés.

### Véhicules : sources et règle de production
N’implanter que des véhicules tiers sous une licence permettant leur
modification, leur redistribution et leur utilisation dans le jeu. Aucun
véhicule modélisé maison ni provenance non vérifiée. Le 1 bis utilise :

| Usage | Modèle d’origine Tevy | Licence | Fichier de jeu |
|---|---|---|---|
| Cour AEGIS | [Fire Engine](https://tevy.dev/models/fire-engine), v1 LOD2 | CC0 1.0 | fire-engine-cc0.glb |
| Desserte du hangar | [Forklift](https://tevy.dev/models/forklift), v1 LOD2 | CC0 1.0 | forklift-cc0.glb |
| Rue des secours | [Ambulance](https://tevy.dev/models/ambulance), v1 LOD2 | CC0 1.0 | ambulance-cc0.glb |
| Épave de bordure | [Burnt-Out Sedan](https://tevy.dev/models/wrecked-sedan), v1 LOD2 | CC0 1.0 | wrecked-sedan-cc0.glb |

Les fichiers d’origine sont à `https://tevy.dev/models/<slug>/v1/lod2.glb`.
Télécharger ces fichiers en `<slug>-2.glb` dans le dossier SOURCE, puis
`python art/m01bis/patina_cc0_vehicles.py SOURCE dist/assets/m01bis`.
Formes, pièces et UV publics inchangés. Les albedos reçoivent poussière,
oxydation et teintes atténuées (dont vert usé pour les marquages ambulance).
Les textures natales JPEG embarquées sont décodées par le navigateur sans
worker KTX2 ; optiques éteintes et transmission retirée pour des décors
statiques. Géométrie source conservée ; redimensionnement uniforme dans
l’empreinte documentée. Le camion est monté séparément après la scène
principale ; les véhicules de desserte et de rue chargent au levage du
rideau. Aucun nouvel objectif ni nouvelle zone.

### Concept 04 : porche et devantures
Les fenêtres et vitrines sont reculées derrière des joues, meneaux,
allèges et appuis. La maçonnerie varie entre brique, anthracite et
béton, sans jeu de textures supplémentaire. Le porche reçoit une
marquise suspendue, une imposte vitrée et une lumière chaude côté
porte ; le magenta est réservé au contour de l’arche. Le GLB de la
rue pèse 397 148 octets ; les quatre véhicules CC0 conservent leurs
fichiers et leur patine. Les surfaces ajoutées restent au-dessus
ou derrière la limite de marche. Parcours, sauvegarde et secteur
suivant inchangés.

### Concept 04 : traces d’eau et vitrines meublées
Les pieds de façade reçoivent des coulures et traces d’humidité avec
un seul atlas partagé. Derrière les vitres translucides, les boutiques
fermées ont des tablettes et des objets visibles en retrait. Un
brancard plié et des coffrets muraux donnent un usage au porche sans
empiéter sur le poste radio. GLB de rue : 445 000 octets.
Les deux véhicules du quartier se montent en arrière-plan : ils
ne bloquent plus ni l’accès ni la reprise au checkpoint. Les
collisions et les variantes GHJU/LYLU restent les mêmes.

### Secteur 05 — Annexe médicale

- Nouveau décor Blender séparé, chargé après le poste des Épars : vestibule de plain-pied derrière l’arche existante, accueil et registre, trois lits sur roulettes, rideaux sur rails, deux scialytiques, chariots, oxygène, moniteurs, armoires et lave-mains. Sortie ouest non ouverte dans cette passe.
- Le sas coulisse à l’approche après la transmission du poste et le chargement du décor. Son passage reste bloqué tant que le modèle n’est pas prêt et les vantaux pas assez ouverts. La reprise depuis une sauvegarde dans l’annexe attend le décor ; en cas d’échec, le retour se fait sous le porche. Les collisions des meubles et des murs sont distinctes de celles de la rue.
- Sol PVC bleu-gris jointoyé, toile et émail patinés, béton/acier du jeu réemployés. Ombres de contact peintes, deux éclairages locaux, pluie coupée à l’intérieur. Aucun nouveau véhicule, aucun changement des modèles CC0.
- Régénération : `blender -b -t 4 --python-exit-code 1 -P art/m01bis/build_medical_annex.py -- /tmp/build` puis `gltfpack -i /tmp/build/annexe-medicale.glb -o dist/assets/m01bis/annexe-medicale.glb -cc -kn -km -ke -kv -vtf -vp 16 -si 0.96 -se 0.0005 -slb`. Géométrie compressée : 331 336 octets ; une vue intérieure en WebGL de test : 20 630 triangles et 18 appels. Ce ne sont pas des mesures sur iPhone ou MacBook.
- Contrôles : `node --test tests/m01bis-*.test.mjs`, puis entrée sous l’arche, lecture du registre, retour rue et reprise du point de sauvegarde avec GHJU et LYLU dans Chromium.

### Secteur 06 — Boutique ouest et îlot effondré

- Décor Blender indépendant derrière le sas ouest de l’annexe : linteau et vitrine sectionnés, étagères et bocaux, vitrines froides avec clayettes visibles, terminal incliné sur comptoir émaillé, lampe sous cage, toile et cordage de sauvetage sur le coffre.
- L’îlot se poursuit physiquement de l’autre côté de la vitrine : tablier incliné reposant sur les décombres, sections de béton avec ferraillage apparent, façades à baies ouvertes et cavités réelles, feux suspendus et viaduc en profondeur. Les barrières existent dans les collisions et la chaussée reste contournable.
- Pluie limitée à l’extérieur, ciel enveloppant et reflets du bitume par atlas local (pas de deuxième rendu de scène). Aucun nouveau véhicule. Mobilier de la boutique masqué derrière la caméra une fois loin dehors. Le projet reste indépendant de la campagne stable.
- La porte ouest coulisse lorsque l’on s’approche après la lecture du registre, une fois le GLB chargé. Un chargement retardé ne laisse pas traverser le sas fermé. La progression se valide en passant l’embrasure puis en contournant l’îlot. Le carrefour sous viaduc reste fermé.
- Régénération : `blender -b -t 4 --python-exit-code 1 -P art/m01bis/build_west_shop.py -- /tmp/build` puis `gltfpack -i /tmp/build/boutique-ouest.glb -o dist/assets/m01bis/boutique-ouest.glb -cc -kn -km -ke -kv -vtf -vp 16 -si 0.96 -se 0.0005 -slb`. Géométrie compressée chargée à la demande : 910 492 octets.
- Contrôles : 16 tests du 1 bis, parcours aller-retour et reprise au checkpoint avec les deux personnages dans Chromium WebGL.

### Secteur 07 — Carrefour sous le viaduc

- Nouvelle liaison jouable à l’est de l’îlot. Le portail coulisse vers le haut à l’approche après chargement du décor, et reste bloquant tant que son ouverture n’est pas suffisante. Revêtement au même niveau des deux côtés.
- Deux ouvrages indépendants, avec appuis évasés, garde-corps et câblage sous tablier. Sous les travées : tour optique facettée, conduites externes, anneaux de service, grillage, armoires et feux intégrés. Les bâtiments au fond prolongent la perspective sans agrandir la zone de collision.
- Pluie héritée de la boutique et reflets du carrefour par atlas. Épave de bordure réutilisée du modèle Tevy « wrecked-sedan » CC0, mêmes maillage et patine déjà documentés ; aucun véhicule construit sur mesure.
- Le passage longe le relais par le nord jusqu’au mur à l’est. La prochaine zone est la terrasse A3 (concept 08) : raccorder au point de reprise de fin du carrefour (83.32, −92.15), par une vraie rampe et un sol dont la hauteur suit le modèle. Le carrefour et la campagne stable restent indépendants.
- Régénération : `blender -b -t 4 --python-exit-code 1 -P art/m01bis/build_viaduct.py -- /tmp/build` ; GLB compressé avec meshoptimizer, 768 568 octets. Vérifications : 18 tests du 1 bis, parcours et reprise GHJU/LYLU dans Chromium, portail bloquant sur chargement retardé.

### Secteur 08 — Terrasse du relais A3

- Cabine de transmission en béton sous une toile déchirée, pupitre radio et journal local canonique « Relais A3 » avec les dialogues distincts de GHJU et LYLU. Mât en treillis contreventé, plateforme, parabole creusée, câblage, garde-corps et ville étagée sous la terrasse.
- La porte s’ouvre après chargement du nouveau secteur. Le joueur monte 4,78 m de dénivelé sur une rampe de 20 m, avec hauteur de caméra suivant le plan de marche testé dans le GLB. Les deux tabliers du carrefour évitent le couloir de montée. Aucun véhicule supplémentaire.
- Le pupitre dans la cabine révèle que A3 a retransmis le signal conservé aux Archives végétales, sans inventer une autre source. Le point d’arrêt de cette passe est l'étape 18. Pour le prochain secteur, raccorder les Archives par une vraie descente au sud de la terrasse, depuis la balustrade côté ville, avec commande manuelle à l’entrée comme dans le scénario.
- Régénération : `blender -b -t 4 --python-exit-code 1 -P art/m01bis/build_a3.py -- /tmp/build` ; GLB compressé à la demande : 471 800 octets. Vérifications : 20 tests du 1 bis, rayons de sol au long de la rampe et parcours avec lecture/reprise pour GHJU et LYLU dans Chromium.

### Secteur 09 — Archives végétales

- Descente au sud d’A3 sur un sol continu, avec grille qui disparaît dans le seuil une fois le secteur chargé. Le déverrouillage physique à droite de la porte vitrée ouvre la galerie, pas de marqueur au sol.
- Verrière à arceaux, panneaux fissurés en feuillure, rayonnages et tiroirs d’herbiers, plantes grimpantes, bacs à fougères et table du conservateur. L’alcôve de copie contient un vrai terminal hors réseau. Nouveaux modèles Blender, sans véhicule.
- Le carnet du bivouac et le fragment VEILLE-4 utilisent les textes canoniques. Restauration de 75 s, compteur numérique sept segments, sans obligation de rester devant la console et avec avancement sauvegardé. Le combat de défense de la campagne stable n'est pas réimplémenté dans cette visite 1 bis.
- Tests : sol et pente réels par rayons sur GLB, collisions de mobilier, grille et porte, compilation du compteur partagé, lecture et reprise pour GHJU et LYLU dans Chromium. La campagne principale ne change pas.
- Géométrie compressée chargée à la demande : 1 256 316 octets. Vue intérieure mesurée dans Chromium : 93 138 triangles et 31 appels, sans validation sur iPhone physique.
- La porte encadrée au fond de la nef (centre x=119,15, z=−41,51) est le raccord prévu vers la grande serre (concept 10). Préserver le terminal et la lecture du fragment avant d’autoriser le passage. Le monte-charge est la conclusion du 1 bis ; ne pas remplacer ni lancer automatiquement le chapitre 02 de la campagne stable.

### Secteur 10 — Grande serre et monte-charge

- Le fragment VEILLE-4 ouvre le raccord vers la grande serre : deux vantaux dans un vrai passage percé, avec le seuil au niveau du sol des Archives. Le sas reste fermé tant que la serre n'est pas chargée. Une erreur de chargement ne détruit pas la sauvegarde à l'intérieur.
- Verrière cintrée, passé industriel visible (passerelle, caillebotis, réservoirs et circuit d'irrigation), bacs denses et grilles affleurantes. Éclairage coloré localisé au monte-charge et ombres/reflets statiques en un plan de rendu, sans recalcul de carte d'ombres. Aucun véhicule supplémentaire.
- Appel au pupitre extérieur, entrée à pied, puis commande dans la cabine. Les portes se referment et le plateau descend de 5,8 m avec la caméra. On ne peut pas traverser la fosse ouverte ni marcher pendant le trajet. Une reprise pendant la descente repart dans la cabine en haut, une fin enregistrée recharge le point bas. La conclusion utilise les dialogues « départ » et le résumé canonique, sans lancer ni modifier le chapitre 02 de la campagne stable.
- Régénération : `blender -b -t 4 --python-exit-code 1 -P art/m01bis/build_greenhouse.py -- /tmp/build` (et `build_archives.py` pour le sas), puis `gltfpack -i /tmp/build/grande-serre.glb -o dist/assets/m01bis/grande-serre.glb -cc -kn -km -ke -kv -vtf -vp 15 -vn 7 -si 0.96 -se 0.0005 -slb`. Géométrie chargée séparément des Archives.
- Contrôles : 26 tests du 1 bis, rayons de sol au seuil et en cabine, puis parcours depuis les Archives, appels, descente, dialogue et reprise pour GHJU au clavier et LYLU en profil tactile émulé sous Chromium WebGL. Pas de validation sur iPhone physique.

## Parité de mission · défense du groupe électrogène

- Le bouton de démarrage réel lance les 30 secondes de montée en charge. La
  sortie du hangar reste fermée pendant ce temps, mais le joueur peut se
  déplacer sans arrêter le compte à rebours. Affichage LCD décroissant.
- Deux groupes d'origine (3 s et 16 s) utilisent les ennemis et la
  balistique du moteur de la campagne ; seuls les emplacements ont été
  adaptés au plan reconstruit. Les volumes de tir reprennent les murs et
  les obstacles du secteur. Les décors Blender et les assets restent inchangés.
- Tir par clavier/clic ou tactile, rechargement clavier. Le checkpoint
  conserve une mise en charge terminée. Un échec pendant la défense
  relance la séquence, sans modifier la campagne stable.
- Tests Node et Chromium pour GHJU et LYLU : déclenchement, temporisation,
  premier tir, apparition des deux groupes, sauvegarde et ouverture du
  hangar. Avancement du temps en test ; équilibrage et appareil physique
  non vérifiés. Ce lot ne termine pas le chantier des combats suivants.

## Parité de mission · défense de VEILLE-4

- Le terminal conserve la durée canonique de 75 s, avec trois alertes à
  4, 30 et 52 s et leurs groupes d'origine après la mise en charge du
  portail. Les positions ont été recalées dans les Archives du 1 bis.
  On peut quitter le terminal pendant la restauration.
- Une fois la copie achevée, la véritable escouade de sortie doit être
  neutralisée avant d'ouvrir le message et de rejoindre la serre.
  Une reprise au stade 22 repart de la manœuvre entière ; au stade 23,
  seule l'escouade de sortie revient si elle n'a pas encore été repoussée.
- Géométrie, textures et effets des Archives inchangés. Les collisions
  de tir suivent notamment les parois, les rangées et les consoles du
  plan 1 bis. Aucun changement de sauvegarde ou de lien de campagne.
- Vérification Node et Chromium pour les deux héros : trois vagues, LCD,
  reprise avant lecture et accès au message après neutralisation.
  Diagnostic avec temps accéléré et vagues écourtées, pas de test
  manuel d'équilibrage ni sur appareil physique.

## Branchement du chapitre 01

- La campagne lance désormais le parcours FPS reconstruit en dix secteurs
  depuis les menus et le refuge. L’ancienne adresse est un alias et
  n’expose plus l’ancienne carte, y compris avec les paramètres classique
  ou VR. Le chapitre 01 reconstruit se joue en FPS sur écran. Les chapitres
  02 et 03 ne changent pas : l'ascenseur final mène à la page officielle du 02,
  en conservant le héros et les réglages d'affichage.
- Les groupes d'origine sont replacés dans l'avenue des Secours, l'annexe,
  la boutique, le carrefour, la descente, le parvis, la galerie et la
  serre. Les vagues principales sont limitées à quatre ennemis actifs à
  la fois. Trois armoires physiques relient alimentation, atelier,
  et isolation du relais au déroulé du niveau. Aucun modèle de véhicule
  supplémentaire, aucun remplacement des décors validés.
- Les anciens checkpoints ne sont pas modifiés ni effacés. Si le joueur
  n'a pas déjà de sauvegarde reconstruite pour ce héros, la reprise choisit
  le checkpoint ancien le plus récent, adapte sa position à la géométrie
  du chapitre et reprend les données d'équipement compatibles. Une
  défaite ou une recharge pendant une vague reprend l'affrontement au
  point de contrôle. Le 1 bis reste accessible en aperçu et ne marque pas
  le chapitre complet hors du parcours officiel.
- Clavier, tactile et correspondance DualShock simulée : Croix pour
  l'action et L3 pour sprinter. Le profil de rendu desktop Mac garde le
  chemin WebGL fiable de Vesper, sauf choix explicite de WebGPU. Les
  mesures de l'émulation ne valent pas une validation physique.
- Les tirs, impacts et décharges ennemies réutilisent le moteur sonore
  du jeu. L'audio est activé au premier geste et suit le réglage de l'accueil.

### Retrait du parcours classique

La page et le rendu classiques, leur ancien lot géométrique et les sons
dédiés ont été retirés. Les ressources et systèmes partagés avec les
autres chapitres, l’Opération Brèche, et la lecture des anciennes
sauvegardes sont maintenus. Les fichiers supprimés restent dans
l’historique Git ; aucune donnée de joueur n’est effacée.

### Continuité des vues dans la campagne

Le chapitre 01 reconstruit propose FPS et 3P (`V` ou bouton d’en-tête), avec la vraie armure GHJU/LYLU chargée à la demande. La caméra d’épaule utilise les passages et collisions du chapitre ; les tirs partent du personnage. Le choix reste enregistré par le réglage de vue commun. Aucun fichier du chapitre retiré n’est réinstallé.

Sur un navigateur compatible WebXR, le chapitre 01 utilise le même gestionnaire de VR que les autres missions. Déplacement avec les contrôleurs, interaction, archives lisibles en 3D et objectif au casque. La préférence VR est conservée dans l’onglet lors des changements de chapitre. Le navigateur exige un nouveau geste après le chargement d’une nouvelle page : « Reprendre en VR » ouvre la session, « Continuer sur écran » retire cette préférence. Les comptes rendus en HTML apparaissent après la fermeture de la session, sans réinitialiser ce choix.
