# AEGIS : postes nano et commandes des portes

## Postes des deux sphères
- Trois anneaux d’induction par sphère, visibles en veille. Rose pour GAB-1, bleu pour CAR-14. Les anneaux entourent les modèles officiels et ne modifient pas les collisions.
- Chaque châssis porte son propre réservoir nano protégé, un départ flexible annelé et un retour court vers le socle. Les conduites restent dans l’emprise du poste ; rien ne traverse l’allée.
- La recharge réellement demandée intensifie uniquement ses anneaux, son réservoir et son champ. La séquence termine la recharge normale, sans débiter le stock de fabrication. En VR, le même déclencheur produit une impulsion après la recharge existante.

## Appartement
- Sept portes équipées côté intérieur et côté opposé : entrée, dortoir, salle de bain, armurerie, tenues, atelier, gym. Chaque commande a un écran, une touche, une gaine de données, un tube de commande et un raccord au linteau.
- Viser la commande à portée, puis utiliser le bouton d’interaction (F, tactile ou interaction manette). Le voyant suit les vantaux : rose au repos, ambre en mouvement, vert une fois ouverts. Les deux faces d’une porte partagent son état.
- L’ouverture automatique, le maintien en présence du joueur et les collisions des vantaux sont conservés. Les sas de départ et du stand gardent leurs propres flux.

## Vérification
- 119 tests ciblés réussis, dont les deux faces des 7 portes, la portée, la direction, l’état des vantaux et les deux circuits de recharge.
- Partie en vue FPS dans Chromium, profil paysage iPhone 14 Pro émulé/WebGL : interaction tactile du gym, porte fermée → ouverture → refermeture ; recharge GAB-1 puis CAR-14, retour au repos et quatre charges récupérées à chaque fois ; aucune erreur JavaScript. Captures avant/après à caméra fixe.
- Les modèles sont réalisés dans Three.js pour les deux moteurs ; pas de texture téléchargée pour ce lot. Six lots de rendu pour l’ensemble des commandes. Pas de mesure sur matériel physique.
- Branche de remise GitHub exclue des déploiements automatiques, sans modification de main ni déploiement Vercel.
