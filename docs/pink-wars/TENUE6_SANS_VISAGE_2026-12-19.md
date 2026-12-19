# Tenue 6 : pas de visage dans l'atelier, visage conservé en jeu

Demande du 19 décembre 2026 : « La tenue 6 dans l'atelier, quand je la génère, ne peut pas avoir de visage à l'intérieur » puis
« garde le visage quand je joue avec ». Une première version avait retiré le visage partout ; corrigé.

- `dist/hero-helmets.js` : `helmet.setFace(on)` (par défaut **vrai**). Visage actif en jeu, à la planque, sur la page des tenues et dans la galerie.
  `setFace(false)` ne charge ni n'affiche le visage et garde la doublure « Sous-coque » de GHJU **fermée** derrière la visière (intérieur plein et sombre).
- Appelé avec `false` dans l'**atelier de fabrication** : `hideout-nano-chambers.js` (chambres nano) et `workshop-terminal-hero-live.js` (terminal de l'atelier).
- Test : `tests/428-ultimate-visor-face-cape.test.mjs` (visage par défaut, `setFace(false)` : rien de chargé, doublure fermée, rétablissement).
- Rendu logiciel seulement, aucun essai sur iPhone, Dell ni Quest.

## Queue de cheval de GHJU (tenue 6) retirée dans la planque
Demande du 19 décembre 2026 : « Retire aussi la queue de cheval de GHJU dans la planque sur la tenue 6. »
- `helmet.setPonytail(on)` (`hero-helmets.js`, par défaut vrai) : la queue de cheval reste en jeu (niveaux, page des tenues, galerie) et disparaît dans la **planque** :
  personnage joué (`planque.js`), vitrine des tenues (`hideout-showcase.js`), atelier (`hideout-nano-chambers.js`, `workshop-terminal-hero-live.js`).
- Test : `tests/428-ultimate-visor-face-cape.test.mjs` (présente par défaut, retirée par `setPonytail(false)`, reste retirée après une nouvelle synchro de tenue).
- Rendu logiciel et tests seulement : la planque n'a pas été rendue à l'image, aucun essai sur iPhone, Dell ni Quest.
