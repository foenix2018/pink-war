# N20 — La dernière veille : le grand laboratoire CONVERGENCE

Demande du 5 décembre 2026 : « Le niveau 20 est censé être un grand laboratoire. Remodelage complet comme tel, conforme au
scénario, mais en haute qualité et réaliste, que tous les éléments. » Cette fiche couvre le niveau 20 seulement. Elle complète
la passe « hauteur et silhouettes » du même jour ([M20_HAUTEUR_ET_SILHOUETTES_2026-12-05.md](M20_HAUTEUR_ET_SILHOUETTES_2026-12-05.md)).
Les mâts, radars et miradors d'extérieur de cette passe sont remplacés par les équipements ci-dessous.

## Référence de scénario

- Bible V2, chapitre 20 : le complexe CONVERGENCE est une **structure monumentale**. Des **colonnes de calcul plongent dans les
  profondeurs** et des **flux de lumière courent le long de centaines de mètres de câbles**.
- Visuel officiel du chapitre : halle de béton sombre, néons roses, cuves de verre contenant des arbres neuronaux, terminaux, cadres
  chanfreinés, verrières, sol brillant.
- Avant cette passe, le niveau était une suite de plateaux et de bâtiments posés à l'air libre au-dessus d'une vallée de montagne.
  Seuls les intérieurs des salles évoquaient un laboratoire.

## Ce qui change

Nouveaux modules : `dist/m20-lab-plan.js` (plan pur, partagé avec la physique) et `dist/m20-lab.js` (rendu). Les modules
`dist/m20-skyline.js` et `dist/m20-skyline-ground.js` sont repris pour l'intérieur de la halle.

| Élément | Avant | Après |
| --- | --- | --- |
| Enveloppe | ciel ouvert, vallée, arbres | halle fermée de 356 × 250 m sur les secteurs 0 à 7 ; murs en panneaux de béton préfabriqués 6 × 3 m (joints creux, trous de banches) de 2 m d'épaisseur |
| Charpente | — | 16 portiques en treillis à section chanfreinée (égout 46 m, plafond plat 70 m), pannes, bac acier nervuré, trois lignes de verrières, contreventement en croix dans les travées de rive, 196 plafonniers suspendus (126 en profil mobile) |
| Façades | — | pilastres à néon rose vertical, bandeau vitré haut (verre de nuit), portail de l'aube de 22 × 22 m dans l'axe de la liaison 7 (cadre chanfreiné, vantaux escamotés, filets lumineux) |
| Sous les plateaux | pentes de la vallée | fosse technique à fond plat, 40 m sous les plateaux ; façades éclairées des niveaux inférieurs (dalles, bandeaux vitrés à meneaux, allèges), couronnement béton, néon sous le nez de dalle, bande jaune au pied, réseaux suspendus (conduites calorifugées, cuivre, chemins de câbles) |
| Bords des plateaux | aucun | 97 garde-corps (poteaux tous les 2,1 m, lisse, sous-lisse, plinthe, filet lumineux au sol) |
| Cœur | — | tambour de 18 m de diamètre, de la fosse au plafond (98 m), ailettes, filets de flux rose et bleu, anneaux lumineux tous les 8 m, couronne sous plafond, passerelle annulaire au niveau des plateaux |
| Colonnes de calcul | — | 16 colonnes dans la fosse : cuves de verre empilées par modules de 6,2 m, liquide de culture, arbres neuronaux lumineux, berceaux, coiffes, faisceau vertical jusqu'à la charpente ; 16 faisceaux de câbles en chaînette vers le cœur ou une colonne voisine |
| Toitures des six salles | mâts treillis à paraboles, cheminées, lance, pylônes, tour radar | gaines d'extraction des sorbonnes et groupe froid (galerie), colonne montante de câbles et trois conduites (relais), conduit lumineux PINK (chambre PINK), six cuves de mémoire à arbres neuronaux et collecteurs (corridor des mémoires), cabine d'observation vitrée (salle de veille), portique de séparation conservé ; centrales de traitement d'air |
| Raccord à la halle | — | sept équipements montent sous la membrure inférieure et rejoignent le portique le plus proche par un collecteur suspendu |
| Angles des salles | tourelles à balise d'aviation | gaines techniques à persiennes, voyant d'état fixe |
| Dernier refuge | quatre miradors | quatre réservoirs cryogéniques (10,5 à 13 m) : jupe, virole blanche, fond bombé, givre au pied, échelle à crinoline, soupape, conduites |
| Dernière ligne | quatre mâts de projecteurs | quatre colonnes de procédé (22 à 25 m) gainées d'aluminium : plateformes caillebotis à garde-corps jaunes, échelles à crinoline, conduites, projecteurs de travail |
| Sols | dalles beige, gravier, enrobé | béton gris aux plateaux du refuge et de la dernière ligne, voies en béton lissé bordées de lisières jaunes peintes (hors des salles) |
| Extérieur | — | nervures de béton, bandeau vitré éclairé de l'intérieur, feux d'obstacle rouges fixes, enseigne CONVERGENCE au-dessus du portail |

