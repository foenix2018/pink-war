# Saut : une vraie impulsion, plus de course en l'air (2 janvier 2027)

Demande : « Le mouvement saut sur place est très rigide et n'a aucune impulsion […] et en plus les jambes continuent à courir en l'air. »

## Causes
- Le corps quittait le sol dès l'appui, sans flexion ni poussée visible.
- Les héros en tenue civile n'ont pas de mouvement de saut dans leur modèle. GHJU n'avait pas le squelette de campagne qui en fournit un, et la vallée, la sortie à pied, le 4x4 et le Shaheen le refusaient (`followCampaign:false`) : la course continuait en l'air.

## Ce qui change
- `hero-jump.js` : sur place = flexion, bras en arrière, poussée des deux jambes, bras lancés, genou qui monte, réception amortie. En courant = appel d'un pied, genou avant lancé, foulée tenue, réception sur le pied avant et course reprise sur ce pied (`landOn`, `hero-locomotion.js`).
- **Physique inchangée** (hauteur, durée, double saut) : seul le corps affiché part en retard (`jumpPose.lag`) puis rejoint la hauteur réelle.
- `lylu-civil-hideout.js` : squelette de campagne pour GHJU et LYLU ; l'allure civile se fige en l'air.
- `posture-visual.js` : la caméra d'épaule attend l'impulsion, dans tous les niveaux qui passent par `visualStance` et `smoothShoulderBoom`. Vue FPS inchangée.

## À garder
- Ne pas repasser `followCampaign:false` pour un héros qui marche ou saute à pied.
- Toute nouvelle caméra d'épaule passe par `visualStance` et `smoothShoulderBoom`.

## Vérifications
Test `543-saut-impulsion`, test `368-hero-jump` adapté (les bottes touchent le sol affiché pendant l'impulsion). Images fixes en rendu logiciel ; aucun essai sur iPhone ni manette.

## Correctif : jambes renversées après un saut en courant
L'allure civile était mise en pause en l'air avec une vitesse d'animation de 0. Three.js la considère alors comme arrêtée (`isRunning()` faux) : la course ne repartait pas à la réception, et la correction des appuis s'additionnait à elle-même à chaque image. La pause vaut désormais 0,0001 et l'allure courante est toujours relancée. **Ne pas remettre 0.** Le test suit la course 7 s après le saut.
