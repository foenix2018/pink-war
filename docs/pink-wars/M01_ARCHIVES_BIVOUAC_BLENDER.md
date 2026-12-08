# Niveau 1 · Bureau du conservateur et bivouac des Archives

Référence avant : `4baeada4759153823544518e13ab7cc6b13e6d92`, y compris le hall des Archives. Ce lot ne modifie ni les murs et portes, ni les volumes de collision et les commandes de mission.

- Bureau (3,20 × 1,20 m) : plateau en noyer, pieds inclinés, panneaux, tiroirs et poignées ; hauteur conservée pour la carte, les papiers et la lanterne.
- Rayonnages (10,00 × 0,70 m) : cinq baies à montants et sabots métalliques, tablettes, cartons à rabats et reliures séparées. Des espaces restent libres entre les groupes.
- Poêle (0,60 × 0,60 m d'emprise) : corps de chauffe émaillé, pieds évasés, conduit court et trappe à charnières. Éteint, sans ajouter un feu à un bivouac abandonné.
- L'éclairage chaud est recentré sur la lanterne existante, à hauteur du plateau, et utilise le même budget de lumières que le reste du niveau. Ombres de contact sous les pieds et le poêle, liées à l'option d'ombres existante, sans passe supplémentaire.
- Un seul GLB compressé (30 769 octets, 2 296 triangles, neuf maillages) est demandé à 16 m du mobilier. Le décor d'origine reste en place si la ressource ne peut pas être ouverte. Les trois objets basculent ensemble.
- Le métal utilise le canal de normales et de rugosité existant hors profil bas. Pas de nouvelles textures réseau. Géométries originales créées pour Pink Wars.

## Reconstruction

`blender -b -t 2 -P tools/build-m01-archives-bivouac.py -- /tmp/archives-bivouac.blend`

Le fichier Blender contient des pièces éditables séparées par objet. Le script régénère aussi l'export du jeu.

## Vérification

Sur Chromium, avec le profil de performance mobile et le moteur WebGL, le lot remplace 7 144 triangles et 19 maillages par 2 296 triangles et neuf maillages. Ce sont les budgets des objets remplacés, pas des mesures de FPS sur iPhone physique.

Le test de jeu part de la galerie, franchit la porte du bureau sans saut puis examine le bivouac. Le journal s'ouvre et le scénario passe à `x-copie`. Ne pas confondre cette validation de secteur avec la revue complète du chapitre.
