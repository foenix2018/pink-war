# Chapitre 20 — passe Blender par secteur

Sur la branche qui contient déjà le budget mobile et la turbine, 20 équipements
de décor ont été remplacés par 14 modèles Blender, réutilisés là où les
équipements sont censés appartenir à la même famille. Les emprises, les
colliders, la signalétique narrative et les scripts de mission sont conservés.

| Secteur | Modèles Blender intégrés |
| --- | --- |
| Dernier refuge | Bureau tactique, lit de camp, radio |
| Galerie de séparation | Touret, pompe de retour, armoire |
| Relais de secours | Turbine (passe précédente), accumulateurs, archives |
| Chambre PINK | Console mémorielle |
| Corridor des mémoires | Armoire d’archives, affichage, banc |
| Salle de veille | Mémorial, banc, bureau |
| Dernière ligne | Barricade, touret |
| Point de séparation | Coffret de distribution |
| Aube nouvelle | Établi, accumulateurs |

Choix de conservation : les quatre ensembles vitrés PINK/séparation, l’épave
sculptée et le bras déjà en place restent en l’état dans cette passe.
La géométrie des plateaux, murs, toits, garde-corps et portes conserve ses lots
instanciés, ses textures et ses collisions. Le noyau Blender existant,
la mécanique du bras de reconstruction, le film et l’adieu ne
sont pas remplacés.

Un seul matériau PBR par équipement, couleur de sommet, pas d’images ou d’UV.
Les 14 fichiers compressés totalisent moins de 150 Ko et sont téléchargés
progressivement à moins de 76 m de la caméra, avec une file d’un chargement.
La caméra drone peut charger les mêmes équipements. Les tests vérifient que
les géométries restent à l’intérieur des volumes d’origine.

Source : `tools/build-m20-workshop.py` (Blender 4.3).
`blender -b -t 2 -P tools/build-m20-workshop.py -- /tmp/pink-ateliers`
génère un fichier Blender éditable et un GLB par famille. Les GLB du jeu sont
ensuite compressés avec `gzip -n -9`.
