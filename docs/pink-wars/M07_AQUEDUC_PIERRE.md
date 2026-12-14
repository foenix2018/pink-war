# Niveau 7 · Les deux aqueducs

Passe de finition sur la traversée de la cascade et l'aqueduc de sortie. Des assises de pierre irrégulières remplacent la texture de brique à carreaux. Dimensions de projection distinctes sur chaque face, joints patinés, relief de surface, coloration plus humide au pied des piles et disparition des coiffes de mousse en blocs. La galerie haute reprend la pierre taillée de la voûte. Entre les onze voussoirs d'une arche, dix clés de mortier légèrement en retrait ferment les anciens interstices; aucune emprise nouvelle dans le passage.

Même terrain, même tracé et mêmes volumes de collision. Les portées effondrées restent ouvertes. Quatre petites textures locales originales, refaisables avec `python3 art/m07/bake-aqueduct-stone.py`. Merge des pierres et joints par matériau, sans nouveau shader. Test local `node --test tests/m07-*.test.mjs`, comparatif WebGL à caméra fixe; pas de mesure sur iPhone.

Ce lot contient la passe précédente des clairières ProcThreeTree et ses réglages de visibilité. Il se superpose à la production `dbfe244198cd43d20ae748b66b75d5195adcd77e`.
