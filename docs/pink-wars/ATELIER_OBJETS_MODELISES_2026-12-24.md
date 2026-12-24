# Atelier de la planque : objets modélisés à la place des formes simples — 24 décembre 2026

Demande : « Y'a beaucoup de forme primaire dans l'atelier, corrige ça. »

| Avant | Maintenant | Où |
|---|---|---|
| Boules, cylindres et boîtes lisses sur les étagères | Mallettes à fermoirs, bacs à visserie, touret de câble, moteurs à ailettes, blocs optiques, batteries nano, jerricans, appareils de mesure, cartons entrouverts, sur rayonnage à cornières perforées et croisillons | `tools/blender/planque/zones/pieces.py` |
| Armoire électrique en boîte | Deux vantaux emboutis, paumelles, ouïes, crémone, voyants, câbles jusqu'au plafond | idem |
| Servante et caisse à outils en boîtes | Tiroirs à poignée filante, roulettes à chape, plateau à rebord, caisse à deux volets | idem |
| Étau, casier, boîtes du panneau mural | Étau à mors striés, casier à tiroirs transparents, aérosols et pots étiquetés | idem |
| Table, portique, bras, cuve, alimentation, lampes, outils et écrans de NOX | Modèle Blender ; bras à chapes, vérin et faisceaux, rotules alignées sur l'axe de pliage | `tools/blender/planque/nox_kit.py`, `dist/assets/nox/atelier-nox.glb.gz` |
| Platine verte à deux cylindres sur l'établi | Plateau de tri cloisonné : moteurs bobinés, capteur, visserie, pince | `dist/aegis-room-fixtures.js` |

- La zone « est » a été recuite (lumière, ombres, reflets) et les textures de téléphone refaites.
- Les anciens volumes simples du poste de NOX ne s'affichent que si le modèle ne se charge pas.
- Aucune lumière dynamique ajoutée. Coût : environ 45 000 triangles de plus pour l'aile est, 53 000 pour le poste de NOX (présent seulement quand NOX a été retrouvé).
- Vérifié en rendu logiciel. Cadence non mesurée sur iPhone, Dell, Mac ni Quest.
- Test : `tests/nox-atelier-kit.test.mjs`.
