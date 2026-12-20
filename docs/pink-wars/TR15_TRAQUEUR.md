# TR-15 · Traqueur acoustique

La référence du créateur montre deux réflecteurs concaves, des mâts, un faisceau cervical apparent et un terminal d’analyse. Vus de face, le terminal est à gauche de l’image et le canon à droite. Le châssis commun est utilisé par le Traqueur de série et le Traqueur Alpha de la Ligne 9. L’Alpha conserve son échelle et sa progression de santé.

## Essai dans le jeu

Ouvrir `/tr15.html` pour isoler le cinquième ennemi de la vague 6. Le joueur se trouve derrière lui. La démo émet d’abord un pas accroupi, puis un pas ordinaire. Chaque bouton de bruit relance la scène avec la même position initiale. La caméra suit le Traqueur. Les rotations des capteurs utilisent la position du dernier bruit entendu, en tenant compte de l’orientation du robot. Les dégâts sont ceux de la simulation. Les vues Capteurs et Dos permettent l’inspection par glissement. La galerie est accessible par `/galerie.html?model=TR-15`.

Le multiplicateur de portée de 1,65, l’atténuation par les obstacles, la mémoire acoustique, le relais dans un rayon de 18 m et les 275 PV de base proviennent du jeu. L’OT-01 ignore toujours les alertes sonores. La bouche de l’arme et le départ du projectile utilisent le même repère. Le modèle a 23 articulations et sous-ensembles pilotés, avec des tampons de géométrie partagés entre les unités du même type.

| Qualité | Triangles | Lots par modèle |
|---|---:|---:|
| Basse | 10 980 | 6 |
| Haute | 24 976 | 6 |

## Vérifications

Exécuter `node --test tests/tr15-acoustic.test.mjs tests/ot01-chassis.test.mjs tests/ot01-contact.test.mjs tests/p07-infantry.test.mjs`. Les contrôles couvrent les signaux sonores, le relais, les appuis, les mouvements des capteurs, l’IEM, la prise en main et le point de départ des tirs. Les budgets indiqués sont géométriques. Le rendu WebGPU et la fluidité sur iPhone et MacBook M2 restent à mesurer.
