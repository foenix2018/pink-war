# SY-05 — refonte N-08
Référence artistique : concept utilisateur « Synthétique N-08 ». Identifiant canonique du jeu : SY-05 (form synth). Pas de nouvelle classe.
- Géométrie procédurale rigide, réellement utilisée par la fabrique : plaques fermées chanfreinées, dôme et visière segmentés, pivots, faisceaux de câbles, ceinture, armure de tibia et bottes. 17 os et fusil articulé.
- Profil mobile : réduction du maillage des câbles, suppression des vis de détail et marquages matriciels ; même silhouette, mêmes os et mêmes volumes. Les instances de même variante partagent les géométries.
- Les mouvements natifs existants (veille, marche, course, tir, couverture) sont retargetés. Le fusil au repos se tient le long de la cuisse, l'IK conserve les prises en visée et le canon coïncide avec l'origine des projectiles.
- Les volumes de tir ont été recentrés sur le nouveau corps. 250 PV de base, dégâts, cadence et IA tactique inchangés. Le niveau et les groupes d'apparition ne sont pas modifiés.
- Revue interactive : /sy05.html (WebGPU/WebGL, aperçu logiciel de secours), six modes et simulation réelle de l'arène à pas fixe pour la démo.
- Vérification : node --test tests/sy05-tactical.test.mjs. Le comparatif Blender est issu des maillages réels avant/après, sous le même éclairage et la même caméra orthographique.
- Aucun objectif de FPS sur iPhone/Dell/M2 n'est certifié sans mesure sur le matériel.
- Validation visuelle nécessaire avant fusion en production.
