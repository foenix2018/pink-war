# Instructions de création Pink Wars

Appliquer la [charte de création AAA V2.0](docs/pink-wars/CHARTE_CREATION_AAA_V2.md) à chaque modification du jeu. La [charte géométrique](docs/pink-wars/CHARTE_CREATIVE_GEOMETRIE.md) précise les critères pour les modèles de secours et les comparatifs. Respecter la validation avant fusion en production.

Les règles de la dernière passe complètent cette charte. Respecter la [direction artistique et les arrivées de campagne](docs/art-quality-m02-m05.md) et le [cahier des charges audio](docs/audio-quality.md). Les arrivées en cours de campagne réutilisent le portail électrique et les sons spatialisés du niveau 2. Conserver les panneaux orientés vers leur destination existante et documenter la provenance de chaque enregistrement livré.

Chaque secteur jouable doit avoir une fonction lisible, des accès praticables, du mobilier cohérent et des murs dont les collisions suivent la géométrie visible. Documenter les vérifications disponibles et l’état de chaque zone dans le [registre de revue de campagne](docs/campaign-architecture-review.json).

Pour tous les niveaux, donner une silhouette fonctionnelle et identifiable à chaque objet visible. Traiter les cubes, anneaux et autres formes primaires utilisés comme objet final. Aménager chaque espace jouable selon son rôle dans le récit et son usage. Donner aussi une fonction lisible aux espaces de circulation, voies de secours, lignes de tir et dégagements de sécurité. Vérifier ces exigences secteur par secteur dans le moteur.

## Histoire (gold master)

Suivre **impérativement** [la bible V3 — Gold Standard](docs/pink-wars/BIBLE_NARRATIVE_V3_GOLD_STANDARD.md) pour tout texte, dialogue, cinématique, niveau, menu ou voix. Elle l'emporte sur tout autre document et sur le jeu existant : en cas d'écart, corriger le jeu. Ne rien ajouter qui la contredise. Pour changer l'histoire, modifier d'abord ce document avec l'accord du créateur.

## Fluidité (tout nouveau niveau)

Appliquer `docs/FLUIDITE_NIVEAUX.md` : moteur créé par `dist/level-fluidity.js`, temps d'image réel, shaders préparés avant apparition, HUD réécrit seulement s'il change. Le décor et la lumière ne sont pas sacrifiés.

## HUD et mouvements (tout niveau, nouveau ou modifié)

Appliquer `docs/REGLE_NIVEAUX.md` : HUD et mouvements viennent des modules communs et sont complets partout. Aucune salle, étape ou rencontre ne les retire ; aucun passage validé par un petit cercle ; aucune limite invisible. Un changement se fait dans le module commun, jamais dans un seul niveau. `tests/regle-niveaux.test.mjs` contrôle tous les niveaux, y compris les nouveaux.
