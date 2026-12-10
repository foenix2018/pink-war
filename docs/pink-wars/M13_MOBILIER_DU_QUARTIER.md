# Chapitre 13 · Mobilier du quartier civil

Première passe au niveau du piéton : six jardinières de béton avec terre visible, ouvertures de drainage et végétation en feuilles séparées ; trois bancs avec lattes, châssis et platines ; deux corbeilles de rue. Le sol de la place sépare ses joints physiques de la granulation et de la rugosité de la dalle, texturées à l’échelle. Pas de source de lumière supplémentaire ni de modification des boutiques, de la file civile, du parcours et des collisions.

Le mobilier est un lot Blender de 3 532 triangles en six matériaux (78 554 octets compressés), avec trois petites cartes de surface calculées localement. Un repli simple maintient les emplacements si le modèle ne charge pas. Captures vérifiées dans le moteur WebGL au même point de vue et profil compact testé ; pas de mesures sur iPhone ou Mac.

Reconstruction : `blender -b -t 4 --python-exit-code 1 --python tools/blender/m13_civic_street.py`.
