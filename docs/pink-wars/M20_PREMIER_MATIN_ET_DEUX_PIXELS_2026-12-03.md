# La dernière veille · Le premier matin et les deux pixels
     
Le débrief du niveau 20 ouvre un épilogue distinct de la scène post-générique. Le parcours silencieux après le sacrifice, ses deux relais et sa sauvegarde ne sont pas modifiés. L’ancienne projection « Aube nouvelle » reste un élément de décor ; elle n’est plus présentée comme l’épilogue.
     
## Références avant construction
     
- Bible du projet : _Les Héritiers du Silence_, sections « Le premier matin » et « Les deux pixels ».
- [Terminal DEC au Centre for Computing History](https://www.computinghistory.org.uk/det/178/Digital-DEC-VT-101/) : courbure du verre, épaisseur du capot et clavier séparé, sans logo réel dans le jeu.
- [Archives photographiques informatiques du CERN](https://information-technology.web.cern.ch/about/cern-computing-history) : composition d’une ancienne salle de calculateurs, câblage et baies derrière le poste principal.
- Panorama de l’aube déjà intégré à Vesper, structures néo-futuristes et détails d’entretien sur les toits des quartiers. Le décor et les personnages sont rendus en 3D, pas projetés depuis une illustration.
     
## Mise en scène
     
Sur la tour de Vesper, GHJU et LYLU gardent leurs armures natives. Leurs compagnons et leur HUD sont absents ; les deux identifiants sont donnés en surimpression et les six répliques canoniques sont sous-titrées. La ville cumule volumes étagés, vues d’échafaudages, fenêtres, appareils civils et silhouettes en mouvement sur la terrasse voisine. Pas de doublage ajouté.
     
Le titre apparaît au noir après le recul final. La musique s’éteint avant l’ouverture du post-générique. Après plusieurs secondes de noir et deux bruits électriques, un terminal d’origine Blender (GLB d’environ 311 Ko, 6 matériaux regroupés) s’allume et affiche le curseur, les deux pixels et les lignes du scénario. Une caméra franchit la vitre derrière la porte, révèle le bras de reconstruction fictif et coupe sur une silhouette incomplète. Aucun choix n’identifie l’enfant. Les ambiances électriques réemploient les sons déjà crédités dans `dist/assets/sfx/CREDITS.md` ; aucune musique pendant le teaser.
     
Les deux scènes utilisent le moteur existant et se chargent après la sortie. Leur fermeture ramène au bilan et restitue la caméra. Le mode « mouvement réduit » adapte les travellings ; WebXR n’ouvre pas encore ces cinématiques.
     
Vérifications : 28 tests ciblés, chargement des deux scènes dans le moteur WebGPU logiciel, et chaîne depuis la fin de partie vers l’épilogue, le titre, le post-générique sans musique puis retour au bilan sur profil Chromium iPhone 14 Pro paysage. Les résultats d’émulation ne mesurent pas les performances sur iPhone, Mac M2 ou Quest physiques.

## Nouvelle passe d’immersion — terrasse de la tour

Le sol du toit de *Le premier matin* est repris à l’échelle : dalles
préfabriquées posées en quinconce, arêtes cassées, joints sombres, grain
minéral et six dalles dépareillées qui marquent de petites réparations.
Références : [relevé de terrasse et de parapet, New York LPC](https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20200519/405-Lexington-Avenue.pdf#page=19)
et [dalles préfabriquées de terrasse, New York LPC](https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20201020/175-Fifth-Avenue.pdf#page=76).
Les références ne sont pas importées comme textures. Le grain local est
généré une seule fois ; un seul maillage de 2 100 triangles remplace les
grandes plaques. La cote supérieure ne dépasse pas celle d’origine.
Le cadrage, les acteurs, les répliques et les transitions sont inchangés.
Comparatif réel en Chromium/WebGL profil compact, avec les deux acteurs,
le ciel et les figurants chargés.

### Garde-corps et ventilation

Les parapets existants portent désormais des couvertines segmentées à
retour métallique, des poteaux sur platines boulonnées, un remplissage
vertical et une reprise visible sur la main courante. Deux sorties d’air
remplacent les volumes d’origine : socles ancrés, grilles à lames et capots
débordants. Références de construction et d’intégration : [parapet existant,
New York LPC](https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20200519/405-Lexington-Avenue.pdf#page=19)
et [intégration de la ventilation en toiture, relevé de Boston](https://www.boston.gov/sites/default/files/file/2022/04/37newburystreetpresentation.pdf#page=10).
Pas de texture ou de source lumineuse ajoutée. Quatre appels de rendu
supplémentaires dans le plan de recul compact testé ; même composition
et mêmes répliques. Un second angle d’inspection montre la fixation et
le détail de la sortie d’air.

### Vesper dans le plan de recul

Trente et un immeubles des premières rangées ont désormais des vitrages
distincts au lieu d’un bandeau sombre par étage. Trois familles alternent :
trames de baies, ailettes verticales et balcons. Aux deux premières rangées,
les fenêtres suivent aussi les murs latéraux et les retraits inclinés des
tours. Les petits locaux techniques de toit prennent appui sur la dalle.
Palette chaude par endroits, sans ajouter de source de lumière ; les rues,
le ciel et le cadre de la scène restent en place.

Références : [trame de façade et panneaux préfabriqués, 520 Clinton Avenue
NYC LPC](https://www.nyc.gov/assets/lpc/downloads/pdf/presentation-materials/20180109/520-Clinton-Avenue.pdf#page=35)
et [trames verticales, relevé HABS de Saint Paul City Hall](https://tile.loc.gov/storage-services/master/pnp/habshaer/mn/mn0000/mn0070/data/mn0070data.pdf#page=6).
Panneaux de verre à deux triangles, regroupés par matériau, sans nouvelle
texture. Profil compact WebGL : 11 436 triangles et six appels de rendu
supplémentaires sur le même cadre final. Ce n’est pas une mesure de FPS
sur téléphone physique.

### Les deux pixels — poste du terminal

Le terminal et son clavier d’origine restent dans leur position et gardent
leur séquence. Le poste a maintenant une joue renforcée, des pieds calés,
trois tiroirs suspendus sur glissières et un chemin de câble fixé sous le
plateau. La fiche du terminal rejoint un passe-câble puis la goulotte,
au lieu de s’arrêter dans le vide. L’ancien câblage des baies reste distinct.
L’agencement est inspiré du terminal à clavier indépendant [DEC VT-101,
Centre for Computing History](https://www.computinghistory.org.uk/det/178/digital-dec-vt-101/)
et des [archives du centre informatique du CERN](https://information-technology.web.cern.ch/about/cern-computing-history),
sans import de modèle, d’image ou de marque.

La lumière, les sons, la chronologie, l’apparition des pixels et la suite
du post-générique ne changent pas. Comparaison WebGL à 8,9 secondes, plan
d’origine et angle de contrôle identique avant et après. Les ajouts
utilisent les matériaux et regroupements existants.

### Les deux pixels — couloir vitré et sas

Les anciens faisceaux en suspension sont remplacés par deux conduites par
paroi, sur colliers et reliées à des boîtiers de jonction. Les grilles basses
gardent leur place, au-dessus d’une plinthe ancrée. Les quatre luminaires
du passage sont maintenant fixés à la dalle. Le vitrage d’origine reçoit
un joint et un montage périphérique, et le seuil reste affleurant.
Référence de composition et de raccordement : [galerie technique de salle
propre d’Oak Ridge National Laboratory, fig. 9](https://info.ornl.gov/sites/publications/files/Pub50222.pdf#page=17).
Les formes sont recréées, pas importées du site réel.

Aucun volume ajouté dans le débattement des vantaux, ni dans l’axe du
travelling à hauteur de regard. Les sources, le délai d’allumage et la
chorégraphie restent inchangés. Comparaison WebGL à 38,2 secondes.

### Les deux pixels — salle de reconstruction

La couronne de la salle est désormais reprise par un support fixé au
plafond, avec platines et câbles rejoignant la paroi arrière. Deux armoires
de filtration ancrées au sol, leurs conduites et un établi latéral équipé
donnent une fonction à la pièce sans occuper la zone centrale. Référence
d’aménagement : [cellule d’assemblage du programme MMS, NASA](https://www.nasa.gov/wp-content/uploads/2017/11/spring15current.pdf#page=15),
sans éléments réels importés.

La lumière et le bras de la cinématique sont inchangés. Les deux
comparatifs sont capturés à 44 secondes, avant la révélation. Le moteur
confirme le noir et les pixels, le passage du sas, l’activation du faisceau
et la coupure finale sans visage révélé. Aucun nouveau matériau ou éclairage.
