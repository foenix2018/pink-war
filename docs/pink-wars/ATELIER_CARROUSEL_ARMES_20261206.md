# AEGIS : catalogue visuel de l’armement

Dans l’atelier de maintenance, l’onglet Armes s’ouvre sur un carrousel plein écran. À l’armurerie, le même composant affiche uniquement les armes longues compatibles avec le port dorsal. Naviguer avec un balayage horizontal sur l’image, les boutons précédent/suivant ou les touches fléchées quand le carrousel a le focus. Le balayage est consultatif ; le port en mission exige le bouton **Équiper**. **Ajouter des options** affiche les emplacements compatibles de l’arme affichée et les composants déjà fabriqués, montables à 0 NP. Le montage passe par la sauvegarde nano existante.

Les 11 portraits proviennent des modèles originaux de `dist/weapons.js`, capturés hors ligne avec leurs matériaux sous un éclairage de studio. Voir `tools/bake-workshop-weapon-photos.mjs` pour la génération. Une seule image est affichée à la fois (WebP 896 × 448). Aucun contexte 3D supplémentaire n’est ouvert pour les armes. Les valeurs sont les valeurs de base du jeu, distinctes de l’état des pièces et des améliorations enregistrées.

Les réparations, améliorations et la forge restent accessibles. Le rendu 3D des autres familles reste disponible sur le profil bureau et n’est initialisé qu’à la demande. Les profils mobiles gardent le mode léger.
