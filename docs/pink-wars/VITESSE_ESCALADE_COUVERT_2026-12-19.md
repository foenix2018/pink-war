# Vitesse unique, escalade tolérante, accroupi automatique à couvert (19 décembre 2026)

Demande : « La vitesse de course n'est pas la même sur tous les niveaux. Quand j'escalade un obstacle faut que je sois
parfaitement aligné c'est chiant, facilite ça. À couvert si l'objet est [bas] alors je m'accroupis à couvert automatiquement. »
(« pas » lu comme « bas » : à confirmer.)

## 1. Vitesse
**Cause (code, rien mesuré sur appareil).** Les niveaux 3 à 20, la forêt, la ligne 9, l'arène… utilisent le moteur `ArenaGame` :
marche 2,2 m/s, course 4,8, accroupi 1,1, stick analogique jusqu'à 3,5, ×1,25 au tactile et à la manette.
Les niveaux 1 bis et 2 (`m01bis-play.js`, `m02bis-play.js`) calculaient leur propre déplacement : marche 2,9, course 4,6
(4,3 au clavier du niveau 2), accroupi 1,65 (niveau 1) ou 1,1, analogique 2,9 + 1,12, **sans** le ×1,25 tactile / manette.
Sur iPhone la course valait donc ≈ 6,0 m/s dans l'arène et 4,6 dans les niveaux 1 et 2.

**Correction.** `locomotion.js` : `playerTravelSpeed` (marche, course, accroupi, analogique, VR) et `travelScale` (tactile / manette),
appelés par `game-logic.js` ET par les niveaux 1 bis et 2 : une seule source. Mesuré dans le moteur (test 487) : clavier 4,8 m/s,
tactile 6,0, marche 2,2.
**Effet de bord à connaître :** dans les niveaux 1 et 2 la marche passe de 2,9 à 2,2 m/s (comme partout ailleurs) et la course
de 4,6 à 4,8 (6,0 au tactile). Si tu préfères une marche plus vive partout, c'est `PLAYER_SPEEDS.walk`.
Non unifié : l'inertie (les niveaux 1 et 2 démarrent / s'arrêtent sans amorti), les facteurs ×0,75 en arrière et sur le côté, et les
bonus de héros / nanos propres à chaque moteur.

## 2. Escalade / enjambement
`player-mantle.js` : `findPlayerMantle` ne tire plus un seul rayon droit devant. S'il ne trouve rien, il essaie un éventail
(±10°, ±20°, ±32°, ±45°, ±60°) ; le redressement face à l'obstacle se fait dès 70° d'approche (avant 59°) ; si on n'est pas
pile dans l'axe d'une caisse étroite, on se pose au plus près du centre du dessus au lieu de refuser. Le chapitre 13 (`legacy`)
garde son rayon unique. Ce qui n'était pas grimpable (mur haut, `mantle:false`, trop loin) ne l'est toujours pas.
Contrepartie : un saut près d'une caisse, à moins de 60° du cap, peut maintenant la grimper au lieu de sauter.

## 3. Couvert
Le moteur de couvert (`player-cover.js`) accroupissait déjà derrière un objet plus bas que l'œil (`low`, < 1,53 m).
Deux manques corrigés :
- les objets entre 0,78 et 1,02 m (muret, caisse basse, jersey) ne donnaient aucun couvert : ils en donnent un, accroupi ;
- l'accroupi automatique restait collé après avoir quitté le couvert : `autoCoverCrouch` (`locomotion.js`) relève le joueur en
  quittant le couvert (sauf s'il s'était accroupi à la main, ou sous un plafond bas). Branché dans l'arène, le niveau 1 et le niveau 2.
Les couvertures « emprise de salle » (`findFootprintCover`) ne donnent pas de hauteur : inchangées.

## Vérifications
- Test `487-vitesse-escalade-couvert.test.mjs` (8). `hero-mantle`, `hero-vault-controls`, `hero-mantle-m17`, `player-cover`,
  `third-person-aim`, `382`, `3832`, `3851`, `368`, `330`, `383` passent. Échecs déjà présents sans mes changements :
  `390-heros-blender` (1), `campaign-player-cover-wiring` (1), `334-dualshock` (1), `414-slide` (2).
- Niveaux 1 bis et 2 chargés dans Chromium logiciel : aucune erreur de module. Jeu rien rejoué à la main.
- Aucun essai sur iPhone, Dell, Quest, MacBook ni avec une vraie manette.
