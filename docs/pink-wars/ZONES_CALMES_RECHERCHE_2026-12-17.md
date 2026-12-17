# Zones calmes de recherche — proposition de conception (17 décembre 2026)

Demande : des zones calmes où l'on allume des ordinateurs, cherche des informations sur l'histoire, trouve des clés et
des codes pour l'intrigue, déclenche des animations ou des hologrammes ; « réfléchis-y, et quand ». **Proposition, rien
de construit.** Les chapitres cités viennent de la bible narrative V2 ; les contenus sont à valider.

## Ce qui existe déjà et se réutilise

| Brique | Fichier | Rôle |
|---|---|---|
| Ordinateurs récupérés (modèle, écran Doto) | `archive-terminals.js` | l'objet « terminal » du chapitre 1 |
| Journaux de terrain | `EXPLORATION_LOGS` (`m15`, `m16`), `BREACH_LOGS` | lire un texte à un point précis |
| Tablettes de recherche (54 trouvailles) | `research-finds.js`, `research-sites.js` | trouvailles ramassées, rangées à la planque |
| Hologramme de transmission | `hologram-comms.js` | panneau holographique de répliques |
| Étapes de mission et points de reprise | `*-mission.js`, `checkpoint-index.js` | clés et codes persistants |
| Terminal de l'atelier et établi de NOX | `workshop-terminal-*.js`, `nox-research-panel.js` | où l'on relit tout |

Ce qui manque : un lieu dédié et sûr, une **chaîne d'enquête** (indice → code → ouverture), un **hologramme-souvenir**
rejouable (distinct de la transmission radio) et un **tableau d'enquête** qui relie les indices.

## Le poste de veille (la zone calme)

Une pièce ou un petit bâtiment par chapitre concerné, jamais sur le chemin critique, **sans ennemi** : le combat s'arrête
à son seuil, la musique baisse, le HUD de combat se replie (comme à la planque), le compagnon commente. On y entre quand on
veut, on peut repartir sans rien faire. Un point de reprise y est posé.

Quatre gestes, du plus simple au plus profond :

1. **Allumer** : un terminal éteint ; il faut rétablir le courant (disjoncteur dans la pièce, ou fusible trouvé ailleurs),
   puis une séquence de démarrage (écran Doto, bruit de ventilation).
2. **Fouiller** : dossiers sur le terminal, tiroirs et armoires ouvrables, tablettes posées. Chaque lecture ajoute une carte
   au tableau d'enquête.
