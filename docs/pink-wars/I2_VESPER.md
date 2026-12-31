# Interlude II — La Signature

La scène suit [la bible V4](BIBLE_NARRATIVE_V4_GOLD_STANDARD.md) entre Résonance et le niveau 13. Le menu des chapitres et le cycle du refuge conservent leur destination. Les sauvegardes restent séparées pour GHJU et LYLU. Une ancienne position devenue impraticable renvoie au départ du secteur en conservant les étapes acquises.

## Parcours vérifié sur Chromium

| Secteur | Décor et jeu | Capture |
| --- | --- | --- |
| Dernier convoi | Les scellés encadrent le quai couvert. La pluie tombe dans l’ouverture au-dessus des rails. Relever le wagon, aiguiller le train et récupérer le carnet sur l’autre rive. | [01](Vesper-01.jpg) |
| Tri automatique | Les colis passent au niveau des lecteurs. Les deux circuits se distinguent par les portiques, le balisage et les voyants. Couper la lumière et inverser les retours. | [01](Vesper-01.jpg) |
| Sous les tapis | Les turbines alternent avec les relais. Deux barrières de convoyeurs imposent de passer accroupi sous les retours à 1,12 m. Le passage est dessert le moteur. | [02](Vesper-02.jpg) |
| Registre | Les travées laissent plusieurs chemins vers le refus de transfert et le bureau. Lire les noms des filles, vérifier le visa, approcher Mara, la viser puis baisser l’arme. | [02](Vesper-02.jpg) et [03](Vesper-03.jpg) |
| Voie de service | Ouvrir la consigne à la clé, effacer le signal du poste et rejoindre le sas. Le bilan conserve le choix des documents transmis. | [03](Vesper-03.jpg) |

Les cinq premières paires montrent le rendu du canevas WebGL pour GHJU, en FPS, aux coordonnées de départ de chaque secteur avec le même angle avant et après. La sixième paire illustre deux moments du nouveau dialogue. La caméra se rapproche du bureau lorsque l’arme est baissée.

## Poste de garde

L’action au bureau déclenche le face-à-face en 3D. La visée répond au clic droit, à Ctrl, à la manette et à la commande tactile. Relâcher la visée ne termine pas la scène. F ou **Baisser l’arme** déclenche le geste. Mara ne riposte pas. Les sphères réagissent au tampon et à la phrase « Restez ensemble, les filles ». Les dialogues restent écrits. Les registres passent à la Résistance et Tony garde le commandement jusqu’à la fin du niveau 15.

## Fabrication et inspection

- `tools/build-vesper-i2.py` produit le fichier Blender et le kit compressé à partir de maillages créés sous Blender 4.3.2. Les couleurs des sommets contiennent l’occlusion locale. Le jeu place les modules, projette les ombres sur la grille et calcule les reflets des lampes. Les ombres sont approximatives et les collisions utilisent des volumes de jeu.
- `dist/i2-vesper.js` réemploie le béton et la tôle de [Ligne 9](../../dist/assets/ligne9/LICENSE.md). La couverture du menu vient du rendu du quai. Les sondes S-19, les héros, Mara, les sphères, les armes et les commandes proviennent du jeu. L’ancien décor reste le secours en cas d’échec de chargement.
- Les bruits de pas et l’ambiance réemploient le moteur du jeu. Les trois impulsions du tampon sont synthétisées en Web Audio. Aucun nouvel enregistrement.
- Ouvrir `/interlude2.html?drone=1&secteur=4` pour examiner le poste sans écrire de sauvegarde. Sélecteur de secteurs, vue aérienne, capture, ZQSD ou WASD, Espace, Ctrl, Maj, molette et commandes tactiles. La toiture s’efface en altitude.
- Servir `dist/` en HTTP et lancer `node tools/verify-vesper.cjs http://127.0.0.1:4181/ ghju` puis avec `lylu`. Playwright doit être disponible. Les deux parcours utilisent les commandes de déplacement et les boutons de dialogue. Ils avancent l’horloge du jeu sans rendre chaque image. Deux preuves, six thèmes, zéro alerte et issue avec audience pour les deux personnages. Les captures et la vérification des interactions tactiles sont séparées.
- Contrôles effectués sous Chromium WebGL logiciel avec émulation tactile en paysage. Les performances Safari et la chauffe sur iPhone physique restent à mesurer. La suite élargie donne 178 succès et trois échecs également reproductibles sur la base 1bdf0fb9 dans les tests de caméra du niveau 3 et de commandes du prologue.
