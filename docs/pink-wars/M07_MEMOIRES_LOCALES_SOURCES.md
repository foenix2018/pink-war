# Pink Wars · 07 — Mémoires locales

## Version et parcours

L’entrée de campagne est `dist/foret.html`. La comparaison part de la version V72 `5bf4bd70`. La refonte jouable correspond à `e85a87c6`. Les fichiers restent sur la branche de travail `codex/m07-sources`. La revue sur iPhone et la validation du créateur restent ouvertes.

La [bible V3](BIBLE_NARRATIVE_V3_GOLD_STANDARD.md) place la découverte de TRANSCENDANCE au Centre de la Cascade. L’itinéraire passe par la forêt, la remise en eau du moulin et la turbine avant le retour aux archives. La feuille de tilleul suit les anciennes installations de VEILLE. Dans la cour, une unité SY-05 exploite les données du prototype N-08 détruit à la fonderie. Le panneau brûlé demeure dans la salle d’examen. Les deux parcours conservent leurs dialogues, leurs sphères et leurs voix d’origine. Aucun enregistrement ajouté.

## Construction

Le décor ajouté est modélisé et triangulé en mètres dans Blender 4.3.2 par les fichiers de `tools/blender/sources/`. Les profils, volutes, limbes, poutres et lettrages sont des maillages. Le fichier de travail Sources.blend se rouvre avec 121 objets et 29 collections. Il contient les nouveaux objets, neuf lots de maçonnerie existants et un relevé de terrain masqué. Le jeu conserve ses animations, effets, sols, machines interactives, personnages, végétation distante et interfaces d’origine. Une partie de ces éléments hérités reste générée par le moteur.

Les nouveaux lots représentent 267 662 triangles avant réutilisation des deux têtes de surveillance. L’export du jeu encode les positions au millimètre et sépare les zones par matériau. Les cartes de sol de 1 600 × 1 600 couvrent 200 × 200 m. L’occlusion, la teinte des surfaces humides et la lumière réfléchie sont précalculées. Le ciel est une texture panoramique de 1 024 × 512. Les textures locales de calcaire, d’écorce et de feuilles du chapitre sont réutilisées. Les ombres des personnages, la lampe frontale et les effets d’eau restent actifs.

| Élément | Dimensions et contrôle |
|---|---|
| Portail et fourgon | Écartement de 8 m entre axes du cintre. Fourgon de 7,64 × 2,60 m, hauteur 3,06 m, orientation du maillage reprise dans les collisions. |
| Sous-bois et gué | 26 nouveaux troncs à section circulaire, rayons de 0,33 à 0,58 m. Les capteurs restent en amont du gué. Le treuil garde son emprise de 1,28 × 0,86 m. |
| Moulin et cascade | Emprise du moulin de 12 × 10 m. Le passage au sud et la sortie est restent ouverts. La galerie suit la voûte au-dessus du sol à 2,858 m. |
| Relais | Carter de turbine de 0,90 × 0,52 m. Le passage latéral conduit à la porte destructible puis au poste VEILLE. |
| Centre | Façade principale de 32 m. L’annexe fait 5,64 × 5,55 m, les collisions des deux vantaux suivent leur glissement. |
| Cour et sortie | Infirmerie de 7,40 × 6,60 m. Les appareils de chaque poste sont espacés de 1,50 m. Les nouveaux luminaires utilisent les appuis existants. |

## Contrôles effectués

