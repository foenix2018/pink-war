# Pink Wars 19 bis · 02 — Première ligne de défense

Deuxième tranche de l'entrée indépendante `dist/niveau19bis.html`. Elle ne remplace ni le niveau 19 canonique ni le niveau 20.

- Référence : deuxième concept fourni par Antony. La silhouette de la citadelle ferme l'horizon, avec sa couronne annulaire, des passerelles à contreventement et les trois bannières suspendues. Les lueurs bleues latérales et les sources chaudes viennent de la citadelle et des épaves.
- Le passage à la ligne de défense est continu après la console de reconnaissance. La tranchée en fond de vallée, ses dénivelés et les accès aux bunkers font partie du terrain collisionné : pas de plateau suspendu, ni de téléportation. Les portes de bunker sont ouvertes, bordées de jambages ; les plafonds et les murs d'enceinte ont leurs volumes de collision.
- Trois épaves désossées, couverture fracturée, ferraillage exposé, incendies localisés, fumée portée par le vent, brume, sols minéraux humides et faisceaux de projecteurs. Les modèles REC-04 et Bastion sont ceux déjà présents dans le projet et les patrouilles sont visuelles à ce stade. Pas de nouveau fichier texture ; les matériaux réutilisent les scans locaux identifiés comme CC0 lors de l'ouverture.
- Action sur la console en bout de tranchée, journal de progression réservé à `pink-wars-m19bis-recon-v1`. Une sauvegarde de la première tranche permet d'arriver directement à la ligne une fois la reconnaissance consignée.
- Tests ciblés : terrain et collisions par le moteur de jeu, jonction à pied sans saut, accès aux deux bunkers et solidité du mur arrière, plus régressions ciblées N19 et N20. Pas de mesure de performance sur iPhone physique.

Le résultat est une tranche d'environnement traversable, pas une livraison de combat : les REC-04 et Bastion ne sont pas encore des adversaires actifs, il n'y a pas d'explosion scénarisée, de mix sonore de bataille, ni de GHJU/LYLU visibles en TPS dans cette tranche. La fidélité visuelle est à lire sur les vrais rendus, non sur la seule présence des éléments. La zone 03 / checkpoint ferroviaire n'est pas encore ouverte.

## Passe textures après retour

Trois matériaux PBR distincts dérivés des scans CC0 déjà embarqués : agrégats mouillés et sédiments dans la tranchée, béton gris froid fissuré avec traces de ruissellement sur les bunkers et la citadelle, acier noirci et piqué de rouille sur les épaves et les ferrailles. Neuf cartes locales de 512 px (moins de 610 ko) avec projections à l'échelle du monde sur les murs et éclats : une plaque étroite ne répète plus une carte entière. Le pied de tranchée est plus sombre que les talus, et les reflets roses plus discrets. Les collisions, les objectifs et la campagne ne changent pas.

## Passe combat

Deux Bastions et deux REC-04 déjà modélisés deviennent des adversaires actifs.
Les défenseurs indiquent leur charge avant d'envoyer une impulsion, coupent la
charge si le joueur se met à couvert, et utilisent le même moteur de collision
(terrain, murs, munitions) que le joueur. Les REC-04 hors service tombent au sol.
La console de sortie refuse la validation tant qu'une unité reste active.
Après neutralisation, la sauvegarde indépendante conserve la percée.
Reprendre après une défaite repart du poste de reconnaissance, sans modifier la campagne.

Réutilisation des commandes FPS clavier/souris, tactiles et manette et du
modèle d'arme de Pink Wars, avec le compteur de munitions et le retour de touche.
Sons des tirs et effets d'impact via le moteur existant. Le checkpoint
ferroviaire 03 et la mise en scène des autres tableaux ne font pas partie de cette passe.

### Intérieurs des deux abris

L’abri ouest sert aux communications : un poste assis, deux terminaux, des
documents et un schéma mural raccordé visuellement au poste par le cheminement
des câbles. L’abri est sert à la distribution et à la ventilation : trois
armoires au mur, un chemin de câbles suspendu et un bloc filtrant sur son socle.
L’éclairage ponctuel existant est placé sous des luminaires suspendus aux
dalles ; aucun éclairage supplémentaire. Les bords de toit endommagés et les
ouvertures existantes sont conservés. Les équipements encombrants sont solides
et restent sur les côtés, hors du passage vers le fond.

Références d’usage, sans emprunt d’images ni de marques : [poste d’observation
et de communications du Cabrillo National Monument](https://home.nps.gov/cabr/learn/historyculture/photographic-tour-of-the-base-end-station1.htm)
et [intérieur des locaux techniques du relevé HAER NV-37-A](https://www.loc.gov/resource/hhh.nv0321.photos?st=gallery).
Les deux ensembles sont réalisés dans Blender et exportés dans un GLB compact
sans textures embarquées ; générateur : `tools/blender/build-m19-front-shelters.py`.

### Sol de la tranchée et ruissellement

Quatre tronçons courts longent les talus, avec rigoles, grilles et raccords
au ras du sol. Le côté des tronçons et leurs interruptions laissent libres
l’axe de marche et les approches des deux abris. Le matériau du terrain est
assombri au pied des bords humides ; les grilles reprennent l’acier déjà
chargé. L’intervention ne modifie ni les hauteurs de marche ni les collisions.
Le décor ajouté tient dans deux maillages, sans nouvelle texture.
Référence de principe visuel (aucune image importée) :
[fossés et drainage du Red Rocks Park, HAER CO-102, figures 81–82](https://tile.loc.gov/storage-services/master/pnp/habshaer/co/co0900/co0994/data/co0994data.pdf#page=170).

### Façades et seuils des abris

Les façades lisent désormais comme deux vrais accès. Le battant ouest est
rabattu le long de la façade, avec ses charnières ; le vantail est reste
garé sous son rail. Les linteaux reçoivent des luminaires carénés reliés à
leurs boîtiers. Le béton des seuils suit le sol existant entre les jambages.
Aucun panneau ne réduit l’ouverture, aucune interaction n’est ajoutée.
Référence de détail pour le cadre, la porte et le rail :
[abris historiques de Cabrillo, National Park Service](https://www.nps.gov/articles/cabrilloww2.htm).
