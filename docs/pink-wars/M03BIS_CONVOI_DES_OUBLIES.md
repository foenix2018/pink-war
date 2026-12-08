# Chapitre 3bis — Le Convoi des Oubliés

[Ouvrir le chapitre 3bis](https://pink-war.vercel.app/niveau3bis.html?source=campaign) ·
[Inspection drone](https://pink-war.vercel.app/niveau3bis.html?drone=1&quality=low)

La carte Histoire propose **Jouer le 3 bis** au chapitre 03. Le chapitre 03
classique reste accessible. Le 3bis s'exécute dans le même moteur de campagne :
les 12 secteurs et 20 objectifs, les dialogues GHJU/LYLU, le choix hérité du
chapitre 02, le HUD, les chronos 22/28/30/30/45 s et le débriefing qui mène au
chapitre 04 restent communs. Les points de contrôle de M03 fonctionnent dans
la session ; l'achèvement reste enregistré dans la progression de campagne.

## Reprise du décor

La planche fournie par Antony organise dix séquences. Deux séquences couvrent
chacune deux secteurs existants pour conserver la géographie de Vesper.

| Référence | Secteur(s) | Ce que contient cette première version jouable |
| --- | --- | --- |
| 01 Avenue des Secours | avenue | Façades et vitrages repris, asphalte humide neutralisé, abris éclairés et ambulance vert CAM usé. |
| 02 Annexe médicale | annexe | Accueil et soins meublés en Blender (admission, lits, instrumentation et réserves), électricité d'origine. |
| 03 Atelier | atelier | Dessertes, rangement, banc avec vérin identifié, flexibles ; manifeste et vérin restent utilisables. |
| 04 Dépôt | depot | Postes de préparation, palettes, quais et rangement. Cellules et circulation conservées. |
| 05 Rétention | retention | Deux modules d'origine, poste de garde et stock de confiscation ; éclairages de garde. |
| 06 Relais A3 | a3, fracture | Volée dégagée, palier joint au dernier giron, commande du barrage sur sa fixation ; déchirure ramifiée d'origine. |
| 07 Poste électrique | viaduc-ouest | Deux transformateurs, armoire et panneaux montés ; cheminements et défense conservés. |
| 08 Usine | usine | Pupitre intégré, deux bras articulés et soudure qui suivent la mise sous tension et la coupure de la chaîne. Le mix existant arrête la boucle correspondante. |
| 09 Échangeur | voie-est, echangeur | Voie haute raccordée, garde-corps et commande de treuil fixée. Effondrement et apparition distante inchangés. |
| 10 Gare | gare | Aiguillage et moteur de manœuvre, dessertes et câblage du portique ; train sanitaire, arrimage et départ animés préservés. |

Les lots Blender revus sont repris de `handoff/m03-densite-20261208` (4cae66a2),
sans fusionner ses changements de niveaux 1 et 2 ni ses autres branches.
Les textures CC0 de [Poly Haven](https://polyhaven.com/fr/license) sont déjà
inventoriées dans `dist/assets/cc0/sources.json`. Le catalogue
[3DAssets.dev](https://3dassets.dev/terms) a été vérifié ; aucun nouveau
modèle tiers n'est importé dans ce lot.

## Mesures

Le drone utilise la vraie scène du jeu et fournit 25 caméras prédéfinies,
dont deux par secteur. Les comparatifs utilisent les mêmes caméras sur
`niveau3.html?drone=1&reference=1` et le 3bis. Les mesures de rendu sont
issues d'une émulation mobile dans Chromium/WebGL ; elles ne sont pas des
mesures de FPS sur des appareils physiques. Le profil Ultra plafonne par
ailleurs la résolution interne 3D sur iPhone et Mac, sans réduire la géométrie
ni la résolution du HUD. Aucune validation physique iPhone 14 Pro, MacBook M2,
Dell ou Quest 3 n'est revendiquée.

## Passe visuelle 01 · Avenue des Secours

Fronton Blender plaqué sur la façade existante : lettrage extrudé, croix,
panneaux métalliques et appliques. L'enseigne et les reflets associés suivent
l'alimentation du dispensaire ; les trois sources sont gérées par le pool
existant. Ombre de contact légère et désactivable, sans nouvelle carte d'ombre.
Le GLB compressé pèse 27 kB (2 312 triangles, cinq matériaux). L'ajout est
hors du volume de passage et ne modifie ni la chaussée de l'ambulance ni les
collisions. Vérifié à hauteur du joueur et en vue aérienne dans le moteur.
L'aspect de la rue reste une première passe : la planche reste la référence.
