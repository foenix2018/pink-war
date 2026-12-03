# La dernière veille · Le premier matin et les deux pixels
     
Le débrief du niveau 20 ouvre un épilogue distinct de la scène post-générique. Le parcours silencieux après le sacrifice, ses deux relais et sa sauvegarde ne sont pas modifiés. L’ancienne projection « Aube nouvelle » reste un élément de décor ; elle n’est plus présentée comme l’épilogue.
     
## Références avant construction
     
- Bible du projet : _Les Héritiers du Silence_, sections « Le premier matin » et « Les deux pixels ».
- [Terminal DEC au Centre for Computing History](https://www.computinghistory.org.uk/det/178/Digital-DEC-VT-101/) : courbure du verre, épaisseur du capot et clavier séparé, sans logo réel dans le jeu.
- [Archives photographiques informatiques du CERN](https://information-technology.web.cern.ch/about/cern-computing-history) : composition d’une ancienne salle de calculateurs, câblage et baies derrière le poste principal.
- Panorama de l’aube déjà intégré à Vesper, structures néo-futuristes et détails d’entretien sur les toits des quartiers. Le décor et les personnages sont rendus en 3D, pas projetés depuis une illustration.
     
## Mise en scène
     
Sur la tour de Vesper, GHJU et LYLU gardent leurs armures natives. Leurs compagnons et leur HUD sont absents ; les deux identifiants sont donnés en surimpression et les six répliques canoniques sont sous-titrées. La ville cumule volumes étagés, vues d’échafaudages, fenêtres, appareils civils et silhouettes en mouvement sur la terrasse voisine. Pas de doublage ajouté.
     
Le titre apparaît au noir après le recul final. La musique s’éteint avant l’ouverture du post-générique. Après plusieurs secondes de noir et deux bruits électriques, un terminal d’origine Blender (GLB d’environ 311 Ko, 6 matériaux regroupés) s’allume et affiche le curseur, les deux pixels et les lignes du scénario. Une caméra franchit la vitre derrière la porte, révèle le bras de reconstruction fictif et coupe sur une silhouette incomplète. Aucun choix n’identifie l’enfant. Les ambiances électriques réemploient les sons déjà crédités dans `dist/assets/sfx/CREDITS.md` ; aucune musique pendant le teaser.
     
Les deux scènes utilisent le moteur existant et se chargent après la sortie. Leur fermeture ramène au bilan et restitue la caméra. Le mode « mouvement réduit » adapte les travellings ; WebXR n’ouvre pas encore ces cinématiques.
     
Vérifications : 28 tests ciblés, chargement des deux scènes dans le moteur WebGPU logiciel, et chaîne depuis la fin de partie vers l’épilogue, le titre, le post-générique sans musique puis retour au bilan sur profil Chromium iPhone 14 Pro paysage. Les résultats d’émulation ne mesurent pas les performances sur iPhone, Mac M2 ou Quest physiques.
