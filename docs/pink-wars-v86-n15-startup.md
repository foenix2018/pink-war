# V86 — démarrage du niveau 15

Base publiée c2989b9fdbcf98a04cc114299f8a4192c8a47813. V85 Goéland hors ligne, sans chevauchement N15 (libfile_9ef83f8959b0819190bd020739da2534). Les diagnostics iPhone fournis indiquaient arrêt brutal avant premier rendu, sans erreur JavaScript. Impossible d'attribuer précisément ce crash à une cause à partir de ces seules données.

Défaut mesurable dans l'entrée active : avant, 15 images PBR étaient demandées simultanément pendant la création du renderer. Sur un échec Promise.all retourne le générateur PBR de secours alors que 13 autres tâches peuvent continuer à charger. Après : renderer préparé d'abord, 3 images simultanées sur téléphone, 6 sur desktop, délais par image et pour tout le lot, annulation et libération des sources avant fallback, texture bytes et paramètres identiques. Les textures ne sont créées qu’une fois le lot entier disponible. Aucun changement de modèle, LOD, DPR, matériaux, collision, HUD, scénario ou N5.

La progression de chargement affiche les cartes PBR effectivement prêtes. Le diagnostic iPhone comporte compteurs GPU/zone/budget et lecture de pixels allégée après 5 bons échantillons, comme N16. Pas de modification partagée du diagnostic.

7/7 tests Node exécutés : ancien chargeur réel (fixture Image instrumentée) vs V86, compact 15→3 tâches et haute qualité 15→6 ; 13→0 demandes actives après échec, noms de cartes, seed et paramètres de textures identiques, délais individuels/global et nouvel essai. Raccordement de la véritable entrée N15 confirmé statiquement. Fixture de concurrence, pas de mesure mémoire GPU, de FPS, de parcours 3D ni test sur iPhone physique ; le crash n’est pas déclaré résolu. Aucun déploiement.
