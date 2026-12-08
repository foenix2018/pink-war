# Niveau 1 · Densité des Archives végétales

Référence avant : `874a7105c106bdb0f918061ebafacf6a9d9ed0a6`.

## Local des copies

Onze baies contre trois : sept positions en fond de salle, deux paires latérales orientées face à l'allée centrale. Chaque baie figure sur le plan de collision, avec une emprise tournée conforme au GLB. Le chemin de câbles au-dessus des baies est fixé au plafond, hors du volume jouable. La seconde réglette éclaire l'entrée ; les deux sources sont gérées par le budget local déjà présent.

Le modèle de 14 241 octets est réutilisé : aucun téléchargement supplémentaire pour les huit baies. Toujours quatre maillages instanciés pour toutes les baies, 10 648 triangles au total : +7 744 triangles au niveau du mobilier par rapport aux trois baies.

## Salle des registres

Quatre rayonnages doubles au lieu de trois. Châssis, galets, dossiers et manivelles remodélisés dans Blender ; rails visibles à fleur de sol, poignées vers l'allée. Au plus étroit, 2,40 m entre les châssis. Le mobilier reste fixe en jeu : aucune interaction fictive ajoutée. Le terminal, le message VEILLE‑4 et l'accès restent en place.

Un seul nouveau fichier de 24 736 octets, demandé à 14 m. Trois maillages instanciés, 7 568 triangles pour les quatre rayonnages. Les anciens modèles restent visibles si l'export ne peut pas être chargé.

## Reconstruction

`blender -b -t 2 -P tools/build-m01-archives-registres.py -- /tmp/archives-registres.blend`

Le fichier Blender éditable est généré séparément de l'asset compressé.

## Vérification

Sur Chromium WebGL, profil iPhone émulé, le trajet depuis la galerie passe sans saut dans le local des copies, à travers la porte de la salle des registres, puis dans l'allée entre les deux rayonnages les plus proches. Le journal du bivouac, la restauration de VEILLE‑4, l'étape de départ et la relecture du message ont aussi été exécutés. Aucun FPS sur iPhone physique n'est revendiqué.
