# Niveau 19 · L’assaut de la citadelle d’ORDRE

## Audit avant la construction
Base : remise cumulative `6a6e74bb` et main `4a140ad8` (grand laboratoire du N20 préservé).
Références : _M19_CITADELLE_ORDRE_, _M19_VISAGE_ORDRE_, revue M19, _N19_DEFENSES_SENTINELLES_, _M19_CANAL_SEPARATION_. Les onze JPEG reçus contiennent dix images : les deux exemplaires de la cathédrale (positions 8 et 9) sont identiques octet pour octet. La chaîne et le dernier pont sont les deux derniers visuels.

Le niveau source a neuf secteurs et huit raccords sur le même terrain. Vingt et un objectifs, trois relais, les checkpoints et le canal appartiennent au scénario et gardent identifiants, arrière-plan et points d’entrée/sortie. La sculpture, son matériau optique, sa taille et son emplacement ne sont pas modifiés. Les bras, auxiliaires, défenses, modèles de personnages et la production sont réutilisés ; aucune technologie du jeu n’est transférée hors de la fiction. Les ressources déjà intégrées sont privilégiées ; cette passe n’introduit aucun asset tiers.

## Travaux de première passe
| Zone | Dans le moteur | Reste avant acceptation |
|---|---|---|
| 01 Découverte | Viaduc fracturé et wagon en hauteur, soutènements, épaves, faubourg et tempête électrique rose allégée | Projecteurs mobiles et chemins terrestres à renforcer |
| 02 Première ligne | Deux bunkers ouverts, couvertures, épaves et fumée liée au vent | Relief de tranchée, cratères et défense mobile spécifiques |
| 03 Checkpoint | Wagon accessible et tours, portail Alpha levé par le relais canonique | Écrans fonctionnels du poste et entraînement des patrouilles |
| 04 Forge | Presse, bras, convoyeur chargé et matériau chaud ; arrêt par Bêta | Pont roulant et interaction individuelle avec les machines |
| 05 Refroidissement | Bassin, turbine, cascade et conduite de fluide ; commande Gamma | Danger hydraulique, reflets avancés et franchissement NPS testé |
| 06 Entrailles | Galerie voûtée sur le raccord, brides et ventilateur | Branche de maintenance et infiltration dédiée |
| 07 Ascension / gardiens | Ascenseur physique +13 m, galerie haute facultative ; salle 19 m de haut, élite et défenses existantes avant le visage | Séquence de combat liée au déplacement et ascenseurs secondaires |
| 08 Cathédrale | Salle du visage distincte, 25 m sous plafond, ossature et sources froides, visage existant intact | Hologrammes de données, écrans et consoles cathédrale distinctes |
| 09 Production | Deux portiques en mouvement, châssis canoniques suspendus et alimentation scénarisée | Conversion des châssis suspendus en unités actives |
| 10 Seuil | Relief du ravin, garde-corps et fermeture physique ; ouverture du portail et extinction du champ après la neutralisation | Combat et éclairage final dédiés, test de transition sur tous appareils |

Le drone existant (`niveau19-drone.html`) reçoit 10 sauts de zone, postures aériennes/hauteur joueur, profils, plein écran et repères des sources lumineuses, en plus des collisions, contrôles et compteurs. Les références ne sont pas publiées dans le jeu. La production Vercel est volontairement inchangée : cette première passe ne remplit pas encore tous les critères.
