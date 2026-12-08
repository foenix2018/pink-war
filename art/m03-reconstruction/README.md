# Le Convoi des Oubliés · Reconstruction indépendante

Le décor est généré dans une scène Blender vide ; aucun maillage de l'ancien
chapitre 3 ou du 3bis ne sert de fond. La planche d'Antony est la référence
visuelle. Cette branche ne remplace ni ces entrées ni le déploiement public.

## Lot 01 · Avenue des Secours

```sh
blender -b -t 8 -P art/m03-reconstruction/build_avenue.py -- /tmp/vesper-avenue
```

Le script produit un fichier Blender éditable et deux véritables rendus de
la scène, sol et aérien. L'axe de l'ambulance (16 m), les trottoirs, les
appuis du viaduc, le retrait des étages et l'ouverture sous l'auvent sont
construits dans des volumes distincts. L'éclairage orange vient de chaque
candélabre. La lumière froide vient du ciel ; l'asphalte a une rugosité
variable et les zones d'eau ont un matériau à part.

Ce lot est du décor Blender, pas un niveau jouable. L’intérieur du dispensaire, l’animation et les collisions du convoi,
et les optimisations de rendu
restent à construire ou raccorder. Les objectifs, dialogues, sauvegardes
et temporisations canoniques devront être reliés à la nouvelle géométrie
sur un point d'entrée de test indépendant, sans modifier les pages actuelles.
Les matériaux procéduraux devront être cuits pour WebGPU/glTF : le rendu
Blender n'est pas une mesure de performance du jeu.

## Ambulance d’Inès · source et adaptations

- Source : [Ambulance (Hospital Wards and Clinic Operations), 3DAssets.dev](https://3dassets.dev/assets/hospital-wards-and-clinic-operations-ambulance-0f51f524), [GLB v1](https://cdn.3dassets.dev/assets/23651/v1/model.glb), [CC0 1.0 universel](https://creativecommons.org/publicdomain/zero/1.0/).
- Original intact dans `ambulance-3dassets-v1.glb`, SHA-256 `c9a9eff12273fb06480f986001c8142531b34a9a9de96c046987365cba82c1ba`.
- Dans Blender : palette CAM olive/kaki, peinture délavée, grain mat et marquage ivoire de secours. La géométrie d’origine garde les roues et les éléments arrière distincts.
- Modèle source : 1 804 triangles, 75 656 octets, environ 6,60 × 2,48 × 3,04 m. Les pneus touchent la chaussée et le modèle est garé près de l’annexe sans empiéter sur l’axe central. Les adaptations de matériau sont à cuire avant une future intégration WebGPU/glTF.
