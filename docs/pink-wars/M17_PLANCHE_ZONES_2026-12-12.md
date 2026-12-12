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

## Avancement

| Zone | Planche | État |
| --- | --- | --- |
| 1 | Barrage des Épars | rue étroite haussmannienne, passerelle à bannière PW entre deux tours, chicane centrale, étal sous marquise rose, gravats, sacs de sable, caisses, guirlandes |
| 2 à 9 | — | à faire |

## Vérifications

- Captures dans le vrai jeu (rendu logiciel) comparées à la planche, zone par zone.
- `tests/442-m17-zones-planche.test.mjs` : taille des GLB, aucune collision sur les guides et parcours.
- `m17-revue` (parcours guidés et d'exploration avec la physique) et les autres tests M17 passent.
- `late-room-and-arena-shots` : N17 compte un meuble de salle de moins (secteur 1 remplacé) ; N14, N18, N20
  échouaient déjà avant ce travail.
- Rien n'a été essayé sur iPhone, Dell, Quest ou MacBook physiques.
