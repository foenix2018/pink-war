# M06–M07 — fret industriel et médical

Base `cab19b2`. M04–M05 PR #70 indépendante, aperçu réussi mais CI générale en échec.

M06 : conteneurs ISO empilés avec nervures, portes, verrouillage et pieds ; ajustement aux volumes existants. Pneus évidés, instanciés avec segmentation réduite en qualité basse. Séquence aléatoire du décor conservée.

M07 : caisses médicales détaillées dans la cour d'extraction (12 objets), appuis et anciens volumes individuels conservés ; layout de mission inchangé. Pas de nouveau téléchargement d'asset.

Tests ciblés ajoutés, pas encore exécutés localement. Pas de capture, d'audit complet de collision ou de mesure de FPS sur appareil. Les autres bâtiments et objets restent à améliorer.

## Suite M07 — centre de la Cascade, 1er décembre 2026

Commit `ef1e4d3` : deux réservoirs d'eau sur quatre pieds ancrés, brides, coupoles et conduites ; mât de communication à contreventements, quatre panneaux photovoltaïques inclinés à cellules séparées, trois mâts d'éclairage à double projecteur. Pièces incorporées aux lots statiques par matériau, segmentation réduite en profil low. Aucun changement des objectifs, de la navigation, du HUD ni des colliders existants. Aucun asset externe ajouté.

Recette : contrôles structurels du lot précédent réussis, aperçu Vercel réussi avant ce commit. Suite générale en échec et interrompue également sur main ; revue production et rendu navigateur non validés. Le nouveau commit nécessite une vérification de syntaxe, de géométrie et une capture réelle FPS/TPS/drone ; ne pas le déclarer validé ou livré en production avant confirmation.
