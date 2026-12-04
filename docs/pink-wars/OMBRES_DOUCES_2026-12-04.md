# Ombres douces

Le réglage de confort est commun au menu d’accueil, aux réglages de pause, à la
Planque et au stand (même appareil). Il n’altère ni les lumières, ni les
textures, ni la géométrie de collision. Les ombres calculées et les passes de
contact suivies par le moteur obéissent à ce réglage ; les détails sombres
peints dans les textures d’origine restent visibles.

## Projections à faible coût

- **N11, La Traversée.** Silhouettes des façades, postes de guet et objets
  statiques sélectionnés, dans la direction du soleil de la scène, découpées
  aux six dalles réceptrices. Les rampes, l’eau et le vide n’utilisent pas ces
  projections.
- **Stand AEGIS.** Pénombres des séparations et tablettes des travées, orientées
  d’après le projecteur de plafond le plus proche. Cette projection remplace
  les cartes d’ombres du stand quand le profil de rendu les coupe. Elle ne
  rallume pas ces quatre cartes en profil mobile.
- **Planque.** Ombres du mobilier existantes contrôlées par le réglage ;
  l’ombre solaire calculée reste soumise au profil de rendu.

Les projections sont une texture statique par récepteur occupé, sans nouvelle
lumière, passe d’ombre ou mise à jour par image. L’intensité des ombres
calculées a aussi été réduite, sans changer l’intensité des sources.
