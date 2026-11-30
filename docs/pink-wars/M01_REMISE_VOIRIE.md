# Niveau 01 · Remise AEGIS et voirie de Vesper

Deuxième lot de reprise du **Dernier Signal**, établi sur la version `9930c86dfd1ae2bf72573b67688c70116dd27800`. Le comparatif utilise le moteur du niveau jouable. Les vues ont été reprises aux mêmes positions, en profil Performance, sous WebGL et à 960 × 540 avant assemblage.

[Comparatif avant/après](M01_REMISE_VOIRIE_AVANT_APRES.jpg)

## Remise AEGIS 07

- Établi de 4 mètres dans son implantation d’origine. Châssis, trois tiroirs, panneau d’outillage ajouré, tôle larmée, bac à pièces et éclairage de secours fixé au mur.
- Trois évacuations munies de grilles en relief. Marquages de stationnement et suspentes raccordées aux rails du rideau de 5 mètres.
- Enregistrement mécanique spatialisé au démarrage de l’ouverture du rideau. Les portes plus légères emploient le profil coulissant déjà validé, à l’ouverture et à la fermeture. Sons de Tomlija et themias sous CC BY 3.0, transitoires Kenney sous CC0. [Crédits et traitements](../../dist/assets/audio/doors/CREDITS.md)

## Voirie

- 68 blocs de bordure rapportés au droit du trottoir de la rue centrale. Raccords interrompus au passage piéton et devant l’accès latéral.
- Six avaloirs, trois regards en fonte avec ergots de préhension et quatorze bandes de traversée dont les bords sont usés.
- Plaque émaillée de l’accueil des secours sur le linteau existant, avec fixations dans le béton. Les volumes restent au-dessus du passage.
- Le béton de bordure reprend le matériau photographique CC0 déjà utilisé par le quartier. La tôle oxydée et la peinture de sol de la remise réutilisent les cartes PBR locales. [Provenance des textures](../../dist/assets/cc0/LICENSE.md)

Les pièces sont regroupées par matériau. Les colliders et les étapes de mission sont conservés. Les nouveaux éléments de voirie dépassent au plus de 4 cm sur la surface praticable. Ils restent dans le relief du trottoir ou de la chaussée.

## Vérifications locales

- 87 tests automatisés réussis sur le chapitre, les collisions de campagne et les systèmes de portes.
- Parcours de la cour jusqu’à la sortie de la caserne dans Chromium sous WebGL. La commande a déclenché une seule lecture du fichier mécanique lourd. La fin de course a été vérifiée en avançant les pas de mise à jour graphiques dans le test.
- L’établi et le passage piéton ont aussi été rendus sous WebGPU dans Chromium sur SwiftShader, sans erreur de rendu signalée.
- Le point de vue de l’établi passe de 356 184 à 358 590 triangles soumis au rendu. Le point de vue depuis la rue vers l’accueil passe de 622 462 à 625 466. Ces chiffres proviennent de captures Chromium/SwiftShader. Les FPS matériels et la stabilité longue durée restent à mesurer sur les appareils cibles.
