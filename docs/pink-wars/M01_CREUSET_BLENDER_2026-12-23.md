# Le Creuset des Cendres — refonte Blender (23 décembre 2026)

Demandes : « cerbère doit apparaître dans le creuset en fin de niveau qui fait partie du niveau 1. Refait le creuset », puis « Garde le côté peu lumineux ».

Images : `M01_CREUSET_AVANT_APRES.jpg` (vraie page du jeu, rendu logiciel ; le plan des salles a changé, les points de vue sont équivalents, pas identiques).

## CERBÈRE
- Boss de fin du niveau 1, dans l'arène du Creuset. Il n'est plus dans la serre (`greenhouseBossEnabled = false`), le chapitre continue directement vers le Creuset.
- À contre-jour des murs de lave, ses plus de sept mètres n'étaient qu'une silhouette noire : ses matières reçoivent maintenant la lueur de l'arène (`eclairerCerbere`), qui suit la lave et le réacteur. Aucune lampe ajoutée.
- Même combat, mêmes annonces d'attaque et même récompense nano qu'avant ; la sortie s'ouvre à sa chute.

## Les huit salles
| Salle | Rôle | Lumière |
|---|---|---|
| Descente | escalier taillé dans la roche, étais, premier poste | lampes isolées, lueur au fond |
| Sécurité | sas, portiques, vestiaires, contrôle d'accès | plafonniers rares, voyants |
| Assemblage | deux chaînes, robots, blindages suspendus | rigole de lave centrale, lampes de poste |
| Fonderie | fours, poches, coulée | métal en fusion |
| Contrôle | pupitres, serveurs, baie vitrée, écrans de supervision | écrans, quelques tubes |
| Passerelles | trois chemins (−6 m, 0, +6 m) au-dessus de la lave | lave en contrebas, conduite chauffée |
| Arène | réacteur, douve de lave, couvert circulaire | lave, réacteur, huit projecteurs étroits |
| Sortie | rampe, quai et monte-charge | éclairage froid du quai |

Le décor reste sombre : la lave, les fours et le réacteur font l'essentiel de l'éclairage. Il n'y a aucune lampe de décor calculée en jeu. Deux couches de lumière sont cuites par Cycles, une fixe et une vive (lave, réacteur), mélangées en jeu pour suivre les pulsations et les phases.

## Jeu
- `m01-creuset-plan.js` : plan, hauteurs, postes, arrivées ; source unique pour le décor, les collisions, les ennemis et le guidage.
- `m01-creuset-solides.js` : collisions générées depuis les objets visibles. Les tirs ne s'arrêtent que sur une vraie surface ; un garde-corps se tire au travers.
- `m01-creuset-defenses.js` : caméras et tourelles ORDRE reliées ; une tourelle ne tire que si une caméra de son réseau voit le joueur, et elle l'annonce.
- `m01-creuset-ecrans.js`, `-air.js` : textes des pupitres, fumées et braises.
- Fin : en mode Histoire, l'échange par messages avec Tony (qui parle maintenant de la fonderie et de CERBÈRE), puis Accueil / Mission suivante / Retour planque ; en mode Rejouer, le compte rendu écrit et « Continuer vers le niveau 2 ».
- HUD, pause, commandes, compagnon, dialogues et étapes : ceux du reste du jeu, scénario inchangé. Les écrans rappellent que les ouvriers sont **volontaires**.

## Fabrication
- `tools/blender/creuset/` : chaîne complète et `README.md` (plan → salle → cuisson → emballage → collisions).
- `dist/assets/creuset/` : une géométrie, deux lightmaps (avec version téléphone) et un panorama par salle. Licences dans `LICENSE.md`.

## Remplacé
80 anciens modules `dist/m01-creuset-*.js`, 6 images, 6 tests propres à ces modules et leur générateur `tools/m01-creuset-machine.py` sont supprimés. Ils restent dans l'historique Git.

## Vérifications
- Partie complète jouée par script dans la vraie page (huit étapes, CERBÈRE 2 000 PV apparu puis battu dans l'arène, monte-charge ouvert, panneau de fin, lien vers le niveau 2), en GHJU et en LYLU, modes Histoire et Rejouer : aucune erreur de page.
- iPhone 14 Pro **émulé**, portrait et paysage : aucun bouton hors de l'écran.
- `tests/512-creuset-blender.test.mjs` 11/11 (plan, collisions visibles, tirs, défenses, gardien, afficheurs, lave, lisibilité de CERBÈRE).
- 202 suites touchant le niveau 1, le Creuset, les messages et la campagne : 180 réussies ; les 22 autres donnent exactement le même résultat sur la version précédente (`026c2454`), dont une qui dépasse 100 s dans les deux cas (`campaign-late-checkpoint-dialogue`).

## Limites
- Aucun essai sur iPhone, Dell, Quest ou MacBook, ni avec une vraie manette ; aucune cadence mesurée. Les sons n'ont pas été écoutés.
- Difficulté de CERBÈRE dans ce nouveau lieu à juger en jouant.
