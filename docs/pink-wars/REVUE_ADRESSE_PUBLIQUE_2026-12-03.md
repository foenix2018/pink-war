# Revue technique de mise en production · version consolidée
     
Le propriétaire a validé les modifications pour l’adresse publique. Cette validation ne change ni les résultats techniques ni les contraintes de la charte.
     
Base testée : commit Fusion campagne + atelier `aa2f748d7d7df351409b537c4598b22c4045aa13`, déploiement Preview sur Vercel. Le site public sert toujours son ancienne version.
     
Les trois abris qui figuraient explicitement comme « visualState: pending » ont été rendus dans le jeu sur profil Chromium iPhone 14 Pro paysage. Le contrôleur du jeu a parcouru le seuil dans les deux sens sans quitter son niveau. L’audit d’enveloppe et de collisions passe dans les trois cas. Les images prises depuis les portes et à l’intérieur ne sont pas des illustrations :
     
- M14, CONVERGENCE / SUPERVISION OPTIQUE (s14-pink-0) : arrivée depuis le couloir, entrée, sortie, console et éclairage visibles, altitude 68 m.
- M16, SAS PINK / CONTRÔLE DES ACCÈS (s16-access-0) : passage entrée/sortie, altitude 12 m ; nouvelle capture FPS et passage troisième personne. La première capture automatique a échoué avant de produire un fichier, puis a été réalisée directement depuis le navigateur.
- M20, SÉPARATION / TÉLÉMÉTRIE AEGIS (s20-sector-7-0) : entrée, sortie, poste et sas visibles, altitude 12 m. Ne pas confondre cet abri avec la chambre de CONVERGENCE ni avec la cinématique.
     
L’ancien test unitaire concernant les deux cylindres testait une maquette de navigation sans appliquer les transformations du chargement réel (normalisation du quartier et rénovation de la salle de bain). Sur la géométrie utilisée par le jeu, les deux parcours ont sept points depuis le départ jusqu’à leurs commandes, tous sur le même niveau. La proposition de correction garde les assertions et exécute la séquence réelle de préparation du plan.
     
Les trois contrôles ciblés ne certifient pas tous les secteurs des vingt niveaux et de la Planque. Aucun appareil physique n’était connecté pour mesurer les performances. Aucune approbation automatique du registre et aucune bascule de production n’ont été réalisées par cette vérification.
