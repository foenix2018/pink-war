# 04 · Le Protocole interdit — Station Est de JANUS

La scène jouable est `dist/niveau4.html`. Le parcours de Tony, la rencontre avec les défenses d’ORDRE et la découverte du protocole PINK suivent la [bible V4](../BIBLE_NARRATIVE_V4_GOLD_STANDARD.md). La version de départ des images est `23fec89`. La refonte a été intégrée sur `5f9564b`, avec ses nouvelles commandes de réparation et son réarmement manuel. Les vues de décor ont été relevées avant ce dernier raccord. Les essais de parcours portent sur la version intégrée.

## Dix séquences dans le moteur

Chaque ligne des quatre planches se lit de gauche à droite, avec la même position, la même cible, un champ vertical de 66°, les portes ouvertes et les ombres recalculées. Chromium WebGL, profil équilibré, images du canevas 960 × 540. Les vues sont volontairement arrêtées pour inspecter les volumes hors combat. Les captures [FPS](fps.jpg) et [troisième personne](third.jpg) viennent ensuite du lancement normal en profil performance, avec HUD, au quai.

| Vue | Intervention | Vérification |
|---|---|---|
| 01 · Quai | Trois voitures sanitaires, passerelles, chariot, guérite, façades et machines à l’horizon | Les onze malles arrêtent les tirs à hauteur de leur couvercle. Accès au poste et aux documents. |
| 02 · Sas | Deux portiques d’inspection et capteurs à l’intérieur des cloisons | Ligne de vue de la Vigie, occultation derrière la cloison et lecture du badge. |
| 03 · Cour | Refroidissement sur supports, transformateurs, ateliers en retrait et cheminées | Rampe, rondes, passage sous les conduites et dégagement de la route des deux relais. |
| 04 · Hangar | Râteliers de maintenance, aéronefs, train et surfaces de contrôle | Détection du REC-04 et retour au sol après réarmement du relais ouest. |
| 05 · Atelier | Baies ventilées, alimentation, poignées et tiroirs de calcul | Accès au document et visée vers le relais à travers les deux ouvertures du couloir. |
| 06 · Relais est | Transformateur, cadrans, départs électriques et disjoncteur | Le levier indique la montée en tension. Deux réarmements nécessaires pour ouvrir la maintenance. |
| 07 · Passage nord | Conduites calorifugées, coudes, brides et berceaux | Document accessible, traversée et visibilité vers la cour au retour. |
| 08 · Anneau | Déflecteurs, supports et échangeurs du confinement | Trois stabilisateurs, quatre états de protection du gardien. |
| 09 · Portique | Poutres, contreventements et passerelle de manutention | Rampe d’accès, combat contre BS01, retour à la chambre. |
| 10 · Archive | Siège, alimentations de secours, stockage et poste de lecture | Huitième document, journal de PINK et écran indiquant le chapitre 05. |

[01 à 05](comparatif-1.jpg) · [06 à 10](comparatif-2.jpg) · [Rame, secours, refroidissement et drone](comparatif-3.jpg) · [Liaison, pupitre, échangeur et sas](comparatif-4.jpg)

Pour parcourir la scène, activer le mode créateur dans les options, choisir le chapitre 04 puis le contrôle du niveau. Le jeu conserve ses commandes et sa caméra d’inspection.

## Sources et rendu

Les sources procédurales Blender se trouvent dans `tools/blender/janus4/`. Le plan d’origine et les assemblages architecturaux conservés sont extraits à l’échelle du jeu. Blender subdivise les grandes surfaces, calcule l’occlusion de contact et la contribution diffuse des luminaires par sommet. Les équipements et façades remplacés sont modélisés dans Blender. Les interactions, volets, sources mobiles, effets, robots, héros, armes et HUD restent gérés par le moteur partagé. Le fichier d’atelier contient les maillages et dix caméras. Les matériaux définitifs et les animations se voient dans le jeu.

Les normales et la rugosité réemploient les matériaux Poly Haven CC0 du [manifeste](../../../dist/assets/m04bis/hf/sources.json). Aucun nouvel enregistrement ou contenu musical. Le chargeur `dist/m04-blender.js` lit treize lots communs et une seule enveloppe de station compressée Meshopt. Cela représente 10 418 036 octets de GLB avec la variante mobile et 12 271 420 avec la variante haute définition, hors textures, personnages et modules existants. Trois téléchargements parallèles et trois lumières locales sur le profil réduit, six téléchargements et cinq lumières sur le profil supérieur. Les tests de visibilité préservent les ombres projetées et écartent les restrictions de caméra unique pour les vues XR.

