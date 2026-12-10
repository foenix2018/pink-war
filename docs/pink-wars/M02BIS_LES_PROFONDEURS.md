# Les Profondeurs — édition 2 bis

Comparatif jouable à l'adresse `niveau2bis.html`, distinct de `level2-test.html` et de la campagne stable. Sauvegardes séparées de la campagne et du 1 bis, avec un emplacement pour GHJU et un pour LYLU.

## 01 · Arrivée aux Bas-Niveaux

- Monte-charge physique, sortie à pied et couloir de service jusqu'au dispensaire, aux coordonnées de `m02-extension-layout.js`. Vantaux mobiles avec collision bloquée jusqu'à ouverture complète. Pas de cercle d'objectif ni de nouveau véhicule.
- Modèles Blender : guidages de la cage, caillebotis affleurants, réseaux suspendus avec ancrages, six lits sur roulettes, potences, rideaux, poste de lavage, armoires et rack de bouteilles. Le bureau porte le registre d'Inès. Les principaux axes de marche restent libres.
- Textes tirés de `m02-extension-story.js` pour les deux personnages. Le registre valide l'étape du dispensaire ; le sas du local radio peut alors s'ouvrir.
- Un GLB meshopt de 445 820 octets. Matières texturées partagées et éclairage local borné sans passes dynamiques d'ombres. Rendu WebGPU selon le profil, chemin compatible WebGL.
- Régénération : `blender -b -t 4 --python-exit-code 1 -P art/m02bis/build_arrival.py -- /tmp/build` ; `gltfpack -i /tmp/build/arrivee-bas-niveaux.glb -o dist/assets/m02bis/arrivee-bas-niveaux.glb -cc -kn -km -ke -kv -vtf -vp 15 -vn 7 -si 0.96 -se 0.0005 -slb`.
- Tests : `node --test tests/m02bis-arrival.test.mjs` (parcours, rayons de sol, sas animé et coordonnées canoniques).

## 02 · Local radio

- Le sas se lève une fois le GLB chargé, sur le couloir canonique x=34, z=90. Au sol, aucun saut ni changement de scène. À la reprise, une ressource indisponible ne fait pas écraser le point de sauvegarde.
- Banc à quatre batteries au point de connexion canonique (31 ; 87,4). Fiche mobile et câblage apparent, établir l'alimentation permet ensuite d'allumer le poste. La radio est alignée sur (32 ; 82,4) et restitue la transmission d’Inès et la mémoire des derniers messages (147.3). Éclairage des écrans lié à l'état de la radio.
- Modèles Blender : récepteurs à molettes, housses de câble, microphone, table renforcée, casiers, éclairage, volets de ventilation et panneaux acoustiques. Pas de nouveau véhicule. GLB chargé à la demande : 230 944 octets.
- Régénération avec `art/m02bis/build_radio.py`, mêmes options Blender et gltfpack que pour l'arrivée. Tests rayons de sol au seuil et porte cinématique, accès au raccordement puis à la radio ; les clés de reprise du 2 bis restent inchangées.
- Prochaine passe : marché couvert, commande mécanique de la grille, puis combat et poste de soins avant la rue. Pas de branchement campagne avant vérification et nouvelle consigne.

## 03 · Marché couvert et seuil de l’enclave

- Retour au bout du couloir après la transmission d’Inès. Porte au x=12 levée après chargement de la halle. L’entrée reste bloquante si l’asset ne peut pas être chargé. Le marché conserve les coordonnées de l’enclave et le départ du passage extérieur.
- Halle Blender à portiques métalliques, verrière en feuillure, neuf stands à bâches et mobilier, étagères de rations, rigoles, caisses de récupération servant de couvert et grille mécanique. Pas de nouveau véhicule. Passage central et contournements conservés ; la rue débute physiquement au seuil, mais n’est pas encore raccordée.
- À l’entrée, les trois éclaireurs de l’enclave sont déclenchés par le moteur de mission canonique. Le tir emploie les armes et les projectiles du jeu, et les ennemis sont construits avec ses modèles. Après le combat, la vraie manivelle lance 25 s de défense : renforts canoniques, compteur décroissant et grille qui se lève. Les commandes de test sont distinctes du jeu normal. Clavier/Space ou clic pour le tir, bouton tactile, E/action pour interagir.
- Sauvegardes séparées de la campagne : reprise du marché, retour au combat si KO, seuil ouvert après la défense. Une interruption pendant la défense ramène au début de la manœuvre. Le jeu stable et sa clé de sauvegarde sont inchangés.
- Régénération avec `art/m02bis/build_market.py` et `build_arrival.py`. Entrée et sol contrôlés par rayons sur GLB ; tests de navigateur avec GHJU et LYLU, tirs et arrivée des renforts vérifiés. Pour couvrir le chemin complet de façon déterministe, les tests accélèrent ensuite le chronomètre et terminent la première vague après le test de tir ; aucune conclusion de difficulté sur appareil physique.
- Prochaine passe : seuil de rue, poste de soins d’Inès et progression canonique dans la rue, puis tour et quai. Ne pas brancher la campagne.

