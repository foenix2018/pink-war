# Les Sables muets : Archives du Secteur Zéro
## Revue de la zone
- Accès par la porte du fond après interception du relais. Le bureau sert à consulter les 18 fichiers, lire les schémas et copier les ordres. Le plan NOX-1 reste dans sa propre station.
- Terminal : coque moulée Blender, clavier incliné avec lecteur séparé, piètements ventilés et câbles dans un conduit jusqu’au sol. Acier noir et gris, éclairage blanc, matériaux existants.
- Le plan holographique représente le noyau et ses dépendances et apparaît après la copie des ordres. Il remplace la sphère. Les 48 témoins des baies gardent leur apparence, leur orientation et leur interverrouillage d’alimentation.
- Les circulations, le volume de collision du bureau, le colimaçon, les renforts, le menu et l’ordre du scénario sont préservés.
## Preuves avant publication
Comparatif WebGL sur les mêmes deux caméras, depuis la version précédente locale basée sur `ee219e888257c1589ee8d1590673abf856377a89` avec le lot interlude `9c4f03e16b085d99f73837885c07b3a5b0ce1bbb` (arbre). Capture et source Blender dans la livraison.
Un test du moteur de marche couvre porte fermée, passage ouvert, approche du pupitre et arrêt contre le bureau. Dans un navigateur avec viewport et tactile émulés, la reprise au checkpoint ouvre le terminal de jeu, affiche la liste des 18 fichiers, ouvre un schéma et copie les ordres (étape 6). Pas de mesure de FPS sur iPhone physique, ni revue complète de l’interlude.

Profil léger : 576 → 96 triangles pour les 48 voyants, et sphère remplacée par une seule géométrie de lignes. Vues réelles poste et travée : 38 413 → 38 301 et 47 145 → 47 033 triangles ; 67 → 72 et 78 → 83 appels à cause des matériaux détaillés. Nombre de sources lumineuses inchangé.
