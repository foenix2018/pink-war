# Niveau 17 — Le soulèvement des hommes : reprise zone par zone d'après la planche (12 décembre 2026)

Demande : « Modifie le niveau 17 zone par zone pour qu'il ressemble exactement à ça, à la perfection »
(planche en 3 × 3 : Barrage des Épars, Rue des ateliers, Place AEGIS, Abri des civils, Relais des insurgés,
Gare de fret, Carrefour ORDRE, Place de la résistance, Sortie vers HELIX).

## Chaîne de fabrication

- `art/m17/kit.py` : pièces communes en Python pur (façades haussmanniennes à travées de 3,2 m, rez-de-chaussée
  de boutiques, balcons en fonte aux 2ᵉ et 5ᵉ étages, mansardes en zinc, lierre en feuilles, chaussée pavée,
  trottoirs, flaques, barrières béton rayées rose et blanc, sacs de sable, caisses kaki au pochoir, gravats,
  tours d'échafaudage à projecteurs, guirlandes, candélabres). Chaque pièce déclare ses collisions.
- `art/m17/zones.py` : une fonction par zone, dans le repère du secteur (avance = vers la sortie).
- `art/m17/build.py` : Blender (module `bpy`) crée un objet par matière, enregistre le `.blend`, exporte le GLB
  compressé `dist/assets/m17/zone-N.glb.gz` et régénère `dist/m17-zones-data.js`.
- `art/m17/make_textures.py` : atlas des bannières, enseignes, écrans et pochoirs (`m17-enseignes.png`).
- `dist/m17-zones.js` : chargement de la zone courante et de ses voisines (une seule sur profil compact),
  matières PBR (textures Poly Haven CC0, voir `dist/assets/m17/LICENSE.md`), 4 lumières ponctuelles au plus
  (2 en compact, aucune en économe), retrait de l'ancien décor générique dans les zones construites.
- `dist/m17-layout.js` : les collisions des zones remplacent celles de l'ancien décor dans leur emprise ;
  les postes narratifs (poste de transmission PINK, relais civil Vesper, terminal d'archives) sont conservés.

## Ambiance commune

Ciel couvert de jour (Poly Haven « Overcast Soil », CC0), brouillard gris, soleil voilé et hémisphère clair,
pierre et pavés étalonnés vers le beige grisé de la planche.

## Avancement (9 zones sur 9)

Comparaisons « avant (jeu) / planche / après (jeu) » : `m17-planche-zones-1.jpg` (zones 1 à 3),
`m17-planche-zones-2.jpg` (4 à 6), `m17-planche-zones-3.jpg` (7 à 9), captures en rendu logiciel.

| Zone | Planche | Contenu reconstruit |
| --- | --- | --- |
| 1 | Barrage des Épars | rue haussmannienne étroite, passerelle à bannière PW entre deux tours d'échafaudage, chicane centrale, étal sous marquise rose, gravats, sacs de sable, caisses au pochoir, guirlandes |
| 2 | Rue des ateliers | ateliers ouverts sur le trottoir (établis, étagères, lampes suspendues, bouteilles de gaz, ardoises), tentes de marché roses, guirlandes croisées, perspective de rue à portique au fond |
| 3 | Place AEGIS | grande place pavée, hôtel de ville à colonnes, fronton à horloge, dôme et drapeau, estrade à portique et toile de fond, mât radio à parabole et balise, emblème PW peint au sol, marché couvert, candélabres à bannières |
| 4 | Abri des civils | nef d'église (colonnes, arcs brisés, voûte percée côté chœur, vitraux), lits de camp à couvertures rayées, paravents à l'emblème, tente médicale à croix rouge, réserves et palettes d'eau, bannière PW et statue au chœur |
| 5 | Relais des insurgés | atelier de brique sous charpente métallique : mur de commandement (emblème peint, plan de Paris, écrans, baies de serveurs), bureaux de veille, câbles, cour à antennes ouverte |
| 6 | Gare de fret | halle à verrière en fonte et pignon à horloge, voies sur ballast, wagons couverts rouges, wagons-citernes, portique jaune G-06 portant un conteneur, piles de conteneurs, quai |
| 7 | Carrefour ORDRE | rotonde d'angle drapée des bannières ORDRE, murs en T, portique « zone contrôlée », miradors à caméras, hérissons, voiture brûlée, brasero, affiche ORDRE ; centre laissé au combat |
| 8 | Place de la résistance | statue de bronze au drapeau PW sur socle « RÉSISTANCE », bougies et fleurs, arbres d'automne, tentes kaki de l'état-major (table à cartes), grandes bannières PW |
| 9 | Sortie vers HELIX | portique de sortie entre deux tours (bannière PW, panneau HELIX), chicane, hérissons, flèche peinte, conteneurs et clôture de dépôt, complexe HELIX à l'horizon |

Poids : 4,8 Mo compressés pour les neuf zones (382 Ko à 930 Ko par zone), 16 000 à 57 000 triangles par zone ;
le jeu charge la zone courante et ses voisines (une seule voisine sur profil compact).

Positions respectées : guides, parcours d'exploration (échantillonnés tous les 1,5 m), points de combat,
interactions, assemblée civile V17 (l'estrade de la place AEGIS est décalée pour elle), poste PINK et relais
Vesper conservés. Longueur des rues de liaison calculée d'après l'écart réel entre secteurs (31 à 51 m).

## Limites connues

- Composition proche de la planche mais pas identique : densité d'accessoires plus faible, aucun reflet
  d'écran (seulement le ciel en carte d'environnement), pas de fumée ni de rayons lumineux.
- Intérieurs (église, relais) éclairés par la lumière générale du niveau : plus clairs que la planche.
- Feuillage des arbres en volumes arrondis simples ; mur de commandement du relais encore peu dense.
- Les neuf secteurs n'ont plus d'abris génériques ni de meubles de salle (remplacés par les zones).

## Vérifications

- Captures dans le vrai jeu (rendu logiciel) comparées à la planche, zone par zone.
- `tests/442-m17-zones-planche.test.mjs` : taille des GLB, aucune collision sur les guides, parcours, points de
  combat et interactions.
- `m17-revue` (parcours guidés et d'exploration avec la physique) et les autres tests M17 passent.
- Tests adaptés aux secteurs reconstruits : `late-room-and-arena-shots` (N17 = 0 meuble générique),
  `m17-neighborhood-shelters`, `m17-revue` (les wagons de la gare remplacent l'ancien wagon). N14, N18, N20 de
  `late-room-and-arena-shots` et M03 de `world-collision-coherence` échouaient déjà avant ce travail.
- Rien n'a été essayé sur iPhone, Dell, Quest ou MacBook physiques.
