# Niveau 1 · Éclairage de Vesper

La passe couvre la Caserne 07, le quartier d'origine et les Archives végétales.
Elle ne change ni les objectifs, ni les collisions, ni les sauvegardes.

- **Caserne 07** : balisage de secours du couloir, poste de travail ambré pour la
  radio de la salle de veille, acier plus froid autour du groupe et des
  vestiaires. Les plafonniers principaux suivent toujours l'alimentation du
  groupe ; la signalisation et une partie du hangar restent sur batterie.
- **Vesper** : tungstène dans l'atelier des réparateurs et le commerce ; blanc
  clinique différencié pour le triage et le laboratoire. Des appliques
  matérielles ponctuent le convoi, le seuil de l'atelier, la rue et le relais
  A3. Le ciel et les projecteurs existants restent pilotés par l'heure.
- **Archives** : lumière du ciel dans le hall, tons plus chauds au bivouac et
  dans les herbiers, froid technique dans le local des copies. Les lampes de la
  serre sont portées par la structure de la verrière. Le monte-charge garde
  son circuit lié au déverrouillage.
- **Budget** : pas de nouvelle lumière dynamique dans le pool, de passe plein
  écran, de carte d'ombre dynamique ou de texture réseau supplémentaire. Les appuis
  statiques Caserne/Archives utilisent deux cartes de contact de 512², dessinées
  depuis les empreintes des éléments fixes. Elles suivent les réglages global et
  local des ombres et ignorent les feuilles des portes. Les quatre lentilles extérieures partagent
  un lot instancié. La pluie et les projecteurs de siège ne traversent plus
  les zones couvertes de la Caserne dont le plafond est seulement visuel. Les
  couleurs des luminaires ne sont réenvoyées que quand leur intensité change.

## Contrôle
```sh
node --test --test-concurrency=4 tests/m01-*.test.mjs tests/industrial-hardware.test.mjs
```

Le test historique de l’exposition au crépuscule attend toujours 1,08 contre
0,99 dans la base inchangée. Les tests de la passe vérifient la couverture des
pièces, le retour à l’ambiance extérieure au-dessus des toits et l’absence de
sélection de lampes de la pièce voisine. Les mesures d'un rendu logiciel ne
constituent pas une mesure de fréquence d'images sur iPhone.
