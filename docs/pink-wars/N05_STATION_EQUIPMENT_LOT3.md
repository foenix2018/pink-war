# Pink Wars · N05 Ligne noyée — Lot 3 : mobilier de station, marché et technique

## Périmètre

Continuité exacte du lot 2 `993a5f066a6e1af24f8ddbbacb5fba32547e78e8`. Travail Astra 6.2 + Blender 4.3.2, sources maître éditables, maillages PBR réels. Aucun changement de murs, parcours, surfaces de collision, ennemis, HUD, mécanique de progression, N1/N2, ni de production.

28 remplacements dans le décor réel : 2 bornes billet Vesper Transit, 2 brancards à roues, 1 palette de colis, 11 étals à montants et auvent, 4 kiosques à rideau, 1 distributeur NOVA-KAÏ avec produits, 1 enrouleur à câble en spires, 4 racks JANUS-9 à panneaux double face, 2 coffrets de jonction de la voie basse. 54 colis/caisses véritables instanciés et posés sur leurs supports. Rails, aiguillages et sas déjà modélisés, conservés. Les quatre ensembles LED dynamiques d'origine des baies JANUS restent animés. Pas de géométrie ajoutée dans les zones non concernées.

## Sources libres

Poly Haven, licence CC0 : [plastic_crate_02](https://polyhaven.com/a/plastic_crate_02) (Fabi_G), [cardboard_box_01](https://polyhaven.com/a/cardboard_box_01) (Rahul Chaudhary), [utility_box_02](https://polyhaven.com/a/utility_box_02) (James Ray Cock). [Licence](https://polyhaven.com/en/license). 15 empreintes MD5 officielles vérifiées avant import ; voir `dist/assets/m05/obj/n05-station-equipment-lot3-provenance.json`. Autres maillages, atlas de panneaux et formes d'équipement originaux. Pas de licence ambiguë.

## Intégration et optimisation

GLB standard 34 408 triangles uniques ; compact 20 013, 25 primitives de matériau, taille ≈2.6 Mo, écart d'enveloppe max 11.15 mm (enrouleur). Instanciation des cartons/caisses par secteur spatial ; affichage compartimenté en profil compact, pièces adjacentes au joueur et à la caméra conservées, position inconnue = tout affiché. Aucune réduction de résolution des objets visibles due au culling. Le profil normal garde les secteurs visibles. Installation atomique : géométrie de repli d'origine conservée jusqu'au chargement et à la validation complète des 28 positions. Le code de gameplay et les colliders existants restent identiques. 

## Vérifications

15 angles identiques à hauteur de joueur dans le vrai moteur de jeu, WebGL compact SwiftShader/Chromium headless cloud. Comparaison lot 2 / lot 3 sur moteur et textures accessibles du jeu en production, surcouches lots 1–3 ; branche cumulée GitHub conservant les textures HF et ses fichiers de départ. Pas un benchmark matériel iPhone/M2/Quest, aucun FPS promis. 1008→949 géométries résidentes ; 129→138 textures résidentes. 

| Zone | Appels de rendu | Triangles du rendu | Variation |
|---|---:|---:|---:|
| Bornes de billetterie | 90 → 85 | 137,143 → 131,891 | -3.83% |
| Brancard AEGIS | 107 → 103 | 151,274 → 148,562 | -1.79% |
| Vue d’ensemble · contrôle des accès | 627 → 560 | 267,994 → 232,034 | -13.42% |
| Palettes et colis | 713 → 658 | 276,711 → 250,206 | -9.58% |
| Étal de marché | 672 → 665 | 282,881 → 287,600 | +1.67% |
| Kiosque à rideau fermé | 289 → 262 | 216,846 → 205,163 | -5.39% |
| Quai · scène préservée | 132 → 132 | 137,094 → 136,590 | -0.37% |
| Rails · scène préservée | 604 → 602 | 259,771 → 260,524 | +0.29% |
| Distributeur NOVA-KAÏ | 208 → 177 | 158,760 → 141,776 | -10.70% |
| Local de ventilation · enrouleur | 268 → 265 | 152,420 → 153,151 | +0.48% |
| Ventilation · scène préservée | 270 → 268 | 163,286 → 164,039 | +0.46% |
| Sas · scène préservée | 58 → 57 | 115,332 → 114,766 | -0.49% |
| Baies JANUS-9 | 275 → 281 | 206,643 → 213,935 | +3.53% |
| Poste Orme · scène préservée | 96 → 96 | 123,214 → 122,710 | -0.41% |
| Coffret de jonction · voie basse | 430 → 408 | 274,507 → 261,319 | -4.80% |

Tests de fonctionnement avec accélération QA (déplacements/raccourcis debug, pas partie complète en combat réel) : entrée normale de campagne, mouvement, tableau, registre, Halles, relais ouest/est, quai, pompe A (60 s), tunnel, 3 vannes, pompes P9 (90 s), écluse (45 s), voie basse et accès chambre JANUS stage preuves. HUD santé/munitions visible à chaque étape ; pause fonctionne ; zéro erreur JavaScript de page. Animation 3 vannes : rotation réelle -5,0265 rad, retour 0. LEDs des 4 racks d'origine : mise à jour réelle des 4 buffers couleur. Police externe Google indisponible dans le cloud (sans effet sur la validation des objets). Pas de contrôle physique sur iPhone/M2.
