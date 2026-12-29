# M05 · La Ligne noyée
## État de la revue
La référence du projet est `645bea440276cb9c5ef3bd8b14e48a81807eb47a`. Les comparatifs portent sur `e63aec2e1fd43f3a1d8e0f3a8d451d784e252dce`, puis sur `9b1ab01ff2da6f7d4d204efd0f224343d932ec88` pour les deux vues de l’abri après ajustement du poêle. La version jouable inclut aussi l’alignement des couleurs pour WebGPU dans `24192e0`, branche `codex/ligne9-crue`. Les 22 secteurs ont une vue comparative sous WebGL et un passage dans la simulation. La validation sur appareil et la revue humaine de production restent ouvertes.

Le [Gold Standard](BIBLE_NARRATIVE_V3_GOLD_STANDARD.md) fixe le rôle des pompes et des preuves. La station de Vesper est noyée. Les machines gardent P9. En rétablissant la circulation, on découvre les archives de fabrication militaire d’ORDRE antérieures au 17 novembre. L’architecture relie le réseau public en émail vert, les ouvrages hydrauliques ambrés, puis la signature magenta de JANUS. Le plan, les objectifs, les dialogues, les documents, les personnages et le retour à Orme sont conservés.

## Secteurs parcourus et contrôlés en images
Les dimensions indiquent l’emprise X × Z du plan en mètres. Chaque paire présente la même caméra sous Chromium, WebGL logiciel, profil compact, 1 080 × 608 et champ vertical de 70°. Pour isoler le décor, le script règle portes, courant, vidange et lampe, sans HUD ni personnages. Les deux dernières colonnes donnent les appels de dessin et les triangles visibles avant → après pour cette caméra. La charge du combat est absente.

