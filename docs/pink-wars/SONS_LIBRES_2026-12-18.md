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

## Allègement (même jour, 2ᵉ passage)

Première livraison : 78 fichiers, ≈ 2,0 Mo. Ensuite : **54 fichiers, ≈ 0,77 Mo (−62 %)** sans retirer de matière ni de sol :

- coupés à la durée réellement jouée par le code (pas 0,32 s ; impacts 0,36 s, eau 0,45 s ; tirs 0,36–0,42 s : `limit` de `recorded`) ;
- pas et impacts en 22,05 kHz (les pas passent de toute façon par un filtre passe-bas à 2,7–4,6 kHz), tirs en 24 kHz ;
- deux prises par enregistrement au lieu de trois à cinq (jamais deux fois la même d'affilée), 4 pas par sol (2 pour la moquette).

Pics contrôlés entre −12 et −1 dBFS sur les 54 fichiers. Pas de MP3 / AAC / OGG : le WAV garde l'attaque exacte des tirs et se décode partout (l'AAC ajoute un silence d'amorçage de ≈ 20 ms qui décale les transitoires).
Le dossier `audio/` pèse maintenant ≈ 4,6 Mo au total (5,9 Mo après la première livraison, ≈ 3,9 Mo avant mon ajout) ; les sons existants n'ont pas été touchés.

## Ce qui a été ajouté (aucun son créé par moi)

| Dossier | Contenu | Provenance |
|---|---|---|
| `dist/audio/cc0-guns/` (11 tirs, ≈ 200 Ko) | CZ-52, Mosin-Nagant, SKS, fusil à pompe ; .22 pistolet et .22 Magnum | Vincent Sevedge (CC BY 3.0) ; LarkPay (CC0) |
| `dist/audio/cc0-surfaces/` (19 pas, ≈ 250 Ko) | herbe, pierre, sable, eau ; prises de bois et de moquette en plus | Kenney, Fantozzi, Peludo (CC0) |
| `dist/audio/cc0-impacts/` (24 impacts, ≈ 320 Ko) | bois, planche, verre, pierre, plâtre, plantes / tissu, eau | Kenney, Peludo (CC0) |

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
- Navigateur (Chromium, vrai `AudioContext`) : les 54 fichiers neufs se téléchargent sans erreur et se décodent (17 s de son au total) ;
  10 sols et 7 matières d'impact jouent sans exception.
- Échecs déjà présents avant mes changements (identiques sans eux) : `36310-roofs-audio` (2), `enemy-immersion-audio` (1), `player-weapon-signatures` (1), `36312-combat-footsteps` (2), `all-enemy-signatures` (1), `413-level-sounds` (1), `m05-floor-finish` (2), `362-interface` (2).

## Limites

- **Aucun son n'a été écouté** : l'attribution « quelle arme pour qui » et « quelle matière joue quel enregistrement » est un choix de conception
  fondé sur les noms et descriptions des paquets, pas une mesure. Les niveaux de mixage sont à régler à l'oreille.
- Le sol de la forêt (chapitre 7) reste « gravier » (test `nature-audio`) ; aucun niveau n'a été reparamétré pour déclarer de l'herbe ou du sable :
  les nouveaux pas se jouent là où le niveau déclare déjà ces matières (plantes, roche, carrelage, eau…). À faire niveau par niveau si tu veux de l'herbe ou du sable dehors.
- Pas de pas sur le verre ni sur les robots (non mappés) ; pas d'impact « chair ».
- Surcoût de chargement : ≈ 0,77 Mo de WAV (35 requêtes pour les tirs et impacts, 19 pour les pas) ; aucune cadence mesurée.
- Aucun essai sur iPhone, Dell, Quest, MacBook ni avec une vraie manette.
- Non retenus : la bibliothèque de 194 Mo « Free Firearm Sound Library » (téléchargement trop lent, ≈ 70 Mo reçus puis abandonné), les tirs « Black Powder » et « Unkown » de LarkPay,
  les pas sur neige de Kenney (aucun sol neigeux dans le jeu).

## Sols des niveaux (suite : « applique pour tout le jeu »)

Relevé des tables de sol des 20 chapitres, de la planque et du stand : **seuls le chapitre 7 (forêt) et quelques revêtements en carreaux
avaient un sol qui ne correspondait pas à l'enregistrement joué** ; les autres chapitres sont des sols durs (béton, bitume, métal, ballast / gravier,
planches au chapitre 5) dont les enregistrements d'origine collent déjà à la matière affichée, et je ne les ai pas touchés.

| Chapitre | Avant | Maintenant |
|---|---|---|
| 7 — forêt des Sources | pas selon la seule zone : « gravier » partout hors Centre, cour et grotte | `m07-foot-kind.js` relit le **terrain dessiné** sous les bottes (mêmes entrées que `terrainMesh`) : feuilles et humus → **herbe**, sentiers → gravier, falaise → **pierre**, Centre / cour / grotte → béton, **eau** quand le lit du fleuve est sous la surface (gué), béton sur la maçonnerie en hauteur |
| 9 — jardins | terrasses en pierre usée jouées « béton » | `terraceStone` (réunion, libération) → **pierre** ; pavés, serres, pont, plot inchangés (béton, métal, bitume) |
| 17 — civils | carrelage de la zone 3 joué « béton » | `civilTiles` → **pierre** |

Sur la carte du chapitre 7 (grille de 2,5 m) : ≈ 69 % herbe, 12 % béton, 7 % eau, 5 % gravier, 5 % pierre. Les feuilles et l'humus sont joués avec
l'enregistrement d'herbe (le plus proche disponible, pas un sol de forêt enregistré).

Vérifié dans le vrai jeu (chapitre 7, Chromium) en téléportant le joueur : lisière → gravier, sous-bois → herbe, gué → eau, sentier → gravier,
Centre et cour → béton, sans erreur dans la page. Test `475-pas-sols-niveaux` (carte entière, 5 sols présents, tables de sol de tous les chapitres jouables).

**Non changé volontairement** : le carrelage de labo du chapitre 13 (`labTile`) reste « béton », un test existant (`m13-layout`) l'exige ;
le gravier de la montagne (chapitres 14, 18–20) ; aucun niveau n'a de sable (le sable n'est joué que si un niveau le déclare).
Chapitre 7 : `foret.js` n'est pas modifié (module d'aide séparé), seuls `niveau7.js` et l'adresse de `foret.html` changent.
