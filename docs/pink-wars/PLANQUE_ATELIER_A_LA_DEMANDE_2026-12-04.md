# AEGIS : démarrage sans les doublons animés de l'atelier

À l'entrée normale du refuge, les sphères de recharge visibles à l'avant de l'appartement restent en place. Les deux autres modèles animés, utilisés uniquement au poste de diagnostic, ne sont plus construits à l'ouverture sur téléphone ou en mode léger. Le banc, son écran et ses commandes ne sont pas allégés. Approcher de l'atelier au bon étage, appeler un compagnon, ou passer en vue d'ensemble suffit à afficher les modèles originaux. Une trajectoire en cours reste active même si on s'éloigne. Hors de portée, les modèles inactifs ne sont pas rendus ni animés ; leurs squelettes sont réutilisés si on revient. Le comportement ordinateur et VR reste complet.

Vérification sous Chromium (profil iPhone 14 Pro, WebGL logiciel), même entrée et même caméra :
- Triangles envoyés pour l'image : 800 038 → 750 006.
- Appels de dessin : 561 → 538 ; géométries WebGL chargées : 368 → 345.
- Captures identiques pixel pour pixel, aucun échec réseau local ou erreur JavaScript.
- Banc et deux modèles reconstruits au retour à l'atelier, appel et rappel de GAB-1 vérifiés en jeu. Les tests de transition avancent la simulation jusqu'au diagnostic et au retour, pour les deux compagnons.
- 38 tests sur le démarrage, l'atelier, le gym, les tenues, la navigation et la VR. La stabilité Safari sur un iPhone physique nécessite toujours un essai appareil.

Le correctif précédent sur la résolution de départ, la ville et la tenue reste inclus. Aucun déploiement Vercel. Prochaine mesure : répartir les gros lots Blender statiques par zones visibles sans modifier les surfaces, la signalétique, les collisions ou les installations.
