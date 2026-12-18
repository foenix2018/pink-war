# Tenue 6 : la cape flotte, la queue de cheval de GHJU est souple (18 décembre 2026)

Demande : « la queue de cheval de GHJU et la cape de la tenue six doivent avoir une vraie attitude de cape qui flotte quand je bouge. Là elle est méga rigide. »

## Cape et tabard (`dist/personnage-cape-addon.js`, version `cape-flotte-1`)
- **Cause** : le tissu n'était qu'une surface collée au corps, décalée de quelques centimètres par des sinus (au plus ≈ 11 cm à l'ourlet en course, sans jamais se soulever).
- **Corde simulée** : sous la ceinture (charnière à 0,95 m, la taille continue de suivre le bassin), la partie libre est une corde de 24 nœuds simulée dans le repère du personnage : gravité, traînée de l'air relatif (course, pas de côté, chute), force d'inertie (démarrage, freinage, virage), frottement interne qui amortit sans changer l'angle, longueur conservée par projection symétrique (la projection « en chaîne » faisait battre l'ourlet).
- **Vent relatif** : vitesse réelle de l'attache quand le héros se déplace ; vitesse de locomotion annoncée quand la racine est fixe (aperçus, écran des tenues). `shadow-unit-game.js` transmet aussi la vitesse verticale.
- **Claquement** : ondes qui descendent vers l'ourlet, plus vives aux bords, proportionnelles à la vitesse.
- **Mesuré (banc Node, 6,3 m/s)** : ourlet ≈ 0,95 m derrière et 0,6 m plus haut qu'au repos ; il retombe en ≈ 1 s à l'arrêt. Tabard : part vers l'avant au freinage (≈ 0,5 m).
- Les collisions de la version `cape-corps-1` (surface réelle, jambes, bras, jetpack) s'appliquent après la corde : `471-cape-sans-traverser` passe toujours.

## Queue de cheval (`dist/hero-helmets.js`)
- **Cause** : un bloc rigide qui tournait doucement autour de l'attache selon une horloge, indépendamment des mouvements de GHJU.
- **Chaîne souple** de 8 nœuds simulée dans le monde (Verlet en sous-pas) : rappel vers la forme de repos (fort près de l'attache, faible au bout), traînée de l'air, longueurs conservées. Les trois mèches et l'attache lumineuse suivent la chaîne sommet par sommet (position et rotation interpolées).
- Collisions : sphère du casque, plan du haut du dos (entre les omoplates), jamais au-dessus de la calotte.

## Tests
`479-cape-queue-flottent` (nouveau : course, racine fixe, chute, pas de côté, queue qui traîne puis revient au repos). `470-cape-inertie` (seuil d'à-coup du tabard relevé de 1,2 à 4 cm par image : tissu libre au freinage brutal), `471-cape-sans-traverser`, `366-heroes-reference`, `419`, `426`, `428`, `392`, `m01bis-tenue6` passent. `346-shadow-unit-game` : tests 7 et 8 échouaient déjà avant.

## Limites
- Jugé sur captures en rendu logiciel (page d'inspection et écran des tenues), pas en partie réelle.
- La cape flotte sous la ceinture seulement (le haut reste plaqué sur le dos et les plaques).
- Aucun essai sur iPhone, Dell, Quest ou MacBook ; coût par image non mesuré sur appareil (corde : 24 nœuds × sous-pas à 120 Hz).
