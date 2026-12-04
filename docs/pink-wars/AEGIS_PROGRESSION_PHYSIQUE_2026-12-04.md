# Entraînement et progression physique au refuge AEGIS

Chaque séance terminée compte pour le personnage actif. Le niveau physique progresse jusqu’à 100 séances. Le nombre de séances et la durée cumulée des séances complètes restent enregistrés après ce palier. Les compteurs des anciennes sauvegardes alimentent le nombre de séances. Les sauvegardes antérieures ne contenaient pas de durée cumulée.

Les maillages civils utilisent une déformation locale pondérée par les os. Le volume des épaules, des bras, du dos et des jambes évolue selon la progression. La position des os, le visage, les prises en main et les semelles conservent leurs données d’origine. La déformation est atténuée sous les armures pour respecter les dégagements mécaniques. Les buffers sont mis à jour à la lecture de la sauvegarde et à la fin des séances.

LYLU en civil a sa propre déformation depuis la version 431 (`lylu-civil-fit.js`). Le t-shirt et les manches sont réajustés à une silhouette athlétique. La progression suit l'anatomie : épaules, poitrine, dos, bras, avant-bras, cou, cuisses, fessiers et mollets prennent du volume, la taille presque pas. Le t-shirt reste sur le pantalon, le bras dans la manche et le col sur le cou. Le râtelier dorsal suit le dos. Détails et mesures : [proportions de LYLU civil](../lylu-civil-proportions-431.md).

En campagne, la condition maximale augmente les dégâts de corps à corps de 25 % et la vitesse au sol de 10 %. Les dégâts qui atteignent la santé diminuent de 15 %. Le calcul reste indépendant des droits de saut, de vol et de protection liés aux tenues.

Le mur ouest accueille le suivi d’activité. La console affiche les séances, le temps cumulé, le chronomètre de la séance en cours et les bonus. Le tapis de course utilise la cadence du clip de course. Le tapis de gym propose des squats au poids du corps. Les deux approches ont été contrôlées sur le plan de navigation chargé par le jeu, avec le rack, le rameur et les haltères en place.

## Vérification

Les tests ciblés couvrent la migration, la progression jusqu’à 100, les séances interrompues, la séparation entre les personnages, la déformation et les effets dans la simulation de campagne. Essais de fin de séance sur le tapis de course et de rechargement de la sauvegarde en Chromium sur ordinateur et avec un profil iPhone émulé. Rendu de l’écran et des appareils testé avec le backend WebGPU logiciel. Les performances sur appareils physiques restent à mesurer.
