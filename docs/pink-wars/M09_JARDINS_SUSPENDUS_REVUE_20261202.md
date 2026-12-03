# M09 : Les Jardins suspendus

## Intervention
- Les dix terrasses et leurs escaliers gardent le modèle Blender et les altitudes d'origine. Six traitements suivent la fonction de chaque lieu : béton des accès, antidérapant des serres, acier des passerelles et du nœud ORDRE, carreaux de la terrasse et des jardins, béton humide du dôme et asphalte de la plateforme AEGIS.
- Les nouvelles matières réaffectent les triangles existants, sans inverser leur orientation, dupliquer les sommets, modifier les UV, déplacer un bord ou ajouter de collision. Les petites faces latérales et les contremarches gardent leur matière d'origine.
- Les pas tiennent compte de la passerelle ou de la terrasse sur laquelle le personnage se trouve effectivement. Le temps écoulé n'élargit plus la détection des surfaces dans le vide. Le tracé conserve les dix liaisons, le mécanisme du sas et les garde-corps. Les repères d'objectif restent des dispositifs physiques, avec les seules limites utiles de la plateforme d'évacuation.
- Le menu de pause affiche maintenant le chapitre 09, au lieu du titre du Convoi (chapitre 03).
- Albédos, rugosités et relief adaptés au mode de rendu, scans locaux CC0 : Concrete Floor, Metal Plate, Anti Skid Tiles, Worn Tile Floor et Asphalt 03 de Poly Haven, référencés dans les manifestes d'actifs.

## Vérifications
- 24 tests ciblés passés, dont chaque escalier et chaque passerelle dans le moteur à 15 et 60 pas par seconde, les neuf objectifs, les points de contrôle, les matériaux sur les deux géométries Blender et le périmètre de déplacement.
- Sur profil iPhone 14 Pro émulé en WebGL : gestes, saut, pause et reprise au palier, dix liaisons réellement parcourues avec 67 points par liaison, neuf objectifs et évacuation finale. Les épreuves d'interaction utilisent l'état de mission réel ; aucun test sur une manette ou un appareil physique.
- Scène isolée du dôme rendue en WebGPU logiciel ; six familles appliquées. Sept comparaisons de la version jouable, cadrage et éclairage constants.
- Aucun appareil physique n'a été instrumenté. Un essai émulé ou WebGPU logiciel ne qualifie pas Safari sur iPhone ni le casque Quest.
