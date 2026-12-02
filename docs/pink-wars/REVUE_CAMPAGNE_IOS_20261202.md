# Pink Wars : revue de la campagne et de l’expérience iOS

La campagne 01–20, la Planque AEGIS et le stand de tir sont tous dans le périmètre. La liberté créative n’enlève pas l’identité existante du jeu ni les garanties de jouabilité. La revue détaillée du niveau courant précède celle du niveau suivant. La planque et le stand sont des parcours séparés.

## Définition d’une zone vérifiée

1. **Lieu crédible.** Silhouettes lisibles, volumes modélisés, détails et éclairages justifiés par les équipements. Pas de forme primitive de substitution, ni de cercle d’objectif au sol. Un marquage fonctionnel (piste, signalétique de sécurité, cible physique) n’est pas un déclencheur.
2. **Sol cohérent.** Surface identifiée par son usage, matériau à échelle réelle, joint et raccord motivés, relief et rugosité assortis. Vérifier les grandes surfaces à hauteur d’œil et au ras du sol. Pas de changement de collision pour une simple texture.
3. **Ambiance.** Chaque secteur a des sources, une lumière et une acoustique cohérentes. Clarté de la progression et du HUD, sans lecture brouillée par le spectacle visuel.
4. **iOS d’abord.** Entrée réelle, HUD lisible dans les zones sûres, gestuelle tactile, caméra, collisions, objectifs, pause, reprise et chargements. WebGPU si disponible et repli WebGL. Un navigateur émulé ne simule ni les performances du GPU d’iPhone ni tous les comportements de Safari ; un appareil physique doit être identifié pour attester du résultat.
5. **Preuve et livraison.** Avant/après de la vraie scène, cadrage et qualité constants, plus tests ciblés. Noter le commit et les limites. Aucun passage public si le contrôle de production échoue ; vérifier l’aperçu Vercel sur le bon projet si disponible.

## Registre de suivi

