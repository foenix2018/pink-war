# Niveau 6 : stockage des pièces de la chaîne lourde V114

Base : V113 locale. Les quatre travées sont aux centres x 48 / z 34 et 6, et
x 88 / z 42 et 14. Elles gardent la géométrie de collision d’origine
(2,8 × 6 × 2,4 m). Aucune modification du scénario, du convoyeur, de ses
bras, des boîtiers électriques, des sauvegardes ni du seuil V113.

## Modèles

Montants sur semelles, diagonales, brides et traverses, tablettes d’acier
patiné, butoirs de fond, protections de pied, repères de travée et patins
anti-glissement sous le matériel. Varier l’occupation : carters avec ouvertures
et flottements supprimés par des patins, connecteurs dans des tiroirs, modules
avec ailettes et prises en relief, mallettes de maintenance, bobines et logements
d’articulation de forme distincte. Tous les objets utilisent les matériaux
existants. Les lampes d’inspection sont posées sous les tablettes et réemploient
quatre sources du jeu, sans agrandir le groupe de lumières. La famille de meubles d’origine sert de
repli si le modèle requis manque.

Le fichier Blender éditable est généré par `tools/blender/m06_chain_parts.py`.
L’export groupe par rack et matériau pour garder l’élimination hors du champ
rack par rack. Le profil compact vient d’un fichier indépendant, sans
micro-visserie ni petits chanfreins ; il conserve la silhouette complète et
les matériaux nécessaires à la lecture. 133 997 octets et 16 856 triangles en
compact, contre 338 535 octets et 38 448 triangles en standard (−60,4 % d’octets,
−56,2 % de triangles sur ces quatre modèles). Ce n’est pas une mesure de FPS.

## Validation

Vingt tests ciblés couvrent le parcours, l’encombrement et la conservation des
empreintes, les deux profils et le repli. Aucun déploiement.
