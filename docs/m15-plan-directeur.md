# M15 — Plan directeur de distribution et de validation
Statut : proposition d'aménagement et diagnostic du code candidat, **pas une livraison production**. Base inspectée : 20a58e5d9b294558e4d5d911a01c62250e309a20. Branche m02-cc0-assets. Les emprises, altitudes, 23 objectifs, quatre chemins secondaires et lore sont conservés.
## Secteurs et pièces
| Secteur (emprise) | Distribution cible | Mobilier et fonction à réaliser/vérifier |
|---|---|---|
| Entrée 48×40 m | Deux postes de contrôle, sas et circulation | Lecteurs, barrières, armoires, registre, couverture latérale |
| Sécurité 60×44 m | Deux postes de garde, cour de combat, passages de contournement | Surveillance, clôtures, casiers, consoles, protection |
| B2 56×42 m | Quatre pièces : chimie, biologie, préparation stérile, observation | Paillasses, microscopes, incubateurs, réfrigérateurs, sas, vitrage, documents |
| Archives 56×44 m | Registres physiques, conservation, lecture/index, transferts | Rayonnages, tiroirs, allées, postes de consultation et bornes de preuve |
| Phase Enfants 62×52 m | Salle centrale des quatre caissons, surveillance biologique, assistance/stase | Caissons individuels existants, postes médicaux, moniteurs, conduites, résonance ; préserver les révélations GAB-1/CAR-14 |
| Données 52×44 m | Baies de calcul, réseau optique, stockage, supervision | Racks, câbles, refroidissement, postes de transfert et sauvegarde |
| Réacteur 44×42 m | Contrôle thermique, circuits secondaires, isolation, maintenance, salle centrale | Vannes, échangeurs, conduites, alarmes, console de purge et voies de repli |
| Contre-attaque 58×48 m | Deux abris et couloirs de combat extérieurs, couvertures | Obstacles avec collision, passages alternatifs, arrivée ennemie par portail M02 |
| Extraction 54×50 m | Deux locaux secours/logistique, aire AEGIS et accès | Ravitaillement, matériel de secours, balisage, défense sans bloquer l'aéronef |
## Circulation et portes
- Trois galeries couvertes existantes à conserver, quatre itinéraires d'exploration à vérifier.
- Cible : portes physiques lisibles, accès des salles secondaires libres, sas verrouillés liés à l'objectif avec synchronisation animation/collision. Les vantaux actuellement parkés ouverts ne constituent pas une porte fonctionnelle.
- Couloirs avec embranchements, lignes de vue et éclairage ; différencier les salles et ajouter des objets narratifs consultables. Aucun cercle d'objectif isolé.
- Garder les 23 objectifs et la progression. Les zones de combat doivent présenter un véritable choix de trajet et de couvertures, les renforts utilisent exactement le portail du M02. Vérifier la lisibilité de l'extraction et l'absence de softlock.
## État du candidat
18 salles annexes, 8 abris, 166 éléments de cloisonnement/linteaux/plafonds, 46 encadrements de porte (vantaux ouverts), 40 ensembles de mobilier et 32 couvertures supplémentaires définis dans m15-spaces.js. Cela ne prouve ni la densité artistique ni la fonctionnalité de chaque porte.
Diagnostic exécuté sur les collisions complètes m15WorldCollisions : grille 0,5 m, marge horizontale 0,65 m, hauteur libre 1,9 m, départ au centre du secteur. 26/26 locaux atteignables dans cette approximation ; 23/23 objectifs atteignables. Ne teste ni la pente des rampes entre secteurs ni les mouvements d'IA, l'état des portes en mission ou le rendu.
## Critères bloquants pour M01–M20 et planque
1. Distribution de chaque zone et fonction lisible, aucune zone vide sans justification.
2. Captures issues du moteur depuis l'entrée, la sortie, l'intérieur des pièces et une vue drone ; audit des murs opaques, équipements, portes et collisions.
3. Chaque pièce et objectif accessible et retour possible ; pas de collision invisible ni passage à travers un mur. Tester la progression réelle et les portes dans tous leurs états.
4. Combat avec couvertures, contournement, positions ennemies valides, renforts par portail M02 ; aucun spawn instantané.
5. Les profils compacts ne retirent pas les structures, les portes ni le mobilier essentiel. Tester FPS et stabilité iPhone 14 Pro/Mac M2 en WebGPU, FPS/TPS.
6. Matériaux et sons sous licence documentée, signalétique et signatures sonores de Cara/Gaby conservées.
7. Aucun chapitre déclaré validé sans preuves de rendu et test de jeu. Le manifeste docs/campaign-architecture-review.json reste en attente de validation ; aucune fusion production demandée dans cette passe.
