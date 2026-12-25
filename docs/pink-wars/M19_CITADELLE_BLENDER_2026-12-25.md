# Chapitre 19 — Intérieur de la citadelle refait dans Blender (25 décembre 2026)

Demande : « Poursuit la modélisation du niveau 19 ». Après l'île, les neuf salles de la citadelle sont remodelées, texturées et éclairées dans Blender, avec la même exigence que les niveaux 18, 1, 2 et 3. **Le jeu ne change pas** : parcours, commandes, combats, collisions, points de reprise et textes sont les mêmes.

| Salle | Ce qui est modelé |
|---|---|
| Sas (nouveau) | Porte blindée refermée derrière le joueur ; avant, on voyait le vide en se retournant. |
| 04 Forge | Halle de brique et d'acier, poches de coulée, bassins de métal, chaîne de moulage, quatre bras, navette. |
| 05 Bassin | Retenue de béton, déversoirs, turbines, herse. |
| 06 Galeries | Tunnel technique, ventilation, cellules, porte blindée. |
| 07 Ascension | Puits de 73 m, faisceau d'énergie, cabine et portillons. |
| 08 Cathédrale numérique | Nef de baies de données, vitraux, cristaux suspendus. |
| 09 Usine | Convoyeurs, châssis suspendus, cuves d'inspection, soudeurs. |
| 10 Dernier seuil | Pont au-dessus de la faille, ciel de l'île, herse et champ d'énergie. |
| 10 Hall des sentinelles | Nef de béton, couverts, herse du noyau. |
| 10 Salle d'ORDRE | Nef, relais, registre, socle de projection (le visage d'ORDRE est inchangé). |

## Fonctionnement
- `dist/m19-citadelle-decor.js` charge les salles (`dist/assets/m19-citadelle/`) et fait vivre ce qui bouge : herses, vantail, cabine, bras, écrans des pupitres, métal, eau, étincelles, robots. Même interface que les anciens constructeurs.
- **Joueur entré par l'île** (cas normal) : l'ancien extérieur (relief, première ligne, gare) n'est plus construit du tout. Il ne l'est encore que pour le casque lancé depuis le menu (`vr=1`), les outils de création et une reprise d'avant la porte ; les salles Blender y servent aussi.
- Une salle n'est dessinée que si on peut la voir : derrière une herse fermée, rien (`citadelleVoit`).
- Rendu WebGL imposé, comme les autres niveaux refaits ; `createLevelFluidity`, réserve de lampes constante, salles préchauffées pendant le chargement.
- Téléphone : textures compressées, matières réunies, détails allégés avec la distance.
- Bouton « Bouclier » en double (coupé au bord de l'écran) retiré ; celui du HUD et la touche H restent.

## Règles à garder
- Les collisions viennent des plans (`m19bis-*-plan.js`), pas du modèle : modifier les deux ensemble.
- Constante `MOB` (pivots) = export des zones Blender. Sources et mode d'emploi : `tools/blender/citadelle/README.md`.
- La seconde cuve d'inspection est en x 194,6 et le quatrième soudeur en x 173,2 (ils gênaient la herse et une capsule).

## Vérifications et limites
`tests/537-citadelle-blender.test.mjs`. Parcours contrôlé dans Chromium en rendu logiciel (GHJU et LYLU). Aucune cadence mesurée, aucun essai sur iPhone, Mac, Dell ni casque.

## Corrigé au passage
- Messagerie de fin de mission (`mission-sms.js`) : au niveau 19 et à l'interlude II, l'en-tête et le bouton « Passer » étaient décalés sous les bulles par le style `header` de la page. L'en-tête est maintenant un `div`.
- Reprise au pied de l'ascenseur : le héros regardait un mur, il fait face à la cabine.
