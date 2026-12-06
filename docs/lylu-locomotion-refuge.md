# LYLU civil · locomotion de la tenue, sans charger l’armure

Sur les profils compacts, le premier affichage ne charge volontairement pas la
tenue. Le personnage civil retombait donc sur des séquences procédurales
jusqu’au chargement de la tenue. Le même retour aux séquences procédurales se
produisait lorsque la tenue retournait à la capsule.

LYLU a désormais une copie des 34 os de la campagne, avec les mêmes
enregistrements de mouvement et le même contrôleur pour le rythme des pas,
l’arrêt, le saut et les appuis. Ce rig ne possède aucun objet à dessiner et ne
charge aucune texture d’armure. Le squelette du corps civil conserve ses
longueurs et axes propres ; le transfert adapte le roulis des mains et recale
les semelles réelles sur le sol. Les positions assise, allongée, portrait et
les exercices dédiés gardent leurs propres poses.

Le petit paquet de calibrage est dérivé de la tenue existante avec
`node tools/export-lylu-motion-rig.mjs`, à relancer si la position des
articulations, les contacts de semelle ou la pose de référence de LYLU changent.
Les prises de locomotion restent celles de la bibliothèque de campagne.

La comparaison de validation anime le rig de l’armure et le rig sans
géométries avec les mêmes entrées et vérifie le repos, la marche avant,
arrière, latérale et diagonale, la course, l’accroupissement, le saut et
l’atterrissage.
