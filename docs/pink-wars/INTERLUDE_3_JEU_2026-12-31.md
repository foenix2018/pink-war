# Interlude III « ORDRE contre-attaque » : état du jeu

Direction et récit : `INTERLUDE_3_DIRECTION_2026-12-31.md`. Canon : bible V4.

## Ce qui a changé
- **Décor extérieur** : la vraie montagne du refuge (1 280 m), celle de la sortie en véhicule. Les assaillants passent le col (z ≈ 176) et descendent environ 250 m jusqu'à la porte. Sol, arbres et rochers : `dist/i3-terrain.js` ; chemins : `dist/i3-assaut.js`.
- **Le jour tombe** vague après vague (`dist/i3-lumiere.js`). La nuit, des fusées éclairantes descendent sous parachute : elles rendent la bataille lisible et font tourner les ombres. Feu de camp et projecteur au pied de la falaise. Les gros engins abattus brûlent sur place.
- **Récit joué** (`dist/i3-voix.js`, `dist/i3-scenes.js`) : relève avec Roche au sommet, proposition d'ORDRE, trois redditions à la vague 3, fermeture du rideau d'acier au treuil, appel des postes, table de garde, Mara et l'ancien canal.
- **Pièces Blender** : `tools/blender/vallee/zones/sommet.py` (filet, coin de la sergente, carte de tir) et `zones/rideau.py` (rideau, portique, treuil, table de garde, tasse, poste radio, porte du hangar B, caisses).

## Règles à garder
- Roche ferme toujours le rideau. Des ennemis proches la ralentissent, ils ne l'arrêtent pas. Sa mort n'est jamais montrée ni reprochée au joueur.
- Épargner ou non ceux qui se rendent ne change que quelques répliques.
- Aucune réplique n'est coupée par une autre : `jouer()` remplace la file, `parler()` n'ajoute que si rien d'important n'attend.
- La tasse gardée ou laissée est notée dans `pink-wars-tasse-roche-v1-<héros>`.
- Tony ne commande plus à ce stade ; Mara tient les échanges.

## Sol et mémoire
- Le cœur de la vallée affiché n'a pas le relief de la vallée à pied (`vallee-solides.js`) : jusqu'à 90 cm d'écart, bottes enterrées. `dist/i3-coeur.js` est mesuré sur le décor affiché ; le refaire avec `tools/blender/vallee/sol_coeur.py` si `vallee-coeur.*` change, puis recuire `rideau`.
- Téléphone : `dist/copies-gpu.js` rend la copie processeur des normales et des couleurs une fois envoyées à la carte graphique (20 Mo), et le fichier du soldat (17 Mo) n'est plus gardé après lecture, pour tous les niveaux.

## Reconstruire
`zone.py` puis `emballe.py` pour `sommet` (2048) et `rideau` (1024), puis `tools/blender/commun/textures_iphone.py dist/assets/vallee`.
