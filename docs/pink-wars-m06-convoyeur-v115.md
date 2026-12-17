# Niveau 6 : convoyeur de la chaîne lourde V115

Base V114 locale. Le rail x68 de z−8 à z52 conserve sa géométrie de collision,
ses sept berceaux mobiles à 1,20 m, les trois portiques d’inspection et les
huit bras. Les circuits et leurs interactions ne changent pas.

Reprise du bloc fixe : trois tronçons de charpente à semelles et pieds
boulonnés, plateau de retour protégé, panneaux de visite avec joints distincts,
poignées et aérations en retrait, rails de rive, rouleaux à épaulements,
paliers et axes, traverses de raccord, gaines prises sous le châssis et repères
de maintenance. Les rouleaux sont statiques ; la cadence originale des
berceaux ne dépend pas du décor. Le corps d’origine sert de repli.

L’export de Blender `tools/blender/m06_chain_conveyor.py` conserve les
tronçons indépendamment pour l’élimination hors champ. Le profil compact
télécharge 98 719 octets et rend 14 352 triangles sur le corps fixe, contre
280 570 octets et 35 640 triangles en standard. Les pièces statiques de chaque
berceau mobile sont également fusionnées par matériau, sans changer formes
ou positions. Les berceaux arrêtés ne réécrivent plus leur position chaque
image ; ceux en marche gardent le défilement d’origine. Ce ne sont pas des
mesures de FPS.

Pas de déploiement. La validation de ce convoyeur ne vaut pas revue complète
du niveau ou essai physique sur téléphone, tablette ou casque.
