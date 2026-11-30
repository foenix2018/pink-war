# Cahier des charges audio — PINK WARS et RED LINE HEAT

Norme cumulative de création et de livraison, applicable à toute nouvelle passe de développement (campagne entière, modes de jeu, menus, VR/AR selon le produit).

## Sources prioritaires
- Freesound : https://freesound.org/help/faq/ — vérifier la licence de chaque enregistrement. CC0 prioritaire ; CC BY admis avec attribution complète.
- BigSoundBank : https://bigsoundbank.com/licenses.html — fichiers explicitement gratuits et libres, licence équivalente au domaine public ; vérifier la fiche.
- Kenney : https://kenney.nl/support — packs CC0, interfaces, impacts et effets numériques.
- Sonniss : https://sonniss.com/gdc-bundle-license/ — qualité professionnelle, utilisation synchronisée sous licence applicable à la date du téléchargement, pas une licence CC0. Vérifier les conditions de distribution et conserver la version de licence. Ne pas publier les fichiers bruts ni les exposer comme bibliothèque téléchargeable.
- Sources secondaires : OpenGameArt, Openverse, Pixabay, Mixkit, ZapSplat ; vérifier individuellement droits, attribution, redistribution et conditions de compte. Ne pas assimiler « gratuit » à « libre ».

## Contrôle obligatoire des droits
CC0 et équivalents documentés sont privilégiés pour GitHub et Vercel. CC BY admis si auteur, titre, URL source, licence/version et modifications sont crédités dans le jeu et dans les fichiers de crédits. CC BY-NC, droits inconnus et licences incompatibles sont exclus. Un dépôt privé ne dispense pas de respecter les droits de redistribution. Pour les jeux web, un fichier livré au navigateur peut être récupéré : ne pas considérer une URL privée ou un encodage comme une protection juridique suffisante.
Pour chaque fichier : ID stable, titre, auteur, URL de fiche, licence et URL/version, date de récupération, fichier original, transformations, empreinte SHA-256, chemin d'intégration, catégorie, variantes, statut de validation et justification de redistribution. Aucun téléchargement massif ou contournement de restrictions.

## Qualité de conception
1. Priorité aux enregistrements réels pour véhicules, environnement, mécanique, pas, eau, feu, matériel, impacts. Effets de science-fiction : enregistrements transformés et superposés autorisés. Synthèse originale uniquement pour les sons sans équivalent réaliste, ou repli provisoire explicitement identifié ; ne jamais présenter une synthèse comme un enregistrement.
2. Spatialisation 3D à partir de la position réelle de la source et de la caméra/tête : atténuation selon la distance, orientation, occlusion, réverbération adaptée aux lieux ; HRTF lorsque disponible, profil compact sinon. Interface et musique non spatialisées.
3. Boucles : points de raccord audités, fondu enchaîné si nécessaire, aucun clic ni silence au raccord, transitions de régime cohérentes. Variations pour pas, impacts et machines (viser 4 à 8 prises si disponibles, éviter la répétition immédiate ; pas de modification de hauteur pour les signaux opérationnels dont le timbre est significatif).
4. Mixage par bus : ambiance, véhicules/mécanique, effets, voix/radio, interface, musique. Prioriser voix et alarmes essentielles ; contrôler les crêtes et éviter la saturation. Arrêter et libérer les sources à la sortie du scénario. Déclenchement après geste utilisateur, pause et reprise fiables.
5. Conserver les masters hors du chargement initial. Préférer mono pour les sources ponctuelles, stéréo pour les ambiances. Formats adaptés aux navigateurs cibles (AAC/MP4 ou MP3 de repli, Opus si décodage vérifié), débit et durée raisonnables. Cache des buffers décodés, préchargement local par niveau, plafond de voix et profil mobile/VR. Pas de dépendance à un CDN tiers au moment de jouer.
6. Validation : comparer audio avant/après à position, réglages et action identiques ; tester les raccords, les variantes, le mute, le volume, la latence et la mémoire sur iPhone 14 Pro, Mac M2 et Quest 3 quand pertinent. Rapport par élément avec source et licence, résultat et limites. Ne pas annoncer de remplacement sonore avant intégration réelle et écoute.

## PINK WARS — priorités
- 20 niveaux et planque : ambiance par zone (rue abandonnée, métro, forêt, fonderie, laboratoire, refuge), matériaux de pas, portes blindées, ascenseurs, ventilateurs, pompes et générateurs, consoles et interrupteurs physiques, drones/robots (moteurs et servos), impacts, boucliers et résonance.
- Attacher le son aux événements réels (ouverture, validation, déplacement, impact) et non à un marqueur fictif. Garder les objectifs, progression, animations, lore et sons approuvés.
- Audit initial : door-audio.js et portal-laser-audio.js référencent des échantillons existants ; enemy-shutdown-audio.js est procédural ; niveau12.js synthétise notamment pluie, vent, eau, feu et générateurs. Vérifier les crédits existants avant toute modification. Ne pas déclarer ces sons déjà remplacés.