Depuis la racine, avec Blender 4.3, gltfpack 1.3 et Node 22 ou supérieur, établir les sources modifiables et les GLB avec la commande suivante.

```sh
JANUS_SOURCE_DIR=/tmp/atelier-janus bash tools/blender/janus4/rebuild.sh
```

## Essais reproductibles

```sh
node --test --test-concurrency=2 tests/*m04*.test.mjs tests/histoire-gold-master.test.mjs
node tools/qa/janus4-route.mjs ghju node
node tools/qa/janus4-route.mjs lylu node
python3 -m http.server 4218 --bind 127.0.0.1 --directory dist
```

Dans un second terminal avec Playwright et Chromium, préciser si besoin les chemins via PLAYWRIGHT_MODULE et CHROMIUM_PATH.

```sh
base=http://127.0.0.1:4218
node tools/qa/janus4-route.mjs ghju chromium "$base" /tmp/ghju.json
node tools/qa/janus4-route.mjs lylu phone "$base" /tmp/lylu.json
node tools/qa/janus4-views.mjs "$base" /tmp/vues webgl all desktop
node tools/qa/janus4-views.mjs "$base" /tmp/mobile webgl quai,sas,cour,hangar,atelier,relais-est,maintenance,anneau,portique,archive phone
node tools/qa/janus4-views.mjs "$base" /tmp/gpu webgpu sas,archive desktop
```

Les 144 tests ciblés passent. Le checkpoint v1 enregistre maintenant les relais en attente de réarmement, sans les confondre avec les relais alimentés. Une ancienne sauvegarde reste lisible. Le contrôle du REC-04 sans DOM produit la même texture d’optique en mémoire. Les deux parcours automatiques utilisent les déplacements du moteur, les tirs, les dégâts et les interactions du jeu. Ils exécutent 18 622 pas de simulation à 30 Hz, 73 points de passage, 17 interactions dont les deux confirmations de réarmement, 46 machines neutralisées et 8 documents lus. Les [résultats GHJU](ghju-chromium.json) et [LYLU](lylu-phone.json) incluent les vérifications des invites du HUD, de la caméra, du drone et de la barre du gardien.

Pour le parcours Chromium, le banc saute la préparation des shaders et le chargement du modèle troisième personne puis suspend le rendu continu après la première image. Il contrôle la simulation, les collisions et le HUD. Le lancement ordinaire contrôle en parallèle les deux caméras avec le modèle chargé. Les contrôles WebGPU du [sas](sas-webgpu.jpg) et de [l’archive](archive-webgpu.jpg) sont des rendus de scène sur adaptateur logiciel. Aucun de ces essais ne reproduit une session complète sur appareil physique.

## Coût et limites

Le [relevé par vue](profil-mobile.csv) donne les compteurs WebGL, avec mise à jour des ombres, sur dix positions et un navigateur tactile émulé. Les durées de lecture des images sur SwiftShader ne permettent pas d’en déduire une fréquence iPhone.

| Moyenne par vue | Origine | Refonte avant filtrage | Refonte optimisée |
|---|---:|---:|---:|
| Appels de rendu | 187,1 | 253,7 | 204,5 |
| Triangles soumis | 238 520 | 371 757 | 307 822 |

La refonte reste plus coûteuse que l’original. Le portique atteint 303 appels et la maintenance 461 007 triangles. Le tas JavaScript observé varie de 143 à 185 Mio, hors mémoire graphique. Il reste à mesurer les FPS, la chauffe et la tenue en combat sur Safari iPhone 14 Pro, Mac M2 et Quest. Les polices Google distantes sont bloquées par le réseau de test et trois.js signale plusieurs instances. Aucune exception JavaScript observée pendant les parcours.

En complément, 12 des 16 contrôles de `campaign-space-architecture` et `regle-niveaux` passent. Les quatre échecs existent déjà sur le jeu avant refonte et concernent la zone s16-arena-0 et le préquel m00. Aucun changement de ces niveaux ni de la validation de campagne.
