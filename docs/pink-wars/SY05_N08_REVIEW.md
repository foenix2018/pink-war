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

## V2 — modèle plus fidèle et marche stabilisée
- Casque redessiné en panneaux de couronne larges et disjoints, visor scarlet fin en retrait, mâchoire, oreilles mécaniques, deux antennes compactes.
- Épaules épaisses, plastron à badge central, armure de cuisses et de tibias imbriquée, genouillères, ceinture/pochettes, cables latéraux et profil de fusil redessinés. Surfaces externes chanfreinées à face triangulée (pas de fan en pointe), graphite plus métallique.
- Gait dédié au seul SY-05 : phase intégrée par distance, transition vitesse continue veille/marche/course; pied porteur avec trajectoire linéaire en repère local annulant la translation; transfert de pied à vitesse mondiale nulle aux contacts, pied en appui plat; marge de flexion au genou et lissage du bassin; balancement bras libre. Le mixeur natif REC-01 n'est plus mis à jour en parallèle pour ce châssis.
- Dans un essai à vitesse constante de 1,3 m/s, après stabilisation, le test local à 60 Hz mesure une vitesse moyenne de glissement des pieds en appui arrondie à 0,000 m/s (V1 : ≈0,620 m/s) ; vitesse angulaire maximale de joint ≈10,8 rad/s (V1 ≈81,9 rad/s). Même contrôle à 30 et 120 Hz, et transition repos/course/repos sans remise à zéro de phase.
- La page de revue interpole les positions de simulation à pas fixe, limite la résolution mobile et réduit adaptativement le ratio de pixels en cas de rendu lent. Aucun objectif de FPS matériel certifié sans test sur l'appareil.
- Cinq tests ciblés validés. Les autres châssis, les statistiques et les règles de combat restent inchangés.
