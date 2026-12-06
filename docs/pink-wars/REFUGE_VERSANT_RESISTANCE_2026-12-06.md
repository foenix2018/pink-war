# Le versant de la Résistance

Le refuge AEGIS s’étend depuis la cour du cerisier, sur la terrasse sociale à −4,60 m. De l’ouest à l’est, quatre accès desservent l’école du refuge, le bureau AEGIS, les archives et l’atelier de survie. Le nouveau versant occupe 46,7 m de largeur. Les salles suivent la paroi et se desservent depuis la même allée. L’escalier des services se trouve à l’est du versant.

- L’école dispose de six bureaux avec sièges et cahiers, d’un bureau de professeur et d’un tableau d’exercice d’évacuation.
- Le bureau AEGIS rassemble deux consoles de veille, des classeurs et un tableau des secteurs de secours.
- Les archives réunissent les boîtes de conservation, un fichier et une table de consultation. Leurs notices complètent l’historique des missions disponible à la bibliothèque.
- L’atelier de survie contient un établi outillé et deux filtres à eau, leurs canalisations, vannes et pupitres.

Le contour rocheux, sa voûte et le puits sont des maillages Three.js éditables. La réservation du puits se trouve dans l’axe du cerisier. Son passage mesure environ 6,4 m à la base et s’évase à la surface. Une lumière chaude éclaire le feuillage par le haut et des plans transparents à bords progressifs matérialisent les poussières. La baie de l’appartement conserve son rendu de Vesper. Le mode Plan masque la voûte pour lire l’aménagement, tandis que le drone démarre sous la roche au-dessus de la cour.

Le profil compact regroupe la roche en huit lots de maillage et utilise deux textures. Le profil détaillé ajoute le relief par normal map. Le scan **Rocky Terrain** d’Amal Kumar est repris des ressources CC0 existantes. [Source et licence](../../dist/assets/cc0-m13/LICENSE.md)

Le modèle de référence est le commit `4a140ad8`. Les comparatifs utilisent le moteur du jeu avec les mêmes coordonnées de caméra et le profil compact. [Cour et versant avant/après](REFUGE_VERSANT_AVANT_APRES.jpg)

Les tests du refuge couvrent la marche entre les zones avec les vrais colliders, l’accès aux portes, les positions d’interaction, les surfaces et la réservation dans la roche. Les contrôles navigateur sont réalisés avec Chromium. Les performances sur iPhone 14 Pro et Apple M2 restent à mesurer sur les appareils concernés.

Les 145 tests ciblés du refuge et de ses systèmes associés passent. Le parcours des quatre postes et la cour ont été contrôlés dans Chromium sous WebGL, avec un écran bureau et un profil mobile émulé. Le même contrôle a réussi sous WebGPU logiciel dans Chromium. La suite générale a signalé des échecs hors du refuge, dont cinq reproduits à l’identique sur le commit de référence.
