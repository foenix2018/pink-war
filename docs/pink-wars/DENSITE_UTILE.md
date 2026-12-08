# Densité utile · règle de création de Pink Wars

La référence est le local des copies du niveau 1 : onze baies réparties en fond et sur les côtés, l'allée utile préservée. La densité doit raconter le métier du lieu, pas devenir un quota d'objets ni une copie du même décor partout.

| Lieu | Ce que l'aménagement doit faire lire | Ce qui reste dégagé |
| --- | --- | --- |
| Local de données | Baies, brassage, froid, alimentation, maintenance | Portes, circulation frontale, accès aux commandes |
| Atelier, forge, hangar | Chaîne de travail, établis, machines reliées, stock en périphérie | Débattement des pièces, voies de service et d'évacuation |
| Archives, habitat, refuge | Mobilier adapté au poste, rangement réellement utilisable, vie du lieu | Portes, seuils, espaces privés et trajet vers chaque objectif |
| Clinique, laboratoire | Tri, préparation, soins ou instruments identifiables, éclairage de tâche | Couloirs de passage et zones propres |
| Couloirs, extérieur, stand | Orientation, bandes de service, rayonnages ou appuis là où ils ont un rôle | Champ de vision, voie de fuite, ligne et postes de tir |
| Scènes délibérément calmes | Conserver le vide qui sert le récit (par exemple le passage silencieux du N20) | Progression et composition du plan |

## La revue à chaque livraison

1. Relever les pièces et objectifs existants, puis choisir un agencement et vérifier son emprise avant de modéliser. Ne rien disperser aléatoirement.
2. Préserver les trajets et la portée des interactions. Vérifier les portes, la marche sans saut forcé, la caméra FPS/TPS et les lignes de tir lorsque pertinentes.
3. Réutiliser géométries, matériaux et éclairages par groupe. Comparer les coûts à caméra et profil identiques, en distinguant les objets du cadre entier. Une mesure émulée ne valide pas les FPS physiques.
4. Capturer l'avant/après dans le moteur, documenter la zone réellement testée et laisser le reste en attente jusqu'à sa propre revue.

## Périmètre et état

`node tools/campaign-density-inventory.mjs` lit les cartes et donne la liste du prologue, des 20 chapitres, d'AEGIS, des postes du stand et de l'épilogue. La liste est un périmètre de travail, pas une homologation visuelle. La galerie est une vitrine 3D/AR : ne pas masquer les modèles avec un décor de remplissage. Pour le N19, le relevé utilise le **19 bis** canonique. Pour le N20, il utilise le chapitre original actif et conserve la conclusion canonique.

Au N01, le local des copies, les registres et l'aménagement de préparation de la salle des herbiers matérialisent la règle. Les autres secteurs et niveaux restent à revoir un par un ; ne pas présenter cette règle comme un changement déjà visible partout.

Dans la salle des herbiers, deux postes de préparation Blender ajoutent presse, feuilles et rangement au lieu de répéter les armoires. Deux exemplaires partagent trois maillages (1 312 triangles au total) et un fichier compressé de 10 906 octets. La porte et la lecture de l'herbier ont été vérifiées sur Chromium WebGL avec le profil iPhone émulé.
