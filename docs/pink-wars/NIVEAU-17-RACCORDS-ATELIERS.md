# Niveau 17 — Raccords vers les Ateliers

Les bandes de trottoir transversales coupaient la chaussée aux seuils
Épars → Ateliers et Ateliers → Place AEGIS. À la bifurcation, une bordure et
son mortier passaient même devant la rue. Les raccords suivent maintenant le
même plan de pavage et ne recouvrent plus les ouvertures ; les trottoirs
restent le long des bâtiments. Aucun changement de hauteur ni de collision.

Les deux cartes lisent les mêmes coordonnées métriques à leur jonction. Les
pavés varient en largeur, en relief, en joints et en usure ; aucun motif
n’est bouclé. Le granite se ternit par endroits lorsque le sol est humide,
sans plaques bleues répétées dans les Ateliers. Le soleil, ses ombres, les
éclairages, les devantures conservées, les meubles, les objectifs et
l’église ne sont pas modifiés par cette passe.

## Contrôle à chaque retouche

- Vérifier l’existant à hauteur de joueur avant modification et chercher la
  cause : texture, géométrie, collision ou lumière.
- Changer seulement ce qui gêne ou sonne faux. Vérifier les contacts,
  alignements, superpositions et raccords de sol, mur ou plafond.
- Vérifier les matériaux de près, de loin et en profil compact ; aucune
  répétition de motif perceptible. Respecter l’usage des matériaux et la
  direction unique du soleil.
- Rejouer les passages, escaliers, échelles et objectifs concernés ; garder
  le parcours du joueur et les ouvertures dégagés. Ne pas ajouter de
  pancartes ou d’objets hors contexte pour combler un espace.
- Montrer le résultat après une passe complète, uniquement en captures du
  jeu local. Pas de publication ni de passage au niveau suivant sans accord.

Pour recréer les textures : `python tools/pink-wars/build_m17_street_surfaces.py`.
Pour les trois modèles et leurs manifestes :
`for i in 1 2 3; do blender -b --threads 2 --python-exit-code 1 -P art/m17/build.py -- "$i" /tmp/m17-raccord-blender; done`.
