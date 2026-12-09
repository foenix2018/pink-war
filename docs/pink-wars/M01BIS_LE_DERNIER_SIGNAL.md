# Le Dernier Signal — nouvelle scène 1 bis

La consigne de repartir de zéro remplace la passe précédente sur le décor
du niveau 1. `niveau1bis.html` lance un monde indépendant : aucun décor GLB,
objet de scène, collision ou code de construction de l’ancien niveau n’est
chargé. La couche de rendu et les textes canoniques sont partagés ; les
coordonnées et volumes de collision sont nouveaux. Le chapitre 1 de campagne
reste accessible à son adresse habituelle, sans le décor du 1 bis.

La planche fournie par Antony représente Vesper en 2196. La station 07 est
AEGIS, pas ORDRE. Le magenta sert d’accent sur des luminaires plausibles.
Les points de contrôle de cette édition sont isolés du chapitre stable et de
l’ancienne passe.

| Référence | Lieu | État |
|---|---|---|
| 01 | Cour de la station AEGIS 07 | Modélisée dans Blender ; entrée traversable |
| 02 | Salle de veille et vestiaires | Modélisés ; journal et casier canoniques consultables |
| 03 | Local technique et hangar | À construire, puis remettre en service le générateur et le hangar |
| 04 | Quartier des secours | À construire |
| 05 | Annexe médicale | À construire |
| 06 | Boutique ouest et îlot effondré | À construire |
| 07 | Carrefour sous le viaduc | À construire |
| 08 | Terrasse du relais A3 | À construire |
| 09 | Archives végétales | À construire |
| 10 | Grande serre et monte-charge | À construire, puis raccorder au chapitre 2 |

## Reproduire la station

`blender -b -t 4 --python-exit-code 1 -P art/m01bis/build_station.py -- SORTIE`
crée une scène éditable et un GLB depuis un document vide. Compresser avec
gltfpack 1.3.0 (`-cc -kn -km -ke -vt 16`) pour produire
`dist/assets/m01bis/aegis07-initial.glb`. La modélisation, les matériaux et
le lettrage sont originaux ; aucune photo ou image de concept n’est incluse
dans le niveau. Les textures granuleuses de surface sont générées au lancement.

Valider avec `node --test tests/m01bis-rebuild.test.mjs`, puis tester les deux
personnages dans Chromium et contrôler les vues. Cette ouverture permet la
visite à pied et la lecture, pas encore le combat ni le parcours complet. Elle
ne remplace pas le chapitre 1 de campagne avant l’intégration des dix zones,
des contrôles et rencontres prévus, et la validation de la finale.
