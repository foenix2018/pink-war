# Passe de cohérence des tirs
Référence : une ouverture visible laisse passer le tir, une pièce réellement traversée le retient. Les volumes de marche et de navigation gardent leur rôle. Les modèles de tir décomposés ne s’appliquent qu’à des objets dont la géométrie a été vérifiée.

## Lot passerelles et stand
- N13 : 88 sections de garde-corps. Traverses, montants, feux et câbles suivent le dessin. Les anciens segments de mouvement des rampes restent en place sans bloquer deux fois les tirs.
- N14 : 96 sections de garde-corps sur les terrasses et rampes. Les montants, traverses et câbles réels font obstacle ; les ouvertures restent libres.
- Stand : la barrière reste infranchissable à pied. Un tir peut passer dans la partie ajourée, mais pas par une traverse ou un poteau.
- Le viseur, l’aide à la visée, le dégagement de la bouche et la comptabilisation des cibles au stand utilisent maintenant les mêmes surfaces que les projectiles. Les interactions de proximité ne changent pas.

## Suite
L’[inventaire par niveau et mode](INVENTAIRE_COLLISIONS_TIRS.json) est une liste de contrôle, pas une preuve de correction complète. Il couvre N01–N20, les modes annexes et les séquences sans tir. Pour le N02 et certaines scènes chargées dynamiquement, vérifier également les corps dans le moteur. Régénérer avec `node tools/audit-pink-shot-cover.mjs`.

Ordre : N04–N10 (garde-corps, grilles et cloisons ouvertes), retour N01–N03 (décors de rue), N14–N20 (machines et meubles ajourés), puis contrôles Planque, Arène et Stand. Pour chaque lot, vérifier un tir dans le vide, un impact sur le solide et une route à pied intacte. Tester aussi la visée et les deux directions de tir lorsque le lieu le permet. Ne jamais rendre un mur plein traversable sous prétexte qu’il apparaît dans l’inventaire.

## Lot N04–N10
- N04 : quatre garde-corps du portique et des passerelles, sans toucher au parcours.
- N05 : trois bancs du quai et deux échafaudages. L’espace sous les assises et entre les montants ne bloque plus les projectiles.
- N06 : trois garde-corps et trois sections grillagées. Les points où un fil est visible correspondent au motif du grillage ; les vides restent libres. Les poteaux et le renfort supérieur restent solides.
- N07 : les deux anciennes boîtes de la clôture AEGIS laissent place aux traverses, barreaux, poteaux et plaques du modèle pour les tirs, sans modifier la navigation.
- N08 : deux garde-corps ajourés en toiture. Le panneau de passerelle visiblement plein reste solide.
- N09 : les 365 garde-corps exportés depuis Blender suivent les traverses et montants. Vérification des dimensions contre chaque ancien volume de déplacement.
- N10 : sept sections des passerelles de liaison et de la terrasse AEGIS reçoivent des rails métalliques visibles et leurs collisions de tir. Les écrans vitrés restent pleins.

Suite : décors des N01–N03, volumes ajourés de fin de campagne et contrôles sur les modes annexes. Le reste des vitrages, machines et mobiliers doit être vérifié objet par objet.
