# Niveau 16 · Quartiers médicaux

Retouche du panneau 03 de la planche originale. Les Archives et les soins sont reliés sur le niveau de sol existant, par un corridor couvert qui passe d'un éclairage chaud à un éclairage clinique froid. Il remplace la marquise et les trois îlots extérieurs de cette liaison, et ne crée ni porte à actionner ni étape de mission.

La zone de soins contient quatre brancards articulés aux proportions réelles et leurs chariots, rails de sécurité, roues, scopes, leads et draps. Les rideaux sont plissés en volume et attachés à des rails suspendus. Le poste d'observation derrière le vitrage est une petite annexe physique, avec ses murs, ses instruments et son éclairage. Les panneaux en béton, la peinture rose assourdie, les réseaux ou prises murales et les zones plus humides du sol distinguent le quartier du fini des Archives. Les postes secondaires servent à la préparation et au stockage, plutôt qu'à dupliquer des lits rudimentaires.

Les trajectoires, la sortie vers la Salle des mémoires et la lecture des dossiers de transfert conservent leurs positions. Le poste vitré reste fermé. Les brancards ont un volume de contact bas, distinct de celui du chariot. Le plan du couloir et de l'annexe est partagé entre rendu et collision.

## Reproduction du mobilier

`blender -b --factory-startup -t 2 -P tools/build-m16-medical-meshes.py -- /chemin/vers/dist/m16-medical-meshes.js`

Les pièces Blender sont réutilisées par instance. Les tissus, textures du lieu et scopes sont générés localement, sans nouvelle ressource externe. Les options Drone et Créateur donnent trois angles pour inspecter les formes et la liaison. Les captures de comparaison utilisent la scène du jeu aux mêmes angles et le même profil.
