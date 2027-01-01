# Interlude « Le Prix du choix » : refonte (1er janvier 2027)

Demande : « Fais l'interlude 4 », précisée en « Le Prix du choix ». Direction et scénario :
[INTERLUDE_PRIX_DU_CHOIX_DIRECTION](INTERLUDE_PRIX_DU_CHOIX_DIRECTION_2027-01-01.md). Bible V4 inchangée.

## Décor
- Huit zones modélisées et éclairées dans Blender, `dist/assets/prison-b/` : falaise, enceinte et toit, gaine et poste de surveillance, égouts, locaux
  techniques, hall des cellules, isolement et quai, portes mobiles. 505 000 triangles en tout ; seules les zones visibles sont dessinées.
- Atelier : `tools/blender/prison/` (`zones/*.py`, `images_pc.py`, `ciel_pc.py`, `solides.py`, `cuis.sh`). Après toute nouvelle cuisson :
  `textures_iphone.py dist/assets/prison-b`.
- `collisions.json` est tiré des objets visibles (`solides.py`). Le parcours physique de la mer au toit est vérifié par les tests.
- `dist/prison-decor.js` charge les zones à l'avance, les prépare hors de vue et libère sur téléphone celles qui sont loin derrière.

Captures : ![avant / après](captures/prix-du-choix-avant-apres.jpg)

## Récit joué
- `dist/prison-coups.js` : les coups sur les tuyaux viennent de vrais endroits et changent selon l'étape. Dans les égouts on peut **répondre** (facultatif).
- Gaine : un détenu se voit par la grille. Hall : chacun est près de ses barreaux. R04 : GHJU frappe sur sa conduite avant d'être libérée.
- Porte blindée : trois tours de volant, pendant que les coups continuent derrière.
- Départ : quatre plans (27 s, passable après 2 s) ; visages découverts, puis la façade où les fenêtres s'allument une travée après l'autre.
- Carte d'histoire : vraie vue de la prison, « VESPER · PRISON DE LA FRONTIÈRE ».

## Pièges rencontrés
- Une face cuite hors du champ des observateurs disparaît : tout nouveau plan de caméra doit être ajouté à `observateurs()` de sa zone ; les fenêtres
  de la façade sont dans `GARDE` (toujours conservées).
- Les portes forment une zone toujours chargée : au départ, seules celles du quai restent affichées.
- Le détenu de la gaine se met à jour avant le chargement de GHJU ; ne pas le remettre derrière `if(!ghju)return`.

## Tests
`tests/prix-du-choix-recit.test.mjs` et `tests/prison-*.test.mjs`. Partie jouée de la gaine au retour au menu, sur ordinateur (départ LYLU) et sur iPhone émulé (départ GHJU) : aucune erreur de page. La montée, de la mer au toit, est couverte par le test de parcours physique.

## Limites
Rendu logiciel et iPhone émulé seulement : aucune cadence mesurée, aucun essai sur iPhone, Dell, Mac, casque ou manette. Sons non écoutés.
Les anciens fichiers de `dist/assets/prison/` restent en place (la vidéo de capture sert encore au niveau 13).

## Énigmes de la sphère : ce qu'il faut savoir avant de retoucher

- Le joueur voit les conduits **de l'intérieur** : tout le trajet de la sphère doit figurer dans les `observateurs()` de la zone Blender, sinon les parois sont retirées à la cuisson. Les voyants (`v-ind-…`) sont dans `GARDE`.
- Le coffret modélisé, `COFFRETS` et la fin du trajet vont ensemble (`prison-sphere-puzzles.js`) : la sphère s'arrête à 0,56 m, face au voyant. Un test compare la position du voyant cuit et le point visé.
- Les murs de rampe passent par `mur_rampe` (`zones/prison.py`), qui perce la bouche du conduit.
- Pendant la commande de la sphère, les trois lampes de l'arme en main sont éteintes (elles brûlaient la tôle) ; on change leur force, jamais leur nombre.
- Un voyant garde la matière du décodeur de décor : la remplacer par une matière neuve le fait disparaître, car ses positions sont compressées.
- Au doigt, la consigne dit « ACTION » ; « R1 » reste pour la manette et l'ordinateur.

## La falaise jouée au clavier, sans téléportation

Un robot a joué l'approche (mer, trois prises, trois grappins, jetpack, toit) aux vraies commandes. Trois pièges trouvés et corrigés :

