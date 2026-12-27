# Pink Wars — Couvert et comportement des PNJ (26/12/2026)

Base vérifiée : `23fec892fb87edea3da75c07cf779a0739d541a8`. Branche de travail isolée, pas de déploiement de production demandé.

## Comportement
- Les soldats humains armés (recrues natives et gardes placés de campagne) sont concernés, ainsi qu'une partie des robots mobiles à distance (synth, stalker, seer / REC-01, listener, sélection stable par identifiant impair).
- Les autres robots légers gardent leur AI existante. Les boss, Cerbère, défenses fixes, rampants, unités volantes, BRUTE, REMPART, SE-04, SE-03, OT-01, SP-09 / snipers et unités explicitement exemptées ne reçoivent pas cette nouvelle boucle de couvert.
- Le comportement utilise le même collider que le jeu, ses volumes de personnage, la zone réellement marchable, les obstacles entre points et les réservations des autres NPC. Il ne rend pas les PNJ invisibles et ne modifie ni leurs dégâts, ni leur précision, ni leurs effets graphiques.
- Le rythme d'ouverture, de déplacement vers le couvert, de courte attente, d'exposition et de retour est lisible. Le PNJ ne tire pas pendant le déplacement ou la posture d'abri ; la vision et la collision de projectile existantes restent décisives.
- Replanification espacée (plus de 2.6 s hors invalidation), listes de candidats bornées, vérification à cadence réduite, délai et abandon après absence de progression. Pas de nouveau maillage ni nouveau GPU.
- Sources : moteur partagé, gardes de campagne, moteur explicitement embarqué dans le niveau 20. Sur les 178 modules compressés du N20, 176 sont rigoureusement inchangés.

## QA exécutée
`node --test tests/pw-enemy-cover.test.mjs tests/enemy-laser-impact.test.mjs tests/pw-wall-cover.test.mjs`: 28/28 PASS (8 nouveaux, 20 existants).
- Moteur ArenaGame réel, 24 s à 60 images/s : états relocate, cover, peek, return ; contrôle des collisions et des événements de tir.
- Avant/après même scène, même seed, même NPC : soldat 3.35 → 6.42 s en position basse, 19 → 9 tirs ; synth 0 → 6.23 s en position basse, 12 → 11 tirs. Aucun tir depuis les états cover / return, ni tir au travers du mur dans les tests. Le retrait de l'abri détruit le plan.
- Planification sur mur incliné, obstacle bas opaque, vitrages/transparents refusés ; destination non marchable refusée ; deux NPC réservent des couverts distincts.
- Test du vrai contrôleur GuardSquad (gardes de campagne) avec le moteur ArenaGame et événements de projectile : 19 tirs valides, états de couvert complets, aucune traversée d'obstacle.
- Test de la scène N20 : modules embarqués extraits, import de son vrai ArenaGame avec dépendance hôte projectile-contact.js, simulation 15 s, états advance/relocate/cover/peek et 3 tirs ; vérification statique que son point d'entrée de campagne reste inchangé.
- Contrôles de syntaxe des trois JS, contrôle d'intégrité des modules embarqués N20 et préimages GitHub.

Limites : pas de run de campagne intégrale rendu dans le navigateur, ni iPhone, MacBook M2 ou Quest physique. Aucune mesure FPS réelle de ces appareils ; aucun rendu vidéo in-engine fourni. La boucle est bornée pour ne pas ajouter de surcharge par image, mais la fluidité sur matériel doit être vérifiée par un essai utilisateur.
