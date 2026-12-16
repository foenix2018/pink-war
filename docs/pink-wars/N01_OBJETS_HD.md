# Niveau 1 · objets HD, passe ciblée

Les trois objets existants ont été retravaillés dans Blender sur leur emplacement d’origine : commande du groupe électrogène (carter, écran, fixations et câbles), poste radio A3 (dissipateur, optique, commandes et aluminium satiné), terminal VEILLE-4 des Archives (charnières, clavier, branchements et écran encastré). Les éléments de jeu et collisions restent inchangés.

Le GLB de chaque secteur remplace son précédent fichier. Aucun nouveau chargement de texture, aucune nouvelle lumière dynamique. Les trois fichiers passent de 2 887 768 à 3 003 568 octets (+115 800). L’export des sources `art/m01bis/build_{station,a3,archives}.py` se compacte avec gltfpack 1.0, options `-cc -ce ext -kn -km -ke -kv -vtf -vp 15 -vn 7 -si 0.96 -se 0.0005 -slb`.

Vérification : tailles, encombrements des pièces et accessibles aux abords, chargement des sept secteurs après la caserne et comparaison WebGL de trois vues identiques. Aucun relevé sur appareil physique.
