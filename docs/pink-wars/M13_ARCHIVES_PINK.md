# Chapitre 13 · Entrée des Archives PINK

Le passage et l'arc blindé d'origine restent en place. Deux parements Blender sont fixés aux joues du mur est : panneaux d'accès, lames de ventilation, boîtiers lumineux, finitions métalliques. Les témoins passent de l'ambre au bleu à l'ouverture de l'accès puis au vert au déverrouillage de la sortie, sans créer de nouvel objectif.

Dans l'aile, six luminaires suspendus aux solives existantes remplacent les tubes décoratifs. Les sources sont sélectionnées par le moteur parmi un nombre inchangé de lumières simultanées : cinq en normal, trois en compact. Si le modèle ne charge pas, un éclairage de secours reste disponible. L'ouverture, les collisions, les sauvegardes et les données de l'histoire n'ont pas changé.

Génération : `blender -b -t 4 --python-exit-code 1 --python tools/blender/m13_archives.py`. Le modèle compact réutilise les sept lots de matériaux ; aucune texture supplémentaire n'est requise.

## Desserte des baies

`tools/blender/m13_archive_wiring.py` produit le module de desserte, instancié au-dessus de chacune des quatre paires de baies. Les suspentes touchent la dalle, les chemins de câbles portent les conducteurs et les descentes aboutissent aux presse-étoupes fixés au sommet des baies. L'alimentation reste sombre, les câbles de données sont bleus sans émission lumineuse. Le profil compact charge une géométrie d’attaches et de coudes simplifiée. Pas de nouvelle lumière, collision, interaction ni texture. L'ancien faisceau reste un secours en cas d'échec de chargement, avec des repères lumineux courts et atténués.

## Poste de consultation

Modèles Blender du mobilier aux emplacements d'origine : table de consultation avec piètement, clavier, écran de catalogue, bloc sous table et câbles raccordés ; alimentation de secours avec grilles, tiroirs et sorties câblées. Les trois véritables consoles d’objectif (accès, copie et sortie) ne bougent pas et ne partagent pas les collisions de ce mobilier. Le poste réutilise le réglage d’ombres douces et la réserve de lumières locale.

## Entrées du complexe et du quartier

Règle d’architecture : toute enveloppe fermée reçoit au moins une porte ou un portail identifiable. Une ouverture justifiée (passerelle, abri de quai, accès de secours détruit) est documentée et ne reçoit pas de porte artificielle.

Le BIO-LAB, les Archives PINK et la salle de stase ont des portes à deux vantaux dans leurs douze ouvertures existantes. Elles s’ouvrent des deux côtés à l’approche du joueur ou d’un ennemi. Les portes ne changent ni les objectifs ni les sauvegardes. Les bâtiments résidentiels de fond reçoivent des accès vitrés en retrait dans leur façade, non jouables. Les abris ouverts des annexes restent des abris, pas de fausses pièces fermées.

## Commandes de mission

Trois appareils distincts remplacent les repères génériques des archives : lecteur d’accès sur un montant de baie pour le déclenchement automatique de secteur ; station de copie avec support amovible ; commande de sortie avec levier. Les écrans reprennent l’état réel de la mission (veille, prêt, opération et confirmation) et les actions manuelles conservent leurs temporisations. La présence du lecteur ne crée pas un troisième bouton à actionner. Les deux stations manuelles restent dans leurs volumes de collision existants. Aucun changement de scénario, de nombre d’objectifs, d’ordre de progression ni de sauvegarde.

## Salle de stase

Deux postes de surveillance remplacent les établis génériques sur leurs emplacements. Cinq modules de maintien se raccordent au pied des capsules, à l'intérieur des volumes de collision existants. Écrans et voyants suivent les séquences de maintien, d'isolation et de libération, sans ajouter de bouton. Capsules, personnes, portes motorisées et objectifs sont inchangés. Le modèle est partagé par instances et ne rajoute aucune source lumineuse.
