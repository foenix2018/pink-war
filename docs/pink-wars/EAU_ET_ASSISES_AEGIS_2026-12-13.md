# AEGIS : eau, sols et assises du quartier nord

- **Niveau 12.** Le quadrillage apparent du lac venait principalement des deux
  ondulations croisées qui modulaient la couleur sur toute la surface. Le profil
  `reservoir` en fait une nappe continue : spectre à direction dominante,
  crêtes déformées par des paquets de vent, éclats dépendant de l’angle, et
  filtrage des fréquences à distance. Le chemin WebGL et le chemin TSL appliquent
  les mêmes familles d’ondes. La couleur est modulée lentement à l’échelle du
  lac, séparément des reflets. Le niveau d’eau et la logique de parcours ne bougent pas.
- **Sols solides.** Le béton des zones civiles et le tarmac de la route ont
  des matériaux distincts, un grain fin et une patine calculée en mètres. Les
  joints imprimés en damier ne sont plus utilisés sur ces zones. Les vraies
  grilles de drainage et les surfaces métalliques restent identifiables.
- **Quartier nord du niveau 12.** Les 18 immeubles de fond et la tour d’ORDRE
  avaient des bases vers 17 m sans géométrie porteuse. Ils sont maintenant
  disposés sur une rue continue, sur des soubassements individualisés et un
  relief rocheux qui descend sous la retenue. La nouvelle géométrie est hors
  du parcours et ne donne aucun nouvel accès jouable.
- **Niveau 16.** Le bassin reprend le même profil. La rive dépasse le niveau
  d’eau tout autour même après l’interpolation sur la grille terrain/collision.
  Sur le tunnel et l’aire AEGIS, un revêtement continu et des reprises locales
  remplacent les trames régulières ; la signalisation de la piste, les
  caniveaux, les petites flaques et la topologie de la jonction restent en place.

Vérifications : rayons aux 76 coins d’emprise des bâtiments, appuis et budget
de la dalle rocheuse dans les deux profils, confinement du bassin, tests de
circulation entre le tunnel et l’héliport, comparaisons dans le moteur WebGL 2.
Pas d’essai sur iPhone, Mac ou Quest physiques. Pas de publication.
