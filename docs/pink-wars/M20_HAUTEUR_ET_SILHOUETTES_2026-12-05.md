# N20 — La dernière veille : hauteur et silhouettes

Demande du 5 décembre 2026 : « Les niveaux manquent de hauteur, de réalisme […]. Beaucoup de cubes, de bâtiments carrés vides,
sans profondeur. Je veux, conformément aux inspirations du jeu, beaucoup mieux. Niveau par niveau. Commence par le niveau 20. »
Cette fiche couvre le niveau 20 seulement. Les autres niveaux ne sont pas touchés.

## Constat (captures à cadrage constant, avant)

- Six bâtiments de 36 × 36 m sous un toit à 7 m, posés sur des plateaux de 44 × 44 m : vus de loin, des boîtes presque noires
  alignées sur un horizon vide ; les enveloppes de toit ne dépassaient la dalle de toit que de 2 à 4 m (la voûte de séparation, de 4,5 m).
- Les trois plateaux ouverts (refuge, dernière ligne, aube nouvelle) : une dalle plate avec quelques accessoires, rien au-dessus
  de 3 m, donc aucun repère vertical depuis les ponts.
- Aucun contraste de hauteur entre les secteurs : on ne reconnaissait pas la Chambre PINK, la salle de veille ou le relais de loin.

## Ce qui change

Nouveau module `dist/m20-skyline.js` (rendu) et `dist/m20-skyline-ground.js` (emprises, partagées avec la physique).

| Secteur | Repère | Hauteur au-dessus du plateau (sommet) |
| --- | --- | --- |
| Galerie de séparation | deux cheminées de refroidissement effilées, mât treillis à deux paraboles, local technique | 25 m (cheminées), 42 m (mât) |
| Relais de secours | grand mât treillis (38 m) à trois paraboles, trois échappements, local technique | 53 m (mât), 19 m (échappements) |
| Chambre PINK | lance rose effilée (26 m) à colliers lumineux, quatre haubans d'acier | 36 m |
| Corridor des mémoires | six pylônes d'archives (12 et 17 m), cœur bleu émissif | 22 à 28 m |
| Salle de veille | tour à lanterne, galeries et radar tournant | 38 m |
| Point de séparation | deux pylônes de 30 m portant deux filaments, rose et bleu, qui se rapprochent sans se rejoindre | 43 m |
| Refuge (plateau ouvert) | quatre miradors à cabine éclairée (10 à 15 m) | 10,5 à 15 m |
| Dernière ligne (plateau ouvert) | quatre mâts de projecteurs de stade (22 à 25 m) | 22 à 25 m |
| Aube nouvelle (plateau ouvert) | quatre pylônes à voile solaire et pointe chaude (14 à 17 m) | 14 à 17 m |

Sur chacun des six bâtiments : un **auvent périphérique** de 1,3 m, porté par des consoles et bordé d'un filet lumineux de la couleur
du secteur (profondeur d'ombre sur toute la façade), et **quatre tourelles d'angle** (4,8 et 6,2 m) à bandeaux émissifs. Les toits plats
des quatre bâtiments à enveloppe sont passés de métal sombre à béton clair ; les enveloppes, la couronne PINK et la voûte de séparation
sont inchangées. Les balises rouges clignotent, le radar tourne, les filaments de séparation s'éteignent avec le canal (`setFarewell`).

## Ce qui ne change pas

- Aucune lumière dynamique : tout est émissif. Aucun matériau nouveau : les pièces réutilisent ceux du niveau (une copie du rouge
  pour le clignotement).
- Parcours, objectifs, ravitaillements, apparitions et cinématiques : les douze tours sont à 18 m au moins de tout point de jeu et
  à 15 m au moins du bord d'un sentier ; les volumes de toiture (hors de portée, au-dessus de la dalle de toit) n'ajoutent aucun
  obstacle. Seules les douze tours des plateaux ouverts ont un collisionneur (une boîte par tour, de la dalle au sommet) : 610 → 622
  obstacles. Intérieurs, plafonds (7 m), portes et mobilier : inchangés.
- Le plan des espaces (`chapterSpaces`) ne voit pas les tours : elles sont ajoutées à la liste finale `buildCollisions`.

## Mesures (rendu logiciel, qualité « low »)

- 3 186 pièces (2 102 au profil mobile) regroupées en 47 lots instanciés par zone est-ouest, plus 8 groupes de paraboles/radar/filaments :
  **63 appels de dessin** ajoutés, soit ≈ +12 % (une première version, regroupée par cellule de 64 m, en ajoutait 167). Pas d'ombre portée.
- Environ 36 000 triangles au profil mobile (51 000 au profil complet). Avant la passe : 12 226 pièces en 538 lots instanciés (mesure dans le jeu) ; le décor des lots existants n'est pas modifié.
- Tests : `tests/m20-skyline.test.mjs` (6) ; 157 tests touchant le niveau 20 passent (sacrifice, aube, séquence post-générique,
  parcours réels au contrôleur, 22 stations, collisions, acoustique).

## Limites connues

- **Hauteur sous plafond intérieure inchangée (7 m)** : la relever exige de reprendre murs, plafonds, portes, mobilier et au moins
  six modules de toiture ; ce n'est pas fait ici.
- Les galeries couvertes entre secteurs restent sombres vu du sol ; les terrasses ouvertes n'ont pas encore de garde-corps ni
  d'ouvrages en falaise.
- Captures réalisées au profil « low » sous rendu logiciel (les profils supérieurs ne démarrent pas dans ce banc) ; une caméra libre
  de contrôle qualité (`?aerial=1&camera=x,y,z,cx,cy,cz`) a été ajoutée au mode aérien existant.
- **Aucun essai sur iPhone 14 Pro, MacBook M2, Dell ni casque Quest** : coût de dessin et lecture de nuit à vérifier sur appareil.

Avant/après (quatre plateaux, cadrage constant, avant à gauche) : [M20_HAUTEUR_AVANT_APRES.jpg](M20_HAUTEUR_AVANT_APRES.jpg).
