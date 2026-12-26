# Niveau 13 — Les vies sous contrôle : audit et fabrication Blender

Base cumulative N7–N12 : `11128134fe5819b7781b51b40de590b4a86e400a`. Le parcours original, la narration Gold, les 7 zones et 4 annexes, les 22 objectifs, le HUD, les personnages et les niveaux 1/2 restent inchangés. Aucun push main ni publication Vercel.

## Lot 1 — objets physiques réellement fabriqués
Astra 6.2 + Blender 4.3.2, 23 modèles éditables distincts pour les 26 sites exacts :
- Trois lits/brancards à matelas, oreillers positionnés dans le vrai sens longitudinal, cadres, garde-corps courbés, roues, moyeux et vraies fourches. Les centres des roues sont réajustés au rayon des roues : la base réelle des roues touche le plan y=0, à l'epsilon flottant près. Aucun déplacement de collider.
- Tables d'analyse et préparation : plateaux, instruments fictifs avec modules optiques, supports, touches, cordons, éclairage témoin, flacons dans leurs supports et dossiers. Les pièces ne sont plus flottantes ou enchâssées dans les plateaux.
- Armoires de contrôle, maintenance, stock, distribution, catalogue, conservation et registres : carcasses, tôles latérales, façades et rails, tirants, poignées, vrais éclairages, boutons, boîtes et documents posés.
- Cylindres de circuit fictif : brides, socles, boulons visibles, gaines et raccords de décor maintenus dans l'enveloppe d'origine. Chariot à vraies roulettes, traverses, plateaux à rebords et coffret.
- Coffre d'évacuation arrimé, matériel de marché, linge plié et coffret d'outillage des vraies boutiques de Vesper. Aucune nouvelle fonction technique réelle, identité ou révélation narrative.
- Matériaux originaux Blender PBR, relief des formes, atlas diffus/roughness-metalness/émissif. Aucun modèle externe nouveau ni licence ambiguë. Les textures déjà autorisées dans le jeu et les véritables modèles existants sont conservés.
- Le manifeste contrôle les 26 identifiants, dimensions et yaw exacts avant de remplacer le mobilier historique; l'audit moteur compte effectivement les triangles à l'intérieur des 12 volumes de mobilier : 1002 à 2676 par mobilier compact, 2406 à 5804 full. L'audit architecture d'origine reste passé, 108/108 murs opaques visibles aux positions attendues.

## Lot 2 — tout résidu physique natif identifié
La géométrie des modèles Blender PWM/GLB déjà validés reste intacte : 12 portes motorisées, poste de contrôle, vigies techniques, sas BIO-LAB, équipements d'analyse et de soin, câblage, transfert, archives et commandes, quarantaine, traitement des preuves, auvent Vérité, chambre des traces, réacteur et mobilier de rue. Les neuf occupants Rocketbox et les civils animés restent les véritables modèles existants — pas de substitution ni modification faciale.

Le maillage des parties physiques natives restantes est recréé dans Blender à partir des données mesurées directement dans la scène d'origine. Maillages et collections éditables, coordonnées, matrices d'instances, normales et UV exacts, même matériau associé au runtime, mêmes contrôleurs d'animation et collisions. Les corps de cuves, leurs collerettes et anneaux, supports, collecteurs, tuyaux et vitrages physiques (30 + 10 placements) sont Blender; les cinq cuves de prélèvement restent distinctes. Les six ventilateurs animés (36 maillages) et quatre aéronefs fictifs de patrouille (56 maillages visuels) conservent leurs objets parents et animations. Aucun code de guidage/compartiment de combat ajouté.

| Famille | Compact | Full |
|---|---:|---:|
| Équipements/fixations industriels | 269 | 274 |
| Panneaux/structures d'architecture | 204 | 206 |
| Plaques de signalétique physique | 120 | 120 |
| Maillages visuels des aéronefs de patrouille | 56 | 56 |
| Relief et végétation/rocs instanciés | 52 | 45 |
| Boîtiers de consoles d'objectif | 45 | 45 |
| Rotations et pales de ventilateurs | 36 | 36 |
| Supports, collecteurs, carters des cuves | 30 | 30 |
| Sols et calepinage industriel | 30 | 30 |
| Façades et supports de commerces du Directoire | 30 | 30 |
| Enveloppes fixes de ventilateurs | 18 | 18 |
| Socles, anneaux, toitures et structure | 15 | 15 |
| Vitrages physiques de cuves | 10 | 10 |
| Vitrages de prélèvement | 5 | 5 |
| Maillages du véhicule visuel d'évacuation | 4 | 4 |
| Relief de fond fixe | 2 | 2 |
| **Total** | **926** | **926** |

