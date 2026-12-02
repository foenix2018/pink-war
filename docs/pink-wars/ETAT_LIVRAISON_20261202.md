# État des livraisons Pink Wars · 2 décembre 2026

La branche principale du dépôt `foenix2018/pink-war` pointait sur `b6399e1`. GitHub indiquait un contrôle Vercel réussi pour ce commit. La page du jeu hébergé n’a pas pu être ouverte depuis cet environnement. Les vérifications en jeu de cette reprise portent sur la copie locale. [Commit](https://github.com/foenix2018/pink-war/commit/b6399e1c04783d0f147e56a4387b57f5a0d2d052) · [Build associé](https://vercel.com/flashover-x/pink-war/ah8osFtq4SsquNKgxpFTZHSTdXPf)

Ce build inclut l’alignement et l’acoustique des pièces d’AEGIS, le dépôt du chapitre 3, les enregistrements spatialisés des chapitres 9 à 11 et les corrections `7a06020` des collisions et de la taille des balises au respawn. Au chapitre 7, les caisses d’évacuation, réservoirs, projecteurs, mât et panneaux photovoltaïques sont présents dans `main`. [Niveau 3](https://github.com/foenix2018/pink-war/pull/69) · [Collisions et balises](https://github.com/foenix2018/pink-war/commit/7a06020) · [Niveau 7](https://github.com/foenix2018/pink-war/commit/7d4c13a) · [Mât et panneaux](https://github.com/foenix2018/pink-war/commit/cea69f7)

## Propositions ouvertes et état du code

GitHub recensait 17 propositions ouvertes. La vérification compare leurs références et leurs fichiers avec `main`, ainsi que les branches locales récentes des niveaux 1 et 2.

| Proposition | Vérification sur `b6399e1` |
| --- | --- |
| [#67 · Caserne et archives M01](https://github.com/foenix2018/pink-war/pull/67) | Cinq lots en attente de fusion. Ils couvrent le groupe électrogène, les archives mobiles, l’équipement incendie, la corrosion du CCRM et les ventilateurs. |
| [#68 · Berline M01](https://github.com/foenix2018/pink-war/pull/68) | Les deux modèles de la berline abandonnée, son module et les décodeurs associés sont absents de `main`. |
| [#70 · Train et métro M04–M05](https://github.com/foenix2018/pink-war/pull/70) | La rame sanitaire et les portiques détaillés restent sur la branche de la proposition. `m05-turnstiles.js` est absent de `main`. Aucun statut Vercel n’est affiché sur la tête `3e2dd59`. |
| [#71 · Fonderie et VEILLE M06–M07](https://github.com/foenix2018/pink-war/pull/71) | Des éléments M07 ont déjà été repris par `7d4c13a` et `cea69f7`. Les conteneurs ISO empilés, les pneus creux et le module de calage des équipements du lot restent hors de `main`. [Prévisualisation Vercel de la proposition](https://vercel.com/flashover-x/pink-war/FLHYaCPbBbppgQtDrWSfHnNbZp74) |
| [#64 · Collisions de campagne](https://github.com/foenix2018/pink-war/pull/64) | Le build contient les corrections de collision et de balises issues de `7a06020`. Les modules de collision des vantaux et des équipements de cette proposition, ainsi que son audit M01–M20, sont absents. |
| [#63 · Qualité spatiale M01–M03](https://github.com/foenix2018/pink-war/pull/63) | `main` embarque ses propres touches de signalétique, sons et compagnons. Les modules `spatial-quality-layout.js`, `spatial-sign-hardware.js` et `companion-cue.js` de la proposition sont absents. |
| [#62](https://github.com/foenix2018/pink-war/pull/62) et [#65 · Recherche M15](https://github.com/foenix2018/pink-war/pull/65) | Les deux propositions restent ouvertes. `main` dispose d’une autre passe sur quatre salles techniques, les matériaux et l’acoustique. Les tests de densité et de conformité des deux propositions sont absents. |
| [#66 · Aperçu cumulé de densité](https://github.com/foenix2018/pink-war/pull/66) | La tête `6a6cd30` figure déjà dans l’historique de `main`. La proposition demeure ouverte vers sa branche de base d’origine. |

## Propositions ouvertes plus anciennes

- Les propositions [#46 · Premier lot WebGPU M01](https://github.com/foenix2018/pink-war/pull/46), [#47 · Sentinel V3](https://github.com/foenix2018/pink-war/pull/47) et [#34 · Export Blender du REMPART](https://github.com/foenix2018/pink-war/pull/34) comportent des modules propres absents de `main`.
- Les propositions [#49 · Marche civile de LYLU](https://github.com/foenix2018/pink-war/pull/49) et [#45 · Biomécanique de la salle de sport](https://github.com/foenix2018/pink-war/pull/45) ont des équivalents fonctionnels dans la planque actuelle. Leur synchronisation et leurs tests exacts restent à rapprocher de `main`.
- Les propositions [#24 · HUD et arsenal](https://github.com/foenix2018/pink-war/pull/24), [#23 · Véhicules RLH](https://github.com/foenix2018/pink-war/pull/23) et [#22 · Résolution adaptative](https://github.com/foenix2018/pink-war/pull/22) sont antérieures à l’historique commun disponible. Le jeu actuel propose déjà le HUD compagnon, le budget de rendu adaptatif et des véhicules détaillés. Le contenu exact de ces anciennes propositions reste à comparer avant toute reprise.

## Travaux retrouvés dans le workspace

Les branches M01 `9930c86` et `cbdf47e` contiennent les modules de caserne, d’archives, de remise et de voirie, dont les enregistrements du tableau électrique et de l’imprimante. Ces modules sont absents de `main`. La reprise des lots M01 mérite un rapprochement avec les propositions #67 et #68 pour conserver les bonnes versions de chaque équipement.

La branche locale `art/m02-commandes-et-livraison` repart de `b6399e1` et reprend les équipements du marché, du dispensaire, du local radio et du quai ainsi que la charte du projet. Elle ajoute le pupitre de convoi, réintègre l’eau du filtre CC0 et corrige les ancrages de ventilation. Le lot reste dans le workspace, en attente de validation avant fusion. [Détails et preuves M02](M02_EQUIPEMENTS.md)
