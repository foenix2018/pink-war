# M08 : Les ordres de JANUS

## Intervention
- Onze secteurs documentés : asphalte de cour, béton de quai, carrelage antidérapant des ateliers, platelage des archives et du nœud, résine des locaux de sécurité, dalle de la galerie, carreaux de la supervision et membrane sous le toit. Les dalles s'arrêtent à leurs frontières et les joints restent de simples éléments de rendu.
- Les aplats utilisent des scans existants en 512 px, avec dimensions au monde, rugosité et détail de relief selon le profil. Sources : [Asphalt 03](https://polyhaven.com/a/asphalt_03), [Concrete Floor](https://polyhaven.com/a/concrete_floor), [Anti Skid Tiles](https://polyhaven.com/a/anti_skid_tiles), [Worn Tile Floor](https://polyhaven.com/a/worn_tile_floor).
- Au quai et au cœur JANUS, les caillebotis affleurent ; les flaques de pluie ont un contour irrégulier. Les pas réutilisent les prises existantes et distinguent le bitume, le béton et le métal, y compris entre la passerelle et le sol juste en dessous.
- L’ancien anneau peint du centre est remplacé par des drains. Le signal d’adaptation est sur les témoins de la console de supervision et dans le message de jeu, sans anneau au sol. Les anneaux mobiles au-dessus du cœur et les consoles rondes sont conservés comme éléments d’architecture.
- La rambarde du toit, qui bloquait physiquement la dernière portion de rampe, est scindée en deux tronçons modélisés : le passage de six mètres est enfin libre. Les hauteurs, objectifs et temporisations restent inchangés.

## Vérifications
- Dans le jeu, iPhone 14 Pro émulé en WebGL : rotation tactile, saut, pause, reprise de la supervision, document de mise à jour, autorisation de Kessler, alarme et extraction terminée. La passerelle (5 m) et le toit (6 m) ont été franchis avec le moteur de déplacement. Les neuf étapes, puis l'état de fin, sont passés sans erreur de page.
- Suite ciblée : 11/11. Vérification de l’accessibilité des interactions, de la mission dans le moteur, des surfaces visuelles et sonores, et d’un aller-retour réel sur la rampe du toit.
- Scène isolée du quai rendue en WebGPU logiciel ; aucun échec de chargement des matériaux PBR. Aucun résultat de performance sur iPhone ou Quest physiques.