| Secteur | Emprise | Sol | Traitement | Comparatif | Appels | Triangles |
|---|---|---|---|---|---:|---:|
| 01 · Rue des Tanneurs | 16 × 13 | Bitume et seuil | Les nervures de la marquise éclairent la chaussée mouillée. Le laiton et l’émail vert marquent l’entrée du réseau de Vesper. | [Avant](m05-crue/avant/01-rue.jpg) · [Après](m05-crue/apres/01-rue.jpg) | 914 → 312 | 348686 → 208060 |
| 02 · Escalier de la station | 6,6 × 14 | Marches en béton | Des appliques jumelées et des nez de marche ambrés guident la descente pendant la coupure. | [Avant](m05-crue/avant/02-escalier.jpg) · [Après](m05-crue/apres/02-escalier.jpg) | 907 → 338 | 347520 → 217911 |
| 03 · Salle des billets | 32 × 24 | Carrelage des portiques | L’horloge suspendue donne l’échelle de la salle. Les portiques séparent les deux rondes d’ORDRE du reste de la station. | [Avant](m05-crue/avant/03-hall.jpg) · [Après](m05-crue/apres/03-hall.jpg) | 677 → 240 | 284277 → 164848 |
| 04 · Local technique | 10 × 10 | Plaques de service | Les gaines remontent au plafond. Le tableau de secours reste accessible depuis la billetterie. | [Avant](m05-crue/avant/04-local.jpg) · [Après](m05-crue/apres/04-local.jpg) | 217 → 126 | 148277 → 115466 |
| 05 · Couloir de correspondance | 4 × 30 | Dalles et guidage | Les arches et le balisage bleu accompagnent le joueur jusqu’au poste de secours. | [Avant](m05-crue/avant/05-couloir1.jpg) · [Après](m05-crue/apres/05-couloir1.jpg) | 663 → 211 | 278082 → 159470 |
| 06 · Poste de secours AEGIS | 12 × 12 | Résine du dispensaire | Des rideaux sur rail séparent les lits. Le registre d’évacuation reste consultable. | [Avant](m05-crue/avant/06-secours.jpg) · [Après](m05-crue/apres/06-secours.jpg) | 306 → 196 | 180155 → 146736 |
| 07 · Correspondance des Halles | 38 × 4 | Carrelage public | Le changement de couleur des rampes annonce les Halles et le secteur commerçant. | [Avant](m05-crue/avant/07-couloir2.jpg) · [Après](m05-crue/apres/07-couloir2.jpg) | 330 → 164 | 207074 → 150784 |
| 08 · Halles-Basses | 52 × 48 | Béton et avaloirs | Deux chariots encadrent l’arrivée au marché. Les poutres déchirées s’enfoncent dans l’eau du bassin. | [Avant](m05-crue/avant/08-halles.jpg) · [Après](m05-crue/apres/08-halles.jpg) | 202 → 177 | 175714 → 164377 |
| 09 · Accès au quai | 4 × 24 | Dalles de la station | La correspondance reprend le bleu du réseau. L’abri donne sur la voie de passage vers Orme. | [Avant](m05-crue/avant/09-couloirE.jpg) · [Après](m05-crue/apres/09-couloirE.jpg) | 356 → 202 | 171230 → 146497 |
| 10 · Abri des Épars | 10 × 10 | Plancher de l’abri | Une ligne d’ampoules sur batterie relie les couchages au poêle. Le cahier de Nira reste sur place. | [Avant](m05-crue/avant/10-abri.jpg) · [Après](m05-crue/apres/10-abri.jpg) | 77 → 84 | 114248 → 100527 |
| 11 · Quai 9 | 64 × 38 | Dalles et rive de voie | La rame échouée sous la caténaire occupe la voie extérieure. La voie d’accès aux commandes est dégagée. | [Avant](m05-crue/avant/11-quai.jpg) · [Après](m05-crue/apres/11-quai.jpg) | 560 → 188 | 247918 → 164036 |
| 12 · Tunnel technique | 90 × 4 | Béton avec drainage | Un faisceau de puissance longe la paroi au-dessus de la cote de crue. Les repères P9 scandent la traversée. | [Avant](m05-crue/avant/12-tunnel.jpg) · [Après](m05-crue/apres/12-tunnel.jpg) | 353 → 160 | 221670 → 148183 |
| 13 · Local de ventilation | 12 × 8 | Grilles métalliques | Les conduites d’extraction contournent les deux ventilateurs. Le journal de maintenance reste à proximité. | [Avant](m05-crue/avant/13-ventilation.jpg) · [Après](m05-crue/apres/13-ventilation.jpg) | 252 → 168 | 151839 → 131147 |
| 14 · Pompes P9 | 34 × 32 | Béton industriel | Les cols de cygne identifient les trois pompes. Un pont de levage et des plaques numérotées structurent la hauteur de la salle. | [Avant](m05-crue/avant/14-pompes.jpg) · [Après](m05-crue/apres/14-pompes.jpg) | 158 → 160 | 160018 → 153243 |
| 15 · Galerie de l’écluse | 4 × 12 | Dalles de circulation | La lumière ambrée des voussoirs reprend le code de l’hydraulique. | [Avant](m05-crue/avant/15-couloirEcluse.jpg) · [Après](m05-crue/apres/15-couloirEcluse.jpg) | 186 → 167 | 142746 → 139798 |
| 16 · Sas de l’écluse | 28 × 14 | Tablier métallique | Les retours de pression et les repères lumineux encadrent les treuils et la commande du sas. | [Avant](m05-crue/avant/16-sas.jpg) · [Après](m05-crue/apres/16-sas.jpg) | 67 → 70 | 107790 → 94641 |
| 17 · Voie basse | 22 × 8 | Ballast et rails | Les cadres dégagent les rails et la passerelle latérale. La collision du chariot suit son mouvement. | [Avant](m05-crue/avant/17-voie.jpg) · [Après](m05-crue/apres/17-voie.jpg) | 576 → 227 | 216274 → 140510 |
| 18 · Nœud JANUS-9 | 60 × 36 | Grilles de service | Les faisceaux de refroidissement convergent sur l’ancre. Le magenta identifie la signature de phase. | [Avant](m05-crue/avant/18-chambre.jpg) · [Après](m05-crue/apres/18-chambre.jpg) | 423 → 173 | 200706 → 150544 |
| 19 · Poste Orme | 24 × 20 | Dalles du poste | Un synoptique au mur et des indicateurs suspendus relient le poste de commande à la ligne. | [Avant](m05-crue/avant/19-orme.jpg) · [Après](m05-crue/apres/19-orme.jpg) | 305 → 164 | 164404 → 134355 |
| 20 · Sas de CERBÈRE | 7 × 4 | Béton | Les renforts rouges et les tubes de protection signalent le seuil de la cellule. | [Avant](m05-crue/avant/20-cerbere-corridor.jpg) · [Après](m05-crue/apres/20-cerbere-corridor.jpg) | 155 → 118 | 128192 → 106989 |
| 21 · Cellule hydraulique | 30 × 24 | Béton de la cellule | Le marquage de fond et les consoles des poutres de levage encadrent l’arène de CERBÈRE-Ω. | [Avant](m05-crue/avant/21-cerbere-arena.jpg) · [Après](m05-crue/apres/21-cerbere-arena.jpg) | 64 → 67 | 114292 → 102044 |
| 22 · Monte-charge | 6 × 8 | Plancher métallique | La main courante et les rampes latérales terminent le parcours au monte-charge de service. | [Avant](m05-crue/avant/22-cabine.jpg) · [Après](m05-crue/apres/22-cabine.jpg) | 140 → 120 | 126888 → 107729 |

