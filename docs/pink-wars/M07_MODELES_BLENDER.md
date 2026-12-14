# Niveau 7 « Mémoires locales » : modèles Blender

Première passe ciblée sur les équipements qui se lisent encore comme des primitives. Les structures, les parcours praticables, les collisions, le gué, l’eau, les lumières d’ambiance et le scénario sont conservés.

- Moulin : jantes segmentées en chêne, aubes avec deux manques, boulonnage des rayons, moyeu en fer et palier côté maçonnerie à la position de la roue d’origine.
- Centre : deux cuves métalliques avec piétements contreventés, plaques de fixation, conduites, échelles et trappes de maintenance. Les échelles sont sur un toit de service non praticable.
- Cour : trois mâts avec embase boulonnée, coffret, projecteurs orientés vers la cour, visières et optiques. Les projecteurs restent hors tension.
- Grotte : relais VEILLE avec socle, coffret, ventilation et afficheur. La commande de turbine et son enveloppe de collision ne bougent pas.
- Éléments groupés par famille de matériau. Si une ressource manque ou dépasse le délai, l’ancien équipement reste visible ; aucune ouverture n’est obstruée.

Génération : `blender -b -P art/m07/build_m07_blender.py -- dist/assets/m07-blender`. Rendu local en Chromium/WebGL ; pas de validation sur iPhone, tablette ou Quest physiques. La suite ciblée a validé 47 tests, notamment le parcours complet au niveau des missions, les ouvertures et les encombrements des nouveaux objets.

## Remplacement de tous les arbres

Les anciens modèles sont retirés de la scène, sans effacer leurs sources historiques du dépôt. Deux espèces remodélisées côté moteur remplacent les arbres sur la carte et les silhouettes peintes des collines : des sapins à rameaux en étages et des hêtres à charpentières ouvertes. Le niveau emploie trois détails géométriques, toujours fixes quand le joueur tourne la tête. Les nouveaux troncs sont centrés sur les ancrages d’origine et conservent le rayon de collision ; les fougères, l’eau et le tracé du sentier ne changent pas. Le profil léger n’utilise pas le maillage proche le plus coûteux.
