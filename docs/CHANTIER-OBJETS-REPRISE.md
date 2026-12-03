# PINK WARS — Journal de reprise du chantier objets AAA

Dernier état vérifié : 1 décembre 2026.
Dépôt : foenix2018/pink-war.
Production officielle : https://pink-war.vercel.app
Branche de production : main ; dernier HEAD vérifié : 28765b7d2dfbab1d18bab07488cc45e97d6b981e (évolutions indépendantes du refuge AEGIS ; ne pas écraser).
Branche de travail active : work/m01-object-pass-20261201.
Dernier commit de modélisation : e67857fb16a5a5d399700559f15b6533788261b2.

## Règles de travail à conserver
- Travailler dans le jeu réel, niveau par niveau, objet par objet. Préserver le lore, les objectifs, les interactions, le HUD FPS/TPS, les sauvegardes et les travaux précédents.
- Aucun proxy cubique générique en guise d'objet fini ; géométrie fonctionnelle reconnaissable, matériaux PBR, échelle plausible, usure cohérente, vrais néons et activateurs physiques.
- S'inspirer des fonds d'écran officiels de chaque niveau. Pas d'espaces vides injustifiés. Collisions cohérentes avec les formes, portes et couloirs praticables. Optimiser pour iPhone 14 Pro et WebGPU ; ne pas déclarer une validation non effectuée.
- Enregistrer immédiatement chaque modification achevée par un commit GitHub, même si les captures ne sont pas encore prêtes. Ne jamais écraser les travaux concurrents ; vérifier le HEAD et utiliser des mises à jour non forcées.
- Extraire et présenter dans la conversation les vraies captures avant/après de chaque série, mêmes caméras, qualité et éclairage ; aucune image générée en remplacement. Vérifier les PNG et le manifeste ; télécharger l'artefact GitHub Actions avant de déclarer les captures obtenues. Demander validation visuelle avant la mise en production.
- Déployer sur l'adresse officielle après cinq lots de modélisation validés (sauf demande explicite contraire). Vérifier le statut Vercel et distinguer compilation, déploiement et test effectif sur appareil.
- Actualiser ce journal après chaque lot et chaque changement de statut significatif, avec SHA, liens de captures, défauts résiduels et prochaine tâche. Lire ce fichier avant toute reprise dans une nouvelle conversation.