3. **Recouper** : trois indices (un nom, un chiffre, un lieu) donnent un **code** à saisir sur un clavier (pas
   d'indice affiché en clair : on recoupe). Un **badge** ou une **clé** trouvé ailleurs ouvre la serrure du chapitre suivant.
4. **Projeter** : une clé mémoire posée sur la table holographique lance un souvenir en 3D (silhouettes de GAB-1 et
   CAR-14, des parents, de NOX avant sa chute) ; il se rejoue depuis le journal.

Récompenses : jamais du pouvoir brut. Du lore, un plan pour NOX ou pour GHJU / LYLU, une porte raccourci, quelques nano.
Rien n'est obligatoire pour finir le chapitre ; une clé d'intrigue (badge d'un chapitre, code d'une porte) est
**rattrapable** à la planque pour qu'on ne soit jamais bloqué.

## Quand (cadence retenue : 6 postes)

Pas à chaque chapitre : le rythme de la campagne est celui du combat ; une zone calme rare reste un événement.
**Cadence validée par l'utilisateur le 17 décembre 2026 : six postes**, uniquement les temps forts de l'histoire.
Le tableau de douze chapitres de la première proposition est abandonné.

| Chapitre | Poste | Enjeu d'enquête | État |
|---|---|---|---|
| 2 Les profondeurs | **premier poste, tutoriel** : un terminal, une serrure à code, une projection | apprendre à allumer, lire, recouper | **construit** |
| 6 Le cœur d'acier | station de maintenance | indices sur NOX, clé de ses premières pièces | **construit** |
| 10 La couronne HELIX | laboratoire | « notre ancien laboratoire » de Kessler reste sans réponse : première hypothèse | **construit** |
| 15 Les quatre enfants | **le grand poste** : holographie des quatre enfants, placé **après** l'archive familiale (la révélation est déjà jouée par la mission) | pivot narratif | **construit** |
| 17 Le soulèvement des hommes | poste de désengagement | les humains qui partent (**« des humains ont accepté de servir »**) | **construit** |
| 20 La dernière veille | poste ultime | souvenir final rejouable, tableau complet | **construit** |

À chaque fois : **une seule intrigue** (pas de poste sans enjeu), 5 à 10 minutes, jouable à l'écran, au toucher et à la manette
(les menus du jeu le sont déjà).

## Ordre de construction suggéré

1. ✔ **Moteur d'enquête** (sans décor) : sauvegarde des indices, codes, clés ; tableau d'enquête ; test (`460-enquete-moteur`).
2. ✔ **Un poste complet au chapitre 2** : voir la section « Chapitre 2 : ce qui est construit » ci-dessous.
3. ✔ **Hologramme-souvenir** réutilisable (`drawSkyline`, `MEMORIES` dans `investigation-data.js` : on ajoute une scène et ses lignes).
4. Déploiement chapitre par chapitre, du plus court au plus lourd (15 en dernier : c'est le pivot).

## Risques et limites

- Le contenu narratif est une proposition ; rien n'est écrit. La parenté des sphères ne doit pas être dite avant le chapitre 15.
- Coût : chaque poste est une pièce modélisée de plus ; budget triangles et lumières à tenir (aucune lumière dynamique ajoutée).
- Les clés rattrapables à la planque évitent le blocage mais demandent une règle de sauvegarde claire.

## Chapitre 2 : ce qui est construit (17 décembre 2026)

**Où.** Page `niveau2.html` / `niveau2bis.html` (`m02bis-play.js`), dans l'enclave des Épars : le **poste de veille** est dans le
local radio, au fond à gauche en entrant (29,7 ; 84,4) ; le **carnet de la cuisine** est sur une petite table du dispensaire
(16,4 ; 84,6). Les deux positions sont dans `m02bis-world.js` (`VEILLE`, `CUISINE`) avec leurs tables en obstacles.

**Déroulé.**
1. Le poste est hors tension (« Examiner le poste de veille » : l'écran est noir) tant que le banc de batteries n'est pas raccordé (étape 5).
2. Trois indices se **recoupent** en lisant : l'âge du petit (registre de soins ou dessins), le nombre de bols (carnet de la cuisine),
   l'heure du départ du convoi (la radio). Chaque lecture ajoute « Indice noté » à la fin du texte.
3. Au poste : onglets **Notes** (la recette d'Inès, jamais le résultat), **Tableau** (indices trouvés / à trouver), **Serrure**
   (clavier à quatre chiffres, tactile ou clavier physique ; après deux erreurs, l'aide dit ce qu'il manque, jamais les chiffres),
   **Mémoire** (une fois la serrure ouverte).
4. La serrure « réserve du dispensaire » donne une **clé mémoire** et **une charge** ; la clé lance l'hologramme « Vesper avant »
   (une ville de néons roses et bleus, des fougères sur les toits, cinq lignes, une fin effacée), rejouable à volonté.
5. Aucune puissance brute en récompense : lore, clé, une charge. La charge est donnée à la création du premier combat si le niveau
   n'en avait pas encore (réclamation unique, sauvegardée, `claim` / `pendingReward` du moteur).

**Sauvegarde.** `pinkwar.enquete.v1` (localStorage), **commune aux deux héros** et à toutes les parties : un indice trouvé reste
trouvé même si l'on rejoue le chapitre. Si le navigateur refuse le stockage, l'enquête vit en mémoire sans erreur.

**Règles à garder.**
- Le poste ne prend jamais l'action à la radio (`nearPoste` exclut sa zone ; les deux zones ne se chevauchent d'ailleurs plus) :
  la transmission d'Inès fait avancer l'histoire.
- Les tables ne barrent pas les trajets existants (test `m02bis-radio` : marche en ligne droite sur x = 32 jusqu'à la radio).
- Matériaux seulement : aucune lumière dynamique, aucune ombre ajoutée ; aucun HTML injecté (`textContent` partout).
- La parenté des sphères n'est pas dite ; les sphères restent GAB-1 et CAR-14.

**Tests.** `tests/460-enquete-moteur.test.mjs` (7 : cohérence des données, lectures, tableau sans le code, serrure, sauvegarde,
réclamation) et `tests/461-poste-veille-ch2.test.mjs` (6 : positions praticables, aucune étape coupée par parcours piéton,
branchements de la page, documents lus, hologramme, pas de lumière). Parcours **réel** dans le navigateur (rendu logiciel,
GHJU, écran 960 × 540 et iPhone 390 × 780) : registre, carnet, batterie, radio, poste, deux codes faux, aide, bon code au clavier,
clé, hologramme, enquête sauvegardée ; aucune erreur dans la page.

**Limites connues.**
- Rien essayé sur un iPhone, une Dell, un Quest ou un MacBook physiques.
- **Casque (XR) : pas de clavier ni d'hologramme dans le poste** ; en immersion il affiche seulement un résumé (notes et indices) et
  demande de retirer le casque pour entrer le code.
- **Manette** : branchée depuis (voir « Manette »), non essayée avec une vraie manette.
- Le **chapitre 2** a deux pages (`niveau2.html` officielle, `niveau2bis.html` d'aperçu) : même code, même poste.
- Les documents « dessins » et « avis » de l'ancien fichier d'extension (`m02-extension-*`) ne sont pas joués dans la vraie page ;
  seuls le registre, le carnet de cuisine et la radio donnent des indices.
- Textes de l'enquête (chiffres 9, 19, 4, code 9194, lignes de « Vesper avant ») : fiction écrite par moi, à valider.
- Le coût en images par seconde n'est pas mesuré.

## Manette (17 décembre 2026)

La fenêtre du poste se pilote à la manette, au chapitre 2 comme au chapitre 6.
- `m02bis-gamepad.js` publie maintenant la croix directionnelle et le stick gauche (`up`, `down`, `left`, `right`, un front par appui)
  quand un menu est ouvert ; hors menu, rien ne change.
- `investigation-ui.js` : `dialog.padNav(controls)` déplace le focus vers le bouton **le plus proche dans la direction pressée**
  (onglets, touches du clavier numérique, effacer, valider, ✕). Croix = déplacer, ✕ (interaction) = valider le bouton ciblé.
  La page du chapitre 2 appelle `padNav` depuis sa propre boucle de manette ; le chapitre 6 passe `pad: true`, et la fenêtre
  démarre alors sa propre boucle (elle s'arrête à la fermeture).
- Vérifié avec une **manette simulée** (mapping standard) dans le vrai navigateur, au chapitre 2 : ouverture du poste, navigation,
  saisie de trois chiffres. **Aucune vraie manette** n'a été essayée ; aucun essai sur Dell ou iPhone.

## Chapitre 6 : ce qui est construit (17 décembre 2026)

**Où.** `niveau6.html` / `niveau6.js`, dans le cœur de la fonderie : le **poste de maintenance** est à côté du terminal du N-08,
en (−4 ; −62) (`VEILLE_POST` dans `m06-layout.js`, table pleine `kind: 'post'`, point d'appui à (−4 ; −60,9)). Props 3D :
`buildMaintenancePost` de `veille-props.js` (même fabrique `makePost` que le chapitre 2 : anneau orange, aucune lumière dynamique).

**Quand.** Le poste n'est pas une étape de la mission : il n'est jamais dans `INTERACTIONS` et ne fait jamais avancer le niveau.
Il devient utilisable quand l'étape est `noyau` ou `sortie` et que la SY-05, son escorte et les renforts sont tombés
(`available('veille')` de `m06-mission.js`) ; avant, aucune invite.

**Déroulé.**
1. Les documents du niveau livrent des indices (hook `read` → `enquete.read`) : la plaque du quadrupède (parc à ferraille, 2186 →
   « 86 »), le tableau de cadence (halle de coulée, +12 % → « 12 »), la commande P-0 et le journal d'apprentissage de la SY-05
   (deux indices de contexte, sans chiffre). Chaque lecture ajoute « Indice noté » en pied de page.
2. Au poste : **Notes** (la consigne de Haddad : où chercher, jamais le résultat), **Tableau**, **Serrure** (code `8612`), **Mémoire**.
3. L'armoire des pièces de rechange donne une **clé mémoire** (« Pour celui qu'on a jeté… ») et **une charge** (une seule fois).
4. La clé lance l'hologramme **« La cible »** (`drawFoundry` : la fonderie, un châssis P-0 sur des piquets de tir, une diode qui
   clignote, une étiquette REBUT, le pont roulant qui l'emporte vers la ferraille). Cinq lignes cohérentes avec `nox-story.js`
   (cible d'essai, sept ans, « une seconde d'initiative », 61 % non conforme). Il manque la dernière image : ce qu'il a dit en tombant.
5. En casque (XR) : résumé seulement, comme au chapitre 2.

**Règles à garder.**
- Ne pas mettre le poste dans `L.INTERACTIONS` (il ferait avancer ou bloquer l'étape) ; ne pas le rendre disponible avant `noyau`.
- Pendant le poste, `reading === 'veille'` fige le monde ; **Échap ferme le poste** (`postDialog.close()`), les autres touches
  (chiffres, Entrée, Espace, F) restent à la fenêtre et ne ferment rien.
- Les chiffres du code viennent des indices : la plaque et le tableau de cadence ne doivent pas changer sans changer `8612`
  (test `462`).

**Tests.** `tests/462-poste-maintenance-ch6.test.mjs` (9 : cohérence code / indices / sources, parcours d'enquête, position et
collisions du poste, indisponible avant le cœur et disponible après, hook `read`, câblage de la page, hologramme sur toute sa durée,
croix directionnelle de la manette, `padNav`). Parcours **réel** dans le navigateur (rendu logiciel, GHJU, 960 × 540) :
mission jouée jusqu'au cœur par les hooks de débogage, ouverture du poste, onglets, code faux puis bon code, hologramme.

**Limites connues.**
- Rien essayé sur un iPhone, une Dell, un Quest ou un MacBook physiques ; aucune vraie manette.
- Mission avancée par les **hooks de débogage** (`?debug=1`), pas jouée à la main ; position du poste non regardée sous tous les angles.
- Quatre tests du chapitre 6 échouent déjà sans mes changements (`416-m06-decor`, `m06-arrival-yard`, `m06-floor-finish`, `m06-hot-metal`).
- Textes et chiffres (86, 12, 8612, lignes de « La cible », consigne de Haddad) : fiction écrite par moi, à valider.
- Coût en images par seconde non mesuré.

## Chapitre 10 : ce qui est construit (17 décembre 2026)

**Où.** `niveau10.html` / `niveau10.js`, dans la couronne HELIX. Le **poste de recherche** est contre le mur est du laboratoire ouest,
en (−10,4 ; −67), à l'étage (y 12), tourné vers l'ouest (`VEILLE_POST` dans `m10-layout.js`, table pleine `kind: 'poste de recherche'`,
point d'appui à (−11,5 ; −67)). Props 3D : `buildResearchPost` de `veille-props.js` (même fabrique `makePost`, anneau cyan, aucune lumière
dynamique), plus un cahier de paillasse ouvert sur la paillasse ouest (−25 ; −72).

**Quand.** Le poste n'est pas une étape : il n'est jamais dans `INTERACTIONS`. Il devient utilisable une fois les **laboratoires**
faits, si aucun ennemi vivant n'est à moins de 26 m (`quiet()` dans `m10-mission.js`). Les lectures suivent la même règle.

**Déroulé.**
1. Trois lectures (`READINGS`, `LOGS` de `m10-story.js`), chacune ajoute « Indice noté » : le **cahier de paillasse** (laboratoire ouest,
   numéro de série **01**, « le nom du destinataire est arraché »), le **journal du terminal** (même point que l'étape des laboratoires,
   numéro de série **14**) et l'**historique de la liaison Kessler** (en (−6 ; −55), après Kessler : le site, jamais dit à voix haute).
2. Au poste : **Notes** (la chercheuse libérée : où chercher), **Tableau** (3 / 4 indices recoupés après le cahier et le journal),
   **Serrure** (code `0114` = 01 puis 14), **Mémoire**.
3. Le coffre des lots donne une **clé mémoire** (« T-2 — ne pas séparer ») et **une charge** (une seule fois).
4. La clé lance l'hologramme **« Le lot T-2 »** (`drawLab` : une paillasse, deux berceaux, une sphère rose 01 qui s'allume, une sphère
   bleue 14 qui clignote vite, « NE PAS SÉPARER »). Cinq lignes : un laboratoire de transcendance prêté par HELIX à l'équipe VEILLE en
   2188 (complexe médical des Tilleuls), deux sphères, « Utilisation conforme », un destinataire dont le nom est arraché.
   **Hypothèse, pas réponse** : aucune parenté n'est dite (la révélation est au chapitre 15).
5. En casque (XR) : résumé seulement.

**Règles à garder.**
- Pas de « Gaby », « Cara », « sœur » ni nom de famille dans ce poste (test `464`) ; les sphères restent des numéros.
- La lecture « liaison Kessler » ne doit pas être au même point que l'étape `kessler` (un test du chapitre 10 attend `null` à distance).
- Pendant le poste, `reading === 'veille'` fige le monde ; Échap ferme le poste.
- Les chiffres du code viennent des indices (cahier 01, journal 14) : ne pas les changer sans changer `0114`.

**Tests.** `tests/464-poste-recherche-ch10.test.mjs` (7). `391-m10-helix` repasse à 13 / 13 après le déplacement de la lecture Kessler.
Parcours **réel** dans le navigateur (rendu logiciel, GHJU, 960 × 540, hooks `?debug=1`) : quatre étapes passées, trois lectures,
poste ouvert, tableau 3 / 4, code faux puis `0114`, charge +1, hologramme, Échap, aucune erreur de page.

**Limites connues.**
- Rien essayé sur un iPhone, une Dell, un Quest ou un MacBook physiques ; aucune vraie manette.
- Mission avancée par les hooks de débogage, pas jouée à la main. Le poste est visible à l'image ; le cahier de paillasse n'a pas été
  distingué à l'image (petit objet), seulement lu par l'interaction.
- `390-heros-blender`, `couronne-helix` et `m10-esplanade-camera` échouent déjà sans mes changements.
- Textes, numéros (01, 14, 0114, T-2, 2188) et lignes de l'hologramme : fiction écrite par moi, à valider. Coût en images par seconde non mesuré.

## Chapitre 15 : ce qui est construit (17 décembre 2026)

**Choix de conception.** La mission du chapitre 15 joue déjà la révélation (étape `truth`, projection de 35 s : GAB-1 dit « Ghjulia… »).
Le poste ne la rejoue donc pas : il vient **après** (il attend `done.has('truth')`) et sert à **relire et recouper** ce qui s'est dit, puis à
ouvrir le souvenir « d'avant ». Avant la révélation, aucun indice ne dit « sœurs », « Gabrielle » ni « Carla » (test `465`).

**Où.** `niveau15.html` / `niveau15.js`, au milieu de la salle des caissons, en (−23 ; −105), face à la console des souvenirs
(`VEILLE_POST` dans le **nouveau module** `m15-veille.js` : `m15-layout.js` est importé sans version par une dizaine de modules, un nouveau fichier
évite tout cache périmé). La table pleine est ajoutée par la mission (`world()`), pas par la carte statique. Props : `buildFamilyPost` de
`veille-props.js` (même fabrique `makePost`, anneau rose pâle, aucune lumière dynamique) avec un cadre photo de quatre silhouettes posé sur le plateau.

**Quand.** Jamais dans `INTERACTIONS`. Utilisable une fois la vérité lue, mission ni en maintien ni terminée, et aucun ennemi vivant à moins de 26 m.

**Déroulé.**
1. Les indices viennent de **lectures déjà dans le niveau** : les archives secondaires (`ridge`, `maintenance`, `ravine`, `supply`, hook `read`) et les
   registres des caissons (`pod-a` à `pod-d`, hook `read` dans `begin`). J'ai ajouté une ligne à `LOGS.maintenance` (« Scellé 03 : fermé à la main… ») et une à
   `LOGS.ravine` (« Scellé 04 : même main, même soir… »). Lire un registre de caisson affiche « INDICE NOTÉ » ; lire une archive secondaire l'ajoute en pied de page.
2. Au poste : **Notes** (le message de leur mère), **Tableau** (3 / 3 indices), **Serrure** (code `0304` = scellé 03 puis scellé 04), **Mémoire**.
   Les registres 03 et 04 suffisent aussi à trouver le code : l'exploration des carnets le rend certain, elle n'est pas obligatoire.
3. Le coffre de famille donne une **clé mémoire** (une photo d'identité, quatre visages) et **une charge** (une seule fois).
4. La clé lance l'hologramme **« Les quatre »** (`drawFamily` : une cuisine de Vesper, Ghjulia (rose) et Lisandru (bleu), Gabrielle et Carla plus petites, la
   berceuse, l'éclair d'une photo à 13,2 s, un cadre blanc, puis « SOUVENIR VERROUILLÉ »). Cinq lignes d'avant le transfert, sans rien changer à la bible.
5. En casque (XR) : résumé seulement.

**Règles à garder.**
- Ne pas déplacer le poste avant l'étape `truth` ; ne pas y dire quoi que ce soit que la mission n'a pas déjà dit.
- `closeDocument()` ignore `reading === 'veille'` ; Échap ferme le poste (`postDialog.close()`).
- Les chiffres du code viennent des deux lignes de `LOGS` et des étiquettes des registres : ne pas les changer sans changer `0304`.

**Tests.** `tests/465-poste-famille-ch15.test.mjs` (7). Autres tests du chapitre 15 relancés : tous passent sauf `m15-m20-room-program` (1 échec, déjà
présent sans mes changements). Parcours **réel** dans le navigateur (rendu logiciel, GHJU, 960 × 540, hooks `?debug=1`) : 15 étapes jouées jusqu'à la vérité,
deux archives secondaires lues, poste ouvert, tableau 3 / 3, code faux puis `0304`, charge +1, Échap, aucune erreur de page. Hologramme vérifié image par image
(1, 6, 10,5, 13,6, 15 et 19 s) sur une page de test.

**Limites connues.**
- Rien essayé sur un iPhone, une Dell, un Quest ou un MacBook physiques ; aucune vraie manette ; mission avancée par les hooks de débogage, pas jouée à la main.
- Le cadre photo du poste n'a pas été distingué à l'image dans la salle (petit objet) ; le pupitre est visible.
- Les noms Lisandru et Ghjulia viennent des étiquettes des caissons du niveau ; « Lisandru » n'est pas dit ailleurs dans la bible : à valider.
- Textes (scellés 03 et 04, lettre de leur mère, cinq lignes de « Les quatre ») : fiction écrite par moi, à valider. Coût en images par seconde non mesuré.

## Chapitre 17 : ce qui est construit (17 décembre 2026)

**Idée.** Le guichet des départs applique la règle de la bible : **des humains ont accepté de servir ORDRE**, et certains choisissent de partir.
Aucun texte ne parle de contrainte ; chaque lecture montre un choix (« Il a rendu son badge de lui-même », « J'ai signé, je veux qu'on le sache »).
Le test `466` interdit « forcé à servir », « contraint », « enrôlés de force » dans le poste.

**Où.** `niveau17.html` / `niveau17.js`, au coin de la place de l'étape `truth`, en (101 ; −16), tourné vers l'estrade (yaw 2,03),
point d'appui à (101,99 ; −16,49) (`VEILLE_POST` dans le **nouveau module** `m17-veille.js`, même raison qu'au chapitre 15). La table pleine est
ajoutée par la mission (`world()`). Props : `buildDepartPost` de `veille-props.js` (anneau chaud, une pile de badges gris rendus, un carton « ON REND, ON PART. »,
aucune lumière dynamique).

**Quand.** Jamais dans `INTERACTIONS`. Utilisable une fois l'étape `truth` faite, mission ni en maintien ni terminée, sans ennemi vivant à moins de 26 m.

**Déroulé.**
1. Trois archives secondaires déjà dans la ville (hook `read`) : j'ai ajouté une ligne à chacune. `ravine` (passation des services civils) : « Remise n° 06 : un technicien du poste
   des pompes a rendu son badge de lui-même… » ; `maintenance` (registre de diffusion des Épars) : « Remise n° 19 : une garde de la porte nord, venue avec ses deux enfants… » ;
   `ridge` (itinéraire d'évacuation) : « La route reste ouverte à qui part. Personne n'est repris. »
2. Au poste : **Notes** (la bénévole du guichet), **Tableau** (3 / 3), **Serrure** (code `0619` = remise 06 puis remise 19), **Mémoire**.
3. Le carnet des remises donne une **clé mémoire** (un badge gris rendu et un mot) et **une charge** (une seule fois ; la réserve de charges est plafonnée).
4. La clé lance l'hologramme **« Le guichet des départs »** (`drawGuichet` : une table à tréteaux à l'aube, une lanterne, une file de cinq silhouettes dont deux petites, un tas de badges
   qui grandit, puis « 213 REMISES »). Cinq lignes : le premier est un technicien des pompes, une garde arrive avec ses deux enfants, « Ils étaient quarante au matin », le carnet se ferme
   sur 213 remises. Pied de page : « Ils avaient accepté de servir. Ils ont aussi accepté de partir. »
5. En casque (XR) : résumé seulement.

**Règles à garder.**
- Pas de bascule vers l'idée de contrainte : ces humains **ont signé de leur plein gré** ; le poste ne juge ni ceux qui sont restés ni ceux qui partent.
- Ne pas déplacer le poste avant l'étape `truth` ; `closeDocument()` ignore `reading === 'veille'`, Échap ferme le poste.
- Les chiffres viennent des deux lignes de `LOGS.ravine` et `LOGS.maintenance` : ne pas les changer sans changer `0619`.

**Tests.** `tests/466-poste-departs-ch17.test.mjs` (7). Tests du chapitre 17 (`442`, `m17-*`), des recherches, de la profondeur des dialogues, de NOX et des postes 460 / 464 / 465 relancés : tous passent. Parcours **réel** dans le navigateur
(rendu logiciel, GHJU, 960 × 540, hooks `?debug=1`) : 18 étapes jouées jusqu'à `truth`, les trois archives lues, poste ouvert, tableau 3 / 3, code faux puis `0619`, Échap, aucune erreur de page ;
hologramme vérifié sur six instants (1, 5, 9, 13, 17 et 19,5 s) sur une page de test.

**Limites connues.**
- Rien essayé sur un iPhone, une Dell, un Quest ou un MacBook physiques ; aucune vraie manette ; mission avancée par les hooks de débogage, pas jouée à la main.
- Le pupitre est visible mais sombre sur la place (éclairage de la ville) ; la pile de badges et le carton n'ont pas été distingués à l'image.
- Textes, numéros (06, 19, 213) et lignes de l'hologramme : fiction écrite par moi, à valider. Coût en images par seconde non mesuré.

## Chapitre 20 : ce qui est construit (17 décembre 2026)

Dernier des six postes (2, 6, 10, 15, 17, 20). **Le poste ultime** : une salle de veille, un pupitre, un carnet à quatre colonnes et une lune en veilleuse.

**Où.** Salle de veille, à l'est des deux écoutes (Gabrielle, Carla) : pupitre en (8 ; 44), face à +x, point d'appui (9,1 ; 44), rayon 1,9 m (`VEILLE_POST` dans le **nouveau module** `m20-poste-ultime.js`,
même raison qu'aux chapitres 15 et 17). La table pleine est ajoutée par la mission (`world()`). Props : `buildFinalPost` de `veille-props.js` (anneau or pâle, une veilleuse en croissant, un carnet à quatre
bandes rose / bleu / rose clair / bleu clair, aucune lumière dynamique).

**Quand.** Jamais dans `INTERACTIONS`. Utilisable une fois l'étape `s5-2` (« Écouter Carla ») faite et **tant que la coupure du canal (`s7-2`) n'est pas faite**, mission ni en maintien ni terminée,
sans ennemi vivant à moins de 26 m. Vérifié dans le navigateur : pas de poste avant `s5-2`, poste proposé juste après.

**Déroulé.**
1. Quatre archives secondaires déjà dans la ville (hook `read`), deux avec une ligne ajoutée : `ravine` (journal du canal vide) « Essai de LYLU n° 12 : même résultat. Le relais seul ne tient pas. » ;
   `supply` (consigne du poste de séparation) « Le protocole exige 02 consciences, enregistrées séparément. » ; `maintenance` (inventaire des sauvegardes) et `ridge` (mesure du relais) donnent un sens, pas un chiffre.
2. Au poste : **Notes**, **Tableau** (4 / 4 + **rappel des cinq postes précédents**, ouvert ou fermé), **Serrure** (code `1202` = 12 essais puis 02 consciences), **Mémoire**.
3. Le coffre donne une **clé mémoire** (une clé de stockage en forme de lune, un carnet plié autour) et **une charge** (une seule fois).
4. La clé lance l'hologramme **« Les tours de veille »** (`drawVeille` : la chambre du fond à Vesper, une fenêtre étoilée, la lune en veilleuse, quatre lits, un carnet à quatre colonnes dont les coches
   se posent au rythme des cinq lignes ; la dernière case reste vide et clignote, « à décider »). Pied de page : « On ne tient jamais seul la dernière veille. »
5. En casque (XR) : résumé seulement.

**Tableau complet.** Nouveau champ optionnel `recap` d'une enquête (liste d'identifiants) : l'onglet Tableau ajoute « Postes ouverts : n / 5 » et une carte par poste (« Fermé : ce poste n'a pas été ouvert. » ou
« Ouvert : clé, souvenir »). Un poste est « ouvert » quand son coffre l'a été ; **personne ne l'ouvre à la place du joueur**. Les enquêtes sans champ `kicker` (chapitre 2) s'affichent « Poste de veille ».

**Règles à garder.**
- Pas d'aveu de la parenté avant le chapitre 15 : ici elle est connue, le souvenir nomme Ghjulia, Lisandru, Gabrielle et Carla.
- **Ne pas jouer le sacrifice de GAB-1 / CAR-14 dans le poste** : l'hologramme reste la veille de la famille, jamais la scène « La dernière conversation » de la bible.
- Ne pas déplacer le poste hors de la salle ; `closeDocument()` ignore `reading === 'veille'`, Échap ferme le poste.
- Les nombres viennent de `LOGS.ravine` et `LOGS.supply` : ne pas les changer sans changer `1202`.

**Tests.** `tests/467-poste-ultime-ch20.test.mjs` (9). Tests des chapitres 20 (`m20-*`), des recherches, de la profondeur des dialogues, de NOX et des postes 460 / 462 / 463 / 464 / 465 / 466 relancés : tous passent,
sauf `m15-m20-room-program` (1 échec, identique avant mes changements). Parcours **réel** dans le navigateur (rendu logiciel, GHJU, 960 × 540, hooks `?debug=1`) : 14 étapes jouées jusqu'à `s5-2`, poste absent
avant et présent après, quatre archives lues, tableau 4 / 4 et 0 / 5 postes, code faux puis `1202` (charges 3 → 4), clé, mémoire, Échap, aucune erreur de page ; pupitre vu de près dans la salle ;
hologramme vérifié sur six instants (2, 6, 11, 15, 19 et 23 s) sur une page de test.

**Limites connues.**
- Rien essayé sur un iPhone, une Dell, un Quest ou un MacBook physiques ; aucune vraie manette ; mission avancée par les hooks de débogage, pas jouée à la main.
- Le pupitre est sombre dans la salle ; la veilleuse en croissant n'a pas été distinguée à l'image (petit objet) ; le rappel des cinq postes n'a été vu qu'avec 0 poste ouvert dans le navigateur (le cas « ouvert » est testé sur le moteur).
- Textes, numéros (12, 02, 1202) et lignes de l'hologramme : fiction écrite par moi, à valider. Coût en images par seconde non mesuré.
