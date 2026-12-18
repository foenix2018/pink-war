# Sons libres : armes, pas par sol, impacts par matière (18 décembre 2026)

Demande : « Cherche des sons adaptés (non créés par toi) en open source adaptés aux armes (ennemis, GHJU, LYLU, Cara, Gaby),
marches (différentes selon le type de sol), bruit des impacts (différents selon la matière). »

## Ce qui existait

- **Armes** : GHJU et LYLU tiraient le même arsenal d'armes à énergie (Kenney sci-fi + synthèse) ; les ennemis avaient déjà
  des enregistrements réels (OpenSpades, CC0) ; **les tirs de Gaby et de Cara (événement `companion-shot`) n'avaient aucun son en campagne**.
- **Pas** : six sols enregistrés (métal, bitume, béton, bois, moquette, gravier) ; rien pour l'herbe, la pierre, le sable, l'eau.
  Les obstacles du jeu déclarent aussi `plant`, `rock`, `tile`, `plaster`, `fabric`, `water`, `stone` : ils étaient ignorés
  (le pas retombait sur le sol du dessous).
- **Impacts** : seuls le métal et les robots avaient de vrais échantillons ; toutes les autres matières étaient un bruit filtré synthétisé.

## Ce qui a été ajouté (aucun son créé par moi)

| Dossier | Contenu | Provenance |
|---|---|---|
| `dist/audio/cc0-guns/` (16 tirs) | CZ-52, Mosin-Nagant, SKS, fusil à pompe ; .22 pistolet et .22 Magnum | Vincent Sevedge (CC BY 3.0) ; LarkPay (CC0) |
| `dist/audio/cc0-surfaces/` (27 pas) | herbe, pierre, sable, eau ; prises de bois et de moquette en plus | Kenney, Fantozzi, Peludo (CC0) |
| `dist/audio/cc0-impacts/` (35 impacts) | bois, planche, verre, pierre, plâtre, plantes / tissu, eau | Kenney, Peludo (CC0) |

Chaque dossier a un `manifest.json` (auteur, licence, page source, lien de téléchargement, SHA-256 de l'original et du fichier livré,
conversion) et un `CREDITS.md`. Le test `474-sons-libres` vérifie que chaque fichier existe, que son hash correspond, que la licence
est CC0 ou CC BY 3.0 et que l'attribution nominale est présente. L'écran Crédits du jeu (`index.html`) cite les auteurs.

### Licence à connaître

La page OpenGameArt de « Gunshot Sounds » dit CC0, mais le `creativecommons.txt` de l'archive dit **CC BY 3.0** (« Copyright 2009 Vincent Sevedge »).
Par prudence ces quatre armes sont traitées comme CC BY 3.0 : **l'attribution doit rester dans les crédits** (vente / App Store compris).
Les fichiers Kenney viennent du miroir public `novincode/atomcut-library` (kenney.nl refuse le téléchargement direct ici) ; ils ont été ré-encodés
en AAC par le miroir puis reconvertis par moi en WAV : légère perte, à remplacer par l'archive d'origine si besoin.

## Câblage (aucun niveau modifié : tout passe par les points centraux)

- `surface-steps.js` : `footSurface` + `FOOT_SURFACE_ALIAS` (plante / terre → herbe, roche / carrelage → pierre, plâtre / trottoir → béton,
  tissu → moquette) ; `walkingSurface` les utilise pour les obstacles, les surfaces portantes et le sol des niveaux ; les ennemis
  (`enemy-foley.js`) utilisent la même banque, donc ils marchent aussi sur ces sols.
- `laser-sound.js` :
  - `playLaserImpact` joue l'enregistrement de la matière (prise suivante à chaque coup, légère / moyenne / lourde selon la force) ; le métal garde son
    comportement ; avant le chargement ou si un fichier manque, l'ancien son synthétisé reste (aucune régression hors ligne).
  - `playHeroSignature` : GHJU = couche CZ-52, LYLU = couche SKS sous l'arme à énergie (via `playEnemyEvent`, `game.characterId`).
  - `playCompanionShot` : Gaby = .22 pistolet, Cara = .22 Magnum, spatialisés comme les ennemis.
  - Ennemis : couche réelle en plus de leur son de combat (SKS pour `se04`, `stalker`, `turret` ; Mosin pour `sp09`, `spectre`, `listener` ;
    fusil à pompe pour `sentinel`, `bulwark`, `brute`, `bastion`).
  - Les nouvelles banques se chargent après les 9 échantillons de base et **seulement avec le `fetch` par défaut** (un chargeur de test garde donc ses 9 requêtes).

## Vérifié

- `474-sons-libres` (6) ; `cc0-foley`, `352-assist-steps`, `3637-combat-audio`, `enemy-weapon-sound`, `410`, `nature-audio`, `companion-cue-audio`, `audio-scene-audit`, `339-impact-all-modes` passent.
- Navigateur (Chromium, vrai `AudioContext`) : les 78 fichiers neufs se téléchargent sans erreur et se décodent (31 s de son au total) ;
  10 sols et 7 matières d'impact jouent sans exception.
- Échecs déjà présents avant mes changements (identiques sans eux) : `36310-roofs-audio` (2), `enemy-immersion-audio` (1), `player-weapon-signatures` (1), `36312-combat-footsteps` (2), `all-enemy-signatures` (1), `413-level-sounds` (1), `m05-floor-finish` (2), `362-interface` (2).

## Limites

- **Aucun son n'a été écouté** : l'attribution « quelle arme pour qui » et « quelle matière joue quel enregistrement » est un choix de conception
  fondé sur les noms et descriptions des paquets, pas une mesure. Les niveaux de mixage sont à régler à l'oreille.
- Le sol de la forêt (chapitre 7) reste « gravier » (test `nature-audio`) ; aucun niveau n'a été reparamétré pour déclarer de l'herbe ou du sable :
  les nouveaux pas se jouent là où le niveau déclare déjà ces matières (plantes, roche, carrelage, eau…). À faire niveau par niveau si tu veux de l'herbe ou du sable dehors.
- Pas de pas sur le verre ni sur les robots (non mappés) ; pas d'impact « chair ».
- Surcoût de chargement : ≈ 2,2 Mo de WAV et 51 requêtes de plus au premier niveau joué, 27 pas en plus à l'ouverture ; aucune cadence mesurée.
- Aucun essai sur iPhone, Dell, Quest, MacBook ni avec une vraie manette.
- Non retenus : la bibliothèque de 194 Mo « Free Firearm Sound Library » (téléchargement trop lent, ≈ 70 Mo reçus puis abandonné), les tirs « Black Powder » et « Unkown » de LarkPay,
  les pas sur neige de Kenney (aucun sol neigeux dans le jeu).
