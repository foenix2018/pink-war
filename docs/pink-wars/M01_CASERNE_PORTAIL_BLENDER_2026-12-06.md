# Vesper 07 : ouverture de la remise

Premier ensemble mur–porte de la reprise Blender du chapitre 1. La maçonnerie en brique conserve ses deux piédroits et sa baie de 5,00 × 4,20 m. Le kit reprend les retours, le linteau, la marquise pliée, le seuil affleurant et les glissières suspendues. Le tablier se lève et s'enroule sous la toiture sur neuf sections réutilisant le même maillage. La porte, l'interrupteur et les sons conservent leurs identifiants.

Le modèle est chargé à l'approche du hangar. Le portail historique reste fonctionnel si le fichier ne peut pas être chargé. Le passage au sol reste bloqué après la commande jusqu'à ce que le bord inférieur du tablier dégage 2,40 m, puis la collision de la porte est retirée ; celle du linteau reste en place. Les sauvegardes ayant déjà ouvert la porte la restaurent ouverte.

Source éditable : `blender -b -t 2 -P tools/build-m01-bay-door.py -- /tmp/Caserne-07-Portail.blend`. La source regroupe les trois pièces exportées : bâti et rails, section articulée, joint et poignée de seuil. Les pièces utilisent les matériaux intrinsèques du modèle sans télécharger de texture supplémentaire.

Recette : `node --test tests/m01-blender-bay.test.mjs tests/m01-caserne-portails.test.mjs tests/industrial-hardware.test.mjs`. Attendus : l'accès est fermé avant la commande, reste fermé à mi-course en dessous de la cote de sécurité, devient traversable sans saut lorsque les sections dégagent l'ouverture ; le nouveau cadre ne rétrécit pas la baie.

Lot suivant : entrée de service et porte intérieure de la remise. Cette passe ne couvre pas encore toutes les portes du chapitre.
