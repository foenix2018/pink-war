# Zone B : sortir dans la vallée en véhicule, sans écran de chargement

Demande : sortir librement du hangar B avec le T-01 et le Shaheen, sans page de chargement.

## Ce qui n'allait pas

| Constat | Cause |
| --- | --- |
| Trois à quatre chargements par sortie | Le refuge, le hangar du véhicule et la vallée étaient trois pages, parcourues l'une après l'autre. |
| Rien à voir dans le sas | Deux plaques de roche du modèle `hangar-sas.glb.gz` fermaient le couloir, derrière la porte intérieure et à mi-longueur. |
| Porte extérieure posée au milieu de l'herbe | La façade n'était reliée ni au relief ni au refuge. |
| Bouton de porte sous le bandeau de message, plusieurs appuis par porte | Commande entièrement manuelle. |
| Shaheen arrêté juste après la porte | Le terrain remontait sous l'appareil. |

## Fonctionnement

- `sortie-monde.js` : une seconde scène, dessinée par le moteur du refuge. Le vrai hangar de la planque y est déplacé le temps de la sortie, puis remis en place. La vallée et l'engin se préparent pendant la marche vers le véhicule, par petits lots. Aucun changement de page.
- `sortie-terrain.js` : terrain commun, sas automatique (jamais deux portes ouvertes ensemble), limites du Shaheen sous les linteaux, places de stationnement. Module pur, testé par `tests/sortie-vallee.test.mjs`.
- `t01-essai-play.js` et `shaheen-essai-play.js` : `monterJeuT01(hote)` et `monterJeuShaheen(hote)` montent le même jeu dans cette scène ; sans hôte, la page autonome reste disponible.
- Repère : hangar vers vallée = translation (22,6 ; −74,8). Porte extérieure à x 17,2, z −1.
- Retour : revenir à pied dans le hangar après s'être garé, ou Pause puis « Revenir au refuge ». L'engin est rangé à sa place s'il est resté dehors.

## Règles

- Le relief creusé vient de `tools/blender/porte-hangar/` (`percer.py`, `portail.py`, `degager_sas.py`). Ne pas retoucher les fichiers compressés à la main.
- Le refuge reste maître de ses objets : tout ce que `adopter()` change est rétabli par `rendre()`.
- Les reflets d'un engin baissent sous la falaise (`dessiner`), le soleil s'arrête au massif.

## Ce qui garde un chargement

- La sortie **à pied** : elle mène à `vallee.html`, la vallée de l'histoire, qui n'a pas la nouvelle entrée.
- Le casque VR, le mode de secours et un navigateur sans WebGL : ancien parcours par pages.
- Si l'on appelle l'engin avant la fin de sa préparation, un message demande de patienter près de lui.
