# Pink Wars — Interlude Le Prix du choix, V73
Base publiée : `5bf4bd708ca0b2b6592fc6e62ccd3de37b4a4c5b`. Correctif hors ligne uniquement.
## Jouabilité
- Les deux échelles réelles disposent d'une interaction de montée/descente continue, au tactile et R1, liée aux volumes Blender et aux paliers. La progression se valide à la réception physique.
- Le bouton grappin actionne désormais le mécanisme de campagne réel ; rayon, accroche, libération, assistance contextuelle, réception et état du HUD.
- Saut et jetpack ne sont plus désactivés arbitrairement selon le jalon de parcours ; la progression découle des surfaces/positions réelles. Le joueur ne traverse pas un obstacle pour atteindre un objectif.
- Caméra FPS/3P : balayage 3D contre les enveloppes physiques sur X/Y/Z, y compris murs, sol et plafond. Contrôle du casque et de la visée conservé.
- Nouveau décor Blender, PBR niveau 19 et scans CC0, objets NVIDIA SimReady sous CC BY 4.0, crédit accessible sur écran d’entrée.
- Côte extérieure : parois, supports de palier, garde-corps. La mer utilise une houle géométrique animée, les écumes et le normal map se déplacent, le ciel N19 est assombri. Le culling différencie l'extérieur de l'intérieur pour que la prison ne disparaisse plus de loin : la caméra reprend sa portée locale une fois à l'intérieur.
## Vérification
- Suite Node de circulation sans téléportation depuis le point de départ maritime jusqu'à la trappe de toit, montée/descente des échelles A et B, grappins, jetpack, obstacles, caméra, route de campagne et mer.
- Tests Chromium émulant iPhone (tactile réel via événements CDP) : premier rebord et premier grappin depuis le spawn ; deux échelles depuis le point de contrôle frontière, en marchant puis en appuyant sur le bouton d'action. Les tests émulateur ne sont **pas** un test sur iPhone physique.
- Fichiers source .blend distincts, conservés. Le GLB de jeu est exporté à partir du maître. Les ressources et versions de référence sont décrites dans `dist/assets/prison/ATTRIBUTIONS-V73.md`.

- Photogrammétrie réelle : Poly Haven Coastal Cliff 01 CC0 décimé sous Blender et incorporé aux parois naturelles, rochers de N19/M07 repris, 11 fragments aux limites du plateau. Les 555 colliders sont exactement ceux validés par les 23 tests de jouabilité.
- Optimisation meshoptimizer : GLB Blender 38,67 Mo, GLB de jeu 21,21 Mo, deux archives gzip totalisant 13,56 Mo. Les textures encodées (hash identique), les noms de nœuds, matériaux et limites restent identiques à moins d'un micromètre. Positions flottantes conservées, aucune quantification. LODs Blender fortifications (-78 %) et falaises distantes (-72 à -76 %), exclusifs des maillages proches. L'ancien fichier V72 reste intact pour les clients ayant encore la version en cache.
- Résultats finaux Node : 32/32 tests réussis, dont 23 tests de jouabilité sur le manifeste Blender final et décodage de toutes les sections meshopt. La version utilisée pour les contrôles tactiles avait exactement le même manifeste physique ; l'aspect de la roche a ensuite été affiné.

- Le lot final exact, y compris les deux morceaux GLB, a été démarré dans Chromium WebGL à la taille de l'iPhone. Test tactile de déplacement FPS avec maintien de caméra hors solides. Le second démarrage en 3P et déplacement latéral près du bord ont aussi vérifié la caméra hors volumes ; plusieurs balayages d'orientation via l'outil de diagnostic. Le moteur logiciel SwiftShader et les ressources audio non présentes dans le serveur local ne permettent pas de conclure à 60 FPS ni de tester le physique iPhone.
