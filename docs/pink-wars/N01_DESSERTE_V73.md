# Niveau 1 · Desserte du quartier des secours (V73)

Dix retouches sur la jonction : reprises de béton, joint affleurant entre les deux sols, caniveau, parements, lisses de protection, plinthes, platines, chemin de câbles, boîte de dérivation et balises latérales. Les murs ont été mesurés dans les deux maquettes de jeu. Aucun changement de collision ou d'objectif ; passage central libre et véhicule intact. Le quartier déjà préchargé est désormais visible dans l'ouverture depuis la desserte, sans attendre x>6 ni apparaître brusquement au milieu du passage.

Optimisation par indexation exacte du mobilier d'infrastructure des quatre ensembles (cour, hangar, rue, viaduc) : attributs reconstruits identiques aux anciens, même nombre de lots pour l'existant. La nouvelle desserte utilise quatre petits lots, les cartes existantes et aucune lumière dynamique. Comparaison incluant les nouvelles pièces : 775 288 contre 1 052 568 octets en Performance (−26,3 %), 864 496 contre 1 212 552 en Standard (−28,7 %). Il s'agit des buffers de géométrie des lots concernés et non des FPS ou de la mémoire totale du niveau.

Contrôles : vraie traversée de la sortie caserne jusqu'au quartier (étape 7→8), culling de la rue du côté visible, et vues avant/après cadrées pareil. Version locale, ne pas déployer sans demande.
