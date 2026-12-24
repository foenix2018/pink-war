# Humains réalistes (soldats ORDRE, civils) — sources et licences

## Corps

Quinze corps tirés de **Microsoft Rocketbox** (https://github.com/microsoft/Microsoft-Rocketbox), commit épinglé
`0943055db6ec570bcef9f2c8b41c9e5467c808f9`, licence MIT, © 2020 Microsoft. Texte complet de la licence :
[../m13/LICENSE-Rocketbox-MIT.md](../m13/LICENSE-Rocketbox-MIT.md).

| Fichier | Avatar d'origine | Rôle |
|---|---|---|
| `ordre_m1.glb` | `Military_Male_01` | soldat ORDRE lourd |
| `ordre_m3.glb` | `Military_Male_03` | soldat ORDRE fusilier |
| `ordre_f1.glb` | `Military_Female_01` | soldate ORDRE |
| `ordre_off.glb` | `Security_Male_01` | officier ORDRE |
| `civ_m01.glb` | `Male_Adult_01` | civil |
| `civ_m05.glb` | `Male_Adult_05` | civil (gilet) |
| `civ_m09.glb` | `Male_Adult_09` | civil (pull) |
| `civ_f01.glb` | `Female_Adult_01` | civile (chemisier) |
| `civ_f03.glb` | `Female_Adult_03` | civile (débardeur) |
| `civ_f07.glb` | `Female_Adult_07` | civile (veste) |
| `civ_med.glb` | `Medical_Female_01` | soignante |
| `civ_work.glb` | `Construction_Male_01` | ouvrier |
| `civ_c01.glb` | `Children/Female_Child_01` | fillette (épilogue seulement) |
| `civ_c02.glb` | `Children/Male_Child_01` | garçon (épilogue seulement) |
| `civ_c03.glb` | `Children/Male_Child_02` | garçon (épilogue seulement) |

Modifications pour Pink Wars (`tools/blender/human_roster.py`) : normalisation du squelette `Bip01`, suppression de l'animation
d'import, réduction du maillage, textures redimensionnées. Les tenues ORDRE sont **reteintes en gris foncé** (jamais de camouflage,
casque et équipement plus sombres que le corps). Les trois enfants gardent leurs vêtements, couleurs adoucies, squelette `Bip02` renommé `Bip01` ; ils n'apparaissent dans aucune scène de combat. Aucune animation d'origine Rocketbox n'est embarquée.

## Mouvements

`human-clips.glb` : 26 clips (marche, course, sprint, fusil au repos / en joue / en marche / en course / en pas de côté, accroupi,
coup reçu, recul, rechargement, pistolet, roulade, saut, trois chutes mortelles). Ils proviennent des mouvements **Mixamo**
déjà utilisés par le jeu (`assets/nox/nox-1.glb`, `m08-guard-fall-clip.js`), **retargetés** par Blender sur le squelette Rocketbox
(`human_roster.py clips`). Aucun fichier Mixamo brut n'est livré.

**À vérifier avant toute vente ou publication sur l'App Store** : conditions d'usage des mouvements Mixamo (FAQ Adobe Mixamo) et
reprise des mentions Rocketbox dans l'écran Crédits.

## Coups au corps à corps (`human-melee.glb`)

Quatre mouvements libres de droits, retargetés sur le même squelette `Bip01` par `tools/blender/human_melee_clips.py` (même algorithme
que `human_roster.py`, bassin laissé en place, 80 Ko) :

| Clip | Source | Auteur | Licence |
|---|---|---|---|
| `punch_jab` (`Punch_Jab`) | Universal Animation Library [Standard] | Quaternius | CC0 |
| `punch_cross` (`Punch_Cross`) | Universal Animation Library [Standard] | Quaternius | CC0 |
| `kick` (`Melee_Unarmed_Attack_Kick`) | Character Animations 1.1 (Rig_Medium) | Kay Lousberg (KayKit) | CC0 |
| `punch_a` (`Melee_Unarmed_Attack_Punch_A`) | Character Animations 1.1 (Rig_Medium) | Kay Lousberg (KayKit) | CC0 |

Pas de pack payant (UAL2) ni de fichier Mixamo. `HUMAN_STRIKES` (`human-actor.js`) donne l'instant d'extension maximale de chaque coup
(0,23 / 0,30 / 0,47 / 0,53 s), mesuré sur les clips : `actor.strike(kind, windup)` règle la vitesse pour que le coup porte à la fin de l'armement.

### Réemploi pour les héros GHJU et LYLU (`hero-melee-motion-data.js`)

Les mêmes trois mouvements (`Punch_Cross`, `Melee_Unarmed_Attack_Punch_A`, `Melee_Unarmed_Attack_Kick`) sont aussi retargetés par
`tools/build-hero-melee-motion.mjs` sur le squelette Mixamo du héros : 17 Ko de rotations monde, 30 images par seconde. Même licence (CC0), mêmes crédits.
