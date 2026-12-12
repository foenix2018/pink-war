# Laboratoire de NOX-1 dans le refuge (12 décembre 2026)

> **Remplacé le 12 décembre 2026 par l'établi de l'atelier nano** (voir `NOX_ATELIER_REPARATION_2026-12-12.md`) : le laboratoire de l'aile ingénierie, ses volumes, sa station `quarter-nox-lab` et les modules `hideout-nox-lab.js` / `hideout-nox-lab-layout.js` ont été retirés. Le modèle `assets/nox/nox-lab.glb` et le caractère (`nox-character.js`, désormais par phase) sont conservés.


Demande : NOX a un caractère de **tête brûlée** (comme Ted dans le film, langage limite grossier) ; pour l'instant il vit dans le **laboratoire du refuge**, **allongé sur une table, en cours de création**.

## Le lieu
L'aile « Laboratoire et ingénierie » (étage de l'appartement, `x 11,15 à 26,8`, `z 2,25 à 11,35`) devient son labo. Établis, cellules techniques, baies et écrans existants restent en place.
- `dist/hideout-nox-lab.js` (`createNoxLab`) : table de fabrication (3,2 × 1,15 m, sangles, rails, vérins), cadre de sécurité jaune et noir au sol, **portique au plafond** (deux rails, bras de soudure et bras scanner résolus par IK à deux segments), étincelles, plan de balayage vert sur le corps, câbles du thorax vers un tambour au plafond, **écran d'avancement « NOX-1 · ASSEMBLAGE 73 % »** et plan de bleu sur le mur ouest, servante d'outils, support d'endosquelette, rayonnage et caisses de pièces.
- `dist/hideout-nox-lab-layout.js` : cotes de l'aile, station et volumes pleins, sans Three (lisibles par la navigation et les tests). `hideout-aegis.js` les ajoute aux collisions ; l'allée vers la porte (x 17–20, z 2,25) reste libre.

## NOX sur la table
- `assets/nox/nox-lab.glb` (2,66 Mo, ne garde que `nox_idle`), **chargé seulement à moins de 24 m**. Même variante que dans le jeu (noir, néons verts, visage animé).
- Allongé sur le dos, tête à l'ouest, visage vers le plafond. **Bras gauche non monté** : ses triangles sont retirés du corps (9 464, choisis par poids de peau dominant) et le bras est posé en pose de repos sur un plateau au pied de la table ; **antenne droite détachée** posée à côté ; épaule gauche ouverte avec noyau orange et câbles coupés.
- Le visage change : neutre au repos, grimace par moments, bouche ouverte quand NOX parle.
- Aucune lumière dynamique (matériaux émissifs seulement). Le laboratoire est masqué à plus de 30 m.

## Le caractère
`dist/nox-character.js` : `NOX_PERSONA` (grande gueule, impulsif, loyal, déteste rester immobile et les tables d'opération), 7 accroches d'arrivée, 3 sujets (« Ça va, NOX ? », « Qu'est-ce que tu comptes faire ? », « Reste tranquille. ») de 6 répliques chacun, 4 râleries. **Écrites à la main**, tirées sans répétition (`createNoxTalk(seed)`, déterministe, sans `Math.random`).
- Grossier (« putain », « bordel », « merde », « con », « va chier ») mais **jamais** d'insulte visant un groupe, ni de propos sexuels ou haineux (un test le vérifie sur une liste de mots interdits).
- Station **« Parler à NOX »** (`quarter-nox-lab`, devant la table) : texte uniquement, aucune voix.

## Limites
- Rendu logiciel et images fixes ; je n'ai pas vu l'animation continue du portique. Rien n'a été essayé sur iPhone, Dell, Quest ou MacBook physiques, aucune cadence mesurée.
- NOX n'est **toujours pas dans le menu** des personnages : il n'est jouable que par `?character=nox`.
- Le panneau de dialogue recouvre en partie le visage de NOX sur un écran étroit.
- Le plan de balayage vert se lit comme un cadre filaire plutôt que comme un faisceau plein.

Test : `tests/444-nox-labo.test.mjs`.
