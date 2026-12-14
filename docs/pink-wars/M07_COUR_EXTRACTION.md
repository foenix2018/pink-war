# Cour d’extraction VEILLE : aire d’atterrissage et seuil vérifié

Ce lot local prolonge « Machines VEILLE », sur la base de production `dbfe244198cd43d20ae748b66b75d5195adcd77e`. La position et le gabarit jouable de l'aire et de l'arche de sortie ne changent pas.

- Le scanner Blender est intégralement dans l'annexe : sa limite avant réelle est z = −9,117 m. Il reste 1,117 m jusqu'au seuil z = −8,00 m, et plus de 1,3 m jusqu'au volume balayé par les vantaux. Ces distances sont vérifiées sur le GLB chargé par Three.js et pendant l'ouverture et la fermeture.
- Cour passée du brun au béton gris. La dalle de poser a ses propres joints décalés, fissures courtes et traces humides irrégulières. Le H usé et les angles peints font partie du matériau, sans blocs surélevés. Deux variations d'une texture CC0 de béton déjà livrée dans le projet sont reproductibles avec `python art/m07/bake-veille-apron.py`.
- Six optiques passives au ras de la dalle, sans lumière dynamique, et quinze éléments de grille du caniveau au pied de la sortie. Quatre lots de rendu pour l'ensemble, environ 135 Ko de textures. Pas de nouvelle collision ; les caisses, l'ambulance, le trajet et les objectifs existants ne bougent pas.
- Collisions du monde identiques avant/après, captures du moteur WebGL en mode Performance. 80 tests ciblés. Pas de test physique ni de mise en ligne.
