# Le jour de la Chute — prototype jouable M00

Entrée autonome de prévisualisation : `dist/prequel-jouable.html`. Ce prototype est indépendant du film et du menu Histoire de production. Il n'écrit que la clé `pink-wars-prequel-playable-v1-<héros>`, pas les sauvegardes de la campagne.

Deux héros (sept ans plus jeunes), vue subjective, sans arme, sans tenue ni sphère ; les modèles animés d'âge correspondant ne sont pas disponibles, donc aucun corps adulte n'est substitué. LYLU porte les lampes, GHJU utilise le canal de secours 07. Marche/course, action, équipement et pause ; aucune action offensive ou saut augmenté. La commande tactile réutilise le stick gauche et la rotation continue sur la moitié droite, ainsi que le HUD de campagne. La manette réutilise le système de commandes existant.

Première tranche, 7 étapes :
1. Vesper avant la Chute, rejoindre la borne civile ; transition narrative vers AEGIS 07.
2. Préparer l'équipement (lampe au casier VEILLE / radio au poste).
3. Écouter le canal de secours, 03 h 17.
4. Coupure : 03 h 31 puis 03 h 40, accéder à la remise 07.
5. Évacuation depuis la voie publique, première halte (04 h 05).
6. Deuxième halte (04 h 12).
7. Point d'observation du complexe médical, liaison perdue (04 h 47) ; conclusion du dossier VEILLE, ellipse 2196, poursuite facultative vers la vallée existante.

Les espaces sont ceux déjà présents : `m00-vesper-world`, boulevard Vesper Central, haltes de secours et la vraie salle radio `createPrologueArchive('caserne')`. L'entrée caserne est une transition narrative entre deux décors existants, pas une fausse porte dans une coque ; les Tilleuls restent vus depuis la rue, sans dévoiler d'archive secrète. Aucun nouvel actif 3D ; le décor de la salle radio reprend les cartes photographiques et PBR déjà présentes dans le jeu, uniquement en mode jouable. Les variantes d'éclairage et la collision issue des maillages visibles sont uniquement du code de jeu.

Le prototype ne remplace ni le film, ni la route Histoire, ni les autres niveaux. Le profil de rendu reprend celui du jeu et deux scènes ne sont pas conservées en mémoire simultanément. Pas de nouvelle musique : les sons d'ambiance et pas réutilisent les actifs de bruitage du projet.

Tests CPU : `node --test tests/m00-playable.test.mjs tests/m00-vesper-prologue.test.mjs` (maillages Three.js effectifs, parcours des 7 étapes avec chacun des héros, vérification des collisions, checkpoints, régression du prologue cinématique). Les tests Canvas utilisent un contexte inerte sans rendu GPU, et ne démontrent ni la qualité visuelle ni les performances matérielles.
