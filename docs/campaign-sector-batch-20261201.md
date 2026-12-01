# Lot de modélisation 2026-12-01 — secteurs étroits
Base de développement : m02-cc0-assets / a1d32c5, qui contient les 285 commits de refonte. Les branches #62, #63 et #64 sont des travaux parallèles non fusionnés ; ne pas écraser leurs changements ni publier ce lot sans intégration et revue.

1. Planificateur de salles : profils par secteur, emprises compactes, largeur d'entrée adaptée et signalement des couvertures partielles.
2. M14, noyau CONVERGENCE : baie de supervision optique, sous réserve d'emprise réellement libre.
3. M16, sas PINK : poste de contrôle d'accès, sans supprimer les objets existants.
4. M20, point de séparation : poste de télémétrie AEGIS, préservant la scène narrative.
5. Contrôle de non-régression : rendu/collision des nouvelles parois, axe de circulation et échec explicite si aucun espace libre.

Chaque changement = un commit GitHub. Un seul envoi vers Vercel par lot de cinq modifications, après validation. La création d'une branche peut déclencher une preview automatique selon le réglage Vercel ; ne pas la confondre avec la production. Les secteurs ne sont pas déclarés résolus tant que le contrôle réel et la revue visuelle n'ont pas réussi. Pas de certification globale de collision, d'animation des portes, ni de performance mobile sur ces seuls changements.
