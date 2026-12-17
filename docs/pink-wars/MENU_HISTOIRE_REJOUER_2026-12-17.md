# Menu des niveaux : modes « Histoire » et « Rejouer un niveau » (17 décembre 2026)

Demande : dans le menu où l'on choisit les niveaux, ajouter un mode **Histoire** (impose la vraie histoire, la suite logique du
scénario) et un mode **Rejouer un niveau**.

## Où
La **carte aérienne de l'histoire** (`story-map.js`) porte un interrupteur à deux boutons tout en haut : **HISTOIRE** /
**REJOUER UN NIVEAU**. Comme l'accueil (`entry.js`) et la planque (`planque.js`, station « mission ») utilisent la même carte,
l'interrupteur existe aux deux endroits. Le choix est mémorisé (`pink-wars-story-mode-v1`), **Histoire par défaut**.

## Mode Histoire
- **Chapitre imposé** = le premier chapitre, dans l'ordre 1 → 20, qui n'est pas terminé (`nextStoryChapter`, progression commune
  aux deux héros, la même que les pastilles de la carte). Un chapitre en cours reste le chapitre imposé.
- La carte s'ouvre sur ce chapitre. **Un seul bouton de jeu est actif** : « COMMENCER LE CHAPITRE NN · zone » (partie neuve) ou
  « CONTINUER L'HISTOIRE · REPRISE : zone » (point de contrôle du héros choisi). On ne choisit pas la zone : le jeu reprend au
  point de contrôle (`storyResume`).
- Les autres chapitres restent **consultables** (plan, zones) mais pas jouables : badge « VERROUILLÉ » et bouton grisé
  « VERROUILLÉ · TERMINEZ D'ABORD LE CHAPITRE NN » ; chapitre terminé : « CHAPITRE TERMINÉ · À REJOUER VIA « REJOUER UN NIVEAU » » ;
  Opération Brèche (hors campagne) : même renvoi. Entrée au clavier sur un chapitre verrouillé ne lance rien.
- Le **préquel** (archive illustrée, lecture seule) reste ouvert.
- **Accueil** : sans lien `?mode=`, le bouton JOUER de l'accueil prend le chapitre imposé (à la place du chapitre 1 d'office).
  Un lien direct `?mode=…` n'est pas écrasé. Revenir au mode Histoire depuis « Rejouer » replace l'accueil sur la suite logique.
- Histoire terminée (20 chapitres) : la carte s'ouvre sur le chapitre 20, aucun chapitre n'est « à jouer », message « Histoire
  terminée… ».

## Mode « Rejouer un niveau »
Limité aux chapitres **déjà joués** (terminés ou avec un point de contrôle : `replayStatus`). Un chapitre jamais commencé affiche
« PAS ENCORE JOUÉ » et un bouton grisé « COMMENCE-LE EN MODE « HISTOIRE » » (rien ne se lance, Entrée comprise). Pour les chapitres
rejouables : choix libre de la zone de départ (chapitres 9 à 20), variante « 3 bis », Opération Brèche et préquel restent libres.
Partie neuve : rien à rejouer, tout passe par Histoire.

## Fichiers
`story-map-model.js` (logique pure : `nextStoryChapter`, `storyStatus`, `storyCardIndex`, `storyResume`, lecture / écriture du mode),
`story-map.js` (interrupteur, verrous, reprise), `story-map.css`, `entry.js` (accueil), versions de cache bumpées (`histoire-2`)
dans `index.html`, `planque.html`, `planque.js`, `entry.js`.

Correctif de mise en page lié : la colonne de la carte est plus haute qu'un écran paysage et était centrée verticalement, ce qui
coupait le haut (l'interrupteur) sans possibilité de défiler ; en mode carte elle part maintenant du haut
(`#lobby.story-page .intro{align-self:flex-start}`).

## Vérifications
- Test `tests/463-histoire-rejouer.test.mjs` (5) : chapitre imposé, trous de progression, statuts, reprise au checkpoint,
  mémorisation du mode, câblage.
- Navigateur réel (rendu logiciel, progression « 5 chapitres terminés ») : ouverture sur le chapitre 06 « SUITE DE L'HISTOIRE »,
  chapitre 07 verrouillé (bouton grisé, rien ne se lance au clic ni à Entrée), chapitre 05 « terminé », bascule vers « Rejouer »
  (bouton actif), mode mémorisé après rechargement, retour Histoire, JOUER depuis la carte → accueil sur « 06 — Le Cœur d'Acier »,
  accueil par défaut sur le chapitre 06 (Histoire) ou 01 (Rejouer), lien `?mode=campaign9` respecté ; écran 960 × 540 et iPhone
  390 × 780 ; aucune erreur dans la page.

## Limites
- Rien essayé sur un iPhone, une Dell, un Quest ou un MacBook physiques ; la carte de la **planque** partage le code mais n'a pas
  été ouverte à l'image dans ce test.
- Le bouton JOUER de l'accueil en mode « Rejouer » garde son chapitre par défaut (01) : il ne passe pas par la carte.
- La progression des chapitres 1 à 8 vient des pastilles de la planque (chapitres « terminés ») ; les chapitres 1 à 8 n'ont pas de
  reprise par zone (ils redémarrent au début, comme avant).
- Test `story-map` : « the generated map data is current » échoue avec ou sans ce changement (données générées en retard sur
  les niveaux 5, 8 et 10) ; je ne les ai pas régénérées, car les images aériennes ne correspondraient plus à l'emprise du chapitre 10.
