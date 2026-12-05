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


## Paquetage par défaut : aucune arme longue (5 décembre 2026, suite)

Demande : « Ne mets plus par défaut une arme dans le dos. Sauf si réellement emportée. »

- La planque ajoutait d’office le **VORTEX AR-7** au paquetage d’un nouveau profil (`[arme choisie, 8]`) : il apparaissait
  dans le dos à la planque puis en mission. Le paquetage par défaut ne contient plus que le pistolet du héros
  (VX-9 DUO pour GHJU, VX-9 pour LYLU).
- **Armurerie** (écran et VR) : choix « Aucune arme longue » en fin de liste, en plus des armes longues. Une arme longue
  choisie, ou ramassée en mission, est réellement emportée : elle se porte dans le dos tant qu’elle n’est pas en main.
- **Anciennes sauvegardes** (`loadoutRevision` absent) : le VORTEX ajouté d’office est retiré une fois. Une autre arme longue
  est conservée. Un VORTEX choisi à l’armurerie après ce changement est conservé (révision 2).

Tests : `tests/390-heros-blender.test.mjs` (plus de fusil par défaut, captures sans `rifle_ao`, rangement dorsal conservé),
`tests/412-jetpack-deux-secondes.test.mjs` (le jetpack seul dans le dos). Rendus contrôlés dans Chromium sans tête
(SwiftShader) : mannequins avant/après, page tenue et hologramme du terminal vus de dos. **Aucun essai sur iPhone, Dell
ou Quest réels.**

## Bouton « Reposer l’arme » (5 décembre 2026, suite)

Demande : « Rajoute bien un bouton reposer l'arme également pour pas qu'en mode sans armure j'ai une arme sur le dos. »

- **Menu de la planque** : bouton « Reposer l’arme · <nom> », affiché seulement quand une arme longue est emportée,
  avec ou sans armure. Il la rend à l’armurerie : le paquetage ne garde que le pistolet, le dos est vide, la sauvegarde
  est mise à jour et un message le confirme.
- **Armurerie** : même action en tête du panneau (« REPOSER L’ARME · <nom> ») ; en VR, le dernier bouton devient
  « Reposer l’arme » quand une arme longue est emportée (« Aucune arme longue » sinon).
- Une seule fonction (`stowLongGun` dans `planque.js`) sert aux trois accès.

Test : `tests/439-dos-sans-arme-par-defaut.test.mjs`. Contrôlé dans la vraie planque (Chromium sans tête, LYLU sans
armure, NEXUS V9 emporté) : paquetage `[0,1]` → `[0]`, bouton masqué ensuite, sauvegarde `[0]`, aucune erreur de page.
**Aucun essai sur iPhone, Dell ou Quest réels.**
