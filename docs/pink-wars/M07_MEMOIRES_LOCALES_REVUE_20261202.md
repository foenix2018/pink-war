# M07 : Mémoires locales

## Intervention
- Le relief reste inchangé. Son matériau change selon la pente et l’usage : humus et feuillage du sous-bois, granulats des sentiers et du gué, roche des pentes exposées, béton autour du Centre et de la cour. Les quatre familles partagent la même géométrie. En mode léger, l’albédo traité ne dépasse pas 256 pixels par texture.
- Sources locales vérifiées dans le dépôt : [Forest Ground 04](https://polyhaven.com/a/forest_ground_04), [Rocky Terrain](https://polyhaven.com/a/rocky_terrain), [Gravel Embedded Concrete](https://polyhaven.com/a/gravel_embedded_concrete), Concrete Floor. Les modèles de chêne et d’épicéa, la cascade, les ruines et le relief restent en place.
- Au Centre et dans la cour, dalles à échelle métrique, joints et caillebotis intégrés. Les angles peints délimitent le marquage H sans anneau ; dans la grotte, la forme et l’éclairage de la flaque suivent une cuvette irrégulière plutôt qu’un disque émissif. L’adaptation du SY‑05 conserve l’avertissement du HUD et pulse sur les indicateurs du Centre, sans cercle au sol.
- Le menu distingue maintenant la campagne avec combat de la visite sans combat. Les règles, points de contrôle, seuils et géométries de collision n’ont pas été modifiés.

## Vérifications et limites
- Avec un profil iPhone 14 Pro en WebGL, quatre textures reçues sans erreur. Glissement tactile, saut, pause, franchissement réel du gué en quatre jalons, reprise au Centre, journal et dossier, phase de la cour et extraction jusqu’à la fin vérifiés. La séquence a activé treuil, défense des ruines, vanne, turbine et liaison.
- La suite ciblée passe 23 tests sur 25. Les deux échecs de référence sont reproduits à l’identique sans les modifications (ordre statique des entrées du menu et seuil de déplacement de 3,5 m la première seconde).
- Dans une même scène isolée du relief sous WebGPU logiciel, le profil léger passe de 5 436 733 à 4 119 203 triangles rapportés, passes de rendu comprises, pour 119 appels inchangés. Ce n’est ni une mesure de FPS ni une mesure matérielle.
- Sur appareil physique, le rendu Safari et Quest n’a pas été mesuré. Les essais WebGL émulé et WebGPU logiciel ne qualifient pas les performances réelles. Le contrôle de publication reste requis.