## Vues de détail

- **Rame de Vesper** · [Avant](m05-crue/avant/23-rame.jpg) · [Après](m05-crue/apres/23-rame.jpg) · Les ouvertures entre les montants laissent voir les sièges et les barres de maintien.
- **Archives HELIX** · [Avant](m05-crue/avant/24-preuves.jpg) · [Après](m05-crue/apres/24-preuves.jpg) · Le terminal HELIX et son pendant ORDRE révèlent la production militaire clandestine antérieure au 17 novembre.
- **Couchettes des Épars** · [Avant](m05-crue/avant/25-couchettes.jpg) · [Après](m05-crue/apres/25-couchettes.jpg) · Les lits superposés se partagent les murs de l’abri. Les tirs passent entre les deux sommiers.
- **Bassin effondré** · [Avant](m05-crue/avant/26-bassin.jpg) · [Après](m05-crue/apres/26-bassin.jpg) · Au bord du vide, on distingue le ferraillage arraché et les fragments du tablier.
- **Défenses de P9** · [Avant](m05-crue/avant/27-vigie.jpg) · [Après](m05-crue/apres/27-vigie.jpg) · Une caméra et une tourelle se partagent un support mural. Un avertissement précède le tir verrouillé.

## Rendu et contrôles de la mission

La médiane des 22 vues du décor passe de **305,5 à 167,5 appels de dessin** et de **173 472 à 146 616,5 triangles**. Certaines vues locales, dont l’abri, demandent davantage d’appels pour le mobilier ajouté. Les secteurs distants et les petites pièces fixes sont écartés du rendu compact, avec réutilisation des matrices. Les ombres de contact, les traces de crue, les variations de rugosité et la diffusion des luminaires sont précalculées dans Blender à partir des emprises et des sources. Le brouillard et les lampes suivent les coupures, les secours et la remontée des eaux.

