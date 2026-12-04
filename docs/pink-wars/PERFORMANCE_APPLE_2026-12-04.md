# Pink Wars | Protocole de fluidité Mac M2 et iPhone 14 Pro

## Correctif du réglage partagé

En mode « Performance », le moteur pouvait auparavant allouer jusqu’à 2,4 millions de pixels sur Mac, contre 1,1 million en « Auto », et activer les ombres. Le profil partagé « Performance » plafonne désormais à 850 000 pixels sur ordinateur, sans anticrénelage supplémentaire ni ombres dynamiques. « Faible » sur Mac garde également un budget inférieur à « Auto ». Sur téléphone, les profils d’économie portent uniquement sur la surface 3D : limite de 0,90 en Faible et de 0,82 en Performance, interface inchangée. Haute définition, backend de compatibilité iOS et profil Quest explicitement conservés.

Le réglage est utilisé par les 20 chapitres, la planque et le moteur du stand. Un réglage partagé ne démontre ni les performances de chacun de ces secteurs, ni un gain de fréquence sur du matériel physique. Le stand possède aussi un contrôleur autonome qui peut réactiver les ombres, à traiter et mesurer séparément.

## Points à mesurer ensuite

- Stand : comparer ombres des quatre projecteurs et ombres de contact à éclairage identique ; examiner la cadence lors du premier mouvement d'une cible et après chauffe.
- Planque : isoler le deuxième rendu de la ville à travers les fenêtres. La cadence nominale de 15/24 Hz n’est pas une limite quand la caméra se déplace. Mesurer puis plafonner le passage hors écran et ne le lancer que si une baie utile est visible.
- Campagne : vérifier durée de trame et passages de rendu scène par scène ; regrouper la géométrie lointaine et adapter eau, particules, transparences et ombres avant de simplifier les éléments proches. Les temps de démarrage, gels isolés et baisses soutenues sont des problèmes distincts.
- Comparer sur Mac M2 et iPhone 14 Pro physiques : même sauvegarde et même parcours en deux réglages, note de la version et du backend, puis mesure après chauffe. 60 i/s = 16,7 ms par trame ; 30 i/s = 33,3 ms. Employer Safari Web Inspector pour distinguer temps JS, rendu et chargement. Les captures logicielles ne sont pas un test FPS matériel.

Sur le banc cloud, une scène figée de la crête et de la planque conservait respectivement 320 et 438 appels de dessin avec une taille de rendu réduite de 852×393 à 613×282. Le gain de temps n’était pas stable sur SwiftShader ; réduire les pixels ne supprime pas le travail de soumission de scène. Aucune intervention Vercel : branche dédiée exclue du déploiement automatique.
