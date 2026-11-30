# Niveau 01 · Caserne 07 et Archives végétales

Premier lot de reprise chapitre par chapitre pour **Le Dernier Signal**. Les images ont été rendues par le niveau jouable en WebGL, en profil Performance, avec les mêmes caméras et à la résolution de 960 × 540 avant assemblage. La référence avant est `92e8885c82f53900c368423254db8e69d316b854`. L’image après correspond au lot de ce document. L’éclairage de secours fait partie de la comparaison dans les deux premières pièces de la caserne.

[Comparatif avant/après · sept points de vue](M01_FINITION_AVANT_APRES.jpg)

## Modèles et matériaux

| Secteur | Modèles repris |
| --- | --- |
| Cour et local technique | Cuve de cour, réservoir journalier, armoire de distribution et groupe électrogène de 5,20 × 2,40 m au sol. Rails, silentblocs, trappes, tuyaux, radiateur et ventilateur animé. |
| Salle de veille | Pupitre de 7,20 m de long. Châssis apparent, traverses, chemins de câbles, unités sous le bureau et écrans existants. |
| Archives | Trois rayonnages mobiles de 9 m, avec roues, volant et boîtes étiquetées. Deux armoires à spécimens de 8 m, avec façades de tiroirs. Poste de copie et imprimante physique. |
| Parvis et serre | Six bacs à rebords structurés avec terre en retrait. Lignes d’irrigation dans la serre. Retrait du second plafond vitré sous la charpente existante. |

Modèles éditables dans [m01-equipment.js](../../dist/m01-equipment.js). Les pièces statiques sont regroupées par pièce et matériau. Les petits chanfreins sont simplifiés dans le profil Performance. Les surfaces de métal peint et oxydé réemploient des cartes couleur, rugosité et normales de Poly Haven, sous CC0. [Provenance des textures](../../dist/assets/ligne9/sources.json)

## Sons

Le coffret électrique devient audible après la remise sous tension. L’imprimante se fait entendre quand la copie du registre est terminée. Les deux enregistrements se spatialisent selon l’orientation et la distance du joueur. Les murs de la pièce, la pause et l’option d’ambiance limitent leur diffusion. Le poids cumulé des fichiers FLAC est de 131 911 octets. [Crédits CC0](../../dist/assets/audio/m01/CREDITS.md)

## Vérifications

- 60 tests ciblés couvrent la progression, les sauvegardes, les collisions et l’audio.
- Rendu du niveau sous WebGL et capture du local technique sous WebGPU dans Chromium sur Linux avec SwiftShader. Lecture et mesure de la sortie stéréo des deux FLAC avec Web Audio.
- Les vues fixes du profil Performance comprennent entre 360 000 et 514 000 triangles soumis au rendu environ. Le poste de copie atteint 269 appels de rendu sur le point de vue mesuré. Ces chiffres décrivent les scènes du test logiciel. Les FPS, la mémoire GPU et la stabilité longue durée restent à mesurer sur iPhone 14 Pro et MacBook M2.
- Les rues, la remise et les autres secteurs du chapitre restent à parcourir dans la reprise détaillée. Le lot couvre 17 objets du niveau 01.
