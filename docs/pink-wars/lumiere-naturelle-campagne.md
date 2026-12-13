# Lumière naturelle : emplacements et limites

Référence visuelle : Grande Serre du niveau 1 (`acf64050`). Chaque rayon part d'une ouverture modélisée, dans la direction du soleil du chapitre, calculée depuis la lumière et sa cible. Une translation du support des ombres ne change pas cette direction. Son empreinte n'efface ni le grain du sol ni les joints. On écarte les trajets qui croisent une masse opaque, une mezzanine ou du mobilier sur les échantillons de contrôle. Pas de nouveau cône d'éclairage artificiel et aucune modification de collision ou de sauvegarde. La version mobile ne dessine que les deux groupes de baies proches au maximum.

| Où | Traitement |
| --- | --- |
| 01 · Grande Serre | Lumière du matin déjà validée, désormais via le composant commun. |
| 04 · hangar JANUS | Éclairement froid et diffus des vrais lanterneaux, sans remplacer le ciel couvert par un plein soleil. |
| 06 · fonderie | Entrées obliques par les ouvertures de toiture du quai, du cœur, de la chaîne et de la halle de coulée. Remplace les anciens volumes spéciaux au rendu WebGPU qui ne suivaient pas les ouvertures. |
| 09 · Jardins suspendus | Verrières des plateformes de recherche et du pavillon, dôme du cœur ; pas de rayon derrière les persiennes fermées ni dans le socle de l'arbre. |
| 16 · salle des mémoires | Toiture vitrée, lumière filtrée et plus froide. Les archives, le sas, la galerie de maintenance et le tunnel gardent leur éclairage en place. |
| 18 bis · atelier JANUS | Soleil filtré par la partie inclinée du toit. Avec la véritable direction du soleil, les rayons qui rencontrent le mur avant le sol éclairent sa maçonnerie, pas le banc ni les archives. |
| Planque · cerisier | Le vrai puits à ciel ouvert donne une empreinte arrondie. La lumière générale et celle du puits suivent le même soleil haut. L'éclairage existant du cerisier et la vue écorchée restent en place. |

Pas de faisceaux solaires rajoutés dans les niveaux 02, 05, 12, 14 et 19 aux atmosphères nocturnes, souterraines ou aux plafonds opaques ; ni à travers les vitrages décoratifs, cloisons internes ou façades sans pièce jouable des secteurs 03, 07, 08, 10, 11, 13, 15, 17 et 20. La halle vitrée du N17 reste sous son ciel couvert. Le stand a une toiture volontairement fermée, le labo NOX un éclairage intérieur, et les ouvertures de l'arène ne nécessitent pas d'ajout artificiel. Le prologue et l'épilogue conservent leur mise en scène.

Cette liste documente les ouvertures retenues et les cas écartés ; ce n'est pas un relevé exhaustif de toutes les fenêtres de chaque niveau. Les tests de géométrie se font sur le décor du projet et le contrôle visuel par secteur dans WebGL, pas sur un appareil iOS physique.
