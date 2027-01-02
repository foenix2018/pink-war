# Tenues des habitants du refuge (2 janvier 2027)

Demande : tous ceux qui travaillent au refuge portent l'uniforme AEGIS pendant leur service, les scientifiques de la zone B la blouse ;
en dehors, sweat ou t-shirt, couleurs variées. Chacun retourne au vestiaire ou dans sa chambre pour se changer et ressort avec l'autre tenue.

## Tenues
Quatre tenues, homme et femme, modélisées dans Blender (`tools/blender/tenues_aegis/`), posées sur le squelette commun des habitants :
la tête d'origine est gardée, le corps d'origine est masqué. Uniforme, blouse (sur le pantalon de service), sweat, t-shirt.
Les vêtements civils ont une seule texture grise teintée par personne et par pièce (`TEINTS`, `gardeRobe`) : mêmes couleurs toute l'année
pour une même personne, sweat un jour, t-shirt le lendemain.
Le casque de chantier et sa visière grillagée ne sont plus portés au refuge, zone C comprise (`sansVisiere`).

## Qui travaille, et quand (`aegis-service.js`)
| Poste | Service |
|---|---|
| Cuisine A / B | 5 h 45 – 14 h / 11 h – 21 h |
| Accueil du forum | 8 h – 12 h 15, 14 h – 19 h |
| Radio A / B (jamais vide) | 7 h – 19 h / 19 h – 7 h |
| Logistique | 8 h 45 – 12 h, 14 h – 18 h 15 |
| Archives, magasin, maintenance, réparation | 9 h – 11 h 45, 15 h 30 – 18 h 30 |
| Laboratoire nano (blouse) | 9 h – 11 h 45, 14 h – 18 h 30 |
| Cultures de la zone C | 6 h – 11 h 30, 14 h – 19 h |

Les familles accueillies et les visiteurs n'ont pas d'uniforme. Tony et Mara gardent leurs tenues de l'histoire.

## Se changer
Trois cabines à rideau dans le vestiaire (`aegis-cabines.js`). En fin ou en début de service : trajet réel jusqu'au vestiaire, attente si les
cabines sont prises, rideau fermé, changement, puis départ vers la destination. Zone C : changement dans la chambre de la baraque.
À l'ouverture de la planque, chacun porte déjà la tenue de l'heure. Un poste vide ne bloque plus le passage.

## Corrigé en passant
- Habitants qui n'atteignaient plus leur lit, leur coin de discussion ou un tabouret du bar.
- Bruits du laboratoire joués à l'ancien emplacement des chercheurs.
- Visages identiques côte à côte à certaines heures.

## Limites
Vérifié dans un navigateur sans carte graphique, ordinateur et iPhone simulé. Aucun essai sur un iPhone réel ; aucune cadence mesurée.
