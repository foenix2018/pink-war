# Fluidité en haute qualité et stick Quest

## Rendu, sans retirer le décor
Le mode Haute qualité des iPhone, PC tactiles et Mac adapte d'abord la taille
du tampon 3D, pas les modèles, les textures, le HUD, ni les effets activés.
Au démarrage, plafonds de 720 000 pixels iOS, 1,12 M sur PC tactile et 1,55 M
sur Mac en campagne, avec garde-fous du mode concerné. Sur ralentissement
soutenu, la résolution baisse par petites étapes ; elle remonte lentement
quand la cadence redevient stable. Les modes avec budget dédié gardent leur
profil. Aucun changement de rythme ou de collision dans le jeu.

En XR, le compositeur garde la résolution choisie au lancement. Si le casque
le permet, le détail périphérique baisse après deux fenêtres lentes et
revient progressivement lorsque la cadence se stabilise. Le centre de
l'image, les textures et la géométrie restent en place. Le menu, les
journaux et le passage en arrière-plan ne servent pas à mesurer la cadence.

## Quest Touch Plus
Zone neutre radiale de 16 %. Le joystick de déplacement dose la vitesse :
petite poussée = marche ; pression vers l'avant = accélération progressive
vers la course à fond. Les diagonales avant fonctionnent aussi ; la marche
latérale et le recul conservent leurs limites. La poignée reste utilisable
comme raccourci de sprint ; la visée et l'accroupissement conservent leurs
limites. Après pause, perte de suivi ou interaction avec le menu, revenir au
neutre avant de reprendre le mouvement.

Raccordé à l'histoire (01/02 reconstruits compris), la Planque, l'Arène et
le stand via leurs contrôleurs XR respectifs. Tests WebXR simulé et
simulation réelle de déplacement, sans mesure de cadence sur les appareils
physiques et sans déploiement.
