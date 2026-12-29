# Pink Wars V75 — N16 : fluidité des transitions et de la présentation

Cette version cumulative conserve **intégralement V74** (prison V73 et N7/N8), sans toucher au N5 ou aux actifs Blender.
- Le niveau 16 reconstruisait ses ~2 650 colliders et le réseau de navigation à chaque objectif narratif, alors que seule l'ouverture de la porte change le monde physique. Reconstruire uniquement à l'initialisation, au changement de porte, à la restauration/reprise d'un checkpoint ou en cas de remplacement externe du monde. Les commandes de porte et d'énergie restent mises à jour à chaque objectif.
- Caméra 3P, abaissement accroupi, visée et occlusion des lens flares profitent du même index spatial, avec rayons exacts et ordre identique. Pour les longs rayons, découpage uniquement de la recherche des candidats ; le calcul final demeure sur le rayon complet.
- La visée et la caméra continuent d'utiliser les collisions d'origine (y compris les garde-corps), tandis que les flares et la posture gardent les collisions du moteur. Aucun visuel, matériau, éclairage, effet ni HUD supprimé.
- Essai différentiel sur 1 152 rayons de la carte réelle, porte ouverte/fermée, 3 456 requêtes de présentation : 9 153 216 colliders auraient été examinés sans index, 66 410 candidats au calcul précis avec index (-99,27 %). Résultats identiques. Ce nombre n'est PAS un facteur de gain FPS.
- 22 objectifs de campagne terminés en simulation avec GHJU et LYLU, reprise du checkpoint vérifiée. 3 reconstructions au lieu de 24 dans ce scénario comprenant une reprise : démarrage, reprise, changement de porte. Les 3 tests de campagne réexécutés après la modification de la mission.
- Tests précédents N16, optiques N6/7/8, stabilité et GPU : 20 réussis avant les deux derniers raffinements ; test différentiel final et raccord de l'entrée validés séparément. Pas de test physique iPhone, pas de mesure FPS complète ni de garantie sur le contexte WebGL.
- Version hors ligne. Aucun commit ni publication Vercel.
