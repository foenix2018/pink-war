# Mode Créateur : tous les niveaux ouverts dans « Rejouer un niveau »

- Réglages → **Mode Créateur** coché : la carte des chapitres, en mode « Rejouer un niveau », ouvre les 20 chapitres même jamais joués (accueil et planque). Le mode « Histoire » garde l'ordre du scénario. Sans mode Créateur, rien ne change : seuls les chapitres déjà joués s'ouvrent.
- La carte se place sur la première zone du chapitre (et non sur la sauvegarde). À l'accueil, le bouton de la carte ouvre directement le choix de la tenue.
- Chapitres 1 à 8 : départ au début (`resume=0` ; jeton de recommencement pour le 3). Chapitres 9 à 20 : zone au choix. **Le point de contrôle du héros est remplacé**, la carte l'indique.
- Chapitre 19 : la carte écrivait dans l'ancienne sauvegarde (`pink-wars-m19-checkpoint-v1`), que la citadelle ne lit plus ; choisir une zone n'avait donc aucun effet. Les zones suivent maintenant `M19_STAGES` : 1 = île et largage, puis forge, bassin, galeries, Ascension, cathédrale, chaîne, sentinelles, ORDRE. Le fond du plan reste celui de l'ancien chapitre.
- Test : `tests/463-histoire-rejouer.test.mjs`. Rendu logiciel, iPhone émulé ; aucun appareil réel.
