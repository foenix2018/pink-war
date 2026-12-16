# Audit de cohérence des dialogues (chapitres 1 à 20) et fond narratif

Demande : « Vérifie la cohérence du scénario. Dialogues, échanges, j'aimerais plus de fond. » Référence : bible V2 (`BIBLE_NARRATIVE_V2_HERITIERS_DU_SILENCE.md`) et `AUDIT_NARRATIF_CAMPAGNE.md` (voix, points de contrôle). Méthode : relevé des répliques de tous les chapitres, recoupement avec les repères canon (dates, heures, numéros, noms, parenté), lecture des chapitres 9 à 16.

## Ce qui est cohérent (vérifié par recoupement)

- **Dates et heures** : Chute le 17/11/2189, mise à jour JANUS à 03 h 17, signature de Kessler à 03 h 14 (trois minutes avant), message du 17/11/2189 à 05 h 58, sept ans écoulés (2196). Les occurrences relevées (2186, 2187, 2188, 2190) tombent toutes avant la Chute ou dans la fenêtre prévue ; « La station Est alimente 40 % de Vesper depuis 2190 » (ch. 4) n'est pas contredit.
- **NOX-1** : série P-0 de mars à octobre 2189, seuil de conformité 70 % (il a 61 %), sept ans de service (2189–2196), fonderie de Vesper-Nord, N-08 déployée au chapitre 7 (cohérent avec sa reconnaissance radio). Aucune contradiction trouvée entre `nox-story.js`, `nox-radio.js` et les chapitres 6, 7 et 8.
- **Voix** : GHJU observe et pense aux gens ; LYLU improvise et esquive ; GAB-1 protège ; CAR-14 est rapide et moqueuse. Respectées dans les chapitres lus.

## Défauts relevés et traités

1. **Chapitres 9 à 14 : presque aucun échange entre les deux héros.** Après les retrouvailles (ch. 9), le script ne contenait que des messages d'état (« Relais A isolé. », « Registre sauvegardé. »), une réplique par événement, et GHJU / LYLU ne se répondaient pas. Le point était déjà noté dans l'audit narratif (« ajouter aussi les échanges entre eux »). **Corrigé** : `dist/story-depth.js`, 54 répliques ajoutées aux chapitres 9 à 16, toujours **après** les répliques d'origine d'un événement (des tests lisent la première) et avant les répliques de NOX à la radio.
2. **Chapitres 9 à 14 : aucun document à lire** (`LOGS` vides), alors que les chapitres 3, 4, 6, 8 en ont. **Corrigé** par les archives de la recherche (voir `RECHERCHE_TROUVAILLES_2026-12-16.md`) : 26 archives, de 1 à 2 par chapitre.
3. **Kessler (ch. 10) : « Ces deux sphères… Elles viennent de notre ancien laboratoire. »** Indice juste, mais jamais relevé par les sphères, qui le laissaient sans écho jusqu'au 14. **Corrigé** sans le résoudre : GAB-1 et CAR-14 réagissent (« Je ne sais pas ce que ça veut dire »), la parenté reste au chapitre 15.
4. **Test `campaign-helix-resonance-story`** : l'expression régulière attendait « JANUS » avant « signature », or la réplique de LYLU dit « votre signature à JANUS ». Le sens était juste, l'ordre du test non. Une seconde assertion du même test cherchait « lance une copie » alors que la réplique dit « Je copie hors réseau ». Les deux expressions sont alignées sur le texte (le test passe : 5 / 5).

## Ce que les ajouts respectent

- Aucune parenté des sphères avant le chapitre 15, aucun « Gabrielle » ou « Carla » avant ce point (test `456-story-depth`).
- La confidence sur la berceuse n'est prêtée à GHJU qu'au refuge, dans sa variante déjà prévue (chapitre 12, clé `memory`, non étendue).
- La scène de la vidéo (chapitre 15, clé `truth`) n'est jamais étendue : ses répliques sont minutées sur 35 secondes.
- Aucun objectif, déclencheur, durée ni format de sauvegarde ne change.

## Questions ouvertes (décision de l'auteur, rien n'a été modifié)

- **Le prénom des sphères.** Elles s'appellent « Gaby » et « Cara » dès le chapitre 1, et GHJU a deux petites sœurs prénommées Gabrielle et Carla (bible : « dans ses souvenirs, Gabrielle et Carla ont disparu »). Pendant quatorze chapitres personne ne relève la coïncidence. Deux lectures possibles : ironie dramatique voulue (rien à changer), ou fausse piste à instaurer (une réplique de GHJU qui écarte l'idée trop vite, par exemple au chapitre 9). Je ne tranche pas.
- **Chapitres 17 à 20** : leurs scripts sont déjà denses et le chapitre 20 est canonique (adieu de 42 secondes, deux pixels). Je n'y ai ajouté que des archives.
- **Chapitres 1 à 8** : relus par échantillon seulement (dates, heures, numéros), pas ligne par ligne.

## Vérifications

`456-story-depth` (4 tests), `campaign-story-continuity`, `campaign-phase-enfants-story`, `campaign-agency-before-separation`, `391-m10-helix`, `m10-helix-airfreight`, `m11-aegis-quay`, `m12-refuge-shell`, `m12-resonance-visual`, `m13-civic-block`. `hero-partner` échoue déjà sans mes changements (même 1 échec avant et après). Rien n'a été écouté ni joué sur iPhone, Dell, Quest ni MacBook : les répliques sont du texte (sous-titres), la voix de NOX seule est synthétisée.
