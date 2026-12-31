# Shaheen • transport AEGIS du hangar 02

La bible V4 nomme **Shaheen** le quadrimoteur autrefois appelé Goéland. Le nom historique reste dans les chemins de fichiers et les modules afin de préserver les références existantes.

Dans le refuge, passer les deux portes du sas R&D et suivre l’allée jusqu’au T‑01. Le Shaheen se trouve en face, sous le portique jaune. Pour voir la soute depuis l’arrière, actionner le pupitre de la grande porte et la franchir.

[Comparaison dans le refuge](Shaheen-refuge.jpg) · [Cinq vues Blender](Shaheen-5-vues.jpg)

## Construction et intégration

La planche fournie par le créateur sert de référence aux cinq vues. Les dimensions du modèle autonome sont de 13,40 m sur 9,05 m pour une hauteur de 2,98 m. La baie utilise une échelle de 82 % pour préserver le passage, les supports et la porte existants. La soute comporte deux rangées de sept sièges. Dans le refuge, la rampe est déployée en position d’exposition. L’intérieur est visible depuis le seuil, sans parcours à pied dans la cabine ni mode de pilotage.

| Élément | Comportement |
| --- | --- |
| Coque et patins | Panneaux, optiques, trappes, échangeurs et trains dessinés sous Blender. Occlusion calculée sur les sommets pour la version temps réel. |
| Quatre rotors | Pivots indépendants dans les carénages. Animation en sens opposés par diagonale en vol. |
| Soute | La rampe s’ouvre sur son axe dans le fichier Blender et la visionneuse. Les sièges et l’éclairage intérieur sont masqués en vol. |
| Hangar | La plaque Shaheen et les ombres de contact restent dans le décor. Les 19 volumes du transport et des deux berceaux remplacent l’ancien bloc après chargement du modèle. |
| Missions | La prison, la séquence 3D du niveau 16 et le largage du niveau 19 réutilisent le GLB. Les harnais d’origine restent dans leur repère. Au niveau 16 les sphères accompagnent les héros à l’extérieur. |
| Repli | Si le GLB manque, les géométries d’origine, les rotors historiques et la collision du refuge restent disponibles. La vidéo illustrée du niveau 16 et l’hélicoptère garé sur l’héliport restent inchangés. |

Le transport complet pèse 743 929 octets compressés et comporte 88 976 triangles répartis en 45 lots. Le chargement de vol avec la soute cachée et le harnais d’origine donne 69 985 triangles avant duplication des harnais. Le fronton et les ombres ajoutent 51 200 octets au refuge.

## Sortie dans la vallée

Le Shaheen sort du hangar en vol, sans changement de page : voir [Zone B](HANGAR_B_SORTIE_VALLEE.md).

## Reproduction

Utiliser Blender 4.3.2 depuis la racine du dépôt.

```sh
blender -b -t 2 --python-exit-code 1 -P tools/build-transport-aegis.py -- /tmp/shaheen
blender -b /tmp/shaheen/Goeland.blend -t 2 -P tools/render-transport.py -- 1340 22
python tools/preview-goeland.py /tmp/shaheen
node --test tests/shaheen-*.test.mjs tests/aegis-rd*.test.mjs tests/aegis-t01.test.mjs
```

Le générateur écrit le fichier de travail animé, le GLB articulé indépendant, le fronton et les variantes gzip. Les deux fichiers du jeu sont `dist/assets/aegis-rd/goeland.glb.gz` et `dist/assets/aegis-rd/hangar-02.glb.gz`. Le premier correspond à l’export `Goeland.glb.gz`. La visionneuse HTML autonome intègre le moteur Three.js, sa licence et le GLB.

Pour reproduire les contrôles avec Playwright et Chromium, servir `dist` sur le port 4181, puis lancer les deux scripts.

```sh
node tools/verify-goeland.cjs /tmp/controle-shaheen
node tools/verify-shaheen-flight.cjs
```

Les captures du refuge utilisent le même point de vue WebGL en qualité basse. Le contrôle visuel positionne le joueur près de la baie et de la porte. Les tests de déplacement autour de la coque utilisent séparément la navigation et les collisions du jeu. Le test de panne intercepte le téléchargement du modèle avec une réponse HTTP 404. La visionneuse a été vérifiée hors connexion sous Chromium, y compris aux dimensions 393 × 852 et 852 × 393. Les tests sur iPhone physique et les parties intégrales de la prison et de l’île restent à effectuer.