## RED LINE HEAT — priorités
- Diesel (ralenti/accélération/charge), sirènes, moteurs aéronautiques, radio, incendie, hydraulique, pompe, eau et mousse, respiration ARI, alarmes NRBC et pas avec EPI.
- Adapter aux états physiques simulés : régime, débit, pression, distance, habitacle/extérieur, ARI et équipements. Ne pas altérer les signaux opérationnels ni rendre les communications radio inintelligibles ; pas de messages opérationnels réels confidentiels.
- Vérifier les scénarios CFR, PIAP, NRBC, conduite, VR et AR. Distinguer une source audio réelle d'un son simulé et valider la fidélité pédagogique.

## Règles graphiques inchangées
Aucun objet autonome générique, aucun cercle au sol servant seul d'objectif, ressources PBR/CC0, modélisation fonctionnelle, conservation des collisions et objectifs, optimisation mobile et comparatifs réellement exécutés.

## Passe nature — 30 novembre 2026
- Cinq fichiers importés localement : trois prises gravier (Anthousai), cascade (nsmusic), vent (florianreichelt). Voir dist/audio/cc0-nature/manifest.json et les fiches Freesound ; vent corroboré par le registre CC0 du miroir. Empreintes Git identiques au miroir.
- Module commun : boucle de vent issue d'un fichier au lieu du bruit généré, fondu de raccord .65 s, cache par contexte, distance et panoramique de la cascade du M07. Pas de repli synthétique pour ces deux sources. Le format Ogg doit encore être testé sur les appareils cibles.
- Les anciens pas métalliques et le mix tarmac sont documentés dans dist/audio/footsteps/PROVENANCE.md (CC BY 3.0 et CC0 pour la couche gravier). Le mix tarmac n'est pas une prise d'asphalte réelle. Conserver les crédits et les notices.
- Les sons procéduraux de machines, drones et alarmes historiques restent à remplacer par des sources validées. Aucun remplacement audio global ni validation auditive complète n'est revendiqué.

## Passe signalétique et mécanique — 30 novembre 2026
Le niveau 12 utilise le fichier audio/cc0-machinery/generator.ogg (KVV_Audio, Freesound 748274, CC0 1.0, extrait bouclé du miroir omg-audio), ainsi que la cascade CC0 locale pour ses sources d'eau ; suppression du doublon de vent synthétique. Le titre source mentionne diesel mais la description indique un générateur à essence d'environ 6 kW : aucune revendication de fidélité diesel. Les autres synthèses historiques subsistent. Ventilation CC0 candidate : https://freesound.org/people/lllBabaBooeylll/sounds/536942/ ; fichier non récupéré. Les tests de décodage Ogg et écoute comparative sur iPhone restent obligatoires.

## Ventilation M13
Fichier CC0 air-vent.mp3 importé depuis le miroir documenté (voir vent-manifest.json), licence originale confirmée sur Freesound 536942. Boucle documentée .25–9.25 s ; six positions conformes aux ventilateurs du toit, deux voix spatiales locales maximum partagées avec les autres machines. Le groupe électrogène local remplace sa synthèse au niveau 13 ; vent artificiel redondant supprimé. Les autres synthèses historiques ne sont pas encore toutes remplacées.

## Campagne entière — profils de mixage
Les vingt chapitres et la planque possèdent des profils distincts. Le module commun remplace le bourdonnement oscillateur par la ventilation CC0 locale (air-vent.mp3), atténuée selon le profil et les installations déjà renseignées ; M07 extérieur et M13 déjà sonorisé sont exemptés pour éviter les doublons. Le sifflement synthétique d'ascenseur est retiré en attendant un enregistrement de treuil approprié. Les sons historiques de drones et alarmes ne sont pas encore remplacés. Aucune nouvelle ressource sonore importée dans cette passe ; réutilisation des fichiers autorisés existants. Écoute et performance sur appareils cibles restent à valider.

## Passe moteurs
Deux fichiers Kenney Sci-Fi Sounds CC0 (spaceEngineSmall_000 et engineCircular_003) importés depuis le miroir contraption ; manifest kenney-motor-manifest.json. Ce sont des effets préfabriqués, pas des enregistrements réels. Le module commun remplace les quatre oscillateurs de drones par une boucle locale, avec distance, vitesse et état des rotors. Le servomoteur du M14 suit la position et le mouvement de la cage animée. Deux boucles maximum, aucune synthèse de secours. Les alarmes historiques restent à traiter ; écoute, décodage Ogg et performances réelles à valider.

## Identité sonore GAB-1 / CAR-14
Deux effets Kenney Interface Sounds CC0 locaux (confirmation_002 et toggle_001), manifest audio/cc0-comms/manifest.json. Sons brefs et distincts lors des véritables dialogues holographiques M02–M20 et des expressions autonomes M01 ; les tonalités oscillateurs de ces expressions sont remplacées. Aucun doublage vocal ajouté. Préchargement et lecture sur contexte audio existant, respect du réglage son, arrêt lors des effacements de dialogue. Tests simulés ; écoute sur appareils cibles encore nécessaire.
