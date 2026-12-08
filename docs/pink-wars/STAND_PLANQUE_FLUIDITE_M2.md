# Fluidité MacBook M2 — stand et Planque

- Les préréglages Mac allégés passent à un tampon 3D de 380 000 pixels
  maximum en Automatique (300 000 en Performance). Ni le HUD ni la
  définition des assets ne changent ; les profils mobile, VR et Haute
  qualité gardent leur réglage. WebGL 2 est privilégié en Mac allégé à
  l'arrivée directe au stand et à la Planque.
- Au stand, les mains FPS restent animées. Le corps invisible n'est plus
  posé chaque image et les lumières extérieures inactives ne sont plus
  envoyées au shader. À faible fréquence d'images, les déplacements
  et la minuterie des cibles consomment le temps écoulé en petits pas.
- À la Planque, le bras de caméra écarte les murs qui ne peuvent pas
  l'intersecter ; les vantaux immobiles ne renvoient pas leurs buffers.
  Les présentoirs sont détaillés à portée de la caméra en mode Mac
  allégé. Les sphères d'atelier en attente ne s'animent qu'à proximité ;
  un appel à l'atelier, les portes et les collisions ne changent pas.
- Contrôles dans Chromium logiciel : les deux entrées démarrent, un
  même écran à 960×600 passe de 576 000 à environ 379 000 pixels 3D.
  La qualification est testée à 10 et 60 images/s côté simulation ;
  pause, itinéraire, récupération et rangement de la tenue ont été
  vérifiés dans la Planque. Ces mesures ne sont pas des FPS matériels.