- Les 35 paires montrent le jeu en WebGL sous Chromium, avec les mêmes points de vue, un champ vertical de 70°, le profil compact et une image de 1 080 × 608. Les premières références sont issues de `97fcf7d5`. Les changements de V72 sur les commandes et les voix ne modifient pas le décor de référence. Les vues de la vanne, des serveurs et de l’extraction ont été recadrées et reprises des deux côtés.
- Le nombre médian d’appels de rendu passe de 131 à 112 et la médiane des triangles soumis de 269 014 à 273 947. Les maxima respectifs passent de 495 à 195 appels et de 649 573 à 374 912 triangles. Ces compteurs concernent le décor seul. Ils ne mesurent ni les images par seconde ni la chauffe du téléphone.
- [Lisière](m07-sources/mobile/mobile-porte.jpg), [sous-bois](m07-sources/mobile/mobile-bois.jpg), [moulin](m07-sources/mobile/mobile-moulin.jpg) et [centre](m07-sources/mobile/mobile-centre.jpg) montrent le HUD en jeu avec GHJU. Ces vues intermédiaires utilisent les positions de débogage et le profil tactile iPhone 13 en paysage sous Chromium, à 844 × 390. Le feuillage du portail et le toit du fourgon ont ensuite été repris. Le chargement de la police Google facultative était indisponible sur le réseau de test.
- Les six essais de `tests/m07-sources.test.mjs` réussissent. GHJU et LYLU marchent jusqu’à la rivière sans téléportation dans la simulation. Les durées de défense sont de 30, 45 et 90 s. Les tirs du joueur sont remplacés par des impacts simulés à vue. Le parcours de GHJU comprend le passage facultatif, la brèche et la lettre avec alimentation simulée au socle. Le test vérifie les déclencheurs, les portes, la détection, l’esquive, les lectures et l’adaptation du SY-05. Il ne valide pas la difficulté à la manette ou au tactile.
- Six vues WebGPU ont été rendues hors écran à 320 × 180 puis relues avec contrôle des erreurs du périphérique. Le dernier passage inclut les normales de la nappe d’écume et les coordonnées de texture des embruns. Les six images ont réussi ce contrôle. Un avertissement commun sur le double chargement de Three.js reste visible. Les 17 tests ciblés sur la cascade, les Sources et la continuité avec la fonderie ont réussi après la dernière correction.

## Tests existants

Sur 304 tests exécutés, 288 réussissent. Les 16 échecs ont aussi été reproduits sur le code de départ, avec les mêmes noms et emplacements. Ils comprennent les deux anciens essais de progression de `417-m07-combat` qui butent sur la lettre derrière la porte de VEILLE et le délai des renforts. Deux autres contrôles isolent des fonctions sans leurs dépendances de sonde ou de socle. Neuf contrôles concernent les maillages, éclairages, équipements et budgets du gué, de la grotte, du poste de contrôle et de la galerie. Trois contrôles communs portent sur le prologue et l’interlude. Les tests existants ont été conservés.

## Reproduction depuis la racine du dépôt

