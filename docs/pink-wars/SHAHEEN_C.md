# Shaheen C

[Planche des cinq vues](Shaheen-C-5-vues.jpg) · Atelier sur `/shaheen-c.html` · Départ au poste de pilotage sur `/shaheen-c.html?vue=cockpit`

Le Shaheen C est le chasseur monoplace de Pink Wars. Il stationne à droite du grand hall du laboratoire R&D, dans la baie B03. Le Shaheen T conserve son rôle de transport et d’évacuation dans la campagne.

## Depuis la planque

[Entrer en B03](../../dist/planque.html?entrance=b03) · [Inspecter en drone](../../dist/planque.html?entrance=b03&drone=1) · [Comparer le hall avant et après](Shaheen-C-B03.jpg) · [Voir la sortie et les deux modes de tir](Shaheen-C-Sortie.jpg)

1. Depuis le sas de la zone B, traverser l’atelier jusqu’au grand hall et suivre le marquage B03 à droite. Le forum propose aussi une destination **Shaheen C**.
2. Approcher la verrière par un des deux côtés et choisir **Piloter le Shaheen C**. Le personnage prend place, la verrière se ferme et les quatre turbines démarrent.
3. Choisir **Sortie** pour rejoindre la vallée. Le chasseur se soulève, traverse la baie, pivote devant la porte commune et passe sous le linteau quand le vantail est levé. Le manche rend la main au pilote à tout moment.
4. Appuyer sur **Air-air** ou **Air-sol** pour changer de mode. Un cadre indique la cible accrochée et sa distance. Les drones mobiles et les tourelles sont des cibles d’exercice propres à cette sortie. Les résultats restent hors de la sauvegarde de campagne.
5. Pour regagner B03, revenir à faible altitude devant la porte de la vallée et choisir **Retour**. Le chasseur se pose sur son marquage. Descendre puis s’éloigner à pied pour retrouver le refuge.

| Commande en jeu | Clavier et souris | Écran tactile |
| --- | --- | --- |
| Changer de vue | V | Œil |
| Départ et retour assistés | L | Sortie, Manuel ou Retour |
| Piloter | ZQSD ou WASD, N et M pour pivoter | Manche et glissement à droite |
| Monter et descendre | Espace et Ctrl gauche | Flèches verticales |
| Sélectionner la classe de cible | R | Air-air ou Air-sol |
| Tirer avec les deux canons | F, X ou clic gauche | Maintenir Feu |
| Quitter le siège au sol | E | Bouton de sortie du poste |

Les canons restent en sécurité au sol, dans la baie, pendant le guidage et en direction de l’entrée de la base depuis ses abords. La dalle de droite commande aussi la sécurité manuelle. Chaque canon suit sa propre bouche et son recul. Les tirs sont arrêtés par le relief et les obstacles. La charge remonte au repos et après une surchauffe. L’effet sonore provient de [lance.wav de Kenney](../../dist/audio/kenney/lance.wav), déjà utilisé dans l’atelier sous licence CC0.

## Construction et vérification de B03

- **Grand hall.** Les captures utilisent la même caméra. Le mur de béton plein devient une ouverture bordée de montants protégés, d’un linteau et de feux de guidage. La porte de sortie existante reste à la même place.
- **Baie.** Le sol se prolonge sur environ 18 m. Des portiques, chemins de câbles, luminaires, armoires et un déflecteur de souffle encadrent la zone de pose. Les ombres de contact suivent la cellule. Le sol, les limites de navigation, la caméra drone et les collisions couvrent l’aile.
- **Vallée.** Le chargement reprend le monde commun du T. Les deux modèles de cible sont chargés pour le chasseur. Les trois dalles utilisent les textures dynamiques du cockpit avec une cadence maximale de 15 mises à jour par seconde.
- **Contrôle local.** Le test de la planque sous Chromium au format tactile 844 × 390 vérifie l’accès et l’embarquement. Le test WebGL à pas fixe vérifie les tirs, le sas, le retour et la restauration du véhicule garé. Une mesure de fluidité sur iPhone physique reste à faire.

Les modèles sont générés en repère Blender par le script du grand hall, une invocation par export.

```sh
blender -b --python-exit-code 1 -P tools/blender/porte-hangar/grand_hall.py
for piece in chasse drone tourelle
do
  blender -b --python-exit-code 1 -P tools/blender/porte-hangar/grand_hall.py -- --"$piece"
done
node --test tests/shaheen-c-b03.test.mjs
# Avec dist/ servi sur http://127.0.0.1:4181
node tools/verify-shaheen-c-b03.cjs
```

## Dans l’atelier autonome

**Cockpit** ou **C** place la caméra au niveau des yeux du pilote. Le changement de vue reste disponible en vol. Dans le cockpit, faire glisser la vue pour ajuster la visée. Utiliser **R** ou un double clic pour la recentrer.

Les trois écrans sont intégrés dans la planche de bord Blender. Les dalles partagent la même inclinaison de 9,05° et conservent les proportions de leurs textures. Quand le regard est centré, le radar reste circulaire et les lignes des deux écrans latéraux restent horizontales, même en virage. Tourner la tête fait varier la perspective. Toucher directement une dalle ou cliquer dessus change son réglage.

[Comparer les écrans avant et après correction depuis le siège](Shaheen-C-cockpit.jpg)

| Dalle | Instruments | Action |
| --- | --- | --- |
| Gauche | Radar, balayage et cibles du stand | Alterner entre 60 et 120 m |
| Centre | Horizon, inclinaison, cap, vitesse, altitude, vitesse verticale, train et régime des turbines | Alterner entre km/h et nœuds |
| Droite | Charge des deux canons, sécurité, refroidissement et impacts | Activer ou retirer la sécurité en vol, également avec **V** |

