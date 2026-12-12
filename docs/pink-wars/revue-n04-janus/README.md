# Chapitre 04 · Station Est de JANUS

La route jouable est `/niveau4.html`. Dans le sélecteur, ouvrir **La Brèche Violette**. Le mode créateur permet aussi d’examiner l’environnement en drone.

[Voir la planche des dix secteurs dans le moteur](station-janus.jpg)

## Captures du jeu

| Secteurs | Avant / après |
|---|---|
| Quai, sas, cour, hangar et atelier | [Cinq comparatifs](secteurs-01-05.jpg) |
| Relais, passage nord, stabilisateurs, portique et archive | [Cinq comparatifs](secteurs-06-10.jpg) |
| Pont roulant, transformateur, gardien en phase active et rame sanitaire | [Gros plans](details.jpg) |
| Images originales, 960 × 540 | [Avant](avant.zip) · [Après](apres.zip) |

Les dix vues d’ensemble proviennent des caméras de secteur du jeu, avec GHJU, sous Chromium WebGL sur Linux, profil équilibré et champ de vision de 66°. Chaque paire conserve la même caméra. Les quatre vues supplémentaires partent d’une reprise du chapitre au stade des stabilisateurs. Les prises de vue utilisent le rendu de la scène, sans HUD. La vue de secteur du portique montre sa structure avant la rencontre. Le gros plan utilise le gardien de la mission.

Le décor initial est celui de `349beac5`. Les dix vues ont été reprises à résolution fixe après détection d’une baisse de résolution adaptative dans les premières captures. La refonte est dans `68aca230`, puis `6bd2faa4` pour l’orientation de la lampe de lecture. La branche inclut également les changements publiés sur `main` jusqu’à `0e96903f` (fusion `5a1a7944`).

## Objets et espaces

| Secteur | Modifications |
|---|---|
| Quai | Voûte des trois voitures sanitaires, extracteurs en toiture, bande de livrée, fronton de la gare, ciel couvert. |
| Sas | Contreventements des portiques, marquage de contrôle, dalle et béton de parement. |
| Cour | Trois tours de refroidissement à coque ouverte, ouvrage de liaison, bâtiments techniques, deux conduites sur selles et brides. |
| Hangar | Drone de maintenance suspendu avec ailes en flèche, nacelles, optique ventrale et élingues, chariot du pont repositionné dans l’axe libre, nouvelles fermes métalliques. |
| Atelier | Lames des serveurs en métal patiné, groupes de voyants ambre et rose, identification de travée et dalle technique. |
| Relais est | Jauge sur la cuve du transformateur, tableau identifié, parements et sol d’atelier. |
| Passage nord | Retour de refroidissement en tôle, bandes de repérage sur le tube et plaque de maintenance. |
| Anneau | Couronne de manutention sur rayons et consoles, garde-corps, quatre pans de couverture, ouverture centrale au-dessus de la colonne rose. L’intensité du confinement suit les trois stabilisateurs. |
| Portique | Éclairage de travée, suspentes, bannières et plaque BS01, partie arrière abritée sous la couverture du réacteur. |
| Archive | Rayonnages de dossiers, écran cathodique PINK en Doto, lampe articulée orientée vers le registre et lumière de lecture atténuée. |

La géométrie des nouvelles structures est éditable dans `dist/m04-station-fabric.js` et assemblée par secteur et matériau. Les collisions de la couronne épousent son périmètre. Les collisions balistiques des conduites et du drone distinguent les parties pleines des vides. Les finitions de paroi et de sol utilisent une projection à échelle métrique.

Les sources des plaques et de l’affichage du terminal sont dans `art/m04bis/`. Les textures de béton, acier et chaussée réutilisent les scans Poly Haven CC0 déjà embarqués et documentés. Les deux nouvelles images locales totalisent 126 256 octets. [Provenance des matériaux](../../../dist/assets/m04/sources.json) · [Ciel couvert](https://polyhaven.com/a/overcast_soil_puresky)

## Vérifications

- 71 tests ciblés réussis. Ils couvrent entre autres le parcours des deux héros, les relais, les stabilisateurs, les reprises, les tirs entre éléments, les rampes et l’accès à l’archive.
- WebGL et WebGPU sous Chromium Linux avec rendu logiciel. Inspection des dix caméras de secteur. Sur le profil normal, le compteur du décor indique 472 950 triangles statiques assemblés pour toute la station et cinq sources locales simultanées. Sur le profil compact, 274 642 triangles et trois sources. Ces nombres portent sur la scène construite et ne mesurent pas les FPS.
- Parcours de LYLU sous Chromium avec émulation iPhone 14 Pro et WebGL, depuis le quai jusqu’au stade `fin`. Les commandes de recette déplacent le personnage, accélèrent les temporisations et terminent les combats. La phase du gardien et la consultation finale sont déclenchées par la logique de mission.
- Les deux appels externes Google Fonts du jeu sont bloqués dans cet environnement. L’affichage Doto du terminal est embarqué. Aucun test sur iPhone, MacBook ou casque physique. Les performances thermiques, une partie manuelle complète et la fidélité artistique finale restent à valider.
