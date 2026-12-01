# Audit de campagne — 20 chapitres
Base examinée : 6b156b1cb7226bf7496341e8a568765f04a90a32 (PR 64). Revue statique des 22 fichiers de layout M01–M20, des portes animées et des familles d'objets réutilisées. Ce document n'est pas une certification par parcours en jeu.
| Niveau | Constat et traitement | Reste à vérifier |
|---|---|---|
| 1 | Quartier et extensions en volumes rectangulaires, portes industrielles synchronisées dans PR 64 | Objets du secteur d'origine, mobilier et maillage importé |
| 2 | Limites physiques, extension et portes synchronisées | Mobilier du marché, éléments importés |
| 3 | Collisions du secteur baked, ambulance orientée | Barrière levante, remorque animée, détails de machines |
| 4 | Murs, supports, accessoires et portes synchronisées | Objets et structures non rectangulaires |
| 5 | Murs, escaliers, eau et portes synchronisées | Grilles spécifiques, escaliers et limites d'eau |
| 6 | Murs, portes synchronisées ; DRESSING conserve yaw visuel sans collisionYaw | Revoir la rotation réellement utilisée par chaque modèle |
| 7 | CollisionYaw déjà présent ; troncs et rochers proches du chemin approximés | Relief, arbres et rochers irréguliers hors parcours |
| 8 | Murs, sols, supports, portes synchronisées | Accessoires non rectangulaires |
| 9 | Portes coulissantes synchronisées ; terrasses circulaires | Données Blender et passerelles |
| 10 | Portes coulissantes synchronisées | Champs énergétiques et mobilier |
| 11 | Dalles et garde-corps analytiques ; bâtiments et relais englobants | Vérifier les modèles et rails spécifiques du barrage |
| 12 | Garde-corps à barres/poteaux, plus de paroi pleine | Générateurs, bâtiments, véhicule VTOL |
| 13 | Garde-corps à barres/poteaux | Capsules, racks et machines spécifiques |
| 14 | Garde-corps et familles communes PROPS en pièces distinctes | MACHINES, EQUIPMENT et vitrages spécifiques |
| 15 | PROPS en pièces distinctes, troncs cylindriques | Architecture PR 62 non fusionnée, équipements spéciaux |
| 16 | PROPS en pièces distinctes, troncs cylindriques | Machines et équipements particuliers |
| 17 | PROPS en pièces distinctes | Machines et parois particulières |
| 18 | PROPS en pièces distinctes | Machines et parois particulières |
| 19 | PROPS en pièces distinctes | Machines et parois particulières |
| 20 | PROPS en pièces distinctes, troncs cylindriques, portes reliées à leur état visible | Commandes, éléments narratifs et portes en mouvement |
Les volumes composés représentent les éléments physiques avec leurs dimensions visibles ; les arrondis, tuyaux, petits accessoires et maillages complexes restent approximés. Les garde-corps modélisés ont des espaces libres pour les rayons, mais bloquent le corps d'un acteur. Les volumes utilisés pour accélérer la navigation ou les requêtes ne sont pas utilisés comme surface d'impact. Aucun déplacement de décor ou d'objectif dans ce lot.
Validation: CI de base déjà en échec (run 46293468317) ; CI du dernier commit 6b156b1 interrompue (job 142368494004). Ne pas fusionner sur la seule réussite de Vercel. Il reste à exécuter les tests ciblés et les parcours FPS/TPS/VR.

Complément : M03 barrière et remorque synchronisées à leur animation, châssis et caisse distincts, roues par sections (approximation à affiner), détection orientée de l'ambulance. M05 potelets et parapets reconstruits en parties physiques. Ce lot ne certifie pas les modèles importés des premiers chapitres.
