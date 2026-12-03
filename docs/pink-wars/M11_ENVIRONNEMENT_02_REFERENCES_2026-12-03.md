# M11 · La Traversée · direction avant construction

1. **Décor urbain abîmé.** [Hillcrest en jeu, Naughty Dog/PlayStation](https://blog.playstation.com/archive/2019/09/26/hands-on-with-the-last-of-us-part-ii-new-gameplay-details-revealed) et [présentation du studio à la GDC](https://media.gdcvault.com/GDC%2B2021/33713_GDC-2021-MatthewTJohns-ND.pdf#page=24) : distinguer la reprise de végétation et l’usure liée à l’eau, garder une histoire lisible par les façades et les seuils, aucune image ou géométrie propriétaire importée.
2. **Silhouette hydraulique.** [Photographies de la gorge et du barrage, Bureau of Reclamation](https://www.usbr.gov/lc/hooverdam/gallery/damviews.html) : volumes verticaux coiffés au-dessus de l’eau, appuis et grandes parois à l’échelle de la gorge. S’inspirer uniquement de la silhouette, sans reproduire les dimensions, le fonctionnement ni un barrage réel.
3. **Ciel.** [Table Mountain 1 (Pure Sky) de Poly Haven](https://polyhaven.com/a/table_mountain_1_puresky) [CC0](https://polyhaven.com/license) : une éclaircie latérale et des nuages étagés suffisent à révéler les falaises. Traiter le rose dans les brumes et garder la photographie douce en fond.
4. **Construction.** Façades différenciées HELIX, civils et ORDRE, traces localisées entre les déversoirs, trois silhouettes hors chemin derrière la crête et bords d’asphalte drainés. Maillages regroupés dans les cellules existantes, ne pas toucher aux vannes, relais, rambardes et accès.
5. **Contrôle.** Chemin complet et dernier départ AEGIS ; vérifier la vue des deux côtés du barrage et le ciel WebGPU.

## Réalisation
- Onze façades habillées, 21 grilles d'aération ancrées en partie haute, végétation basse en pied de façade civile, 25 traces de ruissellement entre les déversoirs, 20 caniveaux en affleurement et trois silhouettes d'arrière-plan distinctes, entièrement hors zone de jeu.
- 779 éléments regroupés dans les cellules de matériaux du niveau, sans nouvelles lumières ni collisions. Le WebP photographique local (~7,7 Ko) utilise le dôme existant pour préserver le ciel WebGPU.
- 19 tests ciblés réussis, notamment parcours réel sous les cinq portiques, consoles et niveaux de sol. Ce contrôle logiciel ne mesure pas un iPhone physique.
