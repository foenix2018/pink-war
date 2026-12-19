# Canon : GHJU et LYLU vivent ensemble et n'ont jamais été séparés

Demande du 19 décembre 2026 : « GHJU et LYLU vivent au même endroit, n'ont jamais été séparés. »
Ce document remplace l'ancien canon de la Bible V2 (aînés séparés pendant sept ans, retrouvailles au chapitre 9).

## Règle
- GHJU (sœur aînée) et LYLU (frère) ont été pris **ensemble** dans l'effondrement de la nuit de la Chute (17 novembre 2189).
  AEGIS les a recueillis tous les deux : ils vivent au **refuge d'AEGIS** et n'ont jamais été séparés.
- Seules **Gabrielle et Carla**, les cadettes, ont été perdues (complexe médical des Tilleuls).
- Avant le chapitre 15 les sphères restent « GAB-1 » (celle de GHJU, locuteur « Gaby ») et « CAR-14 » (celle de LYLU, « Cara »).
- Une séparation **tactique** (deux bretelles, deux sentiers, deux accès, deux relais) dans une même opération n'est pas une
  séparation : le pont du chapitre 3 coupe seulement la liaison radio, jusqu'à la gare.

## Ce qui a changé, chapitre par chapitre
| Chapitre | Avant | Maintenant |
|---|---|---|
| Prélude (Tilleuls / 07) | LYLU part avec l'équipe des pompes, GHJU avec l'ambulance ; « les aînés ont grandi séparément » | Les deux partent avec l'équipe de Varenne ; « les aînés ont grandi ensemble au refuge, sans jamais se quitter » ; l'image « séparation » devient celle de la famille (aînés / cadettes) |
| 2 | « Ça pourrait être LYLU / GHJU » (simple trace) | L'autre héros tient l'autre quai, signature et position reçues |
| 3 | Silhouette Shadow Unit « dont l'identité n'est pas confirmée », « sept ans » | Le partenaire tient l'autre bretelle ; le pont tombe, liaison radio coupée ; retrouvailles sur le quai de la gare |
| 5 | LYLU laisse un message à GHJU, « aucun accusé » | LYLU **et** GHJU ont envoyé le message à leurs parents (VEILLE-4), « aucun accusé » ; le chef de station a vu « le gamin au casque bleu avec sa grande sœur » |
| 6 | Varenne : « je ne l'ai plus revu » | Varenne vous a vus repartir tous les deux vers Orme ; LYLU : « elle couvre l'autre côté de la fonderie » |
| 7 | « Une armure rose est passée hier » | « …tout à l'heure » : GHJU a pris le sentier de la cascade devant LYLU, comme prévu |
| 8 | « Rendez-vous aux Jardins, on se retrouve » | « Les deux équipes convergent » ; « Cinq sur cinq, à tout de suite » |
| 9 | Retrouvailles émues sous la verrière | **Jonction** sous la verrière (deux accès, une opération) ; dialogue de métier ; sphères « en position » |
| Menus, accueil, galerie, fiches | « cherche son frère / sa sœur », « Retrouver l'autre » | « inséparables », « Veiller l'un sur l'autre » |

## Fichiers touchés
`dist/m02-extension-story.js`, `m03-story.js`, `m04-story.js`, `ligne9-story.js`, `m06-story.js`, `m07-story.js`, `m08-story.js`,
`m09-story.js`, `m09-reunion-rules.js`, `m09-mission.js`, `m09-room-objects.js`, `m09-data.js`, `assets/m09/layout.json`, `story-map-data.js` (régénéré),
`prequel-story.js`, `mission-debrief-copy.js`, `hideout-state.js`, `mission-briefing.js`, `mission-sms-script.js`, `story-depth.js`,
`index.html`, `niveau9.html`, `entry.js`, `game.js`, `galerie.html`, `menus-concepts.js`, la Bible V2.

## Limites
- Le texte est de ma plume : à relire pour le ton et le canon.
- L'illustration du prélude `art/prologue/05-separation.webp` (deux silhouettes séparées par un passage) n'est pas refaite
  (aucun crédit de génération) : légende et texte alternatif la présentent comme la séparation aînés / cadettes.
- Les scènes 3D, animations et images fixes ne changent pas : seules les répliques, textes et libellés ont été réécrits.
- Test de garde : `tests/492-ghju-lylu-jamais-separes.test.mjs` (interdit les formulations de séparation / recherche / retrouvailles).
- Aucun essai sur iPhone, Dell, Quest ni à la manette.
