# M07 — Mémoires locales : centre de la Cascade

Base : `main`, travaux M03 et AEGIS conservés. Commit de modélisation : `7d4c13a`.

- Cour d’extraction : 12 caisses de fret VEILLE remplacées par des modèles fonctionnels (montants, traverses, nervures, poignées et patins). Ajustement aux dimensions visuelles originales 1,4 × 1,1 × 1,4 m ; positions et collisions de la campagne conservées. Deux modèles réutilisés, maillages regroupés par matériau avec le décor existant.
- Toiture : deux réservoirs sur châssis à quatre pieds contreventés, fonds, brides, trappes et tuyauterie. Détails hors zone jouable.
- Cour : trois mâts tubulaires avec platines, boulons et doubles projecteurs éteints, sans changement de navigation.
- Matériaux et ressources locales existants, variante de géométrie basse qualité. Aucun asset externe ajouté. Le marquage H de l’hélisurface est conservé : ce n’est pas un activateur.
- Aucune modification du scénario, HUD, coordonnées d’interaction, ni des enveloppes de collision campagne.

Validation : remplacement ciblé des trois blocs source et lecture du contenu GitHub. Exécution de tests, contrôle visuel FPS/TPS, WebGPU/WebGL, budget réel iPhone/Quest et vérification Vercel non réalisés dans cette session. Le centre médical reste opaque ; ne pas supprimer ses collisions avant une refonte architecturale avec portes, intérieurs et navigation testés.
