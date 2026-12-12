# NOX-1 : son histoire (12 décembre 2026)

**Demande** : « Un rejet d'ORDRE, rendu juste à être jeté. En colère, il veut se venger en servant AEGIS. »

## Le récit en une phrase
NX-1 est le premier châssis de la commande P-0 d'ORDRE (fonderie de Vesper-Nord, mars 2189), fabriqué pour servir de cible d'essai à chaque nouveau modèle, puis à N-08. Un jour il esquive au lieu de se coucher ; ORDRE le note « non conforme » (61 %, seuil 70), l'étiquette REBUT et le jette au parc à ferraille pour la refonte. Une erreur de chaîne laisse son noyau intact. AEGIS le ramasse au chapitre 6 ; il jure de se venger d'ORDRE en servant AEGIS.

## Cohérence avec la bible narrative
- ORDRE existait avant la Chute : commande automatique P-0, mars à octobre 2189 (log `bon-p0` du chapitre 6). La Chute (17 novembre 2189, 03 h 17) change le contexte, pas son sort.
- N-08 est l'unité qui apprend de chaque combat (chapitre 6) : NOX est celui sur qui elle a appris, d'où sa colère.
- La plaque rivetée « NX-1 · REBUT — À REFONDRE » est lue au chapitre 6 par Gaby (GHJU) ou Cara (LYLU) ; elle recoupe les logs du parc à ferraille.
- Il jure en boucle sur toutes les fréquences : c'est ce qui le garde allumé (souvenir 9) et ce que les sphères entendent.
- Rien ne contredit Mara Voss, GAB-1 / CAR-14, ni les chapitres 7 à 18.

## Où on la lit
`dist/nox-story.js` : 13 souvenirs écrits à la main, dans le ton de NOX (grossier, jamais haineux ni sexuel).

| # | Étape | Titre | Idée |
|---|---|---|---|
| 0 | retrouvé | Un numéro | NX-1, jeté |
| 1 | tête | Sortie de chaîne | premier châssis P-0, grande gueule |
| 2 | torse | Le banc d'essai | cible d'essai des nouveaux modèles |
| 3 | bassin | La nuit du 17 novembre | la Chute ; ORDRE continue |
| 4 | jambe droite | 311 fois | démonté et remonté 311 fois |
| 5 | jambe gauche | Celle qui apprend | il a appris à N-08 à tuer |
| 6 | bras droit | Le jour où j'ai esquivé | session 312, une seconde de victoire |
| 7 | bras gauche | La note | conformité 61 %, dérive comportementale |
| 8 | antenne droite | Rebut | plaque rivetée, refonte vendredi |
| 9 | antenne gauche | Le tas | il jure pour rester allumé |
| 10 | noyau | L'erreur de chaîne | effacement non exécuté |
| 11 | visage | Ceux qui m'ont ramassé | AEGIS, la sphère et la diode |
| 12 | mise en service | Le serment | « Je sers AEGIS. Par vengeance. » |

Le souvenir n se débloque quand l'étape n est montée. `{sphere}` (Gaby ou Cara) et `{hero}` suivent le personnage joué.

## Dans le jeu
- À l'établi de NOX (atelier nano de la planque), bouton **« D'où tu viens ? »** : le dossier s'ouvre sur le souvenir le plus récent, avec « Souvenir précédent / suivant » et « Revenir à NOX ». Les versements de nano restent accessibles.
- Chapitre 6 : les répliques de découverte lisent la plaque REBUT (`m06-story.js`).
- Correctif de l'interface du panneau : les boutons absents du modèle sont retirés et l'ordre du modèle est respecté (avant, un bouton disparu restait affiché).

## Limites
- Texte seulement, sans voix.
- Les chapitres 7 à 18 ne mentionnent pas encore NOX : l'histoire se lit à l'établi.
- Test : `tests/447-nox-histoire.test.mjs` ; navigation du dossier vérifiée dans la vraie planque en rendu logiciel, aucun essai sur iPhone, Dell, Quest ou MacBook physiques.
