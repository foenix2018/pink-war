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

## Couverture partagée des vingt chapitres

La seconde passe relie les vingt entrées jouables, la Planque, le stand,
l’arène et le prototype jouable de la forêt au même réglage. Le prologue
illustré et les peintures de fond ne sont pas un décor 3D éclairable.

- Objets et bâtiments : pénombres légères des volumes de décor proches, du
  pied des façades et du mobilier, orientées selon le soleil ou la source
  locale principale. Le système combine les volumes physiques et un
  repérage de certains éléments décoratifs opaques. Le sol porteur est
  échantillonné dans le moteur, y compris les pentes et les niveaux superposés.
- Personnages et mobiles : ombres de contact du joueur (FPS et 3P), ennemis,
  alliés, habitants et civils identifiés, sphères/robots proches du sol et
  cibles mobiles. Les ombres ne persistent pas sous les objets trop hauts,
  au-dessus du vide ou sous des effets transparents.
- Profil léger : deux lots d’instances au maximum, sans nouvelle carte
  d’ombres. Les volumes fixes ne se recalculent qu’à un changement de zone,
  de géométrie ou de préférence (avec une reprise après le chargement).
  Les cartes d’ombres haute qualité existantes restent disponibles selon le
  profil ; le bouton partagé écourte les deux chemins de rendu.

Il ne s’agit pas d’un éclairage ray tracing ni d’une retouche de chaque
maillage Blender ; le traitement est appliqué systématiquement en jeu aux
catégories éligibles, avec priorité à la stabilité mobile.
