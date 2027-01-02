# Jetpack : vol plus rapide et pose latérale (2 janvier 2027)

Demande : « change la position sur l'évolution latérale avec le jetpack et rend l'évolution en jetpack plus rapide ».

- **Vitesse** (`JETPACK_TRAVEL`, `locomotion.js`) : 4,4 m/s (2,2 avant), 7,6 m/s en course (4,8 avant), jusqu'à 7,2 m/s de côté (2,2 avant). Le facteur tactile / manette (× 1,25) s'ajoute comme à pied. Appliquée à tous les moteurs : commun, niveau 1 (`m01bis-play.js`) et niveau 2 (`m02bis-play.js`). Durée du réacteur, hauteur et vitesses au sol inchangées. **VR inchangée**, pour le confort.
- **Pose** (`hero-jetpack-pose.js`) : de côté, le corps se couche vers la trajectoire (48° au plus), le bassin s'oriente à moitié dans ce sens, la jambe du sens de la marche se replie et l'autre traîne, la tête reste presque droite et l'arme en visée. En diagonale, l'inclinaison totale reste celle du vol avant (69°).
- À garder : ne pas additionner les inclinaisons avant et latérale ; passer par `playerTravelSpeed({jetpack})` pour tout nouveau moteur.

Test `544-jetpack-lateral-vitesse`. Poses jugées sur images fixes ; aucun essai sur iPhone ni manette.
