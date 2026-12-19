# Mode Histoire : compte rendu de fin de mission en messages avec Mara Voss (19 décembre 2026)

## Demande
À chaque fin de niveau du mode Histoire, une page s'ouvre comme un échange de SMS entre Mara Voss et le joueur : ce qui s'est
passé, l'avancée de l'intrigue, la direction du niveau suivant. Icône de Mara à gauche, celle du joueur à droite, comme dans
WhatsApp. Une fois l'échange terminé, les boutons « Accueil », « Mission suivante » et « Retour planque » apparaissent.

## Comportement
- **Mode Histoire** (défaut, voir `story-map-model.js`) : le compte rendu est une conversation. Les bulles arrivent une à une
  (indicateur « écrit… »), avec l'heure et les coches côté joueur. Toucher l'écran accélère ; « Passer › » affiche tout.
- **Mode « Rejouer un niveau »** : la fiche écrite d'avant est conservée.
- **Boutons** : cachés jusqu'à la fin de la conversation. « Mission suivante » est mise en avant et prend le focus.
  Au chapitre 20 il n'y a pas de mission suivante (Accueil et Retour planque seulement).
- **Chapitre 2** : « Mission suivante » mène à l'interlude « Les Sables muets » (`niveau21.html?route=campaign`), pas au chapitre 3.
  Les liens de suite propres à un niveau (`data-debrief-next`, `data-m04-next`, `.bis-next`) remplacent le bouton par défaut sans doublon.
- Icônes rondes : `dist/art/sms/mara.webp` (recadrage de `art/mara-voss.webp`), `ghju.webp` et `lylu.webp` (recadrage des
  illustrations d'accueil). Couleurs : bulles du joueur rose sombre (GHJU) ou bleu sombre (LYLU).

## Où
- `dist/mission-sms-script.js` : 20 conversations (une par chapitre), jetons `{other}`, `{unit}`, `{unitO}`, choix du chapitre 2,
  ajout NOX au chapitre 6 quand il est retrouvé, heures et délais. Données et logique pures.
- `dist/mission-sms.js` : interface (en-tête, fil, boutons) et lecture progressive.
- `dist/hideout-links.js` : `addHideoutDebrief` (point d'entrée commun à tous les niveaux) choisit la conversation en mode Histoire.
- Options d'essai : `?sms=0` désactive, `?sms=instant` affiche tout d'un coup.

## Canon respecté
- Avant le chapitre 15 les sphères ne portent que leur matricule (GAB-1 pour GHJU, CAR-14 pour LYLU) ; Gabrielle et Carla n'apparaissent qu'à partir du chapitre 15.
- Les humains qui servent ORDRE l'ont accepté : jamais présentés comme des victimes (chapitres 5, 10, 17).
- NOX reste « tête brûlée » (chapitre 6).

## Vérifié
Test `tests/491-sms-fin-de-mission.test.mjs` (11 cas) ; rendu vérifié dans Chromium (téléphone portrait, paysage 844 × 390, petit
écran 320 × 568, ordinateur) et dans la vraie page du niveau 8 ; branchement des suites de niveau (niveaux 3, 2) et mode « Rejouer ».

## Limites
- L'interlude « Les Sables muets » garde son propre panneau de fin (non converti en messages).
- Je n'ai pas joué un niveau jusqu'à son vrai écran de fin : le compte rendu a été monté par appel direct dans la page du niveau 8.
- Les textes sont de ma plume, à relire pour le ton et le canon. Aucun essai sur iPhone, Dell, Quest ni à la manette
  (les boutons sont de vrais liens, le premier prend le focus).
- `story-map` (« generated map data is current ») et `campaign-mission-debrief` échouaient déjà avant ce changement.
