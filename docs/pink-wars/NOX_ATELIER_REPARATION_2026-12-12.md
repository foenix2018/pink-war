# NOX-1 : retrouvé au chapitre 6, réparé à l'atelier nano (12 décembre 2026)

Demande : une mission où NOX est retrouvé dans des débris et ramené à la planque ; son établi dans l'atelier d'amélioration ; il est
en plusieurs morceaux, que les nano remettent en place au fil des fins de mission ; il est branché à sa propre réserve de nano ;
complètement réparé une fois le niveau 18 fait, avec 5 000 nano.

Choix validés : chapitre 6 (« Le cœur d'acier »), et c'est le joueur qui verse ses propres nano dans la réserve de NOX.

## Règle de réparation (`dist/nox-repair.js`, module pur, testé)

- NOX est **retrouvé** quand le joueur recueille ses pièces au chapitre 6 puis termine le chapitre (`profile.nox.found`, par héros).
- 12 étapes = chapitres 7 à 18 : tête, torse, bassin, jambe droite, jambe gauche, bras droit, bras gauche, antenne droite, antenne gauche,
  branchement du noyau, étalonnage du visage, mise en service.
- **Étape atteinte = min(chapitres 7+ terminés, ⌊réserve ÷ 416,67⌋)** : une étape se débloque à chaque fin de mission, mais seulement si la
  réserve de NOX contient assez de nano. Le joueur verse ses nano à l'établi quand il veut (500, 1 000 ou tout).
- **Complètement réparé** seulement avec le **chapitre 18 terminé ET 5 000 nano** dans la réserve.
- `profile.nox = {found, reserve, shown}` dans le profil de planque de chaque héros ; `shown` = dernière étape déjà vue à l'établi (sert à
  jouer l'assemblage à l'arrivée après une mission).

## Chapitre 6

`m06-layout.js` : interaction `nox` (-74, -64) « RECUEILLIR LES PIÈCES DE NOX-1 DANS LES DÉBRIS », étape `sortie` ; `m06-mission.js` : la
tenue de l'évacuation des techniciens ne démarre qu'après la récupération ; `m06-art.js` `createNoxDebris` (tête avec diode, torse, membres,
ferraille, repère) ; `m06-story.js` : répliques de GHJU / LYLU. L'interaction est exclue des tirages de décor (sinon la séquence aléatoire
change et un fût touche une cloison, test 416). `hideout-links.js` / `hideout-state.js` / `niveau6.js` enregistrent la découverte au retour.

## L'établi (`dist/hideout-nox-bench.js`)

- Dans l'atelier nano, au sud : table de 3 × 0,85 m, portique de plafond (bras de soudure et bras scanner), écran mural d'avancement,
  cuve de nano reliée à NOX par un flexible (niveau = réserve / 5 000), bande de sécurité au sol. Aucune lumière dynamique.
- Le modèle (`assets/nox/nox-lab.glb`, 2,6 Mo) ne se charge qu'à moins de 22 m. Il est découpé une fois en **neuf pièces rigides** (sommets
  recalculés à la pose de repos), éparpillées sur la table tant qu'elles ne sont pas remontées, posées à plat sur le dos une fois assemblées.
- À l'arrivée, les pièces manquantes se remettent en place l'une après l'autre (soudure, étincelles), puis `shown` est enregistré.
- Station « Parler à NOX » (`nox-table`) : trois sujets, boutons « Verser 500 NP / 1 000 NP / Tout verser ». Un versement retire les nano de la
  réserve du joueur (sauvegarde nano), les ajoute à celle de NOX (sauvegarde planque), et s'annule si une des deux écritures échoue.
- Le ton de NOX (tête brûlée, grossier sans propos haineux ni sexuels) change selon l'état : épave, mi-chemin, presque fini, réparé ;
  il remercie, râle quand le joueur n'a plus de nano, et reste en attente quand la réserve est pleine.

## Ce que la table change dans l'atelier

La bande sud de l'atelier était le seul lien entre le sas d'entrée et le couloir où se tenait la borne « Appeler les compagnons ». Tant
que NOX est sur son établi, cette borne passe côté entrée (`NOX_ROBOTS_BAY`) et sa position d'origine est restituée sinon
(`installNoxTable` est idempotent). Le laboratoire de l'aile ingénierie (module, volumes, station `quarter-nox-lab`) est supprimé.

## Vérifications

- `tests/445-nox-reparation.test.mjs` (règle, versements, profil, chapitre 6, plan de la planque avec chemins, dialogue, câblage) ;
  `376-m06-coeur-acier` mis à jour (la récupération précède l'évacuation) ; `416-m06-decor` et la suite des tests de la planque relancés.
- Dans la vraie planque (rendu logiciel, iPhone non essayé) : établi aux étapes 0, 6 et 12 ; versement de 1 000 NP (réserve 1 000, étape 2,
  `shown` 2 enregistré), puis « Tout verser » (réserve 3 000, étape 6) avec chapitres 1 à 12 terminés.

## Limites

- Le chapitre 6 n'a pas été rejoué de bout en bout en jeu : l'interaction, la logique et la sauvegarde sont testées, pas le trajet dans la fonderie.
- La table n'est abordable que par son bout ouest (l'atelier est trop étroit pour un passage de chaque côté) : NOX se voit en bout.
- Aucun essai sur iPhone, Dell, Quest ni MacBook ; aucune cadence mesurée.

## Menu des personnages (ajout du 12 décembre 2026)

- Une carte **NOX-1** apparaît **entre LYLU et GHJU** dans le menu d'accueil, seulement quand NOX est complètement réparé sur la sauvegarde de
  planque de l'un ou l'autre héros (`noxRepairedInStorage`, `nox-repair.js`, sans dépendance : lisible par le menu avant tout chargement 3D).
  Sinon la carte reste cachée et une sélection mémorisée retombe sur GHJU.
- Icône `icons/pw-character-nox-icon.webp` (96 × 96) dans le style des deux autres : tuile vitrée, buste rendu depuis le modèle, lettrage chromé vert.
- **NOX ne joue pour l'instant que l'arène et le stand de tir**, seuls modes où il est implémenté. En campagne (ou en VR) avec NOX choisi, le
  bouton Jouer affiche « NOX-1 ne joue pas encore la campagne » et ne lance rien ; l'atelier des armures est refusé (c'est un robot). Les
  chapitres, la planque et la réalité augmentée restent écrits pour GHJU et LYLU : le lien de la planque ouvre celle de GHJU.
- Le modèle de NOX (4,6 Mo) n'est construit que s'il est le personnage choisi (ou forcé par `?character=nox`, `NOX_FORCED`) ; changer de personnage
  dans le lobby le construit à la demande (`makeSoldier` de `scene.js`).
- Tests : `446-nox-menu` (déblocage, `characterForId`, ordre des cartes, garde de campagne, construction à la demande).
