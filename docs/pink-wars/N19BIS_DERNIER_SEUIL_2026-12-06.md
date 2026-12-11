# Pink Wars 19 bis · 10 — Le Dernier seuil

Première passe jouable de l'extérieur, guidée par la dixième image unique :
pont d'environ 95 m et gouffre, pylônes massifs, réseaux énergétiques en
contrebas, citadelle à contreforts et portail monumental. Le pont prolonge
le plancher de l'atelier sans rupture de hauteur. Les sols et façades ont
des UV métriques et reprennent les cartes de béton et d'acier du 19 bis.
Les éclairages sont localisés sur les dispositifs qui les produisent ;
les conduites, passerelles basses et terrasses en contrebas sont du décor.

Le pupitre de la herse libère son moteur. Le collisionneur se lève avec
la pièce visible ; la barrière magenta décroît. Le dernier poste enregistre
sur la sauvegarde indépendante. Le seuil ne lance ni ne modifie les niveaux
19 et 20 de la campagne. Les salles intérieures (combat et visage d'ORDRE)
ne sont pas encore raccordées à ce jalon. Le visage à réemployer est
`createOrdreProjection` avec `m19-ordre-optical.webp` du niveau canonique,
pas un nouveau modèle. Ne pas déplacer ni anticiper le sacrifice du 20.

Contrôle ciblé : sortie d'atelier, traversée sans saut, garde-corps,
ouverture sous simulation du collisionneur, reprise du passage. Les
rendus hors appareils physiques ne constituent pas une mesure de FPS.

### Premières travées du pont
Les sept premières travées ont un tablier partitionné en asphalte et bandes d'entretien métalliques, des joints fins, des grilles, des entretoises et des rails ancrés. Les deux premières piles portent quatre appareils d'appui modélisés dans Blender (un GLB compressé, deux lots d'instances), avec platines et traverses. Référence : [garde-corps, entretoises et dessous du Waddell « A » Truss Bridge, relevé HAER MO-8](https://tile.loc.gov/storage-services/master/pnp/habshaer/mo/mo0100/mo0162/data/mo0162cap.pdf#page=1), sans réutilisation des photos. Collisions, garde-corps physiques, durée des objectifs et tempête inchangés.
- **Vers le poste :** même continuité d'asphalte et d'acier jusqu'au poste. Chemins d'alimentation fixés à l'extérieur des rails, trappes près de la zone de maintenance, balises ambrées à l'approche du poste, appuis instanciés sur les quatre piles. Modélisation simplifiée des petites fixations en profil compact, sans changer l'axe du passage. Référence de structure : [tablier et appareils d'appui du Fink Through-Truss Bridge, relevé HAER NJ-18](https://tile.loc.gov/storage-services/master/pnp/habshaer/nj/nj0100/nj0143/data/nj0143data.pdf#page=9), sans textures reprises.
- **Dernier accès :** pupitre incliné sur un support câblé, repères asservis à la position réelle du vantail, deux glissières et traverse haute jusqu'au bout de la course, joint affleurant au raccord du Hall. La lueur résiduelle s'atténue quand le passage est physiquement libre. Pas de changement de collision, d'objectif, de durée d'ouverture ni de tempête. Référence : [guides et portes verticales d'Emsworth, HAER PA-637-A](https://tile.loc.gov/storage-services/master/pnp/habshaer/pa/pa4100/pa4184/data/pa4184data.pdf#page=10).