## 04 · Rue, poste de soins et terminal de la galerie

- Suite à pied depuis la grille (x=0, z=79,18) sur une dalle continue. Les façades de rue sont découpées en tronçons de rendu : balcons portés, fenêtres en feuillure, conduites, commerces fermés et éclairages de proximité. Trottoirs en dalle, asphalte humide, reflets au sol par atlas léger. Aucun véhicule supplémentaire.
- Poste de soins aménagé sous un auvent maçonné avec brancards et matériel. On identifie le poste au comptoir, aux coordonnées existantes (x=0, z=53). Le contrôleur `createM02Street` déclenche alors la patrouille d’origine, les cinq points d’arrivée correspondent à la campagne, et le terminal physique à x=−8, z=14 reste verrouillé tant qu’il reste des ennemis.
- Le terminal mène à l’objectif canonique du pont des passerelles. Cette passe s’arrête après la saisie des archives, avant les escaliers à +12 m. Le sol, la géographie et le jeu stable ne sont pas remplacés.
- Reprise indépendante par héros au poste, dans la rue et après la patrouille ; un chargement raté ne détruit pas la sauvegarde. Pose de l’environnement par Blender, `art/m02bis/build_street.py`, puis compression meshopt comme pour les sections précédentes.
- Contrôles : coordonnées et collisions dans le maillage, tir et verrouillage du terminal dans Chromium, reprise des deux héros. Après contrôle d’un tir réel, l’élimination de la patrouille est accélérée dans le test automatique pour parcourir les états de bout en bout ; pas de test physique ni de validation de difficulté.

## 05 · Passerelles à +12 m et sas du Transit

- Depuis la rue, escalier est de 60 marches et deux paliers, tablier métallique à +12 m, puis escalier ouest. Garde-corps, limons d'acier, platines, treillis ancré, sources lumineuses localisées et matières différenciées. Chaussée prolongée jusqu'au sas, sans changement de scène ni saut.
- Le passage bas sous le pont reste praticable et ne déclenche pas l'objectif en hauteur. Au terminal canonique (0 ; −18), la commande du pont déverrouille le panneau du sas de transit. À la descente, le pupitre (−5 ; −57) déclenche l'ouverture mécanique du vantail ; le vestibule est praticable après le mouvement du vantail. Cette passe n'inclut ni l'intérieur de la tour ni le quai.
- Les sauvegardes 2 bis conservent le niveau de la marche/passerelle. Si le GLB manque, le passage ne s'ouvre pas et une reprise située derrière le seuil ou en hauteur retourne temporairement en lieu sûr, sans écraser sa sauvegarde. Aucun changement de route ou de sauvegarde dans la version campagne.
- Modèles : `art/m02bis/build_transit.py` et fermeture provisoire séparée dans `build_street.py`. Export Blender puis mêmes options gltfpack ; ajout de 493 672 octets chargé après le terminal HELIX, sans nouvelles cartes de textures.
- Vérification par tests Node et Chromium : parcours bas/haut, ouverture physique, reprise sur le tablier et dans le vestibule, repli après échec de chargement, clavier et tactile simulé selon le héros. Ni FPS sur appareil physique ni validation de tout le niveau.

## 06 · Tour du Transit et poste de contrôle

