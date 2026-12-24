# Cou et épaules de GHJU et LYLU — 24 décembre 2026

Demande : « Vérifie le cou et les épaules, s'ils sont à bonne taille. Notamment le cou, s'il n'est pas trop enfoncé. »

## Constat mesuré

| Mesure | Avant | Repère humain |
|---|---|---|
| Tenues 1 à 6 : base du cou → base du crâne | 5,8 à 6,1 cm | 10 à 11,5 cm |
| LYLU civil : menton → haut du sternum | ≈ 8 cm, trapèze à 1 cm du menton | 9,5 à 10 cm pour 1,83 m |
| GHJU civil : largeur du cou | ≈ 7,3 cm | 9,5 à 10 cm |
| GHJU civil : épaule de la veste | bourrelet de 7,6 cm de rayon à mi-bras | profil continu |

Oui, le cou était trop enfoncé, surtout en tenue de combat : le casque touchait le plastron.

## Correction

- **Tenues 1 à 6** : tête relevée de 3,4 cm (GHJU) et 3,6 cm (LYLU). L'allonge s'applique à l'os de la tête après chaque pose (`ALLONGE_COU`, `dist/hero-motion-actor.js`) ; casque, tête nue et visage suivent. L'échelle du corps ne change pas : la taille totale augmente d'autant. **Ne pas inscrire l'allonge dans le squelette d'origine** : les tenues s'ajustent sur sa pose de repos.
- **Épaules des tenues** : dôme de deltoïde en tête de manche (`dist/aegis-v3.js`).
- **LYLU civil** (`lylu-civil-v10.glb`) : tête relevée de 1,8 cm, trapèze, col et nuque abaissés de 2,4 cm, dessous du menton resserré.
- **GHJU civil** (`ghju-civil-v5.glb`) : cou élargi, manches lissées, t-shirt retiré là où la veste le couvre.
- Outil : `python3 -I tools/blender/heros_civils/cou_epaules.py lylu|ghju source.glb sortie.glb`, à partir de `lylu-civil-v9.glb` et `ghju-civil-v4.glb`.
- Après toute modification du cou ou de l'armure de LYLU : `node tools/export-lylu-motion-rig.mjs`.

## Limites

Images fixes en rendu logiciel. Deux petites reprises restent visibles de très près sur la veste civile de GHJU, près du col ; elles existaient avant. Aucun essai sur iPhone, Mac ou Dell.
