# Chapitre 14 · Contrôle réseau A, B et C

Les trois isolateurs de CONVERGENCE remplacent les commandes génériques. A et C
sont fixés au mobilier réseau existant ; B est vissé au mur du fond. Les boîtiers
chanfreinés, connecteurs, câbles et poignées de coupure sont modélisés dans Blender
et partagent un fichier PWM compressé. Les deux écrans de pupitre A et C
réutilisent chacun la même texture d'état que leur isolateur, sans nouvelle texture.

Les écrans reflètent l'attente, la disponibilité, la neutralisation en cours et
l'isolement. Si le nouveau fichier manque, la commande d'origine reste visible.
Aucun objectif, obstacle ou éclairage dynamique n'a été ajouté. Les commandes
conservent leurs temporisations de 15 secondes et peuvent être quittées après
activation. Les sauvegardes et l'accès à l'ascenseur sont inchangés.

Reconstruction de l'asset :
`blender -b -P tools/blender/m14_network_control.py`.

Validation locale : test de placement des trois supports, commandes A/B/C
avec les deux personnages, déplacements réels, temporisations et reprise
de sauvegarde. Comparatif WebGL au même point de vue (pas de mesure sur appareil).
