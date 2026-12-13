# AEGIS • La cour du cerisier

Révision graphique de la planque jouable à partir de `2074510a`. Revue sur appareils et validation artistique en attente.

[Comparateur HTML autonome](Comparateur-AEGIS.html) · [16 PNG avant](avant.zip) · [16 PNG après](apres.zip) · [Caméras et compteurs](mesures.json)

Télécharger le HTML et l’ouvrir dans un navigateur. Choisir la pièce puis faire glisser la séparation. Le comparateur contient ses images et fonctionne hors ligne. Dans le jeu, ouvrir `/planque.html`, puis **Planque → Drone** pour explorer librement la scène 3D.

![Sélection de captures en vis-à-vis](selection.jpg)

| Planche | Travail visible |
| --- | --- |
| [Cour et coursive](cour.jpg) | Charpente du cerisier, floraison, couvre-sol, lumière du puits, suspentes, câbles et éclairage de la volée de marches |
| [Appartement](appartement.jpg) | Alcôves de GHJU et LYLU, éclairage des chevets, plafond à lames, parements et tirages de Vesper |
| [Espaces communs](vie.jpg) | Tables du réfectoire, salle de sport, bibliothèque du salon de repos et travaux des élèves |
| [Ateliers et circulation](ateliers.jpg) | Racks et conduites, table de briefing, façade du versant et sas de mission |

## Fabrication

- `dist/aegis-lanterns.js` crée les aménagements dans le repère du refuge. Les géométries sont regroupées par zone et matériau avec `Assembly`. Les suspensions utilisent la réserve de lumières existante. Les pétales utilisent un seul maillage instancié, avec 42 instances en profil léger et 112 en profil complet.
- `dist/aegis-cour-tree.js` conserve le bac et le tronc. Une seconde ramure, un atlas floral et des feuilles poussent dans la même emprise. Le vent utilise une cible de morphing limitée aux fleurs. `dist/aegis-refuge-cavern.js` élargit et atténue le faisceau du puits.
- `dist/aegis-bounce.js` calcule au chargement deux textures d’éclairage et d’occlusion à partir des emprises du mobilier et des ouvertures. Elles occupent le deuxième jeu d’UV des sols existants, sans seconde surface superposée. Résolutions de 256 × 768 et 512 × 1 536. Les ombres de contact restent approximatives.
- `dist/hideout-doors.js` projette une sérigraphie sur les vitrages coulissants existants. `dist/planque.js` recentre la caméra des ombres et fait suivre au drone l’éclairage des étages. `dist/hideout-art.js` écarte le mobilier privé masqué par la dalle depuis les étages bas.
- `dist/lylu-civil-hideout.js` évite de mettre à jour un squelette absent quand le modèle civil de GHJU est visible sans armure chargée. `dist/aegis-ceiling-kit.js` conserve un matériau de secours pour les kits incomplets.
- Les sources éditables des ajouts sont procédurales. Les modèles Blender existants, les volumes de collision, les missions, les sauvegardes et les commandes demeurent en place. Aucun nouveau son ou modèle tiers. Illustrations, motifs et cartes d’éclairage produits par le code. Réutilisation des finitions locales AEGIS, du parquet en noyer, des dalles de Ligne 9 et du béton Poly Haven [Concrete Floor, CC0](../../../dist/assets/cc0/LICENSE.md).

## Protocole et limites

Les deux séries proviennent de la vraie scène de `planque.html` dans Chromium sous Linux avec SwiftShader, WebGL, profil demandé `balanced`. Un pilote Playwright de test suspend la boucle automatique après le chargement, place la caméra du drone et appelle le rendu du jeu. Les fichiers PNG proviennent du canevas sans interface. Champ vertical de 58°, rapport 16/9, définition vérifiée de 960 × 540 pour les 32 fichiers. Les positions et cibles sont dans `mesures.json`. Les personnages animés et les éléments chargés en différé peuvent varier entre prises. Les planches et le comparateur utilisent des copies JPEG.

Les valeurs avant et après de chaque caméra donnent dans l’ordre les appels de rendu et les triangles de `renderer.info.render` pour une image. Sur les 16 vues, les moyennes passent de 408 à 421 appels et de 468 469 à 488 810 triangles. La coursive passe de 863 à 752 appels et de 1 011 544 à 899 752 triangles. La prise initiale de cette vue en résolution dynamique réduite a été remplacée. Le sas monte de 327 à 425 appels, ce qui demande une mesure complémentaire avec les mêmes résidents et les mêmes modèles chargés. Les budgets mobiles ne sont pas atteints sur toutes les vues.

**WebGPU.** Le moteur a signalé `webgpu` en visite et en drone. La première capture de la fenêtre Chromium montrait uniquement le HUD sur fond noir. La [lecture directe de la cible de rendu WebGPU](cour-webgpu.png) a confirmé le rendu de la cour en 448 × 252. La transition vers le plan n’a pas été confirmée en WebGPU. Les compteurs de cette capture hors écran ne sont pas inclus dans les statistiques WebGL.

[Profil iPhone 14 Pro émulé](drone-mobile-webgl.png) dans Chromium, WebGL. Au premier essai, le passage du drone au plan interrompait le rendu de GHJU sans armure chargée. Après correction, visite, drone puis plan ont tous renvoyé `ready=true` et `renderStopped=false`. Le comparateur a décodé ses 32 images et les 16 sélections ont été testées en largeur 393 px.

Tests Node exécutés depuis la racine du dépôt, avec les fichiers Blender présents.

```sh
node --test --test-concurrency=2 $(ls tests/*.test.mjs | grep -E 'refuge|aegis|hideout|planque|hub-performance|432-civil-mocap|lylu-civil-retarget')
```

301 réussites sur 304. Les trois échecs existaient avant la révision. Ils concernent la séquence textuelle d’entrée en VR dans `420-planque-vr`, la chaîne de version CSS attendue dans `424-planque-wallpaper` et le raccourci de l’armurerie vers l’atelier dans `planque-immersion-hud`. Les contrôles de parcours des stations et de collision, le modèle civil réel sans squelette d’armure et les nouveaux tests de géométrie, de mouvement et d’UV passent.

Restent à vérifier sur matériel réel la fluidité prolongée, le coût des ombres, la lisibilité de l’éclairage en déplacement, le casque et le parcours manuel de chaque accès. Aucun relevé de FPS sur iPhone, Mac ou Quest.
