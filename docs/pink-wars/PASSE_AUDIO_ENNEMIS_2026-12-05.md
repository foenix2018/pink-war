# Pink Wars : identité sonore des ennemis

Tous les points d’entrée de la campagne N01–N20, les modes de combat du moteur commun et le mode de jeu spatial XR/AR reçoivent les mêmes événements audio. Les séquences sans ennemis actifs restent sans sons hostiles. Le prologue illustré conserve sa bande existante, et le segment jouable sans sphères de N20 garde son silence. Le refuge et le stand n’ajoutent pas de robots fictifs pour faire du bruit.

## Ce que le joueur entend
- REC‑01 : cliquetis courts et décharge plus aiguë ; SY‑05 et PO‑07 : signatures articulées et cadences distinctes ; RPT‑17 : série de petits contacts rapides ; SP‑09 : pas légers. Les unités sans événement de tir dans les règles du jeu ne reçoivent pas de faux tir.
- SE‑03, SE‑04, BR‑11, R‑11 et TR‑15 : poids, foulées et timbres différenciés. Les coups au contact sont déclenchés par le vrai contact de combat.
- S‑19 et REC‑04 : deux moteurs distincts, qui suivent la position et le régime ; le premier se dégrade avec ses rotors, puis s’arrête quand l’unité ne vole plus. REC‑04 réutilise sa position de patrouille réelle aux N03 et N19.
- Tirs pris à la bouche de l’émetteur, même sans impact. Tourelles d’arène, Bastion et REC‑02 branchés sur leurs propres événements. Alertes localisées des sentinelles, S‑19, REC‑03, REC‑04 et du réseau Bastion.
- Position relative en stéréo, hauteur et distance prises en compte, aiguës et volume atténués derrière un obstacle. Les pas utilisent la surface sous l’ennemi, pas celle du joueur. Aucun changement de dégâts, de portée, de route ni de cadence en jeu.

## Production et budget
- Pas de bibliothèque distante à charger pendant le jeu. Les prises déjà créditées de pas sont réutilisées, avec une couche de métal/mécanisme de `dist/audio/combat/manifest.json`. Les décharges fictives associent ces transitoires déjà autorisés à un court timbre électronique original : ce ne sont pas de nouveaux enregistrements.
- Les deux moteurs Kenney existants sont convertis en AAC mono pour le web mobile et fondus au raccord en Web Audio. Voir `dist/audio/cc0-machinery/enemy-audio-manifest.json` pour leurs sources, licences et checksums.
- Deux boucles aériennes proches et cinq transitoires mécaniques au maximum ; deux contacts ennemis au plus dans la banque de pas partagée ; neuf événements brefs de combat en parallèle au maximum. Mise à jour à basse fréquence, aucun oscillateur pour le déplacement. Le mix s’efface à la pause et aucun déplacement n’est inventé pour une cible immobile.
- Les contrôles de volume existants restent la référence. Le mix stéréo n’est pas une promesse de binaural ni de performances mesurées sur appareils physiques.

## Validation
- Tests automatiques de couverture des chapitres, distinction des profils, position stéréo, distance/altitude/occlusion, pas sur surfaces, vol à deux sources, arrêt, plafonds de voix, événements, AAC et intégrité des fichiers.
- Quatre échecs historiques reproduits sur le parent inchangé : deux dans `36312-combat-footsteps`, deux dans `410-enemy-shutdown-audio`. Aucun nouveau cas de régression dans ce lot ciblé.
- Branché pour remise GitHub uniquement. Aucun déploiement Vercel. Validation auditive et de performances sur Safari iPhone 14 Pro, MacBook M2 et Quest 3 physiques toujours nécessaire.

## Complément : sons par arme réellement tirée
Le même identifiant de tir sert au projectile et au son. SE‑03 et SE‑04 ont chacun deux signatures : tir rapide et variante lourde. S‑19, les tourelles d’arène, Bastion et REC‑02 (alliée dans son scénario) gardent des sources distinctes. Les autres unités à distance conservent leur timbre de châssis. Les caméras et les unités sans tir ne reçoivent pas de détonation artificielle. Aucun changement de comportement, de dégâts ou de cadence. Tous les modes qui utilisaient déjà `playEnemyEvent` reçoivent ce complément sans nouveaux téléchargements.
