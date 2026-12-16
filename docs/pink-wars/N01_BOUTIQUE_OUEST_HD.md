# Niveau 1 · Boutique ouest, objets HD

- Caisse : écran incliné sur un support articulé, tiroir avec serrure et poignée, alimentation raccordée, imprimante avec fente et ticket imprimable en décor.
- Deux vitrines froides : une seule vitre par porte, transparente avec une réponse réfléchissante, cadres satinés, véritables poignées, clayettes, ouïes et stock de bouteilles et canettes variées. L’ensemble reste hors tension, sans nouvelles sources lumineuses.
- Comptoir, implantation des meubles, barrières, façade et traversée de la vitrine inchangés. Aucun nouveau collider ni nouveau téléchargement de texture.

GLB Blender : 953 852 octets contre 868 632 (+85 220), 60 088 triangles contre 56 502, quatre groupes de rendu de plus uniquement dans la boutique. Essais de transparence à une seule surface, dimensions, traversée complète et captures WebGL à positions identiques.

Régénération : `blender -b -t 2 -P art/m01bis/build_west_shop.py -- /tmp/output` puis gltfpack 1.0, options `-cc -ce ext -kn -km -ke -kv -vtf -vp 15 -vn 7 -si 0.96 -se 0.0005 -slb`.
