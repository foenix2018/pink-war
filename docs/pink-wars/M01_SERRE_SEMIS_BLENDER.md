# Niveau 1 · Les tables de semis de la grande serre

Référence avant : `7d4913eb36f703c7b68e5b7586c21a710d1e3a51`.

Quatre tables de multiplication s'alignent sur les cultures existantes. Chaque table porte quatre bacs de terreau, des jeunes pousses aux feuilles en relief, une ligne de goutte-à-goutte avec purge et une tablette de stockage. Le bassin, les plantations matures, l'arbre et le vitrage existants ne sont pas remplacés. Aucune lumière dynamique supplémentaire.

La position des tables et leur emprise tournée sont communes au rendu et aux collisions. La porte d'entrée, l'allée transversale devant le bassin et la commande du monte-charge restent dégagées. L'ombre locale sous les pieds suit l'option d'ombres.

Un seul GLB compressé (28 520 octets) charge sur approche. Quatre exemplaires partagent trois maillages instanciés et totalisent 5 296 triangles. Feuilles opaques géométriques, sans carte alpha ni texture réseau supplémentaire. Les bacs de secours restent visibles si le fichier ne répond pas.

Reconstruction du fichier Blender éditable et du GLB :

`blender -b -t 2 -P tools/build-m01-archives-serre.py -- /tmp/archives-serre.blend`
