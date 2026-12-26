# Niveau 6 — Objets narratifs et équipements, lot 2

Branche isolée cumulative, base 65fde8a. Modélisation réelle Astra 6.2 + Blender 4.3.2. Aucun déploiement.

- NOX-1 : 7 parties d'origine et diodes/capteurs, restes construits depuis les vrais éléments du modèle canonique et de sa variante. Compact ≈ 19 011 triangles, contact au sol vérifié à 2 mm. Visible seulement dans les zones pertinentes.
- 7 terminaux documentaires : nouveaux supports et boîtiers Blender, clavier, lecteur, montants et pied ; écrans, labels, voyants, interactions, titres et contenus originaux conservés. Une texture atlas partagée.
- Poste de maintenance : 4 objets vivants originaux (écran, anneau, émetteur, rayon) et mécanismes intacts, meuble et accessoires détaillés.
- Archive N-08 : architecture du corps améliorée, fonctions du tiroir et état conservés.
- 3 Jersey béton, 2 signaux ferroviaires et 1 butoir : appuis, boulonnerie, armatures et texture béton adaptée ; dimensions et collisions inchangées.

Licences : géométrie originale ou actifs propres au projet, texture béton Poly Haven CC0 pré-existante dans le jeu. Provenance et empreintes exactes dans le JSON compagnon.

Validation : 14 comparaisons same-camera dans le vrai moteur Chromium/WebGL profil low, logiciel SwiftShader. Colliders et interactions identiques ; aucun résultat FPS iPhone/M2 extrapolé. Les appels GPU diminuent jusqu'à 48, maximum +1 ; triangles +0,14 à +11,67 %, maximum uniquement pour la vue rapprochée du NOX canonique (18 431 triangles supplémentaires par rapport à une sphère/cubes) ; les autres vues sont majoritairement <0,5 %. Le fichier maître et la variante compacte sont livrés séparément. N1/N2 et production non touchés.
