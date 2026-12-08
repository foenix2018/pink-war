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

## Passe Ultra Mac

- Le niveau de détail, les textures, le bloom et les cartes d'ombres restent
  en Ultra, notamment quatre projecteurs du stand en 1024². La résolution
  de la scène Retina (pas du HUD) s'adapte entre 72 % et 100 % du tampon
  plafonné à 1,45 Mpx ; le tampon HDR WebGL passe de 4 à 2 échantillons.
  Ni l'adaptation ni la compatibilité WebGL 2 ne basculent le décor en Économie.
- Le stand ne recalcule plus de cartes d'ombres pour une pose de cible
  identique. Un mouvement, un retrait de cible, le chargement du rack,
  un changement de vue ou l'activation des ombres restent pris en compte.
  Les pièces fixes identifiées sont regroupées par matériau et par travée,
  sans changer leur géométrie, leur texture ni leur collision.
- À la Planque, la carte soleil en 1024² est rafraîchie hors XR toutes les
  ~83 ms en déplacement et ~170 ms au repos. Les transitions importantes
  invalident immédiatement son cache. Le décor hors champ est écarté par
  secteur sans modifier les matériaux ni retirer les objets de la scène.
  Le rendu de l’aperçu des tenues est inchangé : son optimisation n'est pas
  incluse dans cette livraison.
- Comparaison Chromium logiciel avec profil Mac Retina Ultra, 880 × 550 :
  1 936 000 → 1 448 373 pixels internes (~25 % en moins). Au stand, après
  remplissage du cache, les poses stables réutilisent leurs cartes d'ombres.
  À la Planque, entre rafraîchissements, le rendu réutilise la même carte
  soleil. Le nombre d'images/s sur le MacBook M2 physique reste à mesurer.