```sh
M07_BLEND=../Sources.blend blender -b -t 2 --python-exit-code 1 -P tools/blender/sources/build.py
node --test tests/m07-sources.test.mjs
node --test --test-concurrency=2 tests/*m07*.test.mjs tests/n06-n07*.test.mjs tests/regle-niveaux.test.mjs tests/fluidite-niveaux.test.mjs
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Dans un autre terminal avec Chromium et Playwright disponibles, à partir de la même racine, utiliser les commandes suivantes.

```sh
M07_BASE=5bf4bd70 node tools/sources-capture.cjs avant
node tools/sources-capture.cjs apres
node tools/sources-touch.cjs mobile
node tools/sources-webgpu.cjs
```

## Comparatif zone par zone

| Vue | Fonction et points contrôlés | Rendus | Appels | Triangles |
|---|---|---|---:|---:|
| 01 · La lisière | Le portail des Sources porte une feuille de tilleul en cuivre. La double rangée de lanternes laisse la piste des patrouilles dans la pénombre. | [Avant](m07-sources/avant/01-lisiere.jpg) · [Après](m07-sources/apres/01-lisiere.jpg) | 233 → 125 | 335696 → 293894 |
| 02 · Le fourgon AEGIS | Une galerie suit la pente du toit. La collision a été réalignée sur l’orientation de la carrosserie Blender. | [Avant](m07-sources/avant/02-camion.jpg) · [Après](m07-sources/apres/02-camion.jpg) | 62 → 52 | 233905 → 145876 |
| 03 · Les détecteurs | Les trois capteurs d’ORDRE surveillent l’entrée du sentier. Les pieds des arbres dégagent l’accès au panneau à droite. | [Avant](m07-sources/avant/03-sentier.jpg) · [Après](m07-sources/apres/03-sentier.jpg) | 437 → 136 | 612959 → 344272 |
| 04 · Le sous-bois | Vingt-six tilleuls bordent le chemin vers l’eau. Les fourches laissent passer la caméra à l’épaule. | [Avant](m07-sources/avant/04-sousbois.jpg) · [Après](m07-sources/apres/04-sousbois.jpg) | 423 → 130 | 595121 → 357196 |
| 05 · Les notes d’Épars | Les lanternes se raréfient au tournant. Les premiers vestiges restent visibles entre les troncs. | [Avant](m07-sources/avant/05-epars.jpg) · [Après](m07-sources/apres/05-epars.jpg) | 408 → 126 | 535771 → 300250 |
| 06 · La rive ouest | Les racines et les herbes s’arrêtent avant la traversée. De l’autre côté du courant, on distingue la roue du moulin. | [Avant](m07-sources/avant/06-rive.jpg) · [Après](m07-sources/apres/06-rive.jpg) | 495 → 149 | 649573 → 273947 |
| 07 · Le gué | Le reflet de la rivière reprend le bleu du ciel. Les pierres de franchissement sont conservées. | [Avant](m07-sources/avant/07-gue.jpg) · [Après](m07-sources/apres/07-gue.jpg) | 423 → 132 | 549992 → 249007 |
| 08 · Le treuil | Le frein et les deux feux de rive encadrent la commande. Il faut tenir la position pendant 30 secondes. | [Avant](m07-sources/avant/08-treuil.jpg) · [Après](m07-sources/apres/08-treuil.jpg) | 391 → 176 | 461413 → 250050 |
| 09 · Les ruines | La charpente ouverte dépasse des murs en pierre. La roue et sa transmission d’origine restent en mouvement après ouverture de la vanne. | [Avant](m07-sources/avant/09-ruines.jpg) · [Après](m07-sources/apres/09-ruines.jpg) | 247 → 153 | 367996 → 291214 |
| 10 · Le seuil du moulin | La caméra et la tourelle surveillent l’entrée. La maçonnerie sert de couvert et les deux appareils peuvent être touchés séparément. | [Avant](m07-sources/avant/10-vanne.jpg) · [Après](m07-sources/apres/10-vanne.jpg) | 131 → 136 | 309220 → 278842 |
| 11 · La salle des blés | Sur le pignon, les poulies et la courroie prolongent la transmission. Le registre est toujours accessible sous la toiture brisée. | [Avant](m07-sources/avant/11-moulin.jpg) · [Après](m07-sources/apres/11-moulin.jpg) | 154 → 124 | 301940 → 295696 |
| 12 · Les arches | Les consoles et les câbles suivent la courbe de l’aqueduc. Une première lueur turquoise annonce la prise d’eau. | [Avant](m07-sources/avant/12-arcades.jpg) · [Après](m07-sources/apres/12-arcades.jpg) | 153 → 112 | 343849 → 320646 |
| 13 · La cascade | Les piliers du déversoir encadrent la nappe d’eau. La vapeur souligne la séparation entre le bassin et la paroi. | [Avant](m07-sources/avant/13-cascade.jpg) · [Après](m07-sources/apres/13-cascade.jpg) | 118 → 88 | 243321 → 242487 |
| 14 · La faille | La rive droite conduit à l’ouverture dans le calcaire. Le lierre retombe au-dessus du passage. | [Avant](m07-sources/avant/14-faille.jpg) · [Après](m07-sources/apres/14-faille.jpg) | 85 → 61 | 176959 → 154246 |
| 15 · Les marques de taille | Les bandes ocre se voient dans le faisceau de la lampe. Le relevé gravé dans la paroi reste accessible. | [Avant](m07-sources/avant/15-toise.jpg) · [Après](m07-sources/apres/15-toise.jpg) | 56 → 64 | 166913 → 189659 |
| 16 · Les cintres | Les étais suivent la pente de la voûte. La lumière provient de la lampe du personnage. | [Avant](m07-sources/avant/16-galerie.jpg) · [Après](m07-sources/apres/16-galerie.jpg) | 92 → 54 | 178828 → 171632 |
| 17 · Le coude du tunnel | Les conduites longent une seule paroi. Le passage reste ouvert pour les rampants et le retour du joueur. | [Avant](m07-sources/avant/17-grotte.jpg) · [Après](m07-sources/apres/17-grotte.jpg) | 77 → 43 | 145382 → 140135 |
| 18 · Le relais | La conduite se raccorde au diffuseur de la turbine à côté de la galerie. Le pupitre reste à hauteur de main. | [Avant](m07-sources/avant/18-relais.jpg) · [Après](m07-sources/apres/18-relais.jpg) | 70 → 52 | 137892 → 96812 |
| 19 · La turbine | Les pales de cuivre et le carter se découvrent à la lampe. La défense du relais dure 45 secondes. | [Avant](m07-sources/avant/19-turbine.jpg) · [Après](m07-sources/apres/19-turbine.jpg) | 46 → 44 | 115934 → 120790 |
| 20 · La galerie de VEILLE | Les traverses numérotées conduisent au poste barré. Les câbles suivent les baies au-dessus de l’allée. | [Avant](m07-sources/avant/20-veille.jpg) · [Après](m07-sources/apres/20-veille.jpg) | 34 → 36 | 127155 → 146703 |
| 21 · Le poste de contrôle | Les faisceaux de câbles interrompus descendent derrière la table. Le socle et la lettre restent accessibles par les côtés. | [Avant](m07-sources/avant/21-controle.jpg) · [Après](m07-sources/apres/21-controle.jpg) | 25 → 25 | 110401 → 118355 |
| 22 · Le Centre de la Cascade | Les brise-soleil débordent des façades et le lierre gagne les chambres. Le motif du portail accompagne le retour à l’antenne médicale. | [Avant](m07-sources/avant/22-centre.jpg) · [Après](m07-sources/apres/22-centre.jpg) | 332 → 148 | 446854 → 250895 |
| 23 · La façade ouest | La grille émaillée protège les impostes. Les fenêtres éclairées alternent avec les salles éteintes. | [Avant](m07-sources/avant/23-facade.jpg) · [Après](m07-sources/apres/23-facade.jpg) | 249 → 191 | 348818 → 322941 |
| 24 · Le journal | La marquise éclaire le seuil. Le lecteur mural permet de poursuivre l’enquête et coupe la surveillance de la façade. | [Avant](m07-sources/avant/24-journal.jpg) · [Après](m07-sources/apres/24-journal.jpg) | 197 → 182 | 240918 → 276875 |
| 25 · Le local technique | Les conduites contournent l’enseigne des serveurs, au-dessus du passage entre les bâtiments. | [Avant](m07-sources/avant/25-serveurs.jpg) · [Après](m07-sources/apres/25-serveurs.jpg) | 71 → 90 | 138202 → 277217 |
| 26 · Les baies de données | Les témoins des racks et les lignes du plafond convergent vers le pupitre. Le centre de l’allée reste libre. | [Avant](m07-sources/avant/26-baies.jpg) · [Après](m07-sources/apres/26-baies.jpg) | 124 → 80 | 255659 → 268425 |
| 27 · L’annexe d’examen | Les vantaux coulissants s’ouvrent devant le scanner. Les rails et les appliques reprennent les teintes du relais. | [Avant](m07-sources/avant/27-archives.jpg) · [Après](m07-sources/apres/27-archives.jpg) | 243 → 189 | 355751 → 307389 |
| 28 · Le dossier T | La chemise brûlée se trouve à côté du lecteur. La découverte de TRANSCENDANCE et la réaction de la sphère interviennent ici. | [Avant](m07-sources/avant/28-dossier.jpg) · [Après](m07-sources/apres/28-dossier.jpg) | 103 → 105 | 171246 → 171800 |
| 29 · Le triage | La marquise distingue les secours de la voie d’extraction. Le passage à l’ouest reste libre. | [Avant](m07-sources/avant/29-cour.jpg) · [Après](m07-sources/apres/29-cour.jpg) | 274 → 190 | 321196 → 321618 |
| 30 · L’infirmerie | Les prises de gaz, les détendeurs et les arrivées du plafond encadrent le brancard. | [Avant](m07-sources/avant/30-infirmerie.jpg) · [Après](m07-sources/apres/30-infirmerie.jpg) | 241 → 195 | 411949 → 374912 |
| 31 · La cour | Le dégagement du quai permet de changer de position face au SY-05. La troisième paire de surveillance est fixée au mur est. | [Avant](m07-sources/avant/31-triage.jpg) · [Après](m07-sources/apres/31-triage.jpg) | 143 → 132 | 346952 → 296486 |
| 32 · La liaison AEGIS | Les isolateurs et la ligne de transmission signalent le terminal. La liaison demande 90 secondes de défense. | [Avant](m07-sources/avant/32-liaison.jpg) · [Après](m07-sources/apres/32-liaison.jpg) | 93 → 99 | 269014 → 291448 |
| 33 · L’extraction | La sortie passe entre les appuis du portail sud. Les arcs en pierre offrent une ligne de fuite derrière le véhicule. | [Avant](m07-sources/avant/33-extraction.jpg) · [Après](m07-sources/apres/33-extraction.jpg) | 85 → 92 | 267454 → 290040 |
| 34 · L’aqueduc aval | Les lanternes descendent le long des piles. Elles reprennent le motif de la prise d’eau, visible depuis le lit de la rivière. | [Avant](m07-sources/avant/34-aqueduc.jpg) · [Après](m07-sources/apres/34-aqueduc.jpg) | 68 → 75 | 189282 → 213870 |
| 35 · La rivière | Le dernier virage longe la berge sous les arches. La mission s’achève dans la zone de sortie historique. | [Avant](m07-sources/avant/35-sortie.jpg) · [Après](m07-sources/apres/35-sortie.jpg) | 43 → 47 | 142958 → 162858 |
