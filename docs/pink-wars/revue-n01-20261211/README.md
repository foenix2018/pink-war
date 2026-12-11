# Le Dernier Signal · Revue visuelle du chapitre 1

Le parcours jouable va de la caserne AEGIS 07 au monte-charge de la grande serre. Les images sont des captures du moteur prises avec GHJU dans Chromium, en WebGL 2, au même emplacement et avec la même focale pour chaque paire. Les quinze vues de secteur montrent le point de vue FPS. Les dix-neuf vues d’inspection masquent les armes pour lire les détails de près.

La colonne de gauche montre la référence `40224676`, celle de droite la révision `fa774b48`. Les vues de la cour, du couloir et de son sol ont été reprises sur `bfa9516d` après correction du masquage du hangar visible à travers la porte. La branche de révision intègre aussi les changements de campagne de `main` jusqu’à `b9b502f8`.

## La caserne et les accès de service

| Lieu | Modification dans le jeu | Comparaison |
| --- | --- | --- |
| Cour AEGIS | Brise-soleil en zinc plié, consoles et reflets du ciel sur les matériaux. | [Cour](cour.jpg) · [Façade](store.jpg) |
| Couloir | Le hangar reste visible au travers de l’enfilade de portes. Mains courantes avec retours sur platines, interrompues aux portes. Carrelage usé avec relief et rugosité. | [Couloir](couloir.jpg) · [Sol](sol.jpg) |
| Salle de veille | Micro sur col de cygne, combiné câblé et plan du rez-de-chaussée au mur. | [Bureau](veille.jpg) · [Micro](micro.jpg) |
| Vestiaires | Étriers de porte, porte-étiquettes et rivets. La lumière chaude provient de l’applique au-dessus des casiers. | [Vestiaires](vestiaire.jpg) |
| Groupe électrogène | Canalisations rigides, coudes et raccords sur la culasse. | [Local](groupe.jpg) · [Culasse](injecteurs.jpg) |
| Établi | Un étau pivotant avec deux mors, une vis de serrage et une manivelle. | [Établi](atelier.jpg) · [Étau](etau.jpg) |
| Hangar et desserte | Goussets du coffre de rideau, projecteurs sur lyres et grilles de protection au quai. | [Hangar](hangar.jpg) · [Goussets](goussets.jpg) · [Quai](desserte.jpg) |

## Le quartier et le relais

| Lieu | Modification dans le jeu | Comparaison |
| --- | --- | --- |
| Porche des secours | Gouttière en demi-lune, coudes de descente et colliers sous la marquise. | [Porche](quartier.jpg) · [Chéneau](gouttiere.jpg) |
| Admission médicale | Mallette de tri à poignée repliable, joint et fermoirs sur le comptoir. Éclairage de soin plus neutre. | [Salle](annexe.jpg) · [Mallette](mallette.jpg) |
| Boutique ouest | Imprimante de caisse profilée avec rouleau et ticket courbé. Tissage des toiles et patine des métaux différenciés. | [Comptoir](boutique.jpg) · [Imprimante](ticket.jpg) |
| Voirie de l’îlot | Avaloirs encadrés à barrettes obliques le long de la bordure, bitume avec cartes de relief et de rugosité. | [Rue](rue.jpg) · [Avaloir](avaloir.jpg) |
| Viaduc | Échangeurs à lames sur le socle du relais. Le béton des appuis et les carters métalliques ont des finitions distinctes. | [Carrefour](viaduc.jpg) · [Échangeur](echangeur.jpg) |
| A3 | Glissières boulonnées sur la rampe. Au pupitre, casque câblé sur patère et schéma de transmission. | [Montée](montee.jpg) · [Pupitre](a3.jpg) · [Casque](casque.jpg) |

## Les Archives et la serre

| Lieu | Modification dans le jeu | Comparaison |
| --- | --- | --- |
| Descente des Archives | Chasse-roues en pierre et sabots de bronze qui suivent la pente au pied du garde-corps. | [Descente](descente.jpg) |
| Table du conservateur | Presse à spécimens en bois, intercalaires, tiges filetées et écrous à oreilles. | [Table](archives.jpg) · [Presse](presse.jpg) |
| Serre | Feuilles repliées sur leur nervure, substrat organique texturé et volants de réglage ouverts sur les bacs irrigués. | [Bacs de culture](serre.jpg) · [Vanne](vanne.jpg) |
| Monte-charge | Joues de protection autour du bouton d’appel, presse-étoupe et retour de câble. | [Entrée de cabine](ascenseur.jpg) · [Commande](commande.jpg) |

## Fichiers et contrôles

- [34 captures PNG avant travaux](avant-png.zip) et [34 captures PNG après travaux](apres-png.zip). Pour examiner les images à leur résolution de rendu, ouvrir les PNG. Les JPEG de la galerie ajoutent une légende au-dessus des deux vues.
- [Huit scènes Blender éditables](scenes-blender.zip) et [générateurs des modèles et textures](../../../art/m01bis). Les huit GLB livrés au navigateur totalisent 6 600 176 octets, soit 35 772 octets de plus que la référence avant travaux.
- Les cartes du carrelage, du béton, de l’asphalte et des métaux sont tirées des bibliothèques CC0 déjà distribuées. La carte de ciel réduite est dérivée du panorama de Vesper. Le substrat, la toile, le plan de la caserne et le schéma radio ont été créés pour cette passe. [Crédits des surfaces](../../../dist/assets/ligne9/LICENSE.md) · [Crédits du ciel](../M01_ENVIRONNEMENT_02_REFERENCES_2026-12-03.md) · [Autres matériaux](../../../dist/assets/cc0/LICENSE.md)
- 45 tests ciblés réussis, comprenant les trajectoires, les seuils de portes, les contrôles de mission, la sauvegarde, le monte-charge et les budgets de taille des modèles. Dans Chromium avec un profil iPhone émulé, LYLU a rejoint le journal de veille, l’a lu et a repris à l’objectif du casier après rechargement. Le rendu WebGPU logiciel a démarré dans un contrôle distinct. [Résultats de recette](validation.json)
- Restent à valider sur matériel physique la fluidité en combat, la stabilité sur une session prolongée et le rendu dans Safari sur iPhone 14 Pro et MacBook M2. La revue photographique porte sur les lieux et objets indiqués dans les tableaux. Les véhicules, personnages et armes visibles sur ces captures proviennent de la version de référence.
