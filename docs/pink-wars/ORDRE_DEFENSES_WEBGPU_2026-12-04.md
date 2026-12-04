# Laboratoire de défense ORDRE · Pink Wars

Trois objets 3D fictifs et indépendants :
- BASTION-04 : tourelle à impulsion, deux anneaux d'émission, plaques latérales démontées en cas de destruction et socle octogonal. Trois impacts pour la mettre hors service.
- VIGIE-12 : caméra de contrôle, visière séparée, objectif et deux capteurs latéraux. Deux impacts ; la tête cesse son balayage, l'objectif et la visière se déboîtent.

- VIGIE-21 : dôme grand-angle à bande lumineuse et support déporté. Deux impacts ; le capteur et son carénage se déboîtent.

Dans « Tester une intrusion », les caméras actives détectent le marqueur d'essai et la tourelle émet une impulsion visuelle. Mettre les deux caméras hors service désactive la réaction ; les dégâts et le test sont indépendants des niveaux. Faire glisser pour tourner, toucher les objets ou utiliser les boutons d'impact. « Réinitialiser » remet les trois appareils en service.

Depuis la racine du dépôt : `python3 -m http.server 8090 --directory dist` puis ouvrir `http://localhost:8090/ordre-defense-lab.html`. La scène utilise WebGPU quand il est disponible ; sinon, repli WebGL 2. Aucune connexion requise pour le chargement des pièces. La campagne et Vercel restent inchangés.

## Série R2 : reprise de la modélisation

Trois corps remodelés, pas simplement repeints. Bastion reçoit une embase à quatre ancrages, une articulation à bagues et deux optiques prises dans des enveloppes taillées. Vigie-12 reçoit une casquette inclinée, un objectif en retrait, des connecteurs et un câble apparent. Vigie-21 reçoit une calotte profilée et un bloc panoramique à trois optiques. Visserie, gaines, joints, persiennes, marquage et texture satinée sont générés localement. Les plaques et pièces qui se déboîtent révèlent les circuits ; extinction des témoins, état de secours et réinitialisation conservés. Une vue rapprochée par appareil est disponible dans la scène d'essai.

Référence de direction visuelle pour le principe d'optique dans un boîtier : [présentation des instruments de Perseverance](https://science.nasa.gov/mission/mars-2020-perseverance/science-instruments/). Aucun modèle ni image NASA intégré, aucune forme de référence reproduite à l'identique.