- Le sas extérieur déjà jouable débouche sur le vrai parvis. Façade à retraits, nervures porteuses, châssis de fenêtres en feuillure et deux vantaux depuis le parvis. Le passage est traversable à pied après l'ouverture physique.
- Hall du Directoire : scanners profilés, îlots pare-éclats, éclairage froid et alerte latérale, bureau de contrôle avec son badge amovible. Entrée et objectifs aux cotes canoniques. Pas de nouveau véhicule.
- Le contrôleur canonique `createM02Extension` réinstalle les quatre unités du poste au checkpoint si le combat n'a pas été gagné. Après victoire, prendre le badge fait disparaître l'objet physique et conserve l'étape. Le coffre ouest et le quai ne font pas encore partie de ce lot.
- Modèles Blender via `art/m02bis/build_tower.py`, export GLB et compression meshopt : 277 572 octets, plus 720 octets pour le raccord du sas. Aucune nouvelle texture. Défaillance du GLB : le vestibule garde sa fermeture de chantier, sans écraser un checkpoint plus loin.
- 17 tests Node, parcours GHJU clavier et LYLU tactile émulé dans Chromium. Tir et refus du badge avant victoire vérifiés ; la fin du combat est forcée par le test pour contrôler le badge et la reprise de façon déterministe. Aucun test de performance physique ni bascule de campagne.

## 07 · Coffre de données du Directoire

- Le badge de la tour ouvre le vrai verrou du coffre ouest, au lecteur (−12,4 ; −86,6). Vantail coulissant vertical et contrôle de passage raccordés à l'ouverture. Salle serveur avec quinze baies réparties sur trois rangées, tiroirs et voyants incrustés, gaines ancrées, refroidissement et dégagements de circulation.
- Au coffre, trois unités du groupe canonique. Le poste du module à (−18,6 ; −86,4) présente le manifeste existant après neutralisation. Reprise distincte des deux héros avant et après lecture et repli en cas d'échec de chargement.
- L'accès au quai reste fermé pour cette passe. Le manifeste prépare l'étape canonique `x-quai` dans le moteur, mais les renforts du quai ne sont pas maintenus dans une zone non chargée. La prochaine passe devra les déployer à l'ouverture du quai ou restaurer le checkpoint canonique `x-quai` avec le groupe `renfort` par défaut, sans rejouer le coffre.
- Régénération avec `art/m02bis/build_vault.py` et les mêmes options Blender et gltfpack, 847 552 octets au premier chargement, matériaux partagés. Vingt tests Node couvrent les cotes, seuils et états du nouveau chemin ; la campagne reste intacte.

## 08 · Quai, verrouillage et choix d'extraction

- Le flanc est du hall s'ouvre sur le quai chargé : dalle continue, portiques, ponts roulants avec voies et palans, fret arrimé, conteneur de détenus, caniveaux et pupitre réel (43 ; −84,6). Le GLB de 268 496 octets réutilise les matériaux chargés. Aucun véhicule modélisé ou importé dans ce lot.
- Trois renforts canoniques sur le quai, suivis du verrouillage de 50 s et de ses trois séquences d'alerte (3, 20, 34 s, délai canonique de matérialisation inclus). Le chrono LCD suit la simulation et ne demande pas de rester près du pupitre. Il faut neutraliser les derniers renforts avant le choix.
- Les répliques canoniques de la fin et le choix d'extraction sont dans le dialogue de fin. Les deux variantes du compte rendu de Mara Voss sont reprises sans écrire dans l'état de la campagne ou du refuge. Le lien du chapitre 3 conserve le héros et les réglages d'affichage ; pendant l'aperçu, le choix reste volontairement isolé. Faire transiter ce choix vers le chapitre 3 fait partie du raccord campagne, pas de l'aperçu.
- Reprise : sauvegarde 2 bis indépendante par héros ; la défense non validée repart avant la manœuvre. Le choix reste acquis après victoire et rechargement. Si le GLB manque, le hall conserve la fermeture du quai ; le point de sauvegarde aval n'est pas écrasé.
- `m02bis-checkpoint-migration.js` répète sur des données de test la conversion des checkpoints 1/2 vers des emplacements sûrs, sans lecture/écriture locale automatique, sans mélanger les héros et sans inventer de choix. Lors d'un raccord approuvé, garder le checkpoint source, copier vers la nouvelle clé après validation et décider séparément du transfert de l'état d'équipement et du choix. Cette répétition ne migre pas le matériel en production.
- Node et Chromium : trois vagues, LCD, choix distincts et rechargement, clavier et tactile émulé. Le temps et les fins de vagues sont accélérés dans les tests pour vérifier la logique ; ils ne démontrent ni l'équilibrage joué à la main ni les performances sur appareils physiques. Cette passe initiale ne comprenait pas encore de test manette ou VR et ne bascule pas la campagne.

