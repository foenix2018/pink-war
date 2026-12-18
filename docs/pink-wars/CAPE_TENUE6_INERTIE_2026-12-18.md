# Tenue 6 : cape et tabard à mouvement avant / arrière fluide (18 décembre 2026)

Demande : « Donne un mouvement fluide à la cape avant arrière de la tenue 6. »

Module : `dist/personnage-cape-addon.js` (cape dorsale ET tabard avant, même simulation ; version `cape-inertie-1`).

## Avant
- Le tissu ne réagissait qu'à la vitesse annoncée par la locomotion et à un vent sinusoïdal : aucune inertie réelle du porteur.
- Pas d'intégration fixe (une seule étape bornée à 0,04 s) : à 20–30 images/s sur iPhone, le ressort avançait par à-coups.
- Les entrées (vitesse, pas de côté, virage) arrivaient brutes : un changement de direction faisait sauter la cible.
- Une jambe qui passait repoussait le tissu, puis celui-ci revenait d'un coup (claquement).
- Le tabard avant reposait sur les cuisses : la collision absorbait tout mouvement d'avant en arrière.

## Après
- **Inertie du porteur** : l'accélération réelle de l'attache (dans le repère du personnage, bornée à 30 m/s², lissée) pilote un balancier amorti, environ 0,5 Hz pour l'ourlet, transmis de rangée en rangée. Au démarrage, la cape dorsale traîne vers l'arrière ; au freinage, la cape et le tabard partent vers l'avant puis reviennent en oscillant doucement. Les pas de côté écartent le tissu latéralement.
- **Vers l'extérieur** : ce balancier s'applique après la collision avec les jambes, donc le tabard se décolle des cuisses sans les traverser. Vers le corps, il s'applique avant la collision.
- **Sous-pas** : intégration de 1/120 s au plus, image limitée à 0,06 s. Le mouvement reste régulier à basse cadence.
- **Entrées lissées** : vitesse, pas latéral et virage passent par un filtre exponentiel (5,5/s).
- **Jambes** : la poussée reste immédiate (pas de pénétration), mais le relâchement est amorti (7/s) au lieu d'un retour instantané.
- **Téléportation** (réapparition, changement de scène) : l'historique est remis à zéro, donc aucune secousse.
- Aperçus symétriques (galerie, vitrine) : inchangés, sans inertie.

## Mesuré (Node, héros GHJU, 60 images/s)
- Démarrage à environ 21 m/s² : ourlet de la cape jusqu'à 5,4 cm vers l'arrière.
- Freinage : cape jusqu'à 4,4 cm vers l'avant, tabard jusqu'à 5,9 cm vers l'avant.
- Écart maximal d'une image à l'autre : moins de 1,2 cm. Stable à 20 images/s.

## Tests
- `tests/470-cape-inertie.test.mjs` (5 tests).
- `366-heroes-reference`, `428-ultimate-visor-face-cape` et `m01bis-tenue6` passent toujours.
- `346-shadow-unit-game` : 2 échecs, déjà présents avant ce changement.

## Limites
- Vérifié en simulation et dans un navigateur à rendu logiciel seulement. La sensation du mouvement n'a été vue ni sur iPhone, ni sur Dell, ni sur Quest.
- Le gain de l'inertie (0,0055 par m/s²) et la fréquence du balancier sont des réglages à juger en jeu.
