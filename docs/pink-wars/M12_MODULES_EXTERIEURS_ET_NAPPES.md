# Chapitre 12 · Modules du versant et brume, seconde passe

Les six modules hors des terrasses jouables sont désormais posés sur des dalles et quatre fondations chacun. Les hauteurs des assises sont échantillonnées sur les véritables versants du niveau, sur les versions normale et compacte ; certains coins étaient auparavant à presque neuf mètres de la roche. Les toits en métal ont trois profils, des couvre-joints et des descentes d’eau. Les façades et accès de maintenance restent cohérents avec ceux du refuge, sans ajouter de zone jouable.

Les rideaux de brume verticaux ont été retirés. Trois nappes basses avec des densités irrégulières et une dérive lente restent dans le fond de vallée. La couleur des crêtes rejoint celle de la brume vers leur base ; le lac ne se termine pas à une bordure visible depuis la zone jouable. Aucun filtre plein écran, aucune lumière supplémentaire ou texture à télécharger. Géométrie des nappes : 2 448 triangles en qualité normale et 1 512 en compacte.

Fondations et toits modélisés dans Blender : 4 896 triangles en quatre lots, 65 247 octets compressés. Les murs des modules : 4 956 triangles en qualité normale et 3 732 en compacte. Repli visuel ancré si l’asset ne charge pas. Aucune collision, sauvegarde ou interaction nouvelle. Vérifications : 158 tests ciblés ; comparatifs WebGL au même point de vue et profil compact testé. Pas de mesure sur appareil physique.

Reconstruction : `blender -b -t 4 --python-exit-code 1 --python tools/blender/m12_outpost_foundations.py`.
