# Niveau 19 bis · Citadelle d’ORDRE

Entrée autonome : `dist/niveau19bis.html`. Depuis le dépôt : `npm start`, puis ouvrir `/niveau19bis.html`. Le 19 de la campagne, son menu, les checkpoints de campagne et le N20 ne sont pas modifiés. Le seul état écrit par ce niveau est sa validation locale de reconnaissance (`pink-wars-m19bis-recon-v1`).

## Zone 01 jouable · Découverte
Construit depuis le premier concept, sans reprendre les secteurs ou le terrain du N19. Au départ, le joueur est placé à flanc de ruines ; le viaduc déchiré encadre à gauche, des blocs fracturés et une épave bordent le chemin, et la forteresse domine le fond du vallon. Les ailes échelonnées et les sept masses de la citadelle sont des volumes 3D. Le ciel de tempête et la lumière rose se concentrent derrière l’axe central. Deux cheminements terrestres descendent sur un relief commun et rejoignent la console de reconnaissance. Les textures de surface proviennent des jeux Poly Haven CC0 déjà présents (voir `dist/m15-scan-materials.js` et leurs licences dans le dépôt).

Contrôles existants de marche : clavier AZERTY/QWERTY, souris glissée, manette et navigation tactile. Saut et accroupissement. La console se déclenche avec F ou le bouton d’action. Le profil de rendu suit la politique WebGPU/WebGL du projet. Les preuves de ce lot sont en WebGL mobile émulé, pas sur appareil physique.

## Suite
La frontière de ce lot est la console à la fin de la zone 01. Les zones 02–10 ne sont pas encore construites. Le tracé, les rencontres, l’ascension, la salle des sentinelles et le visage original d’ORDRE seront intégrés dans le 19 bis, et non recopiés dans la campagne. Pas de validation artistique globale, de modes combat/TPS/XR ou de déploiement Vercel à ce stade.

### Raccord du ciel et du dernier seuil

Le ciel est un décor sphérique continu, partagé avec le dernier seuil. La
texture procédurale boucle en azimut ; les strates sombres et les lueurs
restent distinctes, sans plaque verticale au-dessus du viaduc. Référence
d'observation (aucune image importée) : [NOAA, *Weather Spotter’s Field Guide*,
« Shelf Cloud »](https://repository.library.noaa.gov/view/noaa/26824/noaa_26824_DS1.pdf#page=23).
La tempête magenta et ses arcs d'origine restent en place, ainsi que le
brouillard du terrain. Le ciel ne participe ni à la profondeur écrite ni
aux collisions. Un seul objet à 960 triangles, sans lumière supplémentaire.

### Sols de l’approche et lisières

La rampe basse reste en enrobé, avec un accotement de gravier. La levée
du viaduc, ancien passage de service, est désormais visuellement en grave
compactée. Les transitions suivent les deux tracés plutôt que les diagonales du
maillage. Les triangles découpés restent strictement sur les plans du terrain
existant : pas de deuxième surface ni de marche ajoutée, mêmes hauteurs et
mêmes collisions. Le relief des gravillons réutilise le matériau de tranchée.
[Pieds de talus et zones d’accumulation, FHWA, fig. 5.4](https://highways.fhwa.dot.gov/sites/fhwa.dot.gov/files/FHWA-SA-93-057.pdf#page=47)
a servi de référence visuelle pour la bande minérale au pied des rochers.

### Sas de reconnaissance / raccord à la première ligne

L’ancien portique a été remplacé par deux jambages fondés, une traverse
protectrice nervurée, des boîtiers alimentés et une console en retrait.
Le passage reste ouvert ; les voyants passent de l’ambre au bleu à la
confirmation de la reconnaissance, à partir de l’état existant de la mission.
Les deux nouveaux jambages sont solides ; l’axe accessible et le
déclenchement n’ont pas bougé. Référence d’architecture (non importée) :
[entrées de galerie et locaux techniques, Owyhee Dam, HAER OR-17,
vues 21–24](https://tile.loc.gov/storage-services/master/pnp/habshaer/or/or0200/or0200/data/or0200cap.pdf#page=3).
L’assemblage réutilise les matériaux déjà chargés par le niveau.

Le portail ferroviaire de la zone 03 est maintenant placé à la construction du
décor, comme au premier rafraîchissement de la campagne. Cela évite de voir
ses vantaux à l’origine du monde dans les outils qui inspectent la scène
avant de faire avancer la simulation.