- **M01 :** revue logicielle du premier chapitre rebâti autour de la Caserne 07 et des Archives. Revêtements, acoustique des pas, reprise au hangar, contrôles et sauvegarde vérifiés. Voir [journal M01](M01_DERNIER_SIGNAL_REVUE_20261202.md).
- **M02 :** revue logicielle terminée. Sols cohérents sur dix secteurs, trottoirs, mobilier technique, pause et reprise, avec progression jusqu’au convoi en iPhone émulé. Voir [journal M02](M02_BAS_NIVEAUX_REVUE_20261202.md).
- **M03 :** revue logicielle terminée. Douze traitements de sol, rampe de chargement praticable, gestes sur iPhone émulé, escorte et point de contrôle vérifiés. Voir [journal M03](M03_CONVOI_REVUE_20261202.md).
- **M04 :** revue logicielle terminée. Neuf sols, suppression des chevauchements, deux rampes, relais et stabilisateurs, pause, reprise et archive finale en iPhone émulé. Voir [journal M04](M04_PROTOCOLE_REVUE_20261202.md).
- **M05 :** revue logicielle terminée. Vingt espaces traités, accès P9 dégagé, descente, reprise, vidanges et extraction vérifiées en iPhone émulé. Voir [journal M05](M05_LIGNE_NOYEE_REVUE_20261202.md).
- **M06 :** revue logicielle terminée. Sept sols refaits, palier du pont corrigé, reprise, deux rampes et parcours jusqu’au départ AEGIS vérifiés sur iPhone émulé. Voir [journal M06](M06_COEUR_ACIER_REVUE_20261202.md).
- **M07 :** revue logicielle terminée. Quatre familles de sols, Centre et cour matérialisés, gué franchi, documents et évacuation contrôlés en iPhone émulé. Voir [journal M07](M07_MEMOIRES_LOCALES_REVUE_20261202.md).
- **M08 :** revue logicielle terminée. Onze sols, alarme sur pupitres et rambarde de toit dégagée ; deux rampes, reprise en supervision et fin contrôlées sur iPhone émulé. Voir [journal M08](M08_ORDRES_JANUS_REVUE_20261202.md).
- **M09 :** revue logicielle terminée. Dix terrasses, six finitions, bords de ravin et titre de pause corrigés ; dix liaisons et neuf objectifs jusqu’à l’évacuation vérifiés sur iPhone émulé. Voir [journal M09](M09_JARDINS_SUSPENDUS_REVUE_20261202.md).
- **M10 :** revue logicielle terminée. Dix sols, raccord AEGIS corrigé, huit objectifs et les 43 jalons du trajet jusqu’au quai vérifiés sur iPhone émulé. Voir [journal M10](M10_COURONNE_HELIX_REVUE_20261202.md).
- **M11 :** revue logicielle terminée. Consoles, ciel, sols, ambiances et parcours inspectés ; contrôle sur iPhone/Quest physiques reste à faire. Voir [journal M11](M11_TRAVERSEE_REVUE_20261202.md).
- **M12 :** revue logicielle terminée. Dix secteurs, douze objectifs, reprise et marche réelle vérifiés ; rendu du dôme vérifié en WebGPU logiciel. Contrôles sur appareils physiques en attente.
- **M13 :** revue logicielle terminée. Onze zones, 22 objectifs, 91 passages et architecture rendue contrôlés. Appareils physiques en attente.
- **M14 :** revue logicielle terminée. Sols, accès PINK, 138 parois, 22 objectifs, 61 passages et reprise à l’ascenseur contrôlés. Appareils physiques en attente.
- **M15 :** revue logicielle terminée. Sols et quatre sentiers, 23 objectifs, 76 points du trajet, 206 parois et reprise contrôlés. Voir [journal M15](M15_QUATRE_ENFANTS_REVUE_20261202.md).
- **M16 :** revue logicielle terminée. Sols, refuge et vrai sas PINK, 22 objectifs, quatre archives secondaires et reprise vérifiés. Voir [journal M16](M16_CE_QUI_RESTE_REVUE_20261202.md).
- **M17 :** revue logicielle terminée. Neuf quartiers, pavés, postes modélisés, 21 objectifs, quatre archives et reprise sur profil iPhone émulé. Voir [journal M17](M17_SOULEVEMENT_REVUE_20261202.md).
- **M18 :** revue logicielle terminée. Sols de HELIX, puits modélisé et état d’isolation, 21 objectifs, quatre archives et reprise sur profil iPhone émulé. Voir [journal M18](M18_PRIX_LIBERTE_REVUE_20261202.md).
- **M19 :** revue logicielle terminée. Sols, trois relais, visage sculpté, 21 objectifs, quatre archives et reprise sur profil iPhone émulé. Voir [journal M19](M19_DEBRANCHER_UN_DIEU_REVUE_20261202.md).
- **M20 :** revue logicielle terminée. Neuf secteurs, cabine de télémétrie et quatre portes, 22 objectifs, quatre archives et épilogue vérifiés. Voir [journal M20](M20_DERNIERE_VEILLE_REVUE_20261202.md).
- **Planque :** premier lot de sols, éclairage et gestes tactiles vérifié dans le jeu. **Stand de tir :** premier lot de dalle, éclairage et HUD paysage vérifié dans le jeu. Revue intégrée terminée côté logiciel ; tests physiques et approbation de production reportés. Voir les journaux liés dans le dossier.

- **Planque, deuxième lot :** quai logistique modélisé et sol dégagé ; pause, restitution de tenue et navigation éprouvées en iPhone émulé.
- **Stand, deuxième lot :** plaques fixes sur les commandes de cibles, activation tactile contrôlée.
- **Arsenal :** VORTEX, Prisme AEGIS et Impulsion intégrés à l’atelier ; leur sauvegarde repose sur la progression existante.

- **Stand :** boucle jouable vérifiée sur iPhone émulé paysage, dont une cible touchée (160 points), pause/reprise et nouvelle partie à zéro. Validation sur appareil physique non réalisée.

- **Arsenal, deuxième lot :** silhouettes et supports de montage du NEXUS et du THORN vérifiés en WebGL ; viseurs et cellules remplacent les pièces d’origine.

- **Planque / Stand, vérification intégrée :** HUD harmonisé, bibliothèque, récupération, retour au sas et sauvegarde vérifiés en iPhone émulé. Accès à l’atelier depuis l’armurerie et persistance Prisme/Impulsion vérifiés sur un profil isolé. Voir [journal HUD et atelier](PLANQUE_HUD_ET_ATELIER_2026-12-02.md).
