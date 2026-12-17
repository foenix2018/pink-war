# V122 · métal en fusion, poches et robots de chaîne

Dans la fonderie de Vesper-Nord, la matière animée du chenal et de la
coulée est maintenant une texture procédurale mise en cache, avec un
centre plus chaud, des veines dorées et des bords refroidis. L’animation
défile en UV ; la lumière chaude provient de la source du four, sans panneau de halo rectangulaire.
Le bec, la chute et le chenal conservent leurs points de raccordement.

Deux machines de coulée sont remplacées par des poches montées sur des
châssis ancrés, avec de vraies cuves ouvertes et doublées, des frettes,
tourillons, paliers et marches. La poche suspendue garde sa chaîne,
sa position et son balancement ; son bain prend la matière révisée.

Les sept silhouettes d’assemblage du convoyeur utilisent trois modèles
décoratifs Blender : structure ouverte, assemblage en cours, puis blindage
et optiques. Ancrages, plateaux, positions, progression de la chaîne et
règles d’arrêt des disjoncteurs sont inchangés. Chaque modèle est partagé
par ses copies plutôt que d’être reconstruit par robot. Ces modèles ne
pilotent aucun comportement de combat.

L’asset dispose d’un export compact, d’un export standard et d’un repli
sur le décor d’origine. Source : `tools/blender/m06_hot_plant.py`.
