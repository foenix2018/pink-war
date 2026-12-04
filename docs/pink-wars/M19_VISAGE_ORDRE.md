# M19 · Visage d’ORDRE

La chambre du visage du chapitre « Débrancher un dieu » utilise la sculpture procédurale de `dist/m19-projection.js`. Sa hauteur est de 4,30 m. Le contour se resserre vers la mâchoire et le menton. Le nez, les pommettes et les arcades sont sculptés dans le maillage. Une couleur par sommet fixe les ombres et les reflets. Les optiques et les arcs des projecteurs complètent le visage. La sculpture ne charge aucune texture supplémentaire.

Les répliques animent les sommets autour de la bouche. La bouche revient à sa position de repos lorsque le joueur s'éloigne, quand la réplique finit ou lorsque la réduction des animations est active. Après la neutralisation du noyau, la projection s'affaiblit avec sa source lumineuse.

| Projection complète | Référence | Refonte |
| --- | ---: | ---: |
| Triangles, profil normal | 5 236 | 4 528 |
| Triangles, profil bas | 2 856 | 2 344 |
| Maillages par profil | 4 | 4 |

Référence visuelle au commit `1c09597a`. Captures du décor chargé par le moteur, à caméra, éclairage, qualité et instant de dialogue identiques. Rendu vérifié dans Chromium en WebGL 2 sur les deux profils et en WebGPU logiciel sur le profil normal. Dans le chapitre jouable en WebGL 2, les commandes de test ont permis d'atteindre le dialogue d'ORDRE et de constater l'affaiblissement du visage après neutralisation du contrôle central. Les 15 tests du chapitre couvrent entre autres le mouvement localisé des lèvres, les états optiques, les parcours via la physique du moteur et les 21 commandes. Les appareils physiques restent à tester.