## Compatibilité · Manette et profil Mac

- En aperçu uniquement : Croix utilise l’objectif visible et valide l’option mise en évidence dans un journal ou un compte rendu ; la croix directionnelle change la sélection. Stick gauche analogique : marche à mi-course, course en butée ; L3 active le sprint jusqu’au relâchement du stick (ou nouvel appui sur L3). Stick droit : regard. R2 : tir, Carré : rechargement. Une gâchette gardée enfoncée pendant un journal ne tire pas à sa fermeture avant le prochain appui.
- Le profil par défaut reconnaît le Mac avec le même chemin WebGL que le chapitre 1, sans retirer le décor. Le mode `renderer=webgpu` reste disponible pour comparaison. Le clavier, le tactile et les sauvegardes séparées restent en place. Aucun changement de route ni de sauvegarde du chapitre 2 officiel.
- Vérifications de cette passe : 26 tests Node ; Chromium avec manette émulée, GHJU (profil Mac) et LYLU (profil iPhone), journal, mouvement/regard, tir réel et rechargement. Le choix au quai se sélectionne à la croix directionnelle ; choisir les archives avec LYLU ne modifie ni le choix canonique ni la progression stable. À l’arrivée : 31 appels et 28 544 triangles dans ces deux configurations WebGL émulées. Ces chiffres ne sont pas un test de fluidité sur appareil physique.

## Reprise · Marché des Épars et continuité 3P/VR

- Les trois comptoirs fermés au fond, les descentes d’eau, les chemins de câbles et les étals de gourdes, rations et textiles habillent l’existant sans fermer les allées. L’éclairage de travail est fixé au mur à côté de la grille ; le volant est une vraie pièce à part qui tourne pendant le chronomètre d’origine. La gating de marche et les collisions ne changent pas.
- Export Blender puis gltfpack : `-cc -kn -km -ke -kv -vtf -vp 14 -vn 7 -si 0.85 -se 0.0009 -slb -sp`. Le GLB passe de 933 560 à 936 404 octets. À l’angle du pupitre, chiffres de capture WebGL : 20→23 appels et 61 142→63 308 triangles ; pas de nouvelle texture.
- Le 2 bis reprend le réglage de vue de la campagne ; `V` ou le bouton d’en-tête change de vue. La caméra 3P reste à l’intérieur des murs et vérifie le tablier en hauteur ; les projectiles partent du héros. La VR du moteur utilise la même scène et conserve la reprise du casque d’une page à l’autre dans l’onglet. Les journaux sont lisibles en VR ; la fin ouvre le compte rendu sur écran sans changer la préférence VR.
- Vérification : 27 tests Node ; manivelle et poursuite des 25 secondes après éloignement dans Chromium ; 3P LYLU, déplacement, interaction et journal immersif, retour en 3P après sortie sur Quest 3 émulé. Pas de validation sur un casque ou téléphone physique. Le chapitre officiel, le dernier choix canonique et les préparations du refuge ne sont pas modifiés.

## Reprise · Local radio des Épars

- Chemins de câbles fixés au mur, départs rouge et bleu, coffret et accessoires de travail. Le flexible reste solidaire de la fiche pendant les 20 cm du raccordement. La rampe éclaire le pupitre après les batteries ; le 147.3 apparaît à la mise en service radio, avec la transmission d’Inès inchangée.
- Emplacements du banc (31 ; 87,4), du récepteur (32 ; 82,4) et des passages conservés. Export du modèle Blender par meshopt : `-cc -kn -km -ke -kv -vtf -vp 15 -vn 7 -si 0.96 -se 0.0005 -slb`, GLB de 265 448 octets. Pas de nouvelle texture.
- 28 tests Node ; vérification Chromium du raccord, de l’éclairage, de la fréquence et de la transmission pour GHJU au clavier et LYLU en tactile émulé. Les sauvegardes et choix de campagne restent inchangés. Le contrôle de position du sol au seuil tolère seulement 4 cm et passe avec l’export 15 bits.

