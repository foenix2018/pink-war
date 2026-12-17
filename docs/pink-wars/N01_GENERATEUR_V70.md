# Niveau 1 · Travée du groupe électrogène (V70)

Améliorations sur le groupe du hangar existant AEGIS 07 : reprises de sol en béton granuleux, rebords du socle, patins antivibratoires, cadre boulonné de l’alternateur, grille à lamelles, câbles et presse-étoupes, chemin de câbles sous le coffret, capot latéral vissé, protection du châssis et platines des garde-corps. Position relevée sur la géométrie finale (volumes et surfaces raycastés). Aucun nouvel interactif ni changement du démarreur, du diesel ou des collisions.

## Budget de rendu

- Local V69 existant : 409 728 → 234 576 octets sur profil léger ; 542 784 → 288 144 en standard (géométrie indexée, triangles et tous les attributs vérifiés à l'identique).
- Groupe V70 : 106 664 / 118 520 octets après compactage. Le total de la zone incluant ce nouveau décor est donc 341 240 / 406 664 octets contre 409 728 / 542 784 auparavant, soit −16,7 % / −25,1 % de mémoire géométrique.
- 3 lots de rendu locaux supplémentaires, aucune lumière ajoutée, réutilisation des 6 cartes déjà chargées. Le groupe de décor est masqué en dehors de la travée élargie. Les nombres sont des octets de buffers de géométrie, pas une mesure de FPS, de mémoire totale ou de fluidité sur téléphone.
- Vérification dans le vrai N1 (Chromium/WebGL) : progression 3→4→5 (ouvrir le diesel puis démarrer le groupe), zone sûre, 7/7 secteurs préchargés sans erreur de page ni ressource manquante. Correctif local, aucun déploiement.
