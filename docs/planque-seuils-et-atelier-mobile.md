# AEGIS — cloisons et atelier mobile

La barre noire devant la Salle des tenues ne faisait pas partie de la porte
coulissante. Elle appartenait à l’ancien parapet Blender en acier, toujours
dessiné après suppression de sa collision lors de la redistribution V3.
Même défaut à d’autres seuils. Les deux anciens présentoirs rectangulaires
recouvraient en outre les capsules actuelles.

- Les parois et leurs ouvertures V3 font désormais foi. L’ancien parapet,
  ses bordures, les plaques dupliquées et les pièces de présentoir
  obsolètes sont retirés. Vérification des douze portes sur le maillage
  réel avec des rayons des deux côtés.
- Les jonctions des cloisons de bain restent solides sans empiéter sur le
  plan des ouvertures. Les corps de collision des capsules sont ronds et
  leurs réservoirs séparés ; la navigation utilise ces mêmes empreintes.
- En profil mobile, économique Mac ou de secours, l’atelier donne accès à
  ses pièces, réparations, améliorations et à la forge sans lancer un
  second contexte WebGL. **Les silhouettes des tenues, casques et
  équipements y sont dessinées sur un canevas 2D**
  (`workshop-terminal-flat.js`, mêmes silhouettes capturées, même caméra
  et mêmes repères que la vue 3D, une seule tenue en mémoire à la fois
  plus la précédente ; arêtes réduites pendant le geste, remplissage et
  tracé complet au repos). Les armes gardent le carrousel photo. Avant
  décembre 2026, ce profil n’affichait aucune silhouette. Les coûts,
  effets et sauvegardes sont inchangés. Sur les autres profils, la vue
  3D peut retomber sur le catalogue si l’aperçu ne s’initialise pas.
- Les douze silhouettes capturées (`assets/terminal/`) ont été refaites
  après les nouvelles armures, casques et écharpe ; à refaire avec
  `tools/bake-terminal-silhouettes.mjs` chaque fois qu’une tenue change.