## Reprise · Équipement et répétition du raccord

- Les sauvegardes **propres au 2 bis** conservent désormais l’arme équipée, les munitions (y compris les chargeurs vides), la santé, le bouclier et les charges. La rue, la tour et le quai ne soignent plus le héros ni ne réinitialisent son arsenal lors d’un simple changement de secteur. Un checkpoint récupère normalement le héros en cas de KO. La mécanique de défense et ses redémarrages restent inchangés.
- Le plan de migration joint une copie filtrée du matériel lorsque le checkpoint du 2 officiel appartient au bon héros. Une répétition séparée applique les vraies règles AEGIS (tenue, repos, recharge et entretien) dans un stockage simulé, sans consommer la préparation réelle. Les deux sorties simulent la valeur canonique lue par Inès au chapitre 3. Rien n’effectue ces écritures depuis l’aperçu : l’intégration ne doit pas être activable par un paramètre d’URL tapé à la main.
- L’aperçu utilise maintenant les bruitages de tir du moteur existant ; il évacue les événements consommés à chaque frame en combat, même si le son est coupé. Le mixeur est chargé au premier geste et ne bloque pas l’ouverture du sas.
- Vérification : tests Node et Chromium avec checkpoints incomplets ou éprouvés par les combats, deux héros et deux fins, manette et tactile précédemment validés ; introduction 3P/VR inchangée. Profil WebGL Mac et iPhone émulés : 43 appels au marché, 108 à 116 sur les points mesurés au quai. Ce sont des comptes de rendu, pas des FPS sur les appareils d’Antony.
- Dernière passe avant proposition de bascule : comparer au niveau stable les commandes qui manquent encore au 2 bis (saut, accroupissement et mobilité de tenue), leurs interactions et leurs replis sur clavier, tactile et casque. Ne pas remplacer le chapitre 2 tant que cette comparaison et l’accord explicite ne sont pas acquis.

## Mobilité et garde-fous du 2 bis

- **Clavier** : Espace ou J pour sauter, C pour s’accroupir, clic gauche ou F pour tirer. **DualShock** : R3 pour sauter, Rond pour s’accroupir ; Croix et L3 gardent leurs fonctions. **Tactile** : deux boutons séparés du tir. **VR** : A à droite pour sauter ; accroupissement physique (avec hystérésis pour éviter de changer de posture à chaque mesure). Le passage en VR ne réinitialise pas le choix FPS/3P.
- Le saut de base, la deuxième impulsion de la tenue 2 et le maintien NPS-03 des tenues 3 à 6 utilisent les règles de propulsion communes. Les tenues non acquises ne sont pas activées par la sauvegarde de l’aperçu : pour éprouver une tenue, le mode de diagnostic explicite `?debug=1&essai-tenue=3` ne sauvegarde rien. L’aperçu normal conserve le saut simple ; ce diagnostic ne modifie pas les droits de la campagne.
- Le sol de marche reste l’ancre de progression et de sauvegarde. La hauteur du saut n’est ni sauvegardée ni utilisée pour sauter une étape. Les collisions des portes et des garde-corps restent actives à toutes les hauteurs ; les sous-faces du pont et les linteaux sont pris en compte. Le moteur de combat utilise la même hauteur de corps et posture que le rendu.
- Limites volontaires de l’aperçu : la glissade ne traverse pas les obstacles et l’ARC ne s’utilise qu’en secteur de combat. La mise en service du profil de tenue réel et le passage des anciennes sauvegardes sont réservés au raccord de campagne explicitement autorisé.

### Glissade et répétition de bascule

