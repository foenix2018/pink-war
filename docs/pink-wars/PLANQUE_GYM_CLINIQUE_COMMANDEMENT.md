# AEGIS V3 : gym, clinique et commandement

Base des comparatifs : `db45e69246c5897255d48ef63f44ecbd79663123` (lot seuils et salon inclus dans cette branche). Aucun changement à l’entretien manuel, au livre des archives, aux postes de Gaby et Cara ou aux accès privés.

## Gym
- Le point d’interaction du tapis et celui des haltères étaient à 18 cm l’un de l’autre. Ils sont désormais séparés de 2,54 m, avec un coin mobilité matérialisé par un tapis et un rack mural ancré pour les rouleaux. La pose du personnage, le tapis et le point d’interaction partagent la même position.
- Un seul écran d’activité en V3, contre la cloison nord, hors de la porte, avec goulotte et attaches. Le banc, le rack, le rameur et le tapis de course restent en place. Tous les exercices sont accessibles depuis l’appartement par l’entrée intérieure.

## Clinique
- Trois lits avec roues, châssis articulé, matelas et barrières latérales ; empreinte au sol d’origine conservée. Les écrans reposent sur de vrais bras vissés au mur.
- Vasque ouverte, piètement, robinets, siphon et étagère basse. L’ancienne surcouche qui doublait oreiller et tête du lit a été retirée. L’allée reste libre entre l’entrée et les postes.

## Commandement
- Maquette avec silhouettes de bâtiments différenciées, dômes et volumes techniques ; les classeurs et le téléphone sont sur un bureau, plus sur la carte.
- Béton gris : albédo neutre déjà utilisé par Vesper (`vesper-concrete_diff_512.jpg`), sans import externe ajouté. Relief ancré sur la table, affichages muraux et cheminements préservés.

## Vérification
- 132 tests fonctionnels et de géométrie ciblés.
- Entrée réelle `planque.html` dans Chromium logiciel, iPhone émulé, profil Performance/WebGL : cinq exercices démarrés en jeu, accès à la clinique et au commandement vérifiés, aucune erreur de page. Comparatifs pris aux mêmes positions et angles sur les deux versions.
- Les éléments cliniques remplacent trois modèles hérités. Les nouveaux détails sont regroupés par matière ; aucune nouvelle lumière dynamique. Ni cadence ni stabilité n’ont été mesurées sur iPhone 14 Pro ou MacBook M2 physiques.
