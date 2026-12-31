# Le jour de la Chute — film (animatique)

Film de 6 min 30 en 44 images fixes animées (mouvement de caméra, profondeur, ambiance, sous-titres français), d'après la bible V4. Il ne dit ni ce qui est arrivé aux parents, ni qui sont les sphères.

- **Place dans le jeu :** fin du préquel jouable → film → vallée (mode Histoire) ou carte des chapitres (mode « Rejouer »). Bouton « Voir le film » sur l'écran d'entrée du préquel jouable : dans ce cas, le film y revient. Il se passe à tout moment et n'écrit aucune progression (`dist/prequel-film-route.js`).
- **Fichiers :** `dist/prologue.html`, `prequel-animatique.js` (lecteur), `prequel-animatique-recit.js` (plans, textes, durées), `prequel-animatique-son.js`, images dans `dist/assets/prequel/animatique/`.
- **Images provisoires :** rendus 3D de travail. Pour les remplacer, suivre les fiches numérotées de `pink-wars/PREQUEL_44_IMAGES_2026-12-30.md`.
- **Tests :** `node --test tests/prequel-film.test.mjs`.

## Archive : film de 88 secondes (20 décembre 2026), plus proposé au joueur

Le menu et la carte ouvrent prologue.html. La fin et Passer reviennent à la carte des chapitres. Aucun état de progression ne change. Les anciennes archives restent dans le dépôt pour préserver les références historiques.

Film Pink Wars créé pour Antony le 20 décembre 2026. Images originales générées pour Vesper, animation procédurale des sphères et effets, textes français intégrés. Musique, motif familial et bruitages synthétisés pour le film, sans enregistrement externe. Source Pink_Wars_Le_Jour_de_la_Chute.mp4. Version de diffusion H.264, 1280 × 544, 24 i/s, AAC stéréo, 88 secondes.

Les fichiers dist/assets/prequel/chute-00.bin à chute-13.bin sont des segments binaires contigus du MP4. Concaténés dans cet ordre, ils donnent 20 087 824 octets. SHA-256 dd347a7ed8ce852bfa3db253b25aabeea0baa3bb690322bf6da14c4d6c70552b. L’affiche est extraite à 6 secondes.

Vérification locale avec node --test tests/prequel-film.test.mjs. Contrôler aussi dans Safari la lecture avec geste utilisateur, la sortie plein écran et le retour à la carte.