## État exact — M01 « Le dernier signal »
Passe objets : 5/5 lots créés et enregistrés ; validation et contrôles résiduels encore nécessaires.
- Lot 1 : cuve gazole, groupe électrogène, cuve journalière, armoire électrique. Commit art ce6b3b2cf6c410d53501e7cb3d77697901382ebb ; correctif capture 4e2d18cce41db8c16c9c5a3fdaf8067d1c78167b. 8 captures extraites, run https://github.com/foenix2018/pink-war/actions/runs/46629054150 ; artefact 15479546502. Éclairage sombre, groupe électrogène et cuve journalière à revoir.
- Lot 2 : établi, chauffage, baies serveurs, rayonnages, herbiers. Commit 16df45525f61fb1901a4b6f73326a724d180f80d. 10 captures extraites, run https://github.com/foenix2018/pink-war/actions/runs/46631174773 ; artefact 15479314962. Établi sombre, chauffage à détailler. Utilisateur a demandé de poursuivre, sans certification AAA.
- Lot 3 : ARI, tuyaux, vestiaires, CTA, radio, table cartographique. Commit da741da87dddbba40250c36c29afaa68648729b2. 12 captures extraites ; run https://github.com/foenix2018/pink-war/actions/runs/46647942714 terminé avec succès, artefact 15489486651 (ZIP original, manifeste et 12 PNG 1280×720). Comparatifs présentés au joueur. Contrôle visuel : CTA et table cartographique améliorés, vestiaires mieux détaillés ; ARI encore trop sombres, radio à vérifier car deux boîtiers visibles, tuyaux à contrôler pour le support réel et les raccords. Trois entrées du manifeste rapportent seulement 1 appel / 2 triangles (ARI avant/après et tuyaux après), bien que les images montrent les scènes ; métriques à fiabiliser. Utilisateur a demandé de poursuivre et a précisé la livrée du lot 4 ; aucune certification AAA.
- Lot 4 : CCRM original RLH rouge oxydé, ambulance CMIA camouflage vert olive/forêt/kaki vieilli, tour d’exercice, jardinières, bacs de serre, bassin. Commit ffe3398272b03ecec96fdec815b5ef4275b88561 ; captures appariées : https://github.com/foenix2018/pink-war/actions/runs/46654290879 ; 12 PNG récupérés (1280×720), artefact 15490404761, présentés au joueur. Camouflage vert visible, corrosion CCRM perceptible mais à accentuer ; tour et serre sombres. Deux mesures CCRM (avant/après) indiquent 1 appel/2 triangles, compteur de post-traitement non représentatif du rendu visible. Livrée limitée à M01 à ce stade, marquages/vitrages préservés, volumes existants conservés. Voiture civile reportée au lot 5. Tests de syntaxe, couverture de corrosion et positions des caméras réalisés ; rendu, collisions et performances non validés.
- Lot 5 : signalement joueur « le ventilateur sur le niveau 1 est à l’envers ». Ventilateur axial du groupe électrogène reconstruit (grille vers couloir +X, moteur à l’arrière, 7 pales inclinées, rotation inversée, panneau évidé), ventilateurs de toiture du mode visite historique orientés vers le dessous. Voiture civile avec passages de roues découpés, bancs à lattes, vitrine vitrée. Commit e67857fb16a5a5d399700559f15b6533788261b2 ; 8 captures demandées : https://github.com/foenix2018/pink-war/actions/runs/46655060948. Position caméras vérifiée, syntaxe JS vérifiée ; identification exacte du ventilateur signalé et vérification visuelle encore nécessaires. Ventilateurs éventuellement inclus dans le maillage Blender non vérifiés. Lot 4 état : terminé avec succès, artefact 15490404761 ; images présentées, appréciation joueur attendue.
- Aucun des lots objets M01 n'a été publié sur main/Vercel. Collisions existantes conservées ; précision des collisions, performances sur iPhone et conformité visuelle complète non vérifiées.

## Reprise
1. Vérifier HEAD de la branche de travail et de main. Lire les éventuels commits plus récents et ce journal.
2. Lot 3 : ZIP et comparatifs récupérés, présentés au joueur. Attendre son appréciation visuelle ; conserver les défauts relevés pour correction. Artefact 15489486651 ; run 46647942714.
3. Lot 4 : ZIP récupéré, six paires présentées ; contrôler la corrosion du CCRM avec le joueur. Conserver les livrées rouillées/camouflage demandées. Corriger les défauts avant publication.
4. Lot 5 créé : récupérer les comparatifs du lot 5, inspecter spécialement le ventilateur et les livrées. Corriger défauts résiduels, audit couverture/collisions/performances. Avant publication, intégrer les deux commits indépendants du refuge AEGIS présents sur main, sans force ni écrasement, et vérifier les tests. Après validation, déployer sur Vercel et vérifier.
5. Poursuivre la passe objets des niveaux 2 à 20, avec le même protocole. Les passes matériaux/audio antérieures ne constituent pas une certification AAA.

## Outils et fichiers
- dist/m01-extension-art.js : objets de la station AEGIS 07 et des archives.
- dist/station-equipment-detail.js : ARI et tuyaux.
- dist/m01-extension-layout.js : positions et volumes de collision.
- tools/m01-object-captures.mjs : captures réelles via CDP Page.captureScreenshot ; conserver la procédure validée.
- .github/workflows/m01-object-captures.yml : comparaison entre deux commits ; mettre à jour le SHA de référence, vues et nom de l'artefact pour chaque lot.
- docs/m01-object-pass*.md : détails des lots et limites.

