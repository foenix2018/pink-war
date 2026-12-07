# AEGIS : premier lot de personnages 3D

- Mara Voss remplace le personnage générique du poste de briefing. Son portrait existant guide la coiffure courte, le visage plus mûr et les accents rouges de la tenue sombre.
- Un technicien masculin de la logistique remplace le générique à l'étage de service : visage et proportions distincts, barbe courte et tenue de travail.
- Deux vrais GLB, chacun avec son propre visage texturé, un squelette et un mouvement d'attente. Ils sont chargés à proximité, sur le bon étage, jamais au démarrage du refuge. À distance ou si l'asset n'est pas disponible, la représentation existante reste. Les deux modèles ne se superposent pas. Les positions, la collision, les missions et les voix ne changent pas.
- Mara : 21 590 triangles, 746 087 octets transférés ; technicien : 21 576 triangles, 649 351 octets. L'export est ajusté au plancher du jeu. Aucun changement de GHJU ou LYLU.
- Reproduction : Ara 3D Gen 0.22.0, `ara3d export --params <recette.ara.json> --detail low --animations idle --out models`, puis `tools/characters/optimize-aegis-cast.mjs` depuis le répertoire contenant `models/` avec glTF Transform 4.2.1 et Sharp. Voir la licence à côté des modèles.

## Activités et retouches des personnages

Mara Voss : coupe courte balayée avec des mèches grises, visage plus marqué, épaulettes rouges et col sombre d'après son portrait `art/mara-voss.webp`. Au briefing, elle relit la fiche, l'annote du doigt puis lève la main pour expliquer un passage. Elle relève le regard si le joueur arrive devant elle.

Technicien : la galerie `art/portraits-equipe-07.webp` sert de référence aux vêtements de service, étoffes usées et tons olive/sable. Le poste n'ayant pas de portrait individuel attribué, il reste anonyme. Il consulte son lecteur de stock, valide une lecture puis reprend l'inspection ; le voyant confirme la validation.

Les poignets rejoignent les objets physiques par articulation de l'épaule et du coude. Les pieds, emplacements, accès et collisions restent inchangés. Les cycles sont distincts et les joueurs qui réduisent les animations obtiennent une pose stable. Les deux fichiers révisés pèsent 787 217 et 674 581 octets et restent chargés à proximité seulement.
