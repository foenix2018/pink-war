# Chapitre 14 · Distribution optique

Référence visuelle : [armoire de distribution optique réellement installée en France](https://commons.wikimedia.org/wiki/File:Optical_fiber_distribution_cabinet_in_France.jpg).
La référence renseigne la hiérarchie des cassettes et les réserves de longueurs,
pas une texture à coller. Les formes sont recréées dans Blender, sans photo ni
marque reprise.

Au fond du local, A/B/C comportent leurs tiroirs, connecteurs, boucles de
réserve et descentes depuis un chemin suspendu. Un plan de travail latéral
accueille le câble de rechange. Les petites étiquettes indiquent quel canal
a déjà été isolé par les commandes existantes ; ce ne sont pas des interrupteurs.
L'accès et l'allée centrale sont préservés dans les deux sens.

Le profil compact conserve les trois baies, les meubles et les liaisons
principales. Il réduit uniquement les détails des petites boucles et cordons,
sans télécharger le modèle normal en plus.

Reconstruction avec `blender -b -P tools/blender/m14_fibre_distribution.py`
et `blender -b -P tools/blender/m14_fibre_distribution.py -- --compact`.
Tests : `node --test tests/m14-fibre-room.test.mjs tests/m14-network-control.test.mjs tests/m14-revue.test.mjs`.
