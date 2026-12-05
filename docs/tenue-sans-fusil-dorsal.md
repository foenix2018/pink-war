# Tenue sans fusil dorsal par défaut (5 décembre 2026)

Demande : « Le fusil ne doit plus être sur le dos par défaut de la tenue. »

- **Équipement animé** (`dist/hero-gear.js`) : la tenue n’accroche plus son propre fusil au buste. `HERO_GEAR_FILES` ne contient
  plus que `mantle` et `belt` ; les fichiers `assets/heroes/rifle.pwm` et `rifle_ao.jpg` sont supprimés, et le script Blender
  (`tools/blender/heroes_assets.py`) ne les exporte plus.
- **Ce qui reste dans le dos** : seulement une arme longue **réellement emportée** dans le paquetage et **non tenue en main**
  (`createBackRack`, inchangé). Sans arme longue en réserve, le dos est vide (cape, jetpack s’il est débloqué).
- **Mannequins de la planque** (`assets/hideout/outfit-{ghju,lylu}-{1..5}`) : captures précalculées. Le fusil y est retiré
  sans recalcul du reste : 6 lots de matière (ombrage `rifle_ao`) et les 316 premiers triangles du lot lumineux, qui sont
  ceux du fusil (contrôle : tous dans l’enveloppe du fusil, aucun triangle de la ceinture touché). 2 996 triangles et
  6 lots de moins par capture ; quantification et autres pièces identiques octet pour octet.
- Un nouveau calcul complet des captures n’a pas été retenu : les constructeurs actuels changent d’autres pièces
  (+13 000 triangles), hors de la demande.

Tests : `tests/390-heros-blender.test.mjs` (plus de fusil par défaut, captures sans `rifle_ao`, rangement dorsal conservé),
`tests/412-jetpack-deux-secondes.test.mjs` (le jetpack seul dans le dos). Rendus contrôlés dans Chromium sans tête
(SwiftShader) : mannequins avant/après, page tenue et hologramme du terminal vus de dos. **Aucun essai sur iPhone, Dell
ou Quest réels.**
