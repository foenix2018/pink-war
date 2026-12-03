# M01 – Hall des Archives végétales / passe immersion 01

## Constat
Deux volumes lumineux masquaient le plafond plein et la toiture pleine. En FPS, le joueur voyait deux rectangles blancs, jamais du ciel. Depuis le hall, le panneau de la serre était au-dessus de l’ouverture ; la galerie n’avait pas de désignation à son propre seuil.

## Retouches
- Deux réservations de 3,18 m dans le plafond et la toiture. Les cinq bandes restantes sont calculées depuis la même emprise que les collisions de toiture. Verre, costières et traverses au-dessus du plafond ; plus de panneau émissif opaque dans les réservations.
- Les points de lumière existants et la poussière sont conservés sans agrandir le budget de lumières. Les matériaux et les ressources sont déjà embarqués.
- Séparation visuelle des deux branches à hauteur de joueur : plaque de la grande serre sur le jambage est, plaque de la galerie des herbiers à l’ouest. Soubassement posé contre le mur plein des Archives, hors des ouvertures.
- Pas de déplacement d’objectif, d’accès ou de sauvegarde. Aucun nouveau collider dans l’espace de marche.

## Vérification
- Plan géométrique : aire du toit et des réservations, couverture sans recouvrement, hauteur du verre, navigation et interactions de l’extension vérifiées en régression.
- Captures FPS WebGL2 appariées, même caméra et heure dans les deux versions. La transmission temporaire est masquée dans les deux séries pour dégager les repères.
- Validation visuelle native WebGPU par rendu logiciel ; pas de benchmark sur un iPhone physique.
- Cette étape couvre le hall et ses deux seuils. Elle ne constitue pas un feu vert AAA du chapitre.
