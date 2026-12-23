# iPhone : le niveau 1 ne sature plus la mémoire graphique (23 décembre 2026)

Retour : « le niveau 1 sur iPhone plante comme si le GPU ne suivait pas ».

## Ce qui a été mesuré

Sur un iPhone 14 Pro **émulé**, en rendu logiciel : ce sont des quantités, jamais des cadences.

| | Niveau 1 avant | après | Creuset avant | après | Niveau 18 avant | après |
|---|---|---|---|---|---|---|
| Mémoire graphique, pic | 300 Mo | 147 Mo | 250 Mo | 123 Mo | 329 Mo | 192 Mo |
| dont textures | 190 Mo | 71 Mo | 169 Mo | 68 Mo | 209 Mo | 114 Mo |
| Première image, appels de dessin | 896 | 324 | – | – | 1 095 | 634 |
| Première image, triangles | 1,32 M | 0,66 M | – | – | 2,78 M | 1,59 M |

- Première image du niveau 1 : tout le décor d'un seul bloc, 900 objets et 80 programmes à compiler.
- Passage en vue extérieure : 80 programmes recompilés d'un coup, image figée 0,8 s dans ce banc ; 12 programmes et 0,1 s maintenant.
- Les images avant / après sont identiques à l'œil (écart moyen 0,6 à 1,2 sur 255 sur huit points de vue).

## Ce qui change

1. **Textures compressées (`*.pwt.gz`, ASTC)** lues directement par la puce de l'iPhone, sans décodage : `tools/blender/commun/textures_iphone.py`. Les autres appareils gardent les WebP. À relancer après chaque cuisson de lumière.
2. **Sommets compacts** (`m18-rendu.js`, `decor-compact.js`) : 16 à 20 octets au lieu de 56, décodés par la carte graphique. Tout code qui lit la position d'un maillage de décor passe par `lecteur(geometry)`.
3. **Décor découpé en morceaux** de 14 m environ : ce qui est hors du champ n'est plus dessiné.
4. **Préparation zone par zone** pendant le chargement (`prechauffer`), et salle par salle dans le Creuset (`chauffer`).
5. **Nombre de lampes constant** (`light-budget.js`) : une lampe qui s'allume ou disparaît ne fait plus recompiler le niveau. Une lampe éteinte ou hors de portée n'est plus calculée, dans tous les niveaux (`shadow-reach.js`).
6. **Reprise automatique** (`graphics-recovery.js`) : si le téléphone retire quand même l'affichage, la mission repart à son dernier point de sauvegarde avec des textures plus légères ; deux relances en cinq minutes au plus.
7. Tenue du héros en 512 px sur téléphone, 640 px pour les bras.

## Règles à garder

- Ne pas dessiner tout un décor en une image sur téléphone.
- Ne pas ajouter ou masquer une lampe sans passer par `light-budget.js`.
- Mesurer avant et après : `node tools/mesure/iphone.mjs '<page>' '<condition prête>'`.

## Limites

Aucun essai sur un iPhone physique, ni mesure de cadence réelle. Sans iPhone, la cause exacte de l'arrêt n'est pas confirmée : la mémoire et la première image étaient les deux charges anormales.