## Contrôle pré-intégration
Comparaison au HEAD main 28765b7d2dfbab1d18bab07488cc45e97d6b981e : 10 commits de travail, 2 commits main indépendants ; listes de fichiers modifiés disjointes. Tests de régression ajoutés pour le rotor et les livrées, ancienne assertion de révision équipement V2 actualisée à V3 sans assouplir les budgets géométriques. Le lot 4 est terminé ; lot 5 46655060948 toujours en cours au dernier contrôle. Aucune fusion ni publication avant examen des captures.

PR brouillon #67 : https://github.com/foenix2018/pink-war/pull/67 ; GitHub indique mergeable=true et état clean au dernier contrôle, pas de fusion. Commit de tests 83e5ecf475a0dced42d15ed138bf5782d866926d. Le premier HEAD [skip ci] n'a pas lancé les checks PR ; ce commit journal sans skip déclenche la suite PR, sans relancer l'extraction. Les valeurs de contrôle des pixels ont été vérifiées séparément ; aucun résultat complet de tests encore reçu.

## Correctif de finition CCRM
Corrosion renforcée après examen des captures du lot 4 : seuil abaissé de .53 à .485, palette d'oxydation plus contrastée ; couverture de texture de 34,47 % à 45.05 % sur la génération de test 128×128. Camouflage ambulance conservé. Nouvelle validation visuelle nécessaire. Le contrôle d'architecture du PR 67 a bloqué sur la revue globale non effectuée (niveaux 1–20 et planque, zones 14/pink, 16/access, 20/sector-7). Ne pas modifier artificiellement les statuts de validation. Les tests unitaires et les captures lot 5 étaient encore en cours.

## Régression ciblée avant livraison
Suite générale PR67 run 46656045068 : échec (notamment armures, sprint, projectiles, stand, chemins de déplacement). Attribution à la refonte M01 non établie. Nouvelle CI ciblée comparant les mêmes tests d'extension, accessoires, matériaux et mobilier au HEAD main 28765b7 et à la branche active ; test additionnel rotor/livrées sur la branche candidate. Aucun assouplissement des assertions ni du verrou d'architecture. Captures lot 5 run 46655060948 et finition CCRM run 46656526858 encore en cours au dernier contrôle. Reprendre par récupération des trois résultats (deux ZIP captures et rapport de comparaison tests), corriger les régressions propres à M01 avant fusion.

## Captures lot 5 reçues
Run 46655060948 terminé succès ; artefact 15492229594, huit PNG 1280×720 inspectés. Présentés au joueur. Ventilateur : grille devant les pales visible, sens de rotation non vérifiable sur image fixe. Voiture : arches améliorées, vitrages/carrosserie encore trop sommaires. Banc : détail visible mais sombre ; vitrine : structure vitrée nettement améliorée. Les mesures 1 appel/2 triangles de certains PNG restent non représentatives du rendu visible. CI comparative ciblée : https://github.com/foenix2018/pink-war/actions/runs/46656833662, statut in_progress / non terminé. Finition corrosion CCRM : run 46656526858, statut in_progress / non terminé. Attendre appréciation des comparatifs ; corriger défauts résiduels, ne pas fusionner avant contrôles.

## 2 décembre 2026 — M08 « Les ordres de JANUS », entrée de service

Base inspectée : main `b13c639`. Les fichiers publics `index.html`, `foret.js`, `game.js`, `planque.js` et `aegis-refuge-art.js` étaient identiques octet pour octet à ceux de cette révision. Cette comparaison ne certifie pas l’association de l’alias dans l’administration Vercel.

Lot candidat `work/m08-entree-janus-20261202` : la clôture ouest de l’entrée de service se compose désormais d’un grillage galvanisé à mailles resserrées, de trois lisses, de colliers, de têtes de poteau et de socles. La densité du grillage est calculée en mètres via les UV, indépendamment de la longueur d’un tronçon. Pas de nouveau matériau par poteau, pas de modification des colliders, du trajet de mission, des interactions ni du HUD.

