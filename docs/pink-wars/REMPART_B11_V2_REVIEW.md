# R-11 / REMPART B-11 — Prévisualisation V2

Le nom de la planche est B-11, tandis que le code historique du jeu est R-11 (`bulwark`). Le BR-11, Brute à marteau, est une unité distincte et reste inchangé. Le modèle V2 est celui du moteur, pas une image générée. Les formes sont inspirées de la planche d'Antony : tourelles de refroidissement derrière le casque encastré, poitrine cuirasée, cage de pistons, bottes, bouclier de quatre plaques, canon rotatif à six tubes. Les matériaux et marquages sont procéduraux.

- Articulation native RECO1 (41 os) et axe mécanique indépendant du canon (1 os).
- 43 546 triangles, 7 matériaux groupés en haute qualité ; 9 228 triangles, 6 groupes en qualité basse. Empreinte de base environ 2,12 m de haut.
- Ralentissement progressif du rotor après un tir. La pose du canon et son origine de projectile sont conservées. Optique B-11 rouge au repos et en engagement.
- Vitesse, santé de base (400 PV), dégâts et IA existants conservés, sans nouvelle immunité du bouclier. Le modèle de finition M12 est conservé.
- Marche, course et garde testées à 30, 60 et 120 mises à jour/s, contact au sol vérifié sur les semelles (écart numérique négligeable). Ce contrôle ne mesure pas le glissement horizontal de l'appui ou les FPS sur un appareil physique.
- 3 tests ciblés réussis. Écart maximum entre le canon visuel et son origine de projectile <0,000001 m sur le parcours testé. Les animations exportées sont celles du moteur échantillonnées ; l'aperçu HTML utilise l'animation live du moteur. La vue WebGPU/WebGL nécessite une vérification sur iPhone/Dell : exécutable Chromium local indisponible.

Page `rempart.html` ; modes Veille / Marche / Course / Tir / Garde / Dos, pivot à la souris ou au doigt. L'aperçu de garde est une pose de présentation, pas l'ajout d'une mécanique de blocage. Pas de fusion en production avant validation d'Antony.
