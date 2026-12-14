# Niveau 17 — Lumière de jour

Le soleil est fixe dans le repère du niveau. Le ciel de jour et la carte
d’ombres lisent le même vecteur que les rayons dans la poussière. Aucun
changement de la géométrie des bâtiments, des collisions ou de la mission.

Les ouvertures retenues sont la rupture de voûte, les vitraux et le portail de
l’Abri, les pans ouverts de la charpente et la baie sur cour du Relais, et la
verrière du Fret. Les plans sont calculés hors jeu sur les GLB Blender :
sondage vers le soleil pour rejeter les rayons masqués, puis recherche de la
première surface opaque (pierre, sol, toile ou mobilier). Un calque très proche
de la surface complète l’éclairage normal et reste utilisable sans carte
d’ombres. Deux groupes de rais au même endroit sur profil compact, trois au
maximum sur les autres profils. Pas de raycasts à chaque image.

Pour reprendre les ouvertures : lancer un serveur local sur `dist` puis
exécuter `M17_BAKE_ORIGIN=http://127.0.0.1:8254 node tools/pink-wars/bake_m17_daylight.cjs /tmp/m17-day-plan.json`
avec Playwright/Chromium. Ne pas remplacer un résultat inspecté en jeu par
un lot non vérifié. Les déploiements ne font pas partie de cette passe.
