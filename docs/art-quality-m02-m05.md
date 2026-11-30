# Direction artistique — PINK WARS M01 à M20

Exigence de livraison : aucun objet autonome visible ne doit être représenté par un cube ou parallélépipède générique. Un simple chanfrein, une couleur ou une texture ne constitue pas un modèle abouti. Les primitives internes sont permises uniquement comme composants d'un véritable assemblage (tôle, montant, traverse, vis, mur, dalle, collision invisible). Les objets doivent avoir une silhouette, des épaisseurs, assemblages, ouvertures ou détails fonctionnels cohérents. Aucun remplacement ne doit dégrader un modèle existant plus complet.

- M02 : accessoires d'enclave, marché, fret, façades et détails de service.
- M03 : dépôts, stockage, ateliers et mobilier de secteur.
- M04 : équipements JANUS, conduites, caisses et hangar de drones.
- M05 : métro, hall, protections, tourets et équipements des pompes.

Conserver les collisions, interactions, objectifs et routes. Optimiser les répétitions par géométrie partagée/instanciation, textures CC0 et profils mobiles; aucun téléchargement externe obligatoire pour démarrer.

- M06 : fonderie, ligne d'assemblage, conteneurs, pompes et machines.
- M07 : vestiges et véhicules abandonnés, équipements de la grotte.
- M08 : fret, chariots élévateurs, pupitres, drones stockés et repli mécanique.
- M09 : cultures hydroponiques, raccords et flexibles.
- M10 : pupitres et protections de l'esplanade HELIX.

## Validation obligatoire à chaque passe
Comparer le commit de référence 0c6e7f4a036d7b8175628c65b288e15f7fb05340 et le nouveau commit, à caméra identique dans le vrai jeu, même résolution, personnage, renderer et réglages. Chaque capture doit indiquer chapitre, zone, commit et moteur. Le dossier comparatif doit contenir les PNG d'avant et après. Ne jamais présenter un rendu conceptuel comme capture du jeu. Ne pas annoncer de conformité intégrale avant inspection de chaque zone et test de démarrage.

## Règles campagne entière (M01–M20)
- Aucun objectif ne doit être représenté uniquement par un anneau au sol. Une commande physique ou un équipement existant doit porter l'état et le libellé de mission; garder les effets de combat et de portail distincts.
- Les chapitres 11 à 20 utilisent également des protections à section profilée et assemblages de fixation; les chapitres 13 à 20 reçoivent des finitions murales qui n'empiètent pas sur les ouvertures.
- Les interactions et rayons existants restent autoritaires. Les nouveaux objets visuels doivent faire l'objet d'un contrôle en jeu des collisions, du positionnement, de la lisibilité et des performances.
- Le script de comparaison comporte également les premiers objectifs des chapitres 11–20. Ne pas présenter les captures comme disponibles avant exécution.

## Conception sonore (obligatoire, tous niveaux et planque)
Les règles graphiques ci-dessus sont cumulatives avec [le cahier des charges audio](audio-quality.md) : enregistrements réels prioritaires, licences vérifiées, spatialisation, boucles propres, variantes et comparaison en jeu. Les effets existants validés ne sont remplacés qu'après écoute comparative.

## Signalétique diégétique — règle cumulative, campagne et planque
Toute plaque, borne, affiche et enseigne doit identifier une fonction existante, s'inscrire dans le lore et être fixée à un support réaliste. La palette dépend d'abord de la fonction (danger jaune/noir, interdiction rouge, secours/évacuation vert, médical, transit, technique), puis de l'identité de la faction (AEGIS, ORDRE, HELIX, VEILLE). Les pictogrammes sont sobres, les dimensions et orientations existantes conservées ; n'inventer aucune flèche ni destination. Une plaque technique peut être peinte, rivetée, émaillée ou dans un boîtier lumineux. L'usure des zones abandonnées doit rester compatible avec la lisibilité. Les affiches papier et marquages au sol légitimes ne sont pas assimilés à des objectifs. Pas de cercle d'objectif isolé.
Cette passe raccorde les modules M12 à M20, M11, M02 (quartier et extension), M03 et planque à la bibliothèque world-info-panel ; les modules M01, M05, M09, M10 et signage.js partagent le rendu commun. La plaque du centre médical du M07 et les plaques des équipements physiques sont adaptées. Le rendu, les fixations, les flèches et les panneaux directement intégrés aux maillages Blender doivent être audités en jeu avant de revendiquer l'exhaustivité.

