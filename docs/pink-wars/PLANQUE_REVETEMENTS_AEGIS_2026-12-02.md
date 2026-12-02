# AEGIS · sols lisibles, éclairage et gestes tactiles

- Cour centrale : dalles minérales usées, raccordées aux coursives.
- Bibliothèque, salle de repos, dortoir et salon de l’appartement : parquet chêne à joints décalés. Le tapis du salon reste en place.
- Réfectoire et salle d’eau : carrelage antidérapant local. Gym et sas du stand : caoutchouc amortissant.
- Armurerie, équipement, logistique et départ : platelage acier. Le forum et les circulations reçoivent une chape ou un platelage selon le niveau.
- Les sols sont UV-métriques, groupés par étage et finition. Ils conservent le contour, le niveau et les collisions des dalles. Les seuils restent au ras du sol et le pool de lumières reste inchangé. Les espaces de vie gardent une tonalité chaude, les zones techniques une lumière de travail plus froide.
- Audio : les sons de pas enregistrés existants suivent les familles de surface (bois, métal, minéral et matériau amortissant) ; aucune nouvelle piste et aucun changement de réverbération globale.
- Tactile : deux doigts ne déclenchent plus un déplacement involontaire au relâchement. Le zoom du plan, le regard FPS et le joystick gardent leurs entrées distinctes.

Les scans minéraux et antidérapants viennent des actifs locaux déjà livrés de Ligne 9 ; l’acier et la chape réutilisent les jeux de cartes de la Planque. Les textures de parquet et de caoutchouc sont procédurales, avec dimensions et joints définis dans le moteur. En profil léger, les deux nouvelles surfaces scannées ne chargent pas leurs normales.

## Vérification de ce lot

59 tests ciblés réussis (navigation, retour du stand, portes, tenues, audio, géométrie des sols). Les nouvelles surfaces utilisent 12 maillages ; le total de triangles du sous-ensemble refuge et sols passe de 156 206 à 147 006 en profil léger. Ce compte n’est pas une mesure de FPS, ni un budget global de la scène. Les comparatifs utilisent les mêmes caméras et le même profil WebGL. Sous émulation iPhone (Chromium/WebGL, pas un appareil réel), le HUD reste visible et un appui relâché avec deux doigts ne déclenche aucun itinéraire.
