# Niveau 2 · Marché des Épars et quai de transit

Ce lot prolonge le niveau jouable de `main` à la révision `b6399e1`. Les objets apparaissent depuis l’entrée normale du chapitre 2. La charte AAA s’applique à cette passe ciblée. [Audit des livraisons](ETAT_LIVRAISON_20261202.md) · [Comparatif du moteur](M02_EQUIPEMENTS_AVANT_APRES.jpg)

| Secteur | Intervention |
| --- | --- |
| Marché des Épars | Cuve d’eau sur châssis, deux cartouches, tuyaux, vanne, récupérateur et plaque de maintenance. L’eau accompagne le filtre par spatialisation locale, y compris avant le raccordement des batteries. |
| Dispensaire | Chariot sur roulettes avec plateau, tiroir et instruments, dallage sanitaire mat et panneau de direction déplacé en amont de l’entrée. |
| Local radio | Quatre accumulateurs dans un bâti, câbles et bornes de polarité. Le disjoncteur est intégré au flanc côté joueur. Son état et le voyant suivent l’alimentation de l’enclave. |
| Quai | Conteneur C-3 nervuré avec portes, tringles et ouïes éclairées. Le pupitre incliné s’appuie sur un socle boulonné et comporte deux arceaux, un coffret de service et un écran indiquant l’accès et le verrouillage. Les gaines et grilles hautes s’ancrent sur les murs. |

Les modèles éditables sont dans `dist/m02-enclave-equipment.js`. Les pièces fixes sont regroupées par zone et matériau. Les profils compacts réduisent le nombre de facettes tout en conservant les cinq silhouettes et les commandes. Le poste du quai réutilise la commande `commande-quai`, sa zone d’action et le déroulement du verrouillage. Le chariot possède sa propre collision. [Source des maillages](../../dist/m02-enclave-equipment.js)

Les scans locaux de vernis oxydé et de carrelage usé proviennent de Poly Haven sous CC0. L’eau est un enregistrement **Bubbles** de brunoboselli sous CC0, encodé en AAC mono à 48 kbit/s et chargé à la demande. Les sons enregistrés de la ventilation de `main` restent actifs. L’occlusion et la latéralisation sont recalculées à 6,7 Hz pour les sources à portée. [Textures et licences](../../dist/assets/ligne9/sources.json) · [Son et attribution](../../dist/assets/audio/m02/CREDITS.md)

## Comparaison et inspection

Les cinq vues avant/après proviennent de la scène réelle, en WebGL et profil Performance, à 960 × 540. Les positions et directions de caméra, l’état de l’alimentation et le réglage de la lumière sont les mêmes. Les dépendances externes sont bloquées pendant les captures et utilisent les modèles de secours prévus par le jeu. [Comparatif](M02_EQUIPEMENTS_AVANT_APRES.jpg)

L’aperçu s’ouvre sur `level2-test.html?drone=1&quality=low&renderer=webgl` depuis le serveur du jeu. Le menu permet de rejoindre les secteurs rénovés et la vue aérienne. ZQSD ou WASD pour le déplacement, souris glissée pour la visée, Espace et Ctrl pour l’altitude, Maj pour accélérer et molette pour la vitesse. Sur écran tactile, utiliser le joystick, le glissement sur la scène et les boutons de montée et de descente. Le bouton Capture exporte un PNG du rendu. Le lien Jouer revient à l’entrée normale.

## Coût du rendu dans le navigateur

| Vue du moteur | Appels avant → après | Triangles avant → après |
| --- | ---: | ---: |
| Pupitre du quai | 157 → 156 | 191 056 → 191 348 |
| Filtre | 928 → 944 | 566 418 → 568 406 |
| Dispensaire | 1 229 → 1 237 | 619 994 → 622 194 |
| Local radio | 1 357 → 1 372 | 666 566 → 665 812 |
| Conteneur | 361 → 356 | 293 222 → 292 768 |

Les compteurs sont issus des mêmes vues WebGL de Chromium avec SwiftShader. Ils comprennent les passages du moteur enregistrés par Three.js. Le nombre d’appels du marché, du dispensaire et du local radio dépasse encore le budget mobile de la charte. Les tests de performance et de chauffe sur iPhone 14 Pro et MacBook M2 restent à faire, ainsi que l’essai sur Quest et l’écoute sur appareils.

## Jouabilité vérifiée

- 116 des 121 tests ciblés passent. La sélection couvre l’accès aux pièces, la physique, le guidage, les portails, les checkpoints et le décor de campagne. Cinq assertions historiques sur les anciens chemins de textures, le démarrage et le clavier échouent également en relançant la sélection sur `b6399e1`.
- Dans le vrai niveau en WebGL, le parcours de test rejoint le dispensaire, lit le registre, alimente la radio et déclenche les éclaireurs. Le son du filtre est décodé sous Chromium, démarre au marché et s’arrête en quittant la zone.
- Sur un checkpoint de test au quai, la touche F lance le verrouillage de 50 secondes. La porte reste fermée pendant l’attente, puis atteint son ouverture complète. Les trois vagues et le passage à la séquence de fin ont été contrôlés avec une horloge accélérée.
- La caméra d’inspection WebGL a été vérifiée sur ordinateur, dont la vue aérienne, le changement de secteur, l’altitude clavier et l’export PNG. La montée tactile et l’export PNG ont aussi été vérifiés avec le profil iPhone 14 Pro émulé sous Chromium. Les cinq modèles ont été rendus isolément via WebGPU dans Chromium avec SwiftShader.
- La scène d’inspection a démarré en WebGPU logiciel. L’export d’une image du niveau complet a dépassé le délai des deux essais sous SwiftShader. Les captures comparatives et l’export interactif vérifiés utilisent WebGL.