- La page de mission a démarré sous Chromium en WebGL logiciel, avec un écran tactile émulé de 844 × 390, en profil compact. Les images du [départ](m05-crue/mobile-rue.jpg), de la [patrouille](m05-crue/mobile-hall.jpg), du [quai](m05-crue/mobile-quai.jpg) et de [JANUS](m05-crue/mobile-janus.jpg) montrent le HUD et les deux perspectives. Le mode de débogage positionne le personnage pour ces quatre captures. Les polices Google distantes ont été indisponibles pendant le contrôle.
- Le contrôle WebGPU sur SwiftShader a révélé un défaut d’alignement des couleurs par sommet. Le format RGBA corrigé et le test vérifient les multiples de quatre octets. Les essais de rendu de la station ont ensuite rencontré une perte de périphérique sur l’adaptateur logiciel. Une nouvelle tentative avec Vulkan a produit trois images vides, écartées du dossier. Les vues WebGL sont les seules retenues pour les comparaisons. Une partie complète sous WebGPU reste à valider.
- La simulation du parcours active les arrivées des robots, la physique, les dégâts et les quatre postes caméra-tourelle. Le bot de `tests/m05-crue.test.mjs` se déplace avec `ArenaGame.step` sans téléportation ni invulnérabilité, sur les 16 étapes, annexes comprises. Il tient les commandes de 60, 90 et 45 secondes, tourne les trois vannes, suit le chariot, récupère les deux preuves, rejoint Orme, abat les drones, exploite les ouvertures de CERBÈRE-Ω et revient au monte-charge. Une exécution instrumentée a pris 447 secondes de temps simulé. Le bot simule les impacts à vue. La visée humaine, le rechargement, les gardes humains du navigateur et l’équilibrage tactile demandent un essai en conditions réelles.
- Les tirs vers les caméras et les tourelles utilisent le maillage orienté. Les collisions de déplacement utilisent des volumes simplifiés. Le modèle de tir de la rame distingue la caisse, les montants et les ouvertures. Celui des couchettes distingue sommiers et pieds. Le poêle distingue le foyer et le conduit. Le chariot déplace son obstacle jusqu’au butoir. Les tests couvrent aussi les issues, les points d’interaction, les apparitions, les reprises et l’échec par noyade. Les petites garnitures et les parties hautes ne sont pas toutes des obstacles indépendants.
- La rame occupe environ 22 × 3,1 m, les lits 2,08 × 0,98 m et les chariots du marché 1,62 × 2,74 m. L’ancienne épave reste disponible en secours si le chargement du lot échoue. La version sans nouveau lot a été contrôlée sur le plan des obstacles. Les comparatifs montrent le chargement normal.
- Le niveau conserve le HUD, les mouvements, les signaux sonores, les dialogues et les portails communs. Les pas de la voie basse utilisent le profil du ballast. Aucun nouvel enregistrement. L’écoute sur les haut-parleurs du téléphone et les transitions en combat restent à vérifier.
- La fluidité, la chauffe et la mémoire sous Safari iOS restent à mesurer sur appareil physique pendant les combats, la vidange et la fuite. Le nombre d’appels de dessin ne permet pas de déduire une fréquence d’image sur iPhone.

## Reproduction

Le fichier de travail Blender contient les ajouts déployés dans les 22 secteurs, les deux appareils orientables et les lots architecturaux Blender antérieurs pour le contexte. Tous les nouveaux objets 3D ont été construits sous Blender avec des profils, des surfaces et du lettrage maillé. Les éléments dynamiques existants, les personnages et certains accessoires conservés sont encore assemblés dans le moteur. La scène de travail ne contient donc pas l’intégralité de la simulation. Les trois cartes et le maillage compact sont exportés sous `dist/assets/m05/crue/`. La patine reprend la texture de béton existante de la Ligne 9.

Depuis la racine du dépôt avec Blender 4.3.2 et Node, lancer la génération et les tests suivants.

```sh
L9_BLEND=../Ligne9.blend blender -b -t 2 --python-exit-code 1 -P tools/blender/ligne9/build.py
node --test tests/{m05-*,ligne9*,aaa-m04-m05-*,m04-m05-*}.test.mjs
npm start
```

Ouvrir `http://localhost:4173/ligne9.html`. Dans un deuxième terminal, avec Playwright et Chromium installés, reproduire les 27 paires de vues.

```sh
L9_BASE=645bea4 node tools/ligne9-capture.cjs ../avant
node tools/ligne9-capture.cjs ../apres
L9_WEBGPU=compact node tools/ligne9-capture.cjs ../webgpu rue quai chambre
```

Les 88 tests ciblés passent. Après la correction du poêle, les cinq contrôles ciblés sur les obstacles, les tirs, les interactions, la traversée et les défenses ont été exécutés à nouveau avec succès. Le contrôle complémentaire `node --test tests/{regle-niveaux,fluidite-niveaux}.test.mjs` signale trois écarts sur le préquel civil. Ils concernent `prequel-jouable.html`, les mouvements et l’exception de HUD de `m00-playable.js`. Ces fichiers restent inchangés. La fusion en production reste soumise à la validation du créateur.
