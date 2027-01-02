# Allure des personnages et bruits de pas de la planque (2 janvier 2027)

Demande : « Les personnages en mode marche ou course font trop de pas par minutes, dans la planque y'a pas de bruit de pas différents en fonction de la texture. »

## Cadence
- Cause : les jambes n'allongeaient jamais le pas, toute la vitesse passait dans la cadence (jusqu'à 255 pas/min pour LYLU, 270 pour GHJU).
- Règle unique dans `dist/player-footfall-cadence.js` : `stepsPerMinute`, `footfallLength`, `strideFit`. Le son, la caméra et les jambes la partagent. **Ne pas recréer de longueur de pas dans un niveau.**

| Vitesse | LYLU avant → après | GHJU avant → après |
| --- | --- | --- |
| marche 2,2 m/s | 166 → 130 | 176 → 132 |
| marche tactile 2,75 m/s (petit trot) | 208 → 147 | 220 → 147 |
| course 4,8 m/s | 204 → 168 | 216 → 168 |
| course tactile 6 m/s | 255 → 181 | 270 → 188 |

- `hero-locomotion.js` et `lylu-civil-gait.js` ouvrent la foulée (25 % au plus) et abaissent un peu le bassin. Au-dessus de 2,5 m/s le corps trotte.
- Contrepartie : à 6 m/s le pied glisse un peu plus à l'appui (1,46 → 1,76 m/s mesurés).
- Cape et tabard : le tissu relâché revenait dans la botte. Il est recontrôlé après l'amortissement ; il traverse moins le corps qu'avant à toutes les allures mesurées.

## Sols de la planque
- Cause : la table des sols datait de l'ancien décor, la zone C était entièrement « métal », et les sons de bois et de moquette étaient presque inaudibles sur un téléphone (énergie sous 300 Hz).
- `dist/refuge-sols.js` : matière de chaque pièce, tapis et grilles, d'après les modèles affichés. **Toute pièce refaite se corrige ici.**
- Nouveaux sons CC0 dans `dist/audio/cc0-pas` : parquet, carrelage, résine ou béton peint, caoutchouc, moquette, caillebotis.
- En troisième personne, le son suit la longueur de pas réelle du héros civil.

Tests : `tests/542-allure-et-sols.test.mjs`. Sons mesurés, pas écoutés ; aucun essai sur iPhone réel.