Validation : 40 tests ciblés M08, acoustique et collisions passent. Captures Chromium WebGL de la vraie mission : GHJU, FPS, qualité basse, 1140 × 705, point (-39, 86), orientation π/2, lampe allumée, aucune erreur JavaScript. Compteurs de scène au même cadrage : 160 appels avant et après, +718 triangles. Suite générale sur le dépôt de départ : 1 628 réussites, 73 échecs préexistants. Pas de test sur iPhone/Quest physiques ni de mise en production de ce lot.

Prochain lot M08 : quai de livraison, cohérence des postes de contrôle et des accès, puis validation sur profil mobile.

### M08 — Quai de livraison

Base : `26deb3e`. Guérite de contrôle avec soubassement, ossature, vitrage, guichet, interphone et porte de service. Sept axes de chargement structurés avec rideaux à lames, portiques, butoirs et luminaires. Les sources lumineuses restent dans le pool existant. Les positions des interactions de badge et du manifeste, ainsi que tous les colliders, sont conservés.

Deux comparatifs réels WebGL bas, GHJU/FPS, 1140 × 705 : guérite (18, 54) et chargement (31, 83), sans erreur JavaScript. Appels de rendu capturés : 221 → 234 à la guérite, 112 → 126 au quai. Ne pas extrapoler ces chiffres à un iPhone ou à Quest. Aucun déploiement de ce lot en production.

### M08 — Ateliers JANUS

Base : `5a2ac40` (quai). Les deux convoyeurs ont des longerons, pieds ancrés, traverses, blocs moteurs, arrêts de ligne, butées et marquages affleurants côté maintenance. Les panneaux A/B désignent des machines physiques et ne remplacent pas une interaction. Les volumes, les objectifs, les passages et les armes n’ont pas été modifiés.

Captures appariées dans le moteur WebGL de la mission (GHJU/FPS, qualité basse, 1140 × 705), aucune erreur JavaScript. Les 40 tests M08, acoustique et collisions passent. Aucune mesure sur matériel physique ni mise en production. Prochain secteur : centre d’interconnexion.

### M08 — Centre d’interconnexion

Base : `6666bfe` (ateliers). Huit baies autour du noyau : faces de service tournées vers les allées, châssis, modules, connecteurs, voyants, écrans et passages de câbles affleurants. La largeur et la profondeur après rotation restent dans les enveloppes d’origine ; le noyau, les interactions et les passages sont inchangés.

Deux angles capturés dans la mission, GHJU/FPS, WebGL bas, 1140 × 705 : baie est (38, 3,8) et baie nord (13,5, -17). Les 40 tests M08, acoustique et collisions passent. Aucune mise en production ni validation sur un iPhone ou un Quest physique.

Suite : salle de surveillance, puis archives HELIX. Continuer par lots et livrer les comparatifs dès qu’ils sont vérifiés dans le moteur.

### M08 — Salle de surveillance JANUS

Base : `f781235`. Deux rangées de consoles et bureau du chef de salle rééquipés : châssis ouverts, écrans individuels sur supports, claviers, caissons ventilés. Les faces de travail donnent sur les allées. L’interrupteur de surveillance et son état, les colliders et les accès ne changent pas.

Vérification : salle chargée dans la mission WebGL en qualité basse, angle des rangées depuis (-76, -21), GHJU FPS. Les 40 tests M08, acoustique et collisions passent. Aucune mise en production.

### M08 — Archives HELIX

Baies Blender conservées. En-têtes et plaques numérotées A01–A06, B01–B06, repères affleurants en pied de rangée. Aucun accès, collider, serveur ou objectif déplacé. Comparatif WebGL bas, GHJU/FPS, 1140 × 705, caméra (-78, -59) sans erreur JavaScript.

### M08 — Chambre de supervision

Conservation du modèle Blender. Les écrans de la console centrale ont un cadre, un pied, une façade ventilée et un repère de poste d’observation. Aucun changement de scénario, de collision ou d’interaction. Comparatif WebGL bas, GHJU/FPS, 960 × 594, caméra (55, -64) sans erreur JavaScript.

### M08 — Antenne AEGIS et ascenseur de service