- La glissade réutilise la vitesse, le freinage, la récupération et l'annulation par saut du contrôleur commun. Accroupi en courant : C au clavier, Rond à la manette ou le bouton tactile avec le joystick poussé à fond. Depuis l'arrêt, ces commandes accroupissent simplement. En casque, s'accroupir demeure un mouvement physique, sans coup de caméra ni glissade déclenchée par la posture.
- Aucun raccourci de porte, d'étage, d'objectif ou de garde-corps. La glissade n'est pas reprise après un rechargement. Fin automatique en butée et pas de redéclenchement immédiat.
- La répétition isolée valide la tenue fabriquée **et équipée** selon la Forge Nano ; un ancien numéro d'armure ne confère pas d'aptitude. Elle contrôle le héros, l'étape et la sauvegarde, puis transmet les paramètres de vol canoniques au contrôleur de test. Un point de contrôle non reconnu garde le chapitre stable comme repli : ne pas basculer par défaut tant que ces capacités ne sont pas couvertes. La répétition ne communique aucun profil réel à l'aperçu et n'écrit que dans un stockage simulé.

### Rebond, grappin et règles de raccord

- Rebond de la tenue 2 : deuxième saut près d'une paroi structurelle, avec impulsion dans la direction opposée. Les façades et voiles sont relevés depuis les scènes Blender ; barrières, portes mobiles, mobilier et garde-corps ne donnent pas d'appui. La trajectoire reste soumise aux collisions du secteur.
- Grappin de la tenue 4 : T ou clic droit, bouton tactile, flèche gauche de la manette et commande de poignet VR. Le câble canonique s'accroche à une paroi atteignable à 20 m, avec l'animation et le retour sonore partagés. Saut pour décrocher avec une impulsion. Les portes fermées, les plafonds et le plan de marche ne peuvent pas être contournés. Décrochage sur pause, KO ou rupture de la trajectoire ; pas de reprise en plein vol.
- Pour l'aperçu, les tests des capacités demandent toujours `?debug=1&essai-tenue=2` ou `?debug=1&essai-tenue=4`. Ces sessions n'écrivent dans aucune sauvegarde. La répétition du raccord accepte les capacités de la tenue réellement équipée après validation de la Forge Nano ; la vérification du canon ARC figure dans la passe suivante.

### Dernière vérification de la tenue 6

- Dans une session d’essai `?debug=1&essai-tenue=6`, le canon ARC du 2 bis réutilise le moteur, le visuel, le son et les commandes canoniques : Y, clic molette, bouton tactile, flèche droite de la manette, ou poignet puis gâchette gauche en VR. Aucun changement de dégâts, de charge ou de réarmement.
- Autorisé seulement quand l’affrontement simule réellement. Annule la charge en pause, hors secteur ou quand le personnage est hors combat. Le grappin et l’ARC n’occupent pas le même bras en même temps. Le tir reste soumis aux collisions existantes du combat.
- La répétition isolée valide la tenue 6 réellement fabriquée et équipée. Les 16 cas de reprise représentatifs (y compris les étapes de rue et la batterie) ont été contrôlés pour chacun des deux héros ; les deux fins proposent le bon état au chapitre 3 sans modifier les clés d’origine. Un format non reconnu conserve le chapitre stable.
- La préparation est terminée ; aucun remplacement de l’entrée de campagne ou écriture de migration n’a été activé. Les tests de casque et de téléphone ont été faits sous émulation, pas sur appareils physiques.

## Chapitre officiel

La campagne, la sortie du chapitre 1 et les départs du refuge ouvrent `niveau2.html`. Les anciens liens redirigent sans perdre le personnage ni les préférences. L’ancien HTML et l’ancien moteur de niveau ne sont plus distribués. `niveau2bis.html` reste un aperçu isolé, sans effet sur la campagne.

Les checkpoints classiques validés sont copiés vers le point sûr correspondant de la reconstruction, par personnage. L’original n’est jamais effacé. Le kit et la préparation AEGIS sont repris quand les rencontres se chargent ; les capacités viennent de la tenue réellement fabriquée et équipée. La reprise du combat reconstruit les groupes liés à l’objectif et ne sauvegarde ni un KO, ni une transition à moitié chargée.

Les deux choix d’extraction et le compte rendu fonctionnent en écran plat et restent dans le casque si la mission est jouée en VR. Choisir le chapitre 3 conserve le personnage, les options graphiques et l’intention VR ; le chapitre suivant redemande le geste d’activation WebXR. Une sauvegarde de fin enregistre le choix pour ce héros et ne fait pas reculer une campagne déjà plus avancée.
