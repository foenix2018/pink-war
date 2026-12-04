# AEGIS | Sas de qualification

Lot distinct du stand de tir. Depuis le niveau de service, l’accès reçoit un portique évasé à flasques formées, fixations sur le mur et repères lumineux. La plaque du sas fait face à l’arrivée et ne traverse pas l’ouverture. Aucun ajout n’entre dans l’enveloppe des vantaux.

Le comptoir remplace le modèle générique de la zone. Il garde son encombrement au sol. Les pièces ne sont pas des images : plateau chanfreiné, flancs en tôle pliée, plaques démontables, porte-registre, crayon, rampe de rangement et casques antibruit en volume. Les casques ont un arceau courbe, deux coussinets et coques distincts. La plaque du poste rejoint le mur ouest par un support métallique, sans concurrencer le passage central.

Objets originaux pour le moteur Three.js et sa voie WebGPU, avec le même secours WebGL. Les maillages fixes réutilisent les lots instanciés et la réserve de lumières d’AEGIS. Pas de nouvel asset à charger, pas de modification des stations, des collisions, du gameplay ou de la sauvegarde. Référence avant : 125b45e. Le déploiement automatique de cette branche est désactivé.

## Contrôles
- 152 tests ciblés réussis.
- Trois vues avant/après à caméra identique dans la planque, avec Chromium en profil iPhone paysage et rendu WebGL.
- Rendu WebGPU natif de l’art du refuge contrôlé isolément avec SwiftShader : 453 appels de dessin, 7 130 pièces instanciées dans l’ensemble du refuge. Ce ne sont ni des mesures sur iPhone, ni des chiffres de performance.
- Depuis le sas en profil iPhone émulé, le chemin piéton atteint la station, la porte est actionnée, le stand s’ouvre et sa commande de retour mène au bon accès dans la planque.
