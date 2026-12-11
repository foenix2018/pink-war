# Chapitre 15 · abris de l’arène et de l’évacuation

## Références et choix par usage

* [NPS, Mystic Lake Patrol Cabin](https://www.nps.gov/places/mystic-lake-patrol-cabin.htm) : petit refuge alpin de service, toiture inclinée, parois fermées et entrée protégée. Non reproduit à l'identique.
* [OMS, VanMAT : stockage et transport du matériel](https://www.who.int/republicofkorea/news/feature-stories/detail/grab-and-go-vanmat) : rangement lisible d'un poste d'assistance et séparation avec l'accueil.
* [OMS, préparation logistique des équipes d'urgence](https://www.who.int/mongolia/news/detail/07-05-2025-building-national-capacity-for-emergency-preparedness-and-response) : les caisses, les communications et le matériel d'assistance sont visuellement distincts. Aucune photo ni marque utilisée comme texture.

| Emplacement | Fonction et architecture intérieure |
| --- | --- |
| Arène ouest | Premiers secours : murs émaillés clairs, soubassement bleu lavable, armoire murale, desserte Blender avec tiroirs, trousses et bouteille protégée sous le plan. |
| Arène est | Transmissions : panneau en ciment, plinthe graphite, platine et conduite murales, radio physique avec combiné filaire et registre. |
| Évacuation ouest | Accueil AEGIS : panneaux mats chauds, tableau d’émargement mural et registre distinct sur le meuble d’accueil. |
| Évacuation est | Réserve : panneaux d’atelier, protections basses et panneau de rangement, rayonnage avec mallettes et lots sanglés. |

Chaque abri comporte une couverture inclinée, une gouttière, une applique de seuil, un luminaire intérieur relié à sa gaine, une vraie baie vitrée et la porte existante. Les parements sont côté intérieur et s’interrompent aux baies. Les colliders, le sas de NYX et l’approche du VTOL sont inchangés. Chaque meuble d'origine Blender (4.3.2) reste dans son empreinte et pèse moins de 11 Ko compressé. L'éclairage utilise le pool plafonné du niveau. Aucun nouvel objectif, aucun interrupteur décoratif.

## Vérification

Mêmes caméras avant/après dans le moteur, Chromium/WebGL profil compact. La capture n’est ni un concept art ni une mesure sur iPhone ou MacBook. Les tests de parcours (77 points de quête et quatre pistes optionnelles, avec collisions du jeu), du mobilier, de sauvegarde et de progression restent indépendants. Le nouveau test enchaîne les 23 objectifs complets pour GHJU et LYLU : reprise sur sauvegarde, arrivée chez NYX, générateurs, cœur et retour par le sas, puis évacuation. Il simule les déplacements entre objectifs et l'issue des vagues ; il ne remplace pas une partie complète sur appareil.

Reconstruction des quatre maillages : `blender -b -t 2 -P tools/blender/m15_archive_reading.py`.