- « S'accrocher » s'affichait avant que le rebord soit à portée et l'action était refusée : le héros fait maintenant les derniers pas seul (`versPrise`).
- Le jetpack n'atteignait le palier qu'en courant : au-dessus du vide, il pousse à la vitesse de la course.
- Posé par le premier grappin au sommet de l'échelle, « Action » faisait redescendre : pendant l'approche, l'échelle ne sert qu'à monter (`echelleProche`).

L'intérieur a été parcouru étape par étape en plaçant le héros sur chaque objectif ; la continuité du chemin à pied y est vérifiée par les tests du moteur, pas par ce robot.


## La prison vue du large (départ)

Retour de jeu : au départ, la prison n'était qu'une façade posée sur la mer. Deux causes, deux corrections :

- **Rien n'était modelé derrière le mur du quai.** La zone `large` (`zones/large.py`) porte maintenant les ailes dans toute leur épaisseur, les toits-terrasses, la verrière du hall, le second rang, le bloc central et son horloge, la chaufferie, le château d'eau, les miradors, le mur d'enceinte et le cap rocheux jusqu'à l'eau. Elle n'est affichée qu'au départ et, au téléphone, n'est chargée qu'une fois sur le quai. `rivage_pc.py` refait la carte d'écume avec ce rocher.
- **L'outil de cuisson retirait des faces visibles.** Dans `zone.py`, `… or C.TOUT` donnait un tableau d'entiers (0 / 1) ; `~vg` n'était alors plus un masque et le tri « vu / caché » ne reposait que sur les rayons tirés au hasard. Le masque est forcé en booléen et toutes les zones de la prison ont été recuites. **Ne pas retirer ce `bool`.** Le même défaut est corrigé dans les copies de l'outil (`m21`, `ile`, `citadelle`) ; les décors déjà cuits avec ces copies n'ont pas été recuits ici.
- Les longues bandes de mur coupées par des contreforts utilisent une matière gardée d'office (`bfac`) : leurs points d'essai tombent derrière les contreforts.
- Les petites pièces de métal revenues au ras des lampes étaient brûlées : `emballe.py` adoucit la surbrillance des détails au-delà de 0,7.

![départ avant / après](captures/prix-du-choix-large-avant-apres.jpg)

## La falaise refaite (retour de jeu : « pas assez réaliste »)

L'ancienne roche était un empilement de bosses horizontales toutes de la même taille, deux murs minces sans rien derrière, avec des éclats détachés en l'air.

- **Forme** (`tools/blender/prison/zones/rocher.py`, `relief`) : trois familles de fractures, comme une vraie falaise marine. Grands piliers séparés par des couloirs, dalles, zones très cassées par endroits seulement, encoche creusée par la houle au pied.
- **Massif** : la crique est taillée dans un promontoire fermé jusqu'à la mer (`flancs_f`), couvert d'une lande rase. Plus d'éclat flottant (`sans_iles`).
- **Teintes** (`teinte_roche`, calculées à l'emballage, réglables sans recuire) : bancs ocre ou gris, lichen, coulures de guano, bande noire de marée, algues, herbe sur les replats.
- **Éboulis** : blocs à cassures vives (`eboulis`) au pied des parois et dans l'eau.
- La même roche sert au promontoire vu au départ (`zones/large.py`) et aux blocs sous le quai.
- Le motif de pierre mêle deux échelles pour ne plus se répéter (`m18-rendu.js`, dossier `prison`, rôle `roche`).

À ne pas changer sans relancer le parcours : `PAL` (paliers), prises, grappins et échelle. Les collisions sont inchangées ; sous chaque palier la roche porte franchement.
Le réglage s'appelle `ROCHER` dans les zones (`TEINTE` existait déjà, avec un autre sens). Si le pied de la roche change, relancer `rivage_pc.py`.

Avant / après : ![falaise](captures/prix-du-choix-falaise-avant-apres.jpg)

- **Sol visible = sol réel** : le relief creusait les paliers jusqu'à 30 cm sous la collision. `sols.py` mesure l'écart ; il est de 3 à 5 cm en médiane. Un test vérifie les paliers, le passage à hauteur de tête, la bouche d'égout et le poids (moins de 175 000 triangles).
- La bouche d'égout avait ses faces de béton à l'envers : invisibles en jeu, visibles dans Blender. Contrôler toute pièce faite à la main (`k.quad`) dans le jeu, pas seulement dans l'aperçu.
