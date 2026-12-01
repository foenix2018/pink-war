# Critère bloquant — qualité spatiale des 20 chapitres

- Aucun secteur de mission vide, même en extérieur : architecture, objets narratifs et couverture de combat adaptés au lieu. Un extérieur n'est pas à enfermer artificiellement.
- Les intérieurs doivent comporter des murs opaques ou des vitrages motivés, des couloirs lisibles, des portes modélisées, des pièces différenciées et des objets exploitables.
- Toute géométrie solide visible doit correspondre aux collisions; conserver les passages et points de contrôle, vérifier FPS/TPS et mobile.
- Toute interaction est portée par un objet physique (console, porte, équipement), pas par un cercle au sol.
- Ennemis prépositionnés ou arrivant par le portail électrique validé du niveau 2; pas de matérialisation invisible.
- Avant production : tests de collisions, accessibilité de chaque objectif, revue drone et parcours au sol sur les appareils cibles. Ne pas considérer un chapitre comme livré sur le seul statut du build.
- Assets et sons sous licence réutilisable documentée. Pas de primitive brute comme objet final.

## Audit initial
M15 : neuf secteurs, cinq enceintes, essentiellement vitrées, sans partitions intérieures; fonctions de portes et de portails vides; marqueurs d'objectifs en anneau. Ce lot corrige en priorité les volumes, portes ouvertes, mobilier et marqueurs principaux. Les portes animées verrouillables et l'arrivée par portail restent à traiter.
M14 et M16–M20 : structures répétitives et enceintes présentes seulement dans une partie des secteurs; contrôle spatial individuel nécessaire. Les M01–M13 ne sont pas déclarés conformes sans revue effective.
