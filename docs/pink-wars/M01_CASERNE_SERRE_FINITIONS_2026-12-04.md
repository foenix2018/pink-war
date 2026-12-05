# M01 / fin de passe de modélisation du parcours principal

L'audit du parcours a repéré le même meuble générique, montré côté aveugle, dans la cour de départ et dans la serre. Deux silhouettes distinctes utilisent les dimensions, collisions et coordonnées d'origine :

- Caserne : deux coffres de secours profilés, sur un patin commun, aux couvercles et fermoirs modélisés sur les deux faces.
- Serre : réservoir d'irrigation à extrémités bombées, selles et sangles ancrées, raccords et volant, dans le gabarit d'origine.
- Les matériaux et regroupements de la scène restent partagés. Pas de nouvelle texture, de dialogue, d'interaction, ni de lumière. Aucune autre famille de couverture n'a été remplacée.

Revue dans le moteur : sept étapes contrôlées (cour de la caserne, convoi, triage, laboratoire, relais, parvis et grande serre), puis deux avant/après à caméras identiques des couvertures modifiées. La passe de navigation a réussi 28 contrôles incluant la sauvegarde, le relais, la copie du registre et le monte-charge. Quinze tests ciblés sur les modèles, leur encombrement et l'immersion réussis. Une assertion textuelle préexistante sur l'intégration de `railcar` dans le code M04 reste indépendante de cette livraison (fichier M04 inchangé).

Cette passe rend possible l'audit du niveau 2 sans marquer le niveau 1 comme validé sur matériel réel. La vérification a utilisé Chromium/WebGL2 ; aucune mesure de FPS sur iPhone ou Mac. Pas de déploiement.
