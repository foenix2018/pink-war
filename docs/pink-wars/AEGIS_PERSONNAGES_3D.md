# AEGIS : premier lot de personnages 3D

- Mara Voss remplace le personnage générique du poste de briefing. Son portrait existant guide la coiffure courte, le visage plus mûr et les accents rouges de la tenue sombre.
- Un technicien masculin de la logistique remplace le générique à l'étage de service : visage et proportions distincts, barbe courte et tenue de travail.
- Deux vrais GLB, chacun avec son propre visage texturé, un squelette et un mouvement d'attente. Ils sont chargés à proximité, sur le bon étage, jamais au démarrage du refuge. À distance ou si l'asset n'est pas disponible, la représentation existante reste. Les deux modèles ne se superposent pas. Les positions, la collision, les missions et les voix ne changent pas.
- Mara : 21 590 triangles, 746 087 octets transférés ; technicien : 21 576 triangles, 649 351 octets. L'export est ajusté au plancher du jeu. Aucun changement de GHJU ou LYLU.
- Reproduction : Ara 3D Gen 0.22.0, `ara3d export --params <recette.ara.json> --detail low --animations idle --out models`, puis `tools/characters/optimize-aegis-cast.mjs` depuis le répertoire contenant `models/` avec glTF Transform 4.2.1 et Sharp. Voir la licence à côté des modèles.