Panneaux et identification ajoutés au socle de l’antenne Blender. Gaine d’ascenseur habillée de panneaux acier et signalétique d’exfiltration fixée au-dessus de la porte, sans déplacement des commandes, de l’ouverture ni des colliders. Comparatif WebGL bas, GHJU/FPS, 960 × 594, prises (94, -79, hauteur 6 m) et (88, -7, sol) sans erreur JavaScript.

Bilan de cette passe M08 : les quatre lots (surveillance, archives, supervision, sortie) ont des captures prises dans le vrai moteur. Les 40 tests M08, acoustique et collisions passent ; ils comprennent la mission jusqu’à l’exfiltration. Aucun test sur appareils physiques, aucune certification complète du chapitre et aucune modification en production.

## 2 décembre 2026 — M09 « Les Jardins suspendus »

Branche `work/m09-jardins-suspendus-20261202` depuis `acd09cd`, avec les lots M08 conservés. Aucun déploiement en production.

### Sas ORDRE et borne AEGIS
Les jambages Blender accueillent deux coffrets de service ventilés. Leur voyant suit l’état de la porte et les fixations restent hors du débattement des vantaux. Le cristal flottant et son halo de point de contrôle deviennent une borne métallique à double face sur M09 ; la position, les couleurs des héros, les sauvegardes et les autres niveaux restent inchangés. Comparatif face au sas à (-105, 124, 10), GHJU FPS, WebGL bas, 1140 × 705, aucune erreur JavaScript. Les tests ajoutés vérifient la borne et le comportement par défaut des autres chapitres.

### Serres de recherche et pavillon
Cinq postes hydroponiques Blender munis de rails de protection et d’un bac de service, géométrie instanciée par matériau. Conduites, collisions et progression inchangées. Comparatif dans la serre de recherche à (-81,4, 70, 14), GHJU FPS, WebGL bas, 960 × 594, sans erreur JavaScript. 19 tests ciblés réussis, notamment l’ouverture du sas, les objectifs, les passages et la persistance des sauvegardes. Prochains secteurs : la passerelle et les terrasses de réunion.

### Passerelle centrale
Des feux bas sont fixés sur les poteaux de garde-corps préexistants, alignés sur les stations de la géométrie Blender de trois liaisons. Enveloppes des garde-corps, largeur libre et marches inchangées. Comparatif WebGL qualité basse, GHJU/FPS, 960 × 594, depuis (-2,2, 7, hauteur 29,56 m), sans erreur JavaScript.

### Terrasse de réunion
La bordure de l’estrade Blender comporte des panneaux et des inserts lumineux fixés. Les trois anneaux magenta décoratifs au sol sont retirés dans les deux réglages de détail, sans modifier la conduite lumineuse linéaire ni les terminaux. L’événement GHJU/LYLU et les collisions ne changent pas. Comparatif WebGL bas, GHJU/FPS, depuis (0, -9, hauteur 34 m). Le test vérifie la suppression des 4 800 triangles visés dans les deux exports.

### Extraction AEGIS
Les 24 feux de bordure Blender ont des socles, carters et protections. L’anneau magenta intérieur est supprimé dans les deux réglages, soit exactement 2 000 triangles par export. Les deux marquages périphériques aéronautiques et la zone de pose restent inchangés. Comparatif WebGL bas, GHJU/FPS, depuis (104, 98,5, hauteur 22 m), sans erreur JavaScript. Les 20 tests ciblés passent jusqu’à l’extraction. Cette passe ne constitue ni une validation sur matériel physique ni une mise en production.

## 2 décembre 2026 — M10 « La Couronne HELIX »

Branche `work/m10-couronne-helix-20261202` depuis `e2fc067` ; les lots M08 et M09 sont conservés. Aucun déploiement en production.

### Accès HELIX
Les piliers des lecteurs existants ont des faces mécaniques, évents et voyants reliés à l’état du sas. Le portique et son débattement restent inchangés. M10 adopte aussi la borne physique de M09 à la place du cristal et de son halo. La sauvegarde reste au même emplacement et aucune interaction ni collision ne change. Comparatif WebGL bas, GHJU/FPS, depuis (0, 80) et (0, 67), sans erreur JavaScript.

