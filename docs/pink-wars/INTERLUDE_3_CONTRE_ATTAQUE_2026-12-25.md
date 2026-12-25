# Interlude III — ORDRE contre-attaque

Demande : monter au poste de défense, alerte et lumière rouge dans le refuge, échelle vers le sommet, vagues d'ennemis dans la vallée,
tourelle ADMT (Advanced Defensive Manual Turret) à munitions STAHLNEST, zoom, limite de chauffe, abri pendant le refroidissement, défenseurs et ZOZ-0 aux remparts.

## Place dans l'histoire
Chapitre 16 (Mara rejoint AEGIS) → ORDRE remonte le canal que Mara a ouvert → **alerte rouge dans la planque** → échelle → sommet → messages avec Mara → chapitre 17.
- Fin du chapitre 16 : trois messages de Mara annoncent l'attaque ; « Mission suivante » ouvre la planque en alerte (`alerteURL`).
- Carte d'histoire : la carte « ORDRE CONTRE-ATTAQUE » est jouable (menu et table de la planque). Point de contrôle par vague et par personnage (`i3-save.js`).
- Hors alerte (y compris en mode créateur et après la victoire), l'accès au toit est condamné : grille, chaîne, cadenas et plaque au pied de l'échelle. On rejoue l'interlude depuis la carte.

## Dans la planque (`planque-alerte.js`)
- Lumière cuite teintée en rouge par un seul réglage (`ambiance` de `m18-rendu.js`) : elle respire à moins d'un battement par seconde, sans flash.
- Huit gyrophares, une lampe réelle près du héros, sirène, bandeau, repère qui suit les vrais escaliers étage par étage.
- Échelle à crinoline au bout ouest de la rue des Passerelles, cuite avec la zone `rue` (`tools/blender/planque/zones/rue.py`, `echelle`).

## Au sommet (`interlude3.html`, `i3-play.js`)
| Module | Rôle |
|---|---|
| `i3-admt.js` | chauffe, bande de 180, verrou, visée (module pur) |
| `i3-assaut.js` | quatre vagues, chemins, défenseurs, ZOZ-0, mortier, remparts (module pur) |
| `i3-plan.js` | poste, abri, balcon, exposition, dégâts d'obus |
| `i3-acteurs.js`, `i3-fx.js` | personnages, robots, traçantes, douilles, explosions, sons |
| `i3-recit.js` | adresses et messages |

- **Fixe et mobile** : l'affût est scellé au balcon ; la tourelle pivote sous les mains du joueur (± 66° en azimut).
- **Chauffe** : environ 62 coups d'affilée puis 9,5 s de verrou ; par rafales courtes, elle ne bloque pas. Trois grossissements : ×1, ×2,5, ×5.
- **Se protéger** : casemate (aucun dégât), murets (accroupi), sinon le mortier et les tireurs touchent.
- Les ennemis entrent tous par le fond de la vallée. L'arme portée et les grenades les touchent aussi.
- Échec : remparts à zéro ou héros à terre ; reprise à la vague en cours.

Décor : `vallee` (vue d'en bas, déjà livrée, affichée des deux côtés) + `sommet` (`tools/blender/vallee/zones/sommet.py`), 133 532 triangles.

## Équilibrage (simulation, deux tirages par profil)
Sans tourelle, l'assaut est perdu à la vague 2. Tireur débutant : vague 4 atteinte, gagnée une fois sur deux. Moyen et bon : victoire, 45 à 120 s par vague.

## Limites
Essais dans Chromium en rendu logiciel, format ordinateur et iPhone émulé. Aucun essai sur iPhone, Mac, Dell, casque ou manette réels ; sons non écoutés. Pas de version VR.
Test : `tests/interlude3-contre-attaque.test.mjs`.

## Ciel et crête

`ciel-sommet` est un panorama propre au poste (`tools/blender/vallee/monts_sommet.py`) : versants ravinés, vus de 34 m ; la vallée garde `ciel`. Le pied de la crête descend partout derrière la paroi (`crete_`), sinon les côtés flottent.
