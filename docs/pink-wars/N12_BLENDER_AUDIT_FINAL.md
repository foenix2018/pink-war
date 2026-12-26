# Niveau 12 — La nuit d’ORDRE : audit et fabrication Blender

Base de travail : N11 final `d2d62ddd222835bdb8e08ae023d2d33c7b33e6c2`. Branche isolée, pas de publication. Les dix secteurs existants d'AEGIS sont conservés. Le code de mission, l'histoire Gold, le plan, les portes, les interactions, les personnages et les niveaux 1/2 ne sont pas modifiés.

## Fabrication réelle Astra 6.2 + Blender 4.3.2
Lot 1 : 15 modèles éditables originaux sous Blender, dont 14 actifs dans ce chapitre, 21 placements :
- Brancard annexe (vraies roulettes, pieds, appui-matelas, rail cintré, couverture, trousse) et lit abri REPOS ; le brancard de triage d'origine Blender PWM est conservé. Un modèle de brancard camp médical supplémentaire reste disponible, non instancié.
- Établi de maintenance (pieds métalliques, contrôleur, touches, cordon raccordé, outils et coffre à vrai couvercle), console défense (écran et touches), table d'embarquement (registre, lecteur, coffret).
- Baies du noyau : une baie diagnostic et deux variantes serveur, étagères, châssis, fentes, voyants, câbles et poignées. Les huit emplacements originaux sont conservés, notamment le tiroir diagnostic y=1,55 m, face z=0,413 m locale et poignée z=0,524 m. Instances des trois variantes.
- Étagère de réserve et quatre coffrets, boîte pompier, mallette de réparation brèche, fournitures d'évacuation.
- Atlas PBR base color, roughness/metalness et emissive issus des matériaux Blender originaux (micro-grains, tissu, métal, gomme). Fonds de caisse, ancrages, vis et supports réels; aucune texture ni ressource tierce nouvelle.
- Trois plafonniers déjà matérialisés dans les annexes civile, maintenance, embarquement émettent enfin une lumière, via le pool existant de 3/5 lumières. Aucun nouveau PointLight ni passe d'ombres.

Lot 2 : toute la géométrie physique native identifiée de la scène normale est reconstruite et exportée depuis Blender, sans déplacer ni changer son apparence validée. Capture exacte des mesh et matrices, normales, UV, couleurs et groupes, textures d'origine conservées au runtime. Les maillages physiques déjà authentiquement Blender (26 refits GLB et kits PWM des véhicules civils, brancards, infirmerie, charpente dôme, navette, relais, défenses, épaves, passerelles, fondations, résonance) restent en place, tous chargés dans les deux profils de la QA.

| Famille physique réauthorée | Compact | Full |
|---|---:|---:|
| Instances architecture, volumes et supports | 299 | 301 |
| Relief et végétation/rocs instanciés | 55 | 79 |
| Façades, guérites, toitures | 49 | 49 |
| Marquages matériels de route | 25 | 25 |
| Sols, bandes et calepinage industriel | 22 | 22 |
| Reliefs, soubassements et crêtes | 19 | 19 |
| Boîtiers des consoles d'objectif | 18 | 18 |
| Plaques de signalétique | 17 | 17 |
| Locaux de service | 13 | 13 |
| Géométrie du transport fictif TAUR-12, rampe et parties animées | 12 | 12 |
| Coques et portails | 5 | 5 |
| Carters des générateurs | 4 | 4 |
| Vitrages et optiques du dôme | 2 | 2 |
| **Total placements** | **540** | **566** |

L'activation atomique a remplacé exactement les 540/566 références, 144/145 modèles de géométrie uniques, 0 écart. Les 12 maillages du véhicule TAUR-12 conservent leurs pivots, mouvements, animation verticale et rampe réels de jeu; seule leur géométrie visuelle est remplacée. Les maillages déjà validés ne sont pas « recréés » artificiellement.

## Géométrie et transport
- Residuel compact: 270 063 triangles placés exactement identiques avant/après, 111 146→64 233 vertices uniques des templates (-42,2 %). GLB 2 904 916 octets → gzip sans perte 797 649. Full: 783 375 triangles placés identiques, 139 198→78 725 vertices (-43,4 %), 3 535 904 → 977 438 octets.
- Kit mobilier compact : 61 300 triangles placés, 33 940 uniques réellement stockés après instanciation des baies, 383 966 octets comprimés; full 145 348 placés, 79 268 uniques, 916 143 octets. Source simple 8 092 triangles. 12 draws contre 12 batches anciens; la hausse de détail coûte des triangles supplémentaires mais limite les buffers et appels GPU.
- Sur 22 vrais cadrages du moteur, caméra/résolution constantes 960×540, software WebGL : compact 6 706→6 698 appels cumulés, 4 532 706→5 055 730 triangles cumulés (+11,5 %), 417→402 géométries résidentes, 104→107 textures. Full 7 086→7 078 appels cumulés, 9 931 838→11 297 594 triangles (+13,8 %), 429→417 géométries, 106→109 textures. Les trois plafonniers utilisent les lumières déjà existantes. Ces chiffres sont des compteurs de rendu, pas des FPS physiques. Aucun iPhone ni M2 physique disponible pour mesurer le gain de fluidité.

## Inventaire des exclusions justifiées
Les 26 balises rouges clignotantes (sphères de lumière), 5 cascades texturées animées, la pluie, sprites vapeur/flammes/écume, brumes, lune/sky, eau et films humides, condensation, témoins allumés/éteints des générateurs, voyants et libellés de progression, écran/telemetrie Canvas, plaque textuelle de baie (le support physique est Blender), projections de Résonance et acteurs animés sont des effets/contrôleurs runtime, pas des objets opaques de décor. Les véritables importations GLB/PWM et les rigs sont conservés. Les anciens meshes de repli ne sont visibles qu'en cas de panne réseau; ils sont gardés pour ne jamais casser une mission. À l'état normal aucun élément physique statique résiduel identifié.

## QA
- Tous les 643 colliders, 4 meubles, 28 murs, 4 abris, 12 interactions et 10 zones sont **identiques** entre avant/après dans les deux profils.
- Les 26 refits sont chargés, 12 scans de matériaux chargés/0 échoué, chutes et éclairage d'origine préservés.
- Vrai démarrage normal WebGL : nouveau kit actif, résiduel 540/540, HUD santé/bouclier/munitions.
- Mobile simulé Chromium iPhone paysage 844×390 tactile : HUD visible, kit compact et 540/540, 0 exception JS.
- Panne ciblée : blocage réseau volontaire du nouveau GLB et de l'ancien refit halle finale; la halle et le mobilier reviennent aux originaux de repli, les 540 résiduels restent actifs, entrée normale et HUD vrais, zéro exception JS.
- 23 étapes de vérification : déplacement clavier de (-103,76) à (-103,75,69), pause/reprise, 12 objectifs terminés avec les hooks QA existants pour positionnement/neutralisation/avancement des temps de maintien (pas une partie intégrale en temps réel), état de Résonance, transport TAUR-12 visible et 1 livraison réelle, 2 soldats débarqués au total, final FIN + titre exact « La nuit d’ORDRE ». 0 exception JS.

Provenance : tous les nouveaux volumes sont faits pour Pink Wars sous Blender, textures PBR originales Blender; pour les maillages de reprise exacte, seules les textures autorisées déjà dans le dépôt sont utilisées. Aucun download externe nouveau ni licence ambiguë.

Livraison uniquement de branche de staging cumulative N7–N12, sources et plans de comparaison, masters Blender compact/full, GLB et manifests. Aucun push main, aucun Vercel.