### Archives HELIX
Les cinq baies Blender gardent leurs faces, vitrages et modules. Ajout de trappes basses, rails de poignée, voyants montés et plaques numérotées. Aucun obstacle ni interaction déplacés. Comparatif WebGL bas, GHJU/FPS, depuis (21,5, -70, hauteur 12 m), sans erreur JavaScript.

### Interface de pause
Le menu M10 reprend désormais le titre « 10 · La Couronne HELIX » au lieu de celui du chapitre 3. Ouverture du menu et reprise contrôlées dans le jeu sur les deux versions ; captures appariées.

### Liaison et quai AEGIS
Balises en boîtiers métalliques sur les poteaux de garde-corps préexistants, orientées vers le parcours des deux côtés. Les rubans lumineux Blender, la limite de collision et la navette sont conservés. Comparatifs WebGL bas, GHJU/FPS, depuis (39, -54, 12) et (53, -75, 12), sans erreur JavaScript.

Bilan : 18 tests ciblés couvrent le parcours M10, l’orientation du HUD, le sas, les collisions, les sauvegardes et l’acoustique. Aucun test sur appareils physiques et aucune mise en production.

### Revue complète requise avant la fin de M10
Consigne d’Antony : un niveau à fond avant de passer au suivant ; WebGPU en priorité, Blender pour les modèles complexes ; signalement distinct uniquement à la fin du niveau. Les quatre avant/après M10 sont des lots, pas une certification du chapitre. Faire la revue des huit étapes : accès, esplanade, sécurité, laboratoires, Kessler, archives, confinement et quai AEGIS. Compléter l’examen visuel, la jouabilité, les collisions, la sauvegarde, l’acoustique et les contrôles de rendu ; consigner les limites sur appareils physiques. Ne pas avancer en M11 avant cette revue.

### Contrôle clavier M10
Espace ne déclenche plus de tir. Avant/après dans le jeu au même point de l’héliport : 23 munitions après un saut avant le correctif, 24 après. En tenue 1, saut simple ; avec la tenue 2 activée pour le banc d’essai, double saut fonctionnel sans consommation de munitions. Le clic de tir et les règles de déverrouillage d’armure sont conservés.

### Terminaux intégrés et revue des huit secteurs
Le poste de sécurité utilise la console d’accueil existante. Aux laboratoires, aux archives, au confinement et à l’extraction, le voyant d’objectif est intégré au terminal du décor. Retrait des bornes d’objectif redondantes à ces cinq endroits, sans déplacer les volumes de collision ni les zones d’interaction. Le test M10 atteint chaque console par son côté de service et valide la progression.

Revue visuelle du rendu WebGPU natif (adaptateur logiciel de Chromium) : héliport et accès, esplanade, sécurité, laboratoires, liaison Kessler, archives, confinement, quai d’extraction. Le balisage circulaire conservé sur le quai est un marquage de l’aire de pose, pas un déclencheur d’objectif. Les captures WebGL avant/après sont prises en jeu au poste de sécurité et aux archives avec les mêmes caméras.

Tests : 19 réussis sur les suites M10, géométrie/bornes M09 et audio d’ambiance. Parcours des huit objectifs contrôlé avec les outils de test du jeu sur navigateur de bureau WebGPU et WebGL, et sur profil tactile émulé WebGL. Saut clavier et tactile contrôlés, sans décompte de munitions. Cette revue logicielle ne mesure pas les performances sur appareils physiques. Safari iPhone et Quest/WebXR ne sont pas certifiés ; aucune publication en production.

Dernière vérification dans le jeu WebGL avec les terminaux intégrés : vue FPS → troisième personne → FPS au clavier ; rechargement du niveau après la liaison Kessler et reprise aux archives ; progression de l’accès jusqu’à l’extraction, sans erreur JavaScript.
