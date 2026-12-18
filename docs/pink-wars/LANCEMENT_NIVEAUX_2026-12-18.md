# Vérification du lancement de tous les niveaux (18 décembre 2026)

Demande : « Vérifie que tous les niveaux se lancent bien. J'ai notamment un souci avec le 13, mais c'est sûrement un problème avec d'autres. »

## Méthode
Chromium en rendu logiciel (pas de GPU, donc temps de chargement bien plus longs qu'un appareil réel), chaque page lancée comme depuis le menu (`source=campaign&autostart=1`), relevé des erreurs de page, des fichiers manquants (4xx) et de la fin du chargement.

## Résultats
| Page | Résultat |
|---|---|
| Chapitres 1, 2, 3, 4, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20 | se lancent, aucune erreur de page, aucun fichier manquant |
| Chapitres 5 (`ligne9`) et 7 (`foret`) | se lancent |
| Modes arène, entraînement (stand de tir), laboratoire de NOX | passent en jeu (iPhone émulé) |
| Planque, galerie, tenues, armurerie | se chargent |
| **Chapitre 13 de bout en bout** | les 29 étapes se terminent (parcours scripté avec les commandes de débogage), aucune erreur de page |
| Chapitre 13 depuis le menu Histoire (iPhone émulé, paysage) | s'ouvre, le jeu démarre |
| Départ à une zone (checkpoint) des chapitres 9 à 18 et 20, GHJU et LYLU | reprend à la bonne étape |

Coût au démarrage (iPhone émulé) : chapitre 13 ≈ 880 000 triangles / 1 100 appels de dessin ; chapitre 9 ≈ 1 040 000 ; chapitre 14 ≈ 730 000 / 1 380 appels ; chapitre 15 ≈ 720 000 / 2 030 appels. Le 13 n'est pas l'extrême.

## Défaut trouvé et corrigé
- **Page de compatibilité de la forêt (`foret-exploration.html`, atteinte depuis `foret.html`)** : plantage au démarrage (`Cannot set properties of undefined (setting 'phase')` dans `applySuitLoadout`) : le jeu factice de cette page n'a pas de grappin ; l'écran de chargement restait affiché. Corrigé dans `nano-forge.js`. Ensuite, `river.fx.stats is not a function` à chaque image (statistiques d'eau) : garde ajoutée dans `foret.js`. Test `tests/473-lancement-niveaux.test.mjs`.

## Défaut trouvé, non corrigé
- **Chapitre 19, départ à une zone depuis la carte Histoire** : la carte dessine un plan et des zones d'une ancienne version du chapitre (« Sas du noyau », « Relais Alpha »…, `m19-layout.js`, 21 étapes) alors que le chapitre joué (`niveau19.js`) a 12 étapes et son propre point de contrôle (`pink-wars-m19-citadel-v1-<héros>`). La carte écrit une clé que le chapitre ne lit pas : choisir une zone fait repartir du début. Il faut régénérer le plan du 19 à partir des données de la citadelle.

## Non reproduit
- Aucune erreur ni blocage propre au chapitre 13 dans ces essais. Sans plus de précision (message, écran figé, plantage, appareil), la cause du souci rencontré n'est pas identifiée.

## Limites
Rendu logiciel, parcours par commandes de débogage, aucun iPhone, Dell, Quest ni MacBook réels, aucune vraie manette. L'avertissement console « NodeMaterial: Material "ShaderMaterial" is not compatible » apparaît sur plusieurs niveaux en repli WebGL : non traité.