Quand le canal se ferme (`setFarewell`), le calcul s'éteint : flux, arbres neuronaux et liquide des cuves tombent à moins d’un cinquième de leur intensité ;
seuls les plafonniers restent. Les filaments de séparation s'éteignent comme avant.

## Physique et parcours

- `terrainHeight` dans la halle : toutes les surfaces que le niveau considère comme jouables restent **à plat à 12 m**
  (plateaux et liaisons + 7 m, voies + 1 m de chaque côté). Le passage vers la fosse se fait en une maille de 2 m ; le fond
  est plat à −28 m.
- Les bords sont lus sur la grille physique réelle (mailles de 2 m) : chaque bord au-dessus de la fosse porte un collisionneur
  de garde-corps de 1,1 m posé sur la dalle. Les quatre appuis d'un plateau contre la halle portent un pan de mur.
  Le portail sud reste ouvert sur toute la largeur de la liaison 7.
- 697 obstacles : 622 avant, + 97 garde-corps, + 4 pans de mur, − 26 arbres de la vallée couverte.
- Les réservoirs cryogéniques et les colonnes de procédé gardent l'emprise et le collisionneur des tours qu'ils remplacent.
  Les équipements de toiture n'ajoutent aucun obstacle.
- Parcours, 22 stations, rencontres, renforts, ravitaillements, cinématiques, sacrifice, aube et épilogue : inchangés.
  La terrasse de l'aube (secteur 8) reste dehors, derrière le portail.

## Mesures (rendu logiciel, qualité « low »)

- Halle, fosse, cœur et colonnes : 39 appels de dessin (37 en profil mobile), environ 172 000 triangles (108 000), 10 899 pièces
  instanciées (7 351). Grandes surfaces fusionnées en 10 maillages à coordonnées de texture en mètres ; textures procédurales
  (couleur, relief, émission) générées au chargement.
- Toitures et plateaux : 53 appels de dessin (63 avant), environ 56 000 triangles (36 000 en profil mobile).
- Le relief n'est plus maillé sous la halle.
- Aucune lumière dynamique, aucune ombre portée : verrières, fenêtres, néons, flux et plafonniers sont émissifs.

## Vérifications

- `tests/m20-lab.test.mjs` (8 tests) : couverture de la halle et ouverture du portail ; planéité de toutes les surfaces jouables,
  des voies et des points de jeu ; garde-corps et murs posés sur la dalle, sans bloquer un point de jeu ni le portail ; lecture
  de la grille physique ; cœur et colonnes dans la fosse, dégagés des plateaux ; rendu sans lumière ni ombre portée, matrices finies,
  profil mobile plus léger ; lisières sous le toit et hors des salles ; extinction du calcul à la fermeture du canal.
- `tests/m20-skyline.test.mjs` (6 tests) mis à jour : plus aucun mât, radar ni balise d'aviation sous le toit ; équipements reliés
  à la charpente ; réservoirs et colonnes à l'intérieur de la halle ; tours de l'aube seules à l'extérieur.
- Tests du niveau 20 relancés : parcours au contrôleur, collisions, acoustique, programme des salles, sacrifice, aube, épilogue.
- Captures dans le moteur réel, cadrage constant : [M20_GRAND_LABORATOIRE_AVANT_APRES.jpg](M20_GRAND_LABORATOIRE_AVANT_APRES.jpg).

## Limites connues

- **Hauteur sous plafond des salles inchangée (7 m)** : les intérieurs, portes et mobilier ne sont pas repris.
- La fosse n'est pas jouable : on la voit depuis les plateaux, derrière les garde-corps.
- L'éclairage reste émissif : pas d'éclairage indirect calculé. La halle est volontairement sombre (nuit de la dernière veille).
- Captures au profil « low » sous rendu logiciel. **Aucun essai sur iPhone 14 Pro, MacBook M2, Dell ni casque Quest** :
  coût de dessin, lisibilité de nuit et temps de génération des textures procédurales à vérifier sur appareil.
