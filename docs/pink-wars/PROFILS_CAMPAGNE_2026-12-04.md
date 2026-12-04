# Pink Wars : garder le profil graphique entre les missions

Chaque point d'entrée de campagne lit le même réglage. Un choix explicite
dans le lien prend la priorité sur le réglage sauvegardé, sans l'écraser.
Sans choix valide, le jeu reprend la préférence sauvegardée, ou Auto.

- La planque transmet le réglage aux 20 chapitres et au stand.
- Le retour à la planque via le débriefing et le retour depuis le stand
  gardent la qualité, le personnage et le choix compatible WebGL.
- Une modification volontaire depuis le menu sauvegarde le nouveau profil
  sans réécrire le son, la sensibilité ou la sauvegarde de la campagne.
- Les anciens liens `normal`, `equilibre` et `ultra` restent valides.
- Le mode Performance n'est plus confondu avec Économie. En particulier, il
  garde son plafond iPhone de 0,82 et son plafond Mac de 850 000 pixels.
- Auto peut garder des budgets différents suivant les appareils. Les douze
  premiers chapitres conservent le plafond mobile prudent qui y existait.
  La politique de sécurité WebGL/WebGPU et les biseaux/ombres des lots
  précédents sont conservés.

Le test de continuité vérifie les cinq profils sur les 20 chemins de
campagne, le stand et la planque sans changer les collisions ni le jeu.
Le test historique de guidage à pied sur le niveau 1 (`340-level-route`)
reproduit la même assertion sur la base avant le changement ; il n'est pas
compté parmi les contrôles ci-dessus.
