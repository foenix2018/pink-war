# Niveau 3 · Les secours et le fret de Vesper

Ce lot commence depuis le niveau jouable de `main` au commit `b6399e1`. Les 27 emplacements de mobilier ont été posés en fonction des routes, des étages et des collisions de ce niveau. L’avenue reste une voie de secours et les allées des dépôts sont des dégagements de manœuvre. [Implantation des équipements](../../dist/m03-streets-layout.js)

| Secteur | Aménagement |
| --- | --- |
| Avenue des Secours | Abris de répartition des équipes et d’attente, avec bancs, panneaux et fixations. |
| Annexe médicale | Bureau d’admission, armoire de réserve et brancard près des soins. |
| Atelier | Poste de contrôle des vérins, rayonnage de pièces et éclairage de travail. |
| Dépôt | Réception du fret et chariot de manutention. Sol de béton scanné, avec état plus mat et relief accentué selon le profil. |
| Cour de rétention | Poste de garde, alimentation locale et zone de stockage des effets saisis. |
| Relais A3 | Banc de transmission et batteries sur le plancher du relais. |
| Viaduc ouest | Deux transformateurs à ailettes et isolateurs, et enrouleur près du chemin de câbles. |
| Usine | Presse, stockage des carcasses et pupitre au bout de la chaîne. |
| Voie de service est | Générateur et réserve de raccords, placés en retrait de l’ambulance. |
| Échangeur | Équipements de dépannage, séparateurs profilés et panneaux acoustiques sur montants. |
| Gare de fret | Brancard de quai, caisses de chaînes et cales dans la zone de manutention. |
| Pylône | Distribution électrique et pompe de refroidissement. La Fracture prend la forme d’une déchirure ramifiée, à son emplacement narratif. |

Trois blocs sans support ont été retirés autour de la cour et de l’annexe. Les façades proches de l’annexe, de l’atelier et du relais A3 reçoivent des rails, des bouches d’air et des raccordements posés sur leurs murs. Le barrage possède un bras articulé avec traverses, contreventement et réflecteurs. Son état ouvert suit le système existant. Les flaques suivent des contours irréguliers. Les rames éloignées ont une caisse profilée, des baies et un soubassement. Les tours lointaines ont des volumes de toiture variés. Le béton et les métaux utilisent les scans locaux, dont la provenance est tenue dans le registre des textures. [Sources des textures](../../dist/assets/cc0/sources.json)

## Inspection et validation

La page locale `niveau3.html?drone=1&quality=low&renderer=webgl` ouvre une vue aérienne et permet d’inspecter les douze secteurs sur la scène jouable. Déplacement ZQSD ou WASD, altitude avec Espace et Ctrl, visée par glissement, molette pour la vitesse. Les contrôles tactiles utilisent un joystick et deux boutons d’altitude. Capture exporte un PNG du rendu. [Source du niveau](../../dist/niveau3.js)

Les comparatifs utilisent les mêmes caméras, le même éclairage et le profil Performance dans Chromium WebGL, avec les modèles de secours du jeu pour les ressources externes. Les couvertures, les gardes et le trajet de l’ambulance ont fait l’objet de vérifications de collision dans la simulation. Les parcours complets de GHJU et LYLU vérifient les vingt étapes, l’escalier du relais, les deux escortes et le quai en neutralisant les ennemis lors de ces essais.

Les 59 tests ciblés passent. Le mode drone a été essayé au clavier et avec le profil tactile iPhone 14 Pro émulé dans Chromium. Le mobilier et la Fracture ont également été rendus dans une scène isolée via WebGPU logiciel. Les performances sur iPhone 14 Pro, MacBook M2 et Quest restent à mesurer sur les appareils.

| Vue Performance, 960 × 540 | Appels avant → après | Triangles avant → après |
| --- | ---: | ---: |
| Annexe médicale | 139 → 148 | 505 526 → 515 378 |
| Atelier | 147 → 160 | 481 808 → 476 652 |
| Cour de rétention | 85 → 87 | 359 556 → 367 602 |
| Dépôt | 407 → 435 | 737 474 → 759 064 |
| Échangeur | 492 → 533 | 728 478 → 722 668 |

Ces compteurs sont issus des captures à caméra fixe. Le dépôt et l’échangeur dépassent encore le budget d’appels visé sur mobile. La revue rapprochée de chaque élément hérité, des combats et des appareils réels reste ouverte. [Comparatif du rendu](M03_CONVOI_AVANT_APRES.jpg)

## Vitrages

Les vitres adoptent un gris neutre et les pièces éclairées des blancs doux, avec des variations de luminosité. Les néons et les enseignes portent les accents colorés de Vesper. Le contrôle dans Chromium couvre les textures des fenêtres proches et lointaines, les teintes des surfaces issues du décor d’origine et la couleur des néons. Les 19 tests ciblés passent. [Comparatif des vitrages](M03_VITRAGES_AVANT_APRES.jpg)
