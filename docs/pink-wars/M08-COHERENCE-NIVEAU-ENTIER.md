# Les Ordres de JANUS · modernisation du niveau
Le cœur d’interconnexion Blender est conservé. La palette du niveau s’aligne sur
l’acier sombre et le béton froid, avec magenta réservé au réseau JANUS, cyan
pour l’information et les archives, blanc légèrement chaud sur les accès.

| Zone | Reprise |
|---|---|
| Entrée de service | Casquette de guérite ancrée, lampe sous la tôle, guidage au sol |
| Quai | Guichet abrité, luminaires d’approche, joints de dalle non alignés, seuils et butoirs de chargement |
| Ateliers | 8 bras Blender de convoyage + 4 postes Blender de métrologie, rails fixés sur les chaînes, 6 lampes suspendues sur bandes pleines |
| Interconnexion | Cœur conservé, départs de câbles au niveau de la dalle, sol acier mat et découpes larges irrégulières |
| Couloir | Montants de seuil, boîtiers muraux, lignes techniques basses sans panneau de direction ajouté |
| Sécurité | Écrans muraux encastrés hors passage des archives, lumière froide et dalle résine |
| Archives | Retours nord et ouest, capots au sommet des baies, repères discrets et éclairage dans les allées |
| Galerie nord | Boîtiers diagnostic en applique sur le mur de la tour, raccords de sol non quadrillés |
| Supervision | Ruban de contrôle fixé à la couronne avec interruption à l’entrée, maintien de l’écran existant |
| Toit de l’antenne | Platines d’entretien, cheminements, lampe installée sur le poste, palier déblayé |
| Ascenseur | Déflecteur ancré à la façade au-dessus du passage, lumière sur le seuil |

- Six retours de façade complètent les bords des ateliers, de la sécurité,
  des archives et de la supervision. Leur maillage et leurs collisions sont
  alignés sur les nouveaux tronçons, hors des ouvertures du parcours.
- La variation d’usure est calculée en coordonnées monde. Les joints ne sont
  plus une grille régulière. Pas de nouvelle texture ni de couche de sol en
  doublon pour cette variation.
- Les sources sont orientées depuis leurs luminaires et la réserve active reste
  à trois ou six. Les fentes de toiture et les accès des rampes restent libres.
- Les scénarios, portes, interactions, progression, HUD et sauvegardes ne sont
  pas modifiés. Le même système de collisions reste chargé par les deux modes.

Les deux bras sont reproductibles avec Blender 4.3.2 :
`blender -b --threads 2 --python-exit-code 1 -P tools/pink-wars/build_m08_workshop.py -- /tmp/janus-workshop`.
Compresser les deux GLB avec `gzip -n9c` dans `dist/assets/m08/models/workshop/`.
