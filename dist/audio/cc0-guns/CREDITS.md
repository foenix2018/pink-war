# Enregistrements de tirs (GHJU, LYLU, Gaby, Cara, ennemis)

Aucun de ces sons n'a été créé pour le jeu : ce sont des enregistrements tiers, un tir par fichier (11 fichiers, ≈ 200 Ko, WAV mono 24 kHz coupés à 0,36–0,42 s, la durée jouée par le jeu),
découpé à son attaque (voir `manifest.json` : source, téléchargement, SHA-256 de l'original et du fichier livré).

| Fichiers | Arme enregistrée | Auteur | Licence | Source |
|---|---|---|---|---|
| `cz52-*`, `mosin-*`, `sks-*`, `shotgun-*` | pistolet CZ-52, fusil Mosin-Nagant, SKS, fusil à pompe (tirs à la cible) | Vincent Sevedge (publié sur OpenGameArt par Raassh, « Gunshot Sounds », 2009) | **CC BY 3.0** — attribution obligatoire | https://opengameart.org/content/gunshot-sounds |
| `p22-*`, `m22-*` | .22 pistolet, .22 Magnum | LarkPay (« Gunshots ») | CC0 1.0 (indiqué par la page OpenGameArt) | https://opengameart.org/content/gunshots |

**Attention licence.** La page OpenGameArt de « Gunshot Sounds » indique CC0, mais le fichier `creativecommons.txt`
de l'archive d'origine dit « Copyright (c) 2009 Vincent Sevedge — Creative Commons Attribution 3.0 Unported ».
Par prudence ces quatre armes sont traitées comme **CC BY 3.0** : l'attribution ci-dessus doit rester dans les crédits du jeu.
Les enregistrements LarkPay contiennent plusieurs tirs avec de l'écho dans la source ; aucune licence n'est jointe aux fichiers.

## Usage dans le jeu

- GHJU : couche CZ-52 sous le tir de l'arme ; LYLU : couche SKS (`HERO_GUN` dans `laser-sound.js`).
- Gaby : .22 pistolet ; Cara : .22 Magnum (jusqu'ici leurs tirs étaient muets en campagne).
- Ennemis : SKS (`se04`, `stalker`, `turret`), Mosin (`sp09`, `spectre`, `listener`), fusil à pompe (`sentinel`, `bulwark`, `brute`, `bastion`), en plus des enregistrements de combat existants.
- Deux prises par arme (une pour le fusil à pompe), prises à tour de rôle : jamais deux fois la même d'affilée.
- Les sons n'ont **pas été écoutés** par l'auteur de la modification : leur attribution (qui tire avec quoi) est un choix de conception, pas une mesure.
