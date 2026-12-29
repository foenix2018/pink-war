# Pink Wars V76 — chargements N16 et N17

Cette version cumulative conserve V75, V74 et V73 (prison, N7/N8, transitions N16). La nouvelle passe ne modifie aucun modèle Blender, texture, matériau, éclairage, HUD, ennemi, position de porte ou scénario. Elle réutilise le raster exact déjà employé sur les niveaux 9 à 15.

## Deux causes éliminées

- Les scripts d'un même niveau importaient le plan avec plusieurs paramètres de version. Les modules JavaScript étaient donc chargés et exécutés plusieurs fois, avec des caches distincts. N16 passe de trois instances du plan à une seule ; N17 de deux à une. Le décor, la physique, les objectifs, l'acoustique et les vues de prévisualisation se réfèrent au même plan.
- Avant, chaque construction du réseau de navigation parcourait 36 100 cellules en les comparant aux nombreux colliders. Le raster passe des colliders vers leurs cellules voisines, avec la même valeur de terrain, les mêmes tests exacts de recouvrement, la même marge et le même ordre de hauteur. Les hauteurs immuables sont mises en cache ; les occupations sont toujours recalculées selon les obstacles réels à chaque changement.

## Mesures

Diagnostic Chromium avec profil écran iPhone 14 Pro simulé, moteur du jeu et carte N16 réels mais sans rendu du décor :
- 2 649 colliders (porte fermée), 36 100 cellules, résultat binaire strictement identique.
- Initialisation de la navigation : 16 813,9 ms avant, 34 ms après. Ouverture : 11 757,6 ms avant, 8 ms après. Plan initial calculé une fois (14 802,4 ms dans cet essai).
- En Node, N16 : 10 051 ms → 9,3 ms ; ouverture et fermeture, résultats identiques.
- En Node, N17 : 1 553 ms → 18,7 ms lors de la construction, 1 337–1 583 ms → 4,5–5,2 ms en reproduisant le barrage garé et la caisse de secours retirée. Les 36 100 cellules sont strictement identiques à chaque transition.
- Ces chiffres portent uniquement sur les calculs de navigation, pas sur le temps complet de chargement, le FPS ou un iPhone physique.

## Vérification

N16 : 7 tests réussis, y compris les 22 objectifs avec GHJU et LYLU, reprise, occlusion, visée et caméra (1 152 rayons).
N17 : 8 tests ciblés réussis, notamment démarrage/reprise, perte WebGL, états du barrage médical et réseau de navigation. 21 tests de parcours et d’archives supplémentaires réussis, dont le trajet intégral N17 aux commandes réelles, les 21 stations et les reprises jusqu’à HELIX.
Aucune publication GitHub/Vercel. Versions d'entrée révisées pour éviter le cache navigateur obsolète.
