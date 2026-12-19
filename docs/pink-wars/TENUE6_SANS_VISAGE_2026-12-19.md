# Tenue 6 : plus de visage dans le casque

Demande du 19 décembre 2026 : « La tenue 6 dans l'atelier, quand je la génère, ne peut pas avoir de visage à l'intérieur. »

- `dist/hero-helmets.js` : nouvel indicateur `ULTIMATE_FACE = false`. Le casque de la tenue 6 (GHJU et LYLU) ne charge ni n'affiche plus le visage
  (`wantFace()` ne fait rien) et la doublure « Sous-coque » de GHJU reste **fermée** derrière la visière : l'intérieur est plein et sombre, teinté par la visière.
- Le visage (`face_*.pwm`, `tools/blender/hero_faces.py`) reste préparé : remettre `ULTIMATE_FACE = true` le rétablit sans autre changement.
- Valable partout où le casque est monté (atelier / page des tenues, planque, galerie, jeu), puisque la tenue 6 est la seule à l'avoir.
- Test : `tests/428-ultimate-visor-face-cape.test.mjs` adapté (aucun visage chargé, doublure fermée). Captures de contrôle : page des tenues, stade 6, GHJU et LYLU, visière pleine sans visage.
- Rendu logiciel seulement, aucun essai sur iPhone, Dell ni Quest.