## Devantures et ascenseur
M02 : rails, coffres de rideaux métalliques, vitrines avec traverses et tablettes dans les ouvertures existantes. M14 : cabine mobile, garde-corps latéraux, guides fixes, éclairage, commandes et patins ; 30 pièces regroupées par matériau. Aucun changement de collision ou progression. Vérification du gabarit visuel et syntaxe, rendu réel non testé.

## Passe commune campagne
Plaques : ajustement de la taille des caractères selon leur largeur mesurée, conservation des flèches et de l'usure lors d'une actualisation, pattes de fixation arrière. Équipements communs : armoires et terminaux avec coque assemblée, panneau d'accès, charnières, poignée, socle et ventilation. Les modifications s'appliquent aux consommateurs des bibliothèques partagées, pas à chaque maillage Blender individuellement. Les comparatifs en jeu restent à réaliser.

## Passe infrastructures
M12 à M20 : les garde-corps et conduites existantes utilisent infrastructure-detail.js. Montants tubulaires, platines, colliers, mains courantes, brides, joints et manchons. Les segments de conduite et les axes des garde-corps sont conservés. Les murs industriels et du métro utilisant architecture-finish.js reçoivent des goulottes et brides de fixation restant à moins de 8 cm du mur, sans traverser les passages. Tests géométriques effectués sur segments représentatifs, pas un test de collision dans chaque scène. Les affiches narratives et maillages spécifiques restent à auditer.

## Règle permanente — arrivées des ennemis, campagne 01–20
Un ennemi est présent dès le chargement du niveau/point de contrôle, ou sort obligatoirement du portail électrique du M02. Interdiction de toute apparition instantanée visible en cours de mission (y compris les patrouilles tardives et les renforts). Réutiliser electric-portal.js et le contrôleur sonore portal-laser-audio.js, même design, couleur, effet et échelle standard 3,5 m. Le module campaign-arrivals réserve immédiatement les identifiants pour les objectifs puis attend l'ouverture complète (2,65 s, durée partagée avec M02), effectue une traversée de 0,70 s et active l'IA. Les ennemis en attente ne participent ni à la physique, ni aux attaques, ni à la visée, ni aux ombres tant qu'ils sont invisibles. Deux nouveaux portails en cycle simultané, fermeture incluse ; les portails scénarisés préexistants du M01/M02 sont conservés. Les anciens déclencheurs visuels des autres missions ne doivent plus être utilisés pour faire surgir un ennemi. Les positions des unités sont conservées ; si le passage de 1,1 m derrière le portail est bloqué, sortie au plan du portail sans traversée de mur. Pause : temps de charge figé. Tous les chemins du jeu réel (M01 Vesper, M01 classique, M02–M20) sont raccordés. Les modes d'arène hors campagne ne sont pas modifiés. Contrôles de syntaxe et simulation de file d'attente effectués ; rendu et progression complète à tester sur appareils cibles. Les tests de mission préexistants sans l'option runtime ne simulent pas encore cette temporisation.

## Galeries couvertes et façades M15
Trois galeries sur les tracés existants (Archives–Phase Enfants, Phase Enfants–Données, Données–Réacteur) : 32 pans de toiture inclinés, charpentes, garde-corps avec collisions, six panneaux directionnels, conduites, luminaires et trois centrales de ventilation. 104 travées de façade ajoutées aux cinq bâtiments. 44 collisions physiques nouvelles pour poteaux et garde-corps, identiques dans les deux profils. Contrôle numérique sur les segments de guidage échantillonnés tous les 0,5 m : 43 648 comparaisons, distance minimale aux nouvelles collisions 5,05 m. 2 496 appels de primitives de construction pour ces kits en normal, 1 912 en compact, hors détails des rails, conduites et panneaux ; regroupement instancié existant. Les petites pièces de parement, les toitures et équipements hauts sont décoratifs. 21 sources audio locales, trois nouvelles sources de ventilation utilisant le même fichier CC0 existant, atténuation selon abri, trois boucles simultanées maximum. Les 23 objectifs et quatre chemins secondaires sont conservés. Régression commune des portails : terminer une traversée existante avant expiration du créneau lors d'un saut de temps ; test ciblé exécuté sur trois unités. Rendu WebGPU, écoute et suite de tests complète non exécutés.
