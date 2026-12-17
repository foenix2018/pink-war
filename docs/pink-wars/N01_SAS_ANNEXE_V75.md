# Niveau 1 · Sas 05 entre le quartier des secours et l’annexe (V75)

Le portail signale la transition en jeu. Le cadre, les montants lumineux et l’afficheur sont fixés hors de la trajectoire des vantaux et de l’axe de passage ; poste radio, déclencheur et portes d’origine conservés.

Le sas affiche l’état de mission et du moteur de jeu :
1. **Accès verrouillé** avant le contact radio.
2. **Liaison en cours** seulement si la ressource de l’annexe n’est pas prête.
3. **Annexe prête · Ouverture du sas** pendant le mouvement déjà existant des vantaux.
4. **Passage libre** au même seuil d’ouverture que la collision.
5. **Annexe indisponible** si le chargement échoue.

Aucun nouvel écran de chargement, temporisateur artificiel ou déclenchement réseau ajouté. Les secteurs restent préchargés selon la logique existante. Trois lots, aucun éclairage dynamique supplémentaire. Un seul atlas de 256 × 320 pixels pour cinq états, soit 327 680 octets RGBA sans mipmaps contre 655 360 pour cinq images distinctes de 256 × 128 ; aucun réenvoi de l’atlas à chaque frame, les UV ne changent que lorsque l’état change. Le jeu n’est pas déployé ; ce lot comprend aussi la passe de voirie et d’arche V74.
