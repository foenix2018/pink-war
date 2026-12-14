# Niveau 7 · Moulin des Sources

Les cinq pans du moulin et les trois fragments existants prennent une finition en moellons irréguliers : joints à la chaux, arêtes ébréchées, patine du pied des murs et couronnement disloqué dans le volume d'origine. Le vieux capuchon vert uniforme ne recouvre plus les murs. Deux petites cartes locales, refaisables avec `python3 art/m07/bake-mill-fieldstone.py` (Pillow + NumPy), ne concernent que le moulin.

La roue et son modèle Blender, la place de la vanne et du registre, le plan au sol, les accès et les collisions ne bougent pas. Une seule matière regroupe les pierres et fragments du moulin. Forêt, rivière et aqueducs reprennent le lot précédent sans retouche. Validation : tests M07, contrôles neritic et captures fixes du décor sous Chromium/WebGL ; aucun test sur iPhone physique.

V2 : 22 moellons et éclats réutilisent exactement la matière de la maçonnerie, autour des ruptures de mur. Le dessous est posé légèrement dans le sol. Les emprises excluent les murs, l'accès à la vanne, l'entrée et le volume de la roue. Aucune collision ajoutée ; l'herbe est masquée sous les seules pierres, pas sur tout le parvis. Même lot de rendu fusionné qu'avant (deux vues WebGL profil bas : appels identiques, 680 triangles nets supplémentaires).
