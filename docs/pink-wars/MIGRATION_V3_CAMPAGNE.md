# Migration campagne vers la Bible narrative V3 — étape 1

Référence exclusive : [BIBLE_NARRATIVE_V3_GOLD_STANDARD.md](BIBLE_NARRATIVE_V3_GOLD_STANDARD.md), validée le 26/12/2026. Base du travail : commit 577fca8f08d8172fdc355deded9561e12550aff0. Ce document est une liste d'intégration, et non une seconde histoire. Les scènes non réalisées restent à faire ; pas de modification de carte, de géométrie, de textures, de collisions ou de HUD.

## Checklist par mission

| Mission | Intégration de cette étape | Reste à vérifier / réaliser |
|---|---|---|
| N1 | Journal 05 h ; émission VEILLE-4 conditionnelle ; garde le message du père à 05 h 58 et A3 à 21 h 07 / 09. | Montrer horloge, deux bols, photo, bracelet rose et montre ; véritable silence avant Cerbère et réplique « C'est quoi, cinq heures ? ». |
| N2 | Le module et la recherche des deux unités sont déjà présents. Le lien du compte rendu ne redirige plus vers I1. | La variante existante « protéger les preuves » peut ne pas libérer les prisonniers ; V3 impose leur libération, à résoudre comme décision de gameplay et non à maquiller dans les textes. |
| N3 | Réplique V3 au moment de la perte de liaison. | Impossible d'affirmer ici que le segment coupe sphère/HUD/radio réellement, ni que l'autre héros entend la confession ; réaliser les événements sans altérer la sauvegarde. |
| N4 | Déjà PINK, canal indépendant, reconnaissance par ORDRE dans JANUS. | Vérifier les déclencheurs réels et les alertes, sans faire d'annonce anticipée. |
| N5 | Preuves JANUS-9 de composants militaires avant la Chute déjà présentes. | Vérifier les dates sur documents et debrief. |
| N6 | Dialogue du robot mis au rebut annonce le plan nécessaire pour terminer sa réparation. | Le boss réel SY-05 / N-08 ne correspond pas exactement à V3 ; confirmer le modèle et la fonction avant toute adaptation. Vérifier récupération des pièces (pas seulement narration). |
| N7 | Dossier TRANSCENDANCE et réaction inexpliquée de la sphère déjà présents. | Vérifier protection du secret jusque N15. |
| N8 | Kessler 03 h 14 déjà présent ; cap sur Secteur Zéro avant Jardins. | Tester le passage direct et depuis Planque. |
| I1 | Route de compte rendu N8 → I1 → N9 corrigée ; alias ancien conservé pour imports, paramètres qualité/VR conservés, copie et objectif adaptés ; le plan NOX existant est récupérable. | Vérifier que le joueur peut réellement récupérer le plan et terminer la réparation, et que les anciens checkpoints I1 sont compatibles. Le plan est facultatif dans l'état initial, V3 suppose qu'il est obtenu. |
| N9 | Mention des civils et échange exact des sphères sous les serres. | Déclencheur simultané visible/sonore de la connexion. |
| N10 | Kessler reconnaît la Transcendance ; piste Mara dans le dialogue de sortie. | Vérifier que la preuve existe aussi sous forme de document lisible. |
| N11 | Choix moral de ne pas imposer le départ déjà présent. | Réel père/enfant, détour de garde et retour au dortoir ; Nira accepte AEGIS. |
| N12 | Résonance complète et souvenir déjà présents ; renvoi au centre de tri. | Motif à trois + réponse de GHJU, sans identification explicite. |
| I2 | Réponses Mara conformes au détour vers les Tilleuls, tampon/voix fragments sans identité explicite ; Mara rejoint AEGIS. | Le passage où le joueur baisse son arme nécessite une scène interactive dédiée ; conserver le mode discrétion existant. |
| N13 | BIO-LAB cherche une capacité de décision pour CONVERGENCE, empreintes non vivantes. | Vérifier terminaux, distinction conditionnement / Transcendance. |
| N14 | Ajout 05 h 58 et reconnaissance des coordonnées par les sphères. | Vérifier fichiers scellés. |
| N15 | Révélation uniquement ici ; adaptation sous-titres du transfert, verrouillage des souvenirs, drone et VEILLE-4. Tony reste contact jusqu'à fin du niveau. | Projection des quatre stations, photo/vidéos, drone, vrai silence puis bracelet ; synchro exacte vidéo/voix à retester. Les répliques ont changé, les enregistrements existants peuvent être obsolètes. |
| N16 | Irréversibilité et distinction empreinte/personne, Mara présente le briefing seulement maintenant ; destination I3 ajoutée. | Soirée sans combat au refuge, répondeur/jeu de cache-cache ; réutiliser les objets M00. |
| I3 | Roche ne descend pas ; tasse ; responsabilité de l'ancien canal de Mara. | Montrer la tasse et vérifier que Roche ne réapparaît pas comme vivant. |
| N17 | Reddition et clés indépendantes dans les dialogues et rapports. | Scène de reddition avec Kessler, procès ultérieur, coalition de Nira et Directoire. |
| N18 | Ingénieure HELIX et règle du consentement explicites. | Scène de nuit/sphères seules et message ; ne pas divulguer le sacrifice avant l'heure. |
| N19 | Dialogues exacts ORDRE/GHJU/LYLU et dernière nuit. | Vérifier les trois relais et la transition effective. |
| N20 | Rapports et ending n'affirment plus la disparition irréversible des consciences ; autorité humaine restaurée. | NOX tient la porte ; révélation de Prime ; choix des deux, « Lâcher » maintenu / relâché, quatre notes puis réponse LYLU, silence et appel sans réponse. Vérifier l'ordre des événements effectifs et les répliques de la scène de séparation. |
| Épilogue | Quatre répliques V3 exactes ; deux anciennes répliques ajoutées ont été retirées. Les caméras, durées et mouvements restent inchangés. | Message 05 h, montre remise en marche, marche jouable, armes au sol, retrait casques de dos, plan droit de LYLU, échange exact puis travelling entre les deux. |
| Post-générique | L'acte officiel s'arrête définitivement sur DOORS 095, noir, machines et trois notes. Le trajet chambre/reconstruction reste disponible sur appel explicite en mode essai, hors parcours principal. | Tester son réellement audible sur Safari / iPhone / Mac, et le retour du film au menu. La coupe audio existante s'arrête avant la 4e attaque et le temps final est silencieux. |