926/926 maillages remplacés, zéro écart, 258/252 templates Blender uniques en compact/full. Les effets et contrôleurs de progression restent natifs : 22/44 films et flaques humides, sprites météo, cascades/écume/eau, ombres de contact calculées, condensation et halos, textes Canvas/écrans et voyants d'objectifs. Les personnages animés et les véritables modèles d'origine ne sont pas altérés. Les meshes de repli restent en place uniquement si un export réseau manque. À l'état normal aucun reste statique physique identifié dans cette scène.

## Mesures
- Résidu compact : 605 860 triangles placés identiques, 77 452→52 171 vertices uniques (-32,6 %), transport brut 2 160 564 → 398 901 octets gzip sans perte. Full : 828 474 triangles placés identiques, 99 184→66 381 vertices uniques (-33,1 %), 2 719 772 → 594 626 octets.
- Kit détaillé : 53 592 triangles compact et 120 936 full contre 10 204 anciennes primitives; 498 804/1 144 369 octets gzip. 14 draws contre 23 anciens grâce à la mise en lots par secteur.
- 39 cadrages vrais avant/après, mêmes positions et résolution 960×540, software WebGL. Compact 17 386→17 316 appels cumulés, 15 516 330→16 105 810 triangles visibles cumulés (+3,8 %), 751→604 géométries résidentes (-19,6 %), 201→204 textures. Full 17 772→17 702, 20 895 194→22 368 822 triangles (+7,1 %), 768→621 géométries résidentes (-19,1 %), 207→210 textures. Ces compteurs véritables ne sont pas des mesures FPS. Aucun iPhone ni M2 physique disponible.

## Vérification
- 647 collisions statiques, 12 meubles, 84 murs fonctionnels du plan, 6 abris, 22 interactions, 7 secteurs, 4 annexes et 26 sites de mobilier identiques avant/après dans les deux profils. 108/108 murs du test architecture réel. Aucun changement de collider ni de progression.
- Les équipements PWM/GLB d'origine listés ont tous été réellement chargés pour les captures. Occupants Rocketbox mode actif : neuf sujets intacts, 41634 triangles source.
- Test WebGL réel à l'entrée standard du jeu (pas une scène de maquette) : touche W, déplacement -100/79 → -100/78,17, pause/reprise et HUD fonctionnel. Avec les hooks QA d'origine pour avancer les rencontres, les 22 objectifs terminés, 44 états enregistrés, HUD visible à chaque état, libération de cinq sujets confirmée (neuf → quatre occupants), cœur arrêté, évacuation réussie, écran final « Les vies sous contrôle » et zéro erreur JS. Ce n'est pas une partie complète manuellement à la difficulté normale.
- Animation WebGL : six rotors et quatre aéronefs de décor animés ont conservé leurs parents et se déplacent lors du véritable update; chaque rotor possède six maillages Blender vérifiés, chaque aéronef quatorze. Neuf occupants Rocketbox d'origine. Ouverture de porte motorisée vérifiée avec séparation des deux colliders 4,016→12,376 m, fermeture à 4,016 m observée lors d'un test; un essai répété par téléportation a dépassé le délai de fermeture du script, donc la stabilité de cette répétition n'est pas affirmée. Aucun contrôleur moteur n'a été changé.
- Mobile simulé via WebGL, viewport 844×390, une entrée tactile, HUD et nouveaux exports compact réellement actifs, zéro erreur JS. Échec réseau forcé de l'asset détaillé et d'un fragment résiduel : la scène conserve les anciens maillages, architecture vérifiée, HUD actif, aucune substitution partielle ni erreur JS. Les tests ne sont pas un benchmark physique d'iPhone/M2/Quest.

Livraison : branche cumulative de staging du N7 au N13, masters .blend détaillés et résiduels compact/full, exports, manifeste exact, sources de fabrication et captures du moteur. Aucun déploiement.
