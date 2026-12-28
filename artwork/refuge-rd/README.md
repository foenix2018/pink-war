# AEGIS • Annexe Est — Secteur 02

La première extension du refuge rejoint **une seconde grotte distincte**, sans changement de page. Depuis la cour au rez-de-chaussée, la travée est est alignée sur la surface sociale (-4,60 m dans le repère du jeu). Le porche métallique traverse les épaisseurs de roche existantes ; un tablier d'acier de 20 m enjambe ensuite la faille et aboutit au nouveau palier. Le volume au-delà fait 30 × 28 m. Le bâtiment R&D autonome est implanté intégralement sur le côté gauche quand on arrive par la passerelle ; son entrée centrale vitrée donne sur l'allée, libre jusqu'au fond. La moitié opposée, le fond et l'allée restent disponibles pour les prochaines constructions.

## Sas Z1 / Z2

Deux portails métalliques coulissants sont modélisés dans le porche. Les quatre commandes physiques sont accessibles près du seuil, à l’aller comme au retour, via ACTION ou R1. Un vantail fermé bloque la traversée. Une porte ne s’ouvre que quand l’autre est fermée ; la fermeture reste en attente si le joueur occupe la zone du seuil. Les voyants rouges/ambre/verts indiquent l’état. Le déplacement assisté ne peut pas ouvrir les portes sans action explicite.

## Atelier

Le laboratoire est fermé par des parois, une couverture et des fenêtres avec des profils métalliques ; les vantaux de sa porte sont représentés ouverts. Trois cuves fictives de nanoassemblage sont raccordées à la nourrice. Une nouvelle paillasse de microanalyse présente microscope, bocaux de nanites rose/bleu et écran. Deux cellules vitrées autonomes IMPACTS et THERMIQUE exposent trois véritables tenues officielles, figées en position d'inspection sur leurs supports. Elles reprennent le modèle exact utilisé par le personnage, y compris les gants et casques, sans mannequin générique. Les tenues présentées et les états de recherche sont calculés sur l'avancée de la campagne, indépendamment de ce que porte le héros : niveaux 1–4 (1/2/3), 5–8 (2/3/4), 9–11 (3/4/5), et à partir de 12 (4/5/6). Un prototype validé sur le plan technique n'est pas nécessairement débloqué par le joueur. Les éclairages bleu/ambre et les affichages restent des simulations fictives. Ce ne sont que des décors sci-fi, pas des dispositifs réels d'essai. Deux chercheurs résident sur place. Les équipements d'essai ne sont pas un vestiaire et les deux consultations ne distribuent ni tenue ni arme. Les passages et le retour ne changent ni la préparation de mission, ni le HUD officiel, ni l'histoire.

## Source et régénération locale

* `AEGIS_RD.blend` est le master auteur. Échelle 1 m ; huit collections géométriques, dont des collections séparées pour les cellules et vantaux, une collection de caméras/lumières pour les rendus. Les cartes originales de roche et béton sont empaquetées, sans téléchargements. Les trois supports d'armures sont vides dans le fichier maître de décor : les modèles officiels de la campagne sont instanciés à proximité, sans dupliquer les assets de personnages dans cet export. Le fichier d’inspection/documentation (si fourni) comporte une capture figée de la vraie tenue.
* `blender -b -P artwork/refuge-rd/build.py` reproduit le master et `dist/assets/aegis-rd/aile-rd.glb.gz`. Ajouter `-- --preview` pour produire six vues du modèle ; `-- --entry` pour les deux vues extérieures. Le dossier `rd-media` adjacent au dépôt reçoit le GLB brut et les images.
* `cut-baked-entrance.mjs` produit les versions traversables des deux décors existants. La cour et la grotte d'origine restent disponibles en secours. Aucun matériau du reste du refuge n'est remplacé.
* Le jeu instancie les scientifiques à partir de ses habitants existants. Ils ne sont pas doublés dans le fichier de décor.
* L'origine locale de la passerelle dans le jeu est (26,70 ; -4,60 ; 32,75), rotation +90° autour de Y. L'avant (+Z du GLB) conduit à l'est.
* Pas de publication ni de changement de branche principale.