## Continuité / sauvegarde

- Aucune migration destructive des clés de progression. N8→I1 et N12→I2, N16→I3 suivent la carte déjà correcte ; les URLs existantes conservent le personnage et les réglages. I1 ancien alias de fonction ne renvoie plus à N3.
- Le retour à la Planque consulte le numéro de la prochaine opération pour décider qui la présente : Tony jusqu'à N15 inclus ; Mara à partir de N16. Le fait que Mara arrive après I2 ne suffit pas à lui transférer le briefing.
- Préquel traité à part : la clé `pink-wars-prequel-v3-memories-{ghju|lylu}` contient un tableau des objets (`bracelet`, `button`, `watch`, messages `message.NN`). Ne pas modifier le checkpoint de campagne depuis M00. Aucun nouvel accès réseau ou code de génération sonore n'est ajouté ici.
- Pont proposé pour la continuité VEILLE-4 (non ajout arbitraire au canon) : maintenir le message original du père à 05 h 58. L'activation conditionnelle prévue par la mère reste distincte de l'enregistrement. Le duo déclenche le message ; le journal A3 indique que la remise en tension à 21 h 07 permet sa transmission à 21 h 09. Il ne faut pas révéler la nature de la condition avant N15. Le journal de N1 signale seulement une condition validée et ne prétend pas en connaître la cause.
- L'ancien test/aperçu de reconstruction avec corps laser peut rester un outil hors campagne, mais n'est plus la scène post-générique officielle. Le motif doit utiliser l'asset existant `dist/assets/sfx/pw-crt-4-notes.mp3`; les quatre attaques sont à ~0, .9, 1.8 et 2.7 s, coupe avant 2.7 s pour la finale.
- Aucun test de parcours WebGL/WebGPU ou sur appareil physique effectué pour cette étape. Tests syntaxiques Node et petits tests purs de route et contacts, pas de validation cinématique ni d'intégrité des sauvegardes réelles.
