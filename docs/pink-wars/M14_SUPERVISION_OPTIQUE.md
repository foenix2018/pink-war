# Chapitre 14 · Supervision optique PINK

Dans la petite salle à l'est du noyau, la baie d'origine est remplacée par
un modèle Blender au même emplacement et dans la même emprise au sol. Les
cartouches, connecteurs, et deux conduits sont modélisés. Les conduits relient
la baie à un moniteur sur la cloison du fond, au-dessus du passage à hauteur
de tête. Les deux moniteurs partagent une texture et indiquent l'état réel
du nœud local : veille, couplage, puis transmission interrompue.

Cette installation n'est pas une nouvelle commande. Elle ne modifie ni
les objectifs, ni les portes, ni les sauvegardes. L'ancienne baie reste en
place si le nouveau fichier n'est pas disponible.

Reconstruction : `blender -b -P tools/blender/m14_optical_supervision.py`.
Vérification : `node --test tests/m14-optical-supervision.test.mjs tests/m14-revue.test.mjs`.

## Aménagement du poste opérateur

Le mur nord accueille le poste de travail et son siège, deux moniteurs de
diagnostic distincts (fibres et liaison), un écran de statut mural, et les
passages de câbles vers les moniteurs. La baie optique reste clairement
séparée pour la maintenance. L’accès depuis l’ouest et l’allée jusqu’à la
baie sont vérifiés dans les deux sens pour GHJU et LYLU. Les quatre nouveaux
volumes de collision épousent le bureau et la chaise, sans modifier la mission.
Le siège et les écrans sont décoratifs ; aucun nouvel interrupteur.

Reconstruction : `blender -b -P tools/blender/m14_supervision_workstation.py`.

## Passe d'architecture de la salle · références visuelles

- [Salle principale de l'ESOC, ESA](https://www.esa.int/media/esoc-mission-control-room) :
  distinguer l'écran de situation, qui se lit depuis l'entrée, des diagnostics
  à portée des opérateurs. Adapter à deux postes, non à une salle de grande taille.
- [Centre de contrôle du CERN](https://home.cern/cern-announces-start-up-date-for-lhc/) :
  postes spécialisés côte à côte et dégagement commun en retrait, pour une
  supervision technique plutôt qu'un bureau isolé.

Application : pupitre partagé de 5 m à ailes chanfreinées, deux places assises,
grand écran de situation, diagnostics spécialisés, parois techniques doublées,
passage de câbles en partie haute et circulation au sol préservée. Couleurs
bleu ardoise et acier, avec éclairage froid et rose réservé à l'état actif.
Les marques, images et écrans des lieux de référence ne sont pas repris.

Référence déjà repérée pour la pièce suivante, Transmission :
[centre de contrôle du réseau Estrack](https://www.esa.int/ESA_Multimedia/Images/2012/12/Tracking_network_control_room).
