# Chapitre 01 · Caserne 07 · Porte de service et passage vers la remise

Poursuite de la [reprise Blender du hangar](M01_CASERNE_PORTAIL_BLENDER_2026-12-06.md) dans le vrai niveau 1, sur la base `add1acd8904a1a30292483de8f9cf16ab434e077`. Ce lot n’inclut ni le prologue ni la Planque.

- Entrée extérieure : dormant plié scellé dans la brique, marquise trapézoïdale à larmier, seuil affleurant de 16 mm et vantail d'acier peint, embouti et renforcé. La poignée et le ferme-porte existants suivent toujours le mouvement.
- Accès intérieur vers la remise : même système à l'échelle de la baie, sans marquise extérieure ni signalétique ajoutée. Les maçonneries visibles au-dessus des deux baies deviennent solides (3,00 × 2,40 m et 3,00 × 2,60 m d’ouverture conservés).
- Export commun : 24 064 octets compressés, 1 572 triangles dans le kit avant réemploi. Réutilise les cartes du jeu (peinture, tôle et béton) via des UV métriques, sans image à télécharger dans le GLB. Chargé à moins de 30 m. Le décor existant reste en place si le chargement échoue. Le grand portail enroulable, le déclenchement d'origine et les sauvegardes sont inchangés.

## Source et vérification

`blender -b -t 2 -P tools/build-m01-service-door.py -- /tmp/Caserne-07-Portes.blend` crée la source éditable et l'export consommé en jeu, dans `dist/assets/m01-workshop/service-doors.glb.gz`.

`node --test --test-concurrency=4 tests/m01-*.test.mjs tests/industrial-hardware.test.mjs`

Le test historique d'exposition de `m01-siege-ambiance` signale `0.99 !== 1.08` sur la base inchangée comme sur ce lot. Ce lot ne modifie pas les paramètres d'éclairage. Les vérifications locales ne remplacent pas un essai Safari sur iPhone physique.

Lot suivant : portes et mobilier des locaux technique, veille (CTA) et vestiaires, dans ce même chapitre.