Les points du radar et les cibles du viseur correspondent aux mêmes positions. Le manche suit la commande de vol. La verrière et les quatre turbines peuvent être essayées séparément au sol.

### Vol et tir dans l’atelier

- **Décoller** ferme la verrière, lance les rotors et replie le train à mesure que le monoplace s’élève.
- Le manche tactile, les flèches, ZQSD ou WASD commandent la vitesse et les virages. Utiliser les flèches tactiles, Espace et Maj pour l’altitude.
- Aligner le viseur sur une cible du stand. Il devient cyan quand la cible est accrochée. Appuyer sur **Tir** ou **F**, ou cliquer dans le pare-brise. Maintenir pour répéter les salves. Les deux canons tirent ensemble avec un recul indépendant. Le compteur compte les cibles touchées, une fois par salve.
- Une rafale prolongée déclenche un cycle de refroidissement. La sécurité interdit le tir au sol, au début du décollage et pendant l’atterrissage.
- **Atterrir** ralentit l’appareil, déploie les trains et ramène le monoplace à l’atelier.

Le terrain défilant et les cibles holographiques constituent une piste d’essai indépendante du jeu. L’effet de tir réutilise le fichier local [lance.wav](../../dist/audio/kenney/lance.wav), tiré de *Sci-Fi Sounds* de Kenney (CC0 1.0, original laserLarge_000.ogg). [Provenance](../../dist/audio/kenney/PROVENANCE.txt) et [manifeste](../../dist/audio/kenney/manifest.json). Chaque bouche a sa propre source spatialisée. La commande de son coupe les tirs.

## Modèle

La vue de dessus de la planche fournie par le créateur fixe la longueur de la coque et la position des quatre turbines. La vue de face fixe l’écart de hauteur entre les paires avant et arrière. Ce choix explique l’écart entre le profil modélisé et la position apparente des turbines sur le dessin de profil. Toutes les vues de contrôle sont rendues depuis une seule scène Blender.

Avec ses canons, le monoplace mesure 8,09 × 4,46 × 2,09 m. La coque conserve ses 7,70 m. Les pales ont un profil vrillé et tournent à l’intérieur d’un conduit circulaire raccordé à une enveloppe octogonale. L’habitacle comprend un siège, son harnais, un manche, des commandes latérales et un tableau de bord. Le capteur dorsal est articulé sous un dôme indépendant.

## Export

Le fichier Blender conserve les groupes de construction, l’éclairage et la caméra. Le GLB autonome réunit les pièces fixes, conserve les pivots, embarque les écrans au repos et porte une occlusion de contact calculée sur les sommets. La boucle de six secondes anime les quatre rotors, la verrière et l’œil. Dans la visionneuse, le code pilote les mouvements, les instruments et les tirs en temps réel.

La version web omet les trois images de repos, puisqu’elles sont remplacées par les textures dynamiques. La précision des positions est ramenée à 1/8192 m afin de réduire le transfert sous gzip. La version installée et le fichier HTML hors ligne utilisent la même géométrie.

| Repère glTF | Fonction |
| --- | --- |
| `Cellule` | Carrosserie fixe, cockpit, carénages et éclairage |
| `Verriere` | Charnière arrière autour de Z local |
| `Rotor_AV_G`, `Rotor_AV_D`, `Rotor_AR_G`, `Rotor_AR_D` | Axes locaux Y, rotations alternées |
| `Train_AV_G`, `Train_AV_D`, `Train_AR_G`, `Train_AR_D` | Jambes montées sur pivots Z |
| `Dome`, `Sphere` | Écran transparent fixe et capteur mobile |
| `Pilote`, `Regard`, `Manche` | Ancrages du siège et des yeux, poignée articulée |
| `Ecran_Radar`, `Ecran_Vol`, `Ecran_Armes` | Dalles inclinées avec coordonnées UV |
| `Canon_G`, `Canon_D` | Fûts avec recul selon X |
| `Emetteur_G`, `Emetteur_D`, `Reacteur_G`, `Reacteur_D` | Bouches de tir et points d’attache arrière |

## Reproduction et contrôle

Exécuter depuis la racine du dépôt avec Blender 4.3.2, Python 3, Node, Playwright et Chromium.

```sh
out=/tmp/shaheen-c
node tools/shaheen-c-screens.cjs "$out"
blender -b -t 2 --python-exit-code 1 -P tools/build-shaheen-c.py -- "$out"
python3 tools/preview-shaheen-c.py "$out" --install
blender -b "$out/Shaheen-C.blend" -t 2 -P tools/render-shaheen-c.py -- 1580 27 face arriere profil dessus dessous trois-quarts cockpit poupe
node tools/planche-shaheen-c.cjs "$out"
node --test tests/shaheen-*.test.mjs
node tools/verify-shaheen-c.cjs "$out/controle" "$out/Shaheen-C.html"
```

Omettre `--install` pour fabriquer uniquement la visionneuse autonome. Pour contrôler le chargement web, servir `dist` sur le port 4185 et lancer la dernière commande sans le chemin du HTML.

Le contrôle du GLB vérifie les quatre points d’appui, les ancrages, les animations, la taille et la liberté de rotation des turbines. Chaque turbine est contrôlée dans 32 directions à trois hauteurs. Des rayons partant du regard vérifient la visibilité du centre et des huit extrémités de chaque écran. Le test projette les dalles dans la vue du pilote et compare leurs proportions et leurs axes à ceux des textures.

Le contrôle navigateur utilise le tactile émulé et le clavier. Il vérifie les trois commandes en paysage puis en portrait pendant le vol. Il ne mesure pas la cadence sur un iPhone physique.
