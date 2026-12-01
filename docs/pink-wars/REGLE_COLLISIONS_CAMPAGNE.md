# Règle permanente — collision physique et combat, M01 à M20
- Un mur, une porte, un véhicule, un équipement ou un relief solide arrête les acteurs et les tirs sur sa géométrie physique. Aucun ennemi ne traverse un obstacle par navigation, déplacement, recul ou vol.
- La porte reste solide tant que son vantail se trouve dans le passage. Le déverrouillage d'un objectif ne supprime pas la collision. Les parties réellement libres redeviennent traversables; les ennemis attendent ou cherchent un passage existant. Les portes automatiques déjà ouvertes restent ouvertes si un acteur occupe le seuil.
- Le tir ne peut partir si le corps, le canon ou la cible est masqué par un solide. La trajectoire vérifie les impacts dans les deux sens.
- La collision d'un objet épouse les parties physiques du modèle, avec boîtes orientées, cylindres, volumes composés ou géométrie de précision. Aucun gros cube englobant les vides. Le rayon du personnage est une marge de déplacement, pas une extension de la géométrie ni du tir.
- Les volumes de navigation et de broad phase sont uniquement des outils de recherche et ne font pas office de collision des tirs.
## Premier lot
Moteur commun: intersection des panneaux orientés en 3D, volumes composés, dégagement arrondi des acteurs, contrôle des tirs après déplacement, attente à la porte. Portes industrielles M01, M02, M04, M05, M06 et M08 reliées aux positions animées. Ambulance M03: empreinte orientée au lieu d'un rectangle agrandi par la rotation.
Les panneaux chanfreinés et petits accessoires utilisent encore des volumes analytiques locaux. Les autres portes spécifiques et les anciennes enveloppes de décor des 20 chapitres doivent être auditées modèle par modèle avant certification de conformité. Tests unitaires et visite FPS/TPS/VR indispensables.

Deuxième lot : M09 et M10, vantaux coulissants reliés à leur translation réelle ; M20, portes de mission et linteaux reliés à leur état visible. Les barrières énergétiques spécifiques restent à vérifier séparément. Les petites pièces décoratives et les chanfreins ne sont pas certifiés au triangle près.
