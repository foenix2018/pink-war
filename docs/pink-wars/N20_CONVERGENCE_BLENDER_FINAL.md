# Pink Wars — N20 Convergence : audit physique final sous Astra 6.2 + Blender 4.3.2

Base cumulative N19 `21bead713a7a745db82c7ad0f25f3eeb755422ec`. Aucun versement en production. La campagne utilise **dist/niveau20.html** (V50 packée) ; le JS historique n'est pas le point d'entrée de cette mission.

## Inventaire et sources

145 ressources packées, dont **83 GLB déjà issus de Blender I/O 4.3.47** : relief/roches, façade, hangar, station, condensateurs, équipements, charpentes, galeries, vitrages, tours, ascenseurs, sas, rampes, arène, PINK, veille, terrasse, portes et raccords. Ils sont conservés sans nouvelle fabrication arbitraire. Les assemblages du moteur, acteurs fictifs animés, effets lumineux, contrôleurs et colliders restent naturellement gérés à l'exécution. Aucun ajout tiers ni téléchargement d'asset sous licence incertaine : actifs originaux du jeu autorisés et nouveaux matériaux et géométries originaux dans Blender.

Objets statiques résiduels traités dans les deux profils :
- Quais d'accès et liaison sous forme de dalles antidérapantes avec joints, fixations et profilés, matériau graphite PBR (base color, normale, rugosité) ; montant de séparation avec pied et capot.
- Enveloppes GLB exactes vérifiées : QUAY_MAIN 6,36 × 0,50 × 9 m ; QUAY_LINK 3,60 × 0,28 × 4,82 m ; FENCE_POST 0,31 × 2,56 × 0,36 m. Positions d'origine conservées ; aucune modification des hauteurs jouables.
- 15 gabarits résiduels, 18 placements exacts (11 structures de service d'arène, 3 composants de porte, 4 socles décoratifs vallée). Reprise en Blender de leur géométrie d'origine (2 944 triangles uniques conservés ; sommets 8 752 → 4 172), matériau d'origine et placements conservés. Le maillage de la porte reste sur ses pivots et suit la même animation. Contrairement aux quais, ces gabarits constituent une ré-autorisation physique fidèle et légère, pas une refonte esthétique.
- Quais compact : 1 540 + 836 triangles ; montant 440. Full : 4 428 + 2 808 ; montant 1 080. 3 lots de matériaux par objet. Les nouveaux GLB et JSON sont dans `dist/assets/m20-final/`, le véritable master Blender et les scripts d'export sont archivés séparément.

## Préservation exacte du jeu

Le payload d'origine `pw-modules` (178 modules, 880 731 caractères) conserve le SHA-256 `00f117b7a9db56cc09f94613c4fefbc3d052108362353e42a24dd4db0c36f5a7`. Les 13 fichiers originaux de source/transport contrôlés, dont les trois jeux de packs V32/V43/V50, ont les mêmes hashes. Les modifications de l'entrée consistent seulement dans un ajout externe transactionnel après le hook HF et une règle du HUD paysage court. Le hook ajoute les trois objets Blender et remplace les gabarits contrôlés uniquement si toutes les empreintes attendues correspondent. Tous les originaux restent disponibles en cas d'échec. Pas de modification HUD partagée, ni scénario, ni armes, ni IA, ni collisions, ni cinématiques, ni niveaux 1/2.

Vérification Git : le contrôleur film 197024e…, Doors 095 c5971e0…, premier matin f5b6f43…, scénario épilogue f2a3452…, Gold story 0b7f256…, HF 508d1fc…, armor contact e938cdd…, projectile contact 82116e3… et player-cover b83171d… sont identiques au parent. Doors Gold conserve le cue `doors-three-notes` (2,46 s du fichier motif utilisateur existant, avant la quatrième attaque à 2,7 s). Le motif de veille existant et le maintien de 2,2 secondes ne sont pas modifiés.

## Vérification dans le vrai moteur local

Chromium WebGL2/SwiftShader sur ordinateur cloud, émulation tactile iPhone paysage 960×540 et portrait 540×960 et profil ordinateur 960×540. Pas d'iPhone, MacBook, Quest ou tablette physiques testés ; pas de mesure FPS matérielle. 18 cadrages réels avant et 18 après dans chacun des deux profils, zéro erreur de page/perte de contexte. Les cadrages avant/après publiés utilisent strictement les mêmes positions et angles ; le nouveau cadrage échelle corrigé n'est pas inclus dans le comparatif.

536 colliders identiques. V39 : 188 maillages source, 22 lots / 26 chunks, **94 656 triangles conservés**, 718 → 724 drawables. Exemples même angle :

| Zone | Δ appels compact/full | Δ triangles rendus compact/full |
|---|---:|---:|
| Quai | +9/+9 | +9 780/+14 640 |
| Vallée | +8/+8 | +3 208/+9 348 |
| Hangar, station, galerie, arène, terrasse | 0/0 | 0/0 |

Ces mesures de renderer.info incluent les passes d'affichage ; elles ne sont pas des FPS. Compact 390 036 octets de GLB quai, full 761 924, résidus gzip 23 352 octets + manifeste 5 229. Aucun nouveau chargement massif.

**37 vérifications réussies par profil** en campagne normale avec vrais contrôleurs joueur et ennemi. Fixtures de test contrôlées : départ placé au bas de l'échelle (pas une partie humaine de toute la vallée), montée par le tick natif et passage hangar, 73 échantillons de hauteur y=12 et trace verticale du sol d'entrée, deux monte-charges avec toutes hauteurs et sorties, action distribution, galerie, sas/rampe, verrou boss, trois phases Prime via callback d'impact du moteur, remontée, consentement et arrivée terrasse. Maintien interrompu par pointercancel/orientationchange → zéro ; 2,1 s insuffisant ; 2,2 s continu valide. Écran de fin intégré inchangé ; contrôleur film et audio post-générique vérifiés par empreinte et code, pas lecture complète du film durant ce test. Une route réseau simulée 404 pour tous les nouveaux assets a réellement conservé les quais/résidus originaux et lancé la campagne, zéro erreur de page.

HUD après animation d'enfilage casque : anneaux santé et munitions 57×57 mobile, 96×96 desktop, santé 100 (sans bouclier dans cette tenue de départ), CAR-14, pause 44×44, bouton fonctionnel. Le HUD packé omettait la règle officielle qui décale la pastille MISSION en paysage court ; rétablie (+56 px), avec maintien du décalage d'origine +71 px en pointeur fin large afin de ne pas recouvrir le guide de 32 px. Mesures : paysage tactile guide 31,5–56,5 px / mission 72–107 ; portrait 31,5–56,5 / 62–92 ; ordinateur 48–80 / 87–122. Le glissement tactile horizontal réel via CDP a modifié le yaw de −0,678 rad. Aucun élément de contrôle ou de récit supprimé.

## Livrables

Archive `N20_Blender_Astra62_masters.zip` (quais compact/full et maître des résidus, source audit et export, fichiers GLB). Rendu Blender studio, trois planches comparatives WebGL compact et planches HUD ; rapport QA JSON et journal sauvegardés séparément. Les 83 modèles de base restent ceux de la campagne approuvée ; cette archive ne prétend pas réunir tous ces modèles dans un nouveau maître monolithique. Pas d'affirmation de perfection visuelle ni de validation sur appareils physiques.
