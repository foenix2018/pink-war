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

Ce lot est du décor Blender, pas un niveau jouable. L'ambulance vert CAM,
le dispensaire intérieur, les collisions et les optimisations de rendu
restent à construire ou raccorder. Les objectifs, dialogues, sauvegardes
et temporisations canoniques devront être reliés à la nouvelle géométrie
sur un point d'entrée de test indépendant, sans modifier les pages actuelles.
Les matériaux procéduraux devront être cuits pour WebGPU/glTF : le rendu
Blender n'est pas une mesure de performance du jeu.
