# Pink Wars — Prisme et Impulsion

Cette tranche améliore le VORTEX AR-7 et l’atelier nanométrique existant dans le jeu. Les ajouts sont strictement des accessoires de science-fiction pour le moteur du jeu, et ne documentent aucun fonctionnement réel.

- Le VORTEX reçoit deux carénages latéraux facettés, isolés du témoin rose de munitions. L’axe de mire, le repère de la main et le point de sortie du tir dans le moteur restent inchangés.
- Le **Prisme AEGIS ×1,8** s’ajoute à l’origine, au Reflex ×1,2 et au Survey ×3. Son châssis hexagonal translucide distingue l’option intermédiaire. Il se débloque avec le plan **Recycleur de champ** du chapitre 4.
- La **Cellule Impulsion** s’ajoute à la cellule standard et à la cellule de réserve. Sa coque ovoïde et ses deux traits lumineux la rendent identifiable. Elle se débloque avec le **Condensateur de bouclier** du chapitre 2.
- La cellule Impulsion réduit la capacité d’environ 20 %, selon l’arrondi, et le temps de recharge de 26 %. La cellule de réserve ajoute 25 % de capacité et 12 % de temps de recharge. La cellule standard ne change pas. Exemple en jeu avec le VORTEX : 29 / 36 / 45 charges selon la cellule.
- L’atelier rend le compromis visible, y compris avant le déblocage, avec le nom et le chapitre du plan. En mode essai, le profil est isolé de la campagne.
- Aucun changement des formats de sauvegarde. Les anciens montages restent reconnus, les nouveaux sont propres à chaque personnage et à chaque arme. En campagne, le montage reste réservé à la planque. L’animation de recharge suit l’accessoire installé et le retrait restaure les pièces d’origine.

Vérifications automatisées : anciens profils sauvegardés, plans requis, séparation GHJU/LYLU, changement de capacité, rechargement réel dans la simulation, géométrie finie et animation des cellules. Aucun changement de production.

## Deuxième passe — NEXUS V9 et THORN V8

- NEXUS : joues extérieures facettées à insert cyan, pour un profil compact immédiatement lisible. THORN : deux arcs de coque ocre, au-dessus des lignes bleues existantes, pour un profil de module lourd. Ces éléments sont purement visuels, groupés avec les matériaux existants.
- Sur NEXUS, les cellules amovibles s’alignent désormais sur le siège visible, pas sur l’origine de la géométrie animée. Sur THORN, la cellule d’origine n’est plus fusionnée à la coque : elle se retire réellement à l’installation d’une cellule compatible. Les recharges suivent les animations de jeu existantes.
- Sur les deux modèles, le viseur d’origine se masque lorsqu’un autre viseur est installé. Chaque module retrouve sa propre ligne de visée dans le moteur, sans superposition du réticule d’origine. Retour au montage d’origine possible, sans changement des repères de tenue ni des statistiques de base. Les pièces démontables restent regroupées en quelques lots de rendu.
- Contrôles : 36 tests ciblés passent (persistance, assemblage, siège correct, rechargement et visée). L’assertion de budget de rendu ARES du test historique 341 échoue aussi sur `main` ; ARES n’est pas modifié dans ce lot. Comparaison WebGL à cadrage comparable à partir des modèles réellement installés par le moteur. Aucun déploiement.
