# Fin de mission et destruction sonore des robots

Base : `90887d7e94362e9d403f52464fc068ecaeb69e46`. Branche cumulative, non déployée sur Vercel.

## Une seule feuille après la mission
- Les 20 missions utilisent la même feuille, avec un texte propre au chapitre : **Bilan**, **Ce qu’on a appris**, **Suite à donner**. Aucune image, aucune statistique, un seul **Retour au refuge**.
- La Ligne 9 retrouve le même enregistrement de progression que le reste de la campagne. Du niveau 1 au 19, le retour reprend le sas AEGIS avec le même personnage, le profil graphique et l’équipement existant.
- Le niveau 2 garde la décision entre les prisonniers et les archives avant d’afficher la feuille. Le compte rendu reflète le choix enregistré. Au niveau 20, le film et le post-générique restent disponibles dans le déroulé ; l’action de passage à la feuille n’est visible que pendant le film. Aucun contrôle supplémentaire sur la feuille.
- Les écrans d’échec et de démarrage, le prologue et les modes hors-campagne ne sont pas modifiés.

## Robots
- Un seul bruit d’explosion, synchronisé avec l’effet visuel déjà présent. Un à trois petits impacts métalliques sont joués au premier contact de fragments distincts avec le sol, espacés d’au moins 75 ms. Le drone tombe avant l’explosion ; aucun ancien son de mort ne se superpose.
- Variation par châssis et atténuation par distance conservées. Les interrupteurs gardent leur nouveau clic. Aucun changement de dégâts, de score ou d’équilibrage. Aucun nouvel enregistrement incorporé : foley dérivé des fichiers locaux déjà crédités dans `dist/audio/combat`.
- Tests consacrés à la narration, à la progression, aux débris et au routage du son. Écoute d’essai constituée des effets isolés de trois châssis, sans musique ni simulation d’explosif réel.
