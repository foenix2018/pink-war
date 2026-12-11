# Chapitre 14 · Logistique et transmissions AEGIS

Références : [salle de contrôle Estrack](https://www.esa.int/ESA_Multimedia/Images/2012/12/Tracking_network_control_room)
et [station de suivi ESOC-1](https://www.esa.int/media/esa-s-esoc-1-ground-station),
ESA. La salle de contrôle suggère une lecture à deux échelles, au pupitre et
sur le mur ; la station rappelle que poste opérateur, brassage et antennes ont
des rôles et des volumes distincts. Aucune image ni marque importée.

La pièce ouest de la baie AEGIS reçoit un vrai poste radio (casque, clavier
et écran), un siège, deux baies de brassage en retrait et une zone pour les
caisses de liaison. Le chemin de câbles monte des baies et rejoint le
passage mural vers les antennes existantes. La traversée extérieure du
circuit n’est pas remodélisée dans cette passe. Les deux écrans reflètent
la veille, la préparation, la transmission et l’envoi réussi.

L’entrée reste à l’est. L’allée centrale, l'objectif et le déclencheur
existant de 30 secondes ne changent pas. Les collisions des nouveaux
objets remplacent celles de l’ancien meuble. En cas d’asset absent,
les volumes occupés restent visibles.

Reconstruction : `blender -b -P tools/blender/m14_transfer_radio.py`.
Vérification : `node --test tests/m14-transfer-room.test.mjs tests/m14-revue.test.mjs`.
