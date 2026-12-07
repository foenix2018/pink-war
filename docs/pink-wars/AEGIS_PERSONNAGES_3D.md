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

## Distribution secondaire : campagne et refuge

Les trois anciennes silhouettes partagées ont été retirées. Chaque scène possède son vestiaire : civil de Vesper, blouse VEILLE-4, manteau de rescapé, tenue de secours, vêtements du quartier, brassard de ralliement, tablier du réfectoire, travail en atelier et jeunes de l’épilogue. Les figurants anonymes ne sont pas assimilés aux personnes nommées dans la galerie. La palette du refuge reprend les étoffes olive/sable et l’identité des corps de métier des photos d’équipe. Le préquel public reste en illustrations depuis la séparation des archives ; le module 3D de Vesper et ses personnages ont été actualisés sans remettre ce module en service.

Les positions, déplacements scénarisés et volumes de collision existants sont conservés. Le réfectoire alterne geste de service et bras d’appui ; les rescapés conservent leurs gestes et leur évacuation, le quartier son contrôle d’accès, et le rassemblement sa réponse au relais. Les jeunes de l’épilogue courent sur leur terrasse sans modifier les dialogues ni la séquence des deux pixels. Les deux cadettes du laboratoire N15, GHJU, LYLU, Mara, le technicien vedette et Kessler conservent leurs modèles dédiés. Mara et le technicien restent chargés à proximité, sans doublons. Les autres personnages du refuge se chargent après le lancement de la scène, sans bloquer sa préparation.

Reproduction : `python3 tools/characters/export-crowd-faces.py ./presets`, Ara 3D Gen 0.22.0 avec données MakeHuman (voir l’attribution des modèles AEGIS), export `ara3d export --params <preset.json> --detail low --out <models>`, puis `blender -b -t 2 -P tools/blender/campaign_crowd.py -- <groupe> <models>`. Les visages, les yeux et une petite partie de la denture sont extraits des maillages ; la couleur est intégrée aux sommets et les vêtements, coiffures et accessoires sont construits dans Blender. Aucun atlas de peau n’est envoyé au navigateur. Un matériau par personnage, un maillage par articulation. Les fichiers gzip sont séparés par scène ; ne pas cumuler les poids pour estimer un chargement en jeu.

En cas d’erreur de chargement, le groupe du refuge et chaque modèle vedette disposent d’une seconde tentative après 2,5 secondes. Un poste vedette dont le fichier reste indisponible reçoit une version légère utilisant la géométrie du vestiaire déjà chargé. À réussite, elle cède la place au modèle détaillé sans doublon. Aucun transfert supplémentaire n’est requis pour ces silhouettes de secours.
