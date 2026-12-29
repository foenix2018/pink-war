# Pink Wars V79 — tâche 1, planque

Calcul en CPU optimisé dans le moteur, sans changer l'apparence du cel shading ou supprimer les effets. Les mêmes obstacles, semelles, sols et rayons restent utilisés. Deux indices distincts : mobilier et architecture statiques, vantaux/équipements mobiles synchronisés après leur animation, avant la physique. Une autre grille donne à la caméra et aux lens flares les seuls obstacles potentiels. Les résultats exacts ne changent pas. Les contacts identiques des semelles au même instant sont mis en cache et invalidés après mouvement/porte (aucune approximation de position). Pas de nouvelle ressource WebGL.

Test comparatif sur le plan de la vraie planque (2 030 obstacles, dont R&D), 2 040 appels semelles, 272 rayons caméra et 272 rayons optiques :
- 1 020 contacts semelles répétés évités ; un seul index statique construit malgré 40 changements de portes, qui ne reconstruisent que l'index mobile.
- 2 070 600 candidats bruts → 2 530 contrôles précis pour les pieds.
- 1 070 048 candidats bruts → 14 218 contrôles caméra/optique.
- Résultats strictement identiques dans tous les cas testés. 17 tests ciblés réussis (cel shading 5-tap, mise à jour des nouveaux modèles, R&D et collisions réelles), 1 test différentiel réexécuté après durcissement du cache et réussi.
- Une ancienne assertion d'un test indépendant du profil iOS Ultra attend une qualité campagne 'low', alors que le code publié retourne 'high'. Les fichiers concernés sont intacts et l'écart était déjà présent. Ne pas abaisser la qualité sans validation. Les 3 tests GLB du R&D initialement bloqués par le checkout partiel passent après récupération de l'actif publié.
- On n'a pas mesuré de FPS ni de consommation GPU sur l'iPhone physique. Pas de garantie de résolution des pertes de contexte, et pas de test du rendu complet en cel shading sur matériel réel.

V78 intégrale, modèles Blender conservés, aucune publication.
