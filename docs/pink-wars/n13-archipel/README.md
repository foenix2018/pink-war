# Pink Wars • Niveau 13 • Les vies sous contrôle
## V284 — Archipel de Vesper

Version locale à valider avant fusion. La base du dépôt est 6082966. Les correctifs de décor du niveau 13 fournis dans les archives V253 à V283 ont été rassemblés en 0a25cee. Le décor V284 est en fd7f7e2. Les correctifs globaux du jeu, dont la V281 consacrée aux explosions, restent indépendants de ce lot.

## Intégration dans une copie du jeu
Conserver sa version de travail. Utiliser une branche de test à partir de 6082966, puis copier le contenu de cette archive à la racine en conservant les sous-dossiers. Pour les versions plus récentes, comparer les modifications de chaque fichier partagé avant de les reporter, notamment niveau13.js et le registre de campagne. Ce lot ne contient que les fichiers nécessaires à la mise à jour. Les autres ressources du dépôt restent nécessaires.

Lancer dans le dossier du jeu avec Python 3

    python3 -m http.server 4173 --directory dist

Mission jouable en mode compatible
http://localhost:4173/niveau13.html?renderer=webgl&quality=low

Visite aérienne en WebGL 2
http://localhost:4173/niveau13-drone.html?gpu=0&quality=low

Visite aérienne avec demande de WebGPU
http://localhost:4173/niveau13-drone.html?gpu=1

Les boutons Vue globale, Verticale et Orbite sont accessibles dans le drone. Utiliser ZQSD ou WASD et la souris. Espace et Ctrl changent l'altitude. H masque et rétablit les commandes. Sur écran tactile, les deux joysticks pilotent le drone.

## Contrôles de la scène
Le test de départ de la campagne en WebGL 2 place GHJU au point (-100, 8, 79). Les captures de la planche comparent les deux révisions avec le même cadrage et la même qualité basse dans Chromium. La lumière et l'atmosphère font partie des changements. Les quatre textures du bassin et du ciel sont procédurales. Les roches emploient le jeu de textures déjà fourni dans assets/cc0-m13. Le quartier du Directoire demeure habité. Les colonnes de mémoire restent visibles dans la chambre, qui garde son emprise de 20 × 20 m.

| Secteur | Contrôle disponible |
| --- | --- |
| Infiltration et surveillance | Démarrage en vue joueur, rampe et points de passage testés |
| BIO-LAB et transfert | Volume du toit et passerelles examinés, lots sans instance retirés, tests des postes et de la pente |
| Archives | Toiture et liaison avec la stase en vue drone, contrôles des voies et du mobilier |
| Stase et quarantaine | Vue intérieure, tests des quatre accès et des réserves avant et après ouverture |
| Vérité | Vue rapprochée de la double chambre et des couronnes, emprise conservée |
| Noyau et régulation | Vue générale et tests de coupure et de reprise à l'extraction |
| Évacuation | Vue générale et contrôles automatisés des itinéraires et de l'extraction |
| Quartier civil | Présence du podium en vue aérienne, coordonnées de texture des toits corrigées |

Tests exécutés avec Node.js

    node --test tests/m13*test.mjs tests/campaign-water-coverage.test.mjs

193 réussites. La vue aérienne a aussi été rendue avec le moteur WebGPU de Chromium en calcul logiciel. Le test du drone autonome a été fait hors connexion en WebGL 2. Aucune mesure sur téléphone, casque ou Mac physique. Le combat, les sauvegardes et le son ne sont pas validés par un parcours manuel intégral. La géométrie des falaises, des immeubles et l'eau stylisée diffèrent de l'illustration. L'eau a été remontée visuellement à −10,8 m sans changer la logique de chute. Aucune publication en production.
