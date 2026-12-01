# Lot 2 — 2026-12-01
Base : branche de travail issue de m02-cc0-assets, sans écrasement des PR parallèles.
1/5 : règle de déploiement intermédiaire et correction de fixture (86df3ac).
2/5 : conservation des six fichiers d'accueil et du titre officiel issus de main.
3/5 : deuxième salle des archives M13 (consultation / conservation).
4/5 : colliders des éléments structurels des meubles et des portes ouvertes dérivés des mêmes primitives que le rendu M13, M14, M16–M20. Les petites pièces décoratives et les faisceaux ne sont pas déclarés solides. Cela ne remplace pas l'audit du moteur, ni l'animation des portes.
5/5 : tests de couverture, dégagement des parcours, correspondance rendu/collision, suivi d'audit.
Contrôle exécuté sur les sources du dépôt : couverture complète des secteurs non exemptés de ces sept chapitres, aucun conflit nouveau sur les trajectoires et objectifs, accès aux entrées par flood-fill. Aucun test navigateur FPS/TPS/VR ou iPhone réalisé. Le M15 conserve son système spécifique. Les PR #61–65 et les modifications moteur divergentes restent à réconcilier.
Livraison : branche de travail sans déploiements intermédiaires, branche de prévisualisation dédiée au lot complet, production inchangée.
