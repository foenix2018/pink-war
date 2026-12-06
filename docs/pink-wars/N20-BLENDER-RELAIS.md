# Chapitre 20 — turbine du relais de secours

La turbine « story-2-0 » conserve le même emplacement, la même emprise
et les mêmes interactions voisines. Un modèle Blender remplace l’ancien
cylindre, sans modifier la pompe du secteur précédent ni le scénario.

Le modèle contient un châssis sur semelles, un carter moulé à nervures,
une prise d’air à aubes, des brides boulonnées, un flexible et une platine
de pression. Le GLB de jeu regroupe les pièces en cinq lots opaques PBR,
sans image. La source conserve des pièces individuellement éditables.

Reconstruction avec Blender 4.3 :
`blender -b -t 2 -P tools/build-m20-relay.py -- /tmp/pink-relay`.

Cette branche conserve la passe d’optimisation mobile du chapitre 20.
