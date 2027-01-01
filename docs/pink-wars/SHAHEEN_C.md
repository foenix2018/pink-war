# Shaheen C

Atelier du monoplace sur `/shaheen-c.html` · [Voir la planche](Shaheen-C-5-vues.jpg)

Le Shaheen C est un modèle autonome de Pink Wars. Le transport du refuge et l’évacuation de la campagne conservent le Shaheen collectif de la bible V4. L’atelier ne modifie aucune sauvegarde.

## Modèle

La vue de dessus de la planche fournie par le créateur fixe la longueur de la coque et la position des quatre turbines. La vue de face fixe l’écart de hauteur entre les paires avant et arrière. Ce choix explique l’écart entre le profil modélisé et la position apparente des turbines sur le dessin de profil. Toutes les vues de contrôle sont rendues depuis une seule scène Blender.

L’échelle retenue est d’environ 7,7 × 4,4 × 2,1 m. Les pales ont un profil vrillé et tournent à l’intérieur d’un conduit circulaire raccordé à une enveloppe octogonale. L’habitacle comprend un siège, son harnais, un manche, des commandes latérales et un tableau de bord. Le capteur dorsal est articulé sous un dôme indépendant. Les matériaux emploient des finitions satinées, des diffuseurs magenta et des guides de lumière bleus.

## Essai

- Faire glisser pour orienter la caméra et pincer ou utiliser la molette pour zoomer. Les six cadrages incluent le trois-quarts et les cinq angles du dessin.
- Les commandes **Verrière** et **Turbines** sont indépendantes au sol. **Décoller** ferme la verrière, lance les rotors et replie les trains à mesure que le monoplace s’élève.
- Utiliser le manche tactile ou les flèches du clavier pour accélérer, reculer et tourner. ZQSD et WASD sont également acceptés. Les flèches tactiles, Espace et Maj commandent l’altitude.
- **Atterrir** ralentit l’appareil, déploie les trains et le replace dans l’atelier.

La piste de mesure est une démonstration de pilotage sur fond défilant. Elle ne contient ni terrain de campagne ni combat. Le modèle reste indépendant du chargement des niveaux.

## Export

Le fichier Blender conserve les groupes de construction, l’éclairage et la caméra. Le GLB réunit les pièces fixes, conserve les pivots et porte une occlusion de contact calculée sur les sommets. La boucle de six secondes anime les quatre rotors, la verrière et l’œil. La visionneuse commande directement les pivots pour rendre ces mouvements indépendants.

| Repère glTF | Fonction |
| --- | --- |
| `Cellule` | Carrosserie fixe, cockpit, carénages et éclairage |
| `Verriere` | Charnière arrière autour de Z local |
| `Rotor_AV_G`, `Rotor_AV_D`, `Rotor_AR_G`, `Rotor_AR_D` | Axes locaux Y, rotations alternées |
| `Train_AV_G`, `Train_AV_D`, `Train_AR_G`, `Train_AR_D` | Jambes montées sur pivots Z |
| `Dome`, `Sphere` | Écran transparent fixe et capteur mobile |
| `Pilote`, `Regard` | Ancrages du siège et du regard |
| `Emetteur_G`, `Emetteur_D`, `Reacteur_G`, `Reacteur_D` | Points d’attache avant et arrière |

## Reproduction et contrôle

Exécuter depuis la racine du dépôt avec Blender 4.3.2, Python 3, Node, Playwright et Chromium.

```sh
out=/tmp/shaheen-c
blender -b -t 2 --python-exit-code 1 -P tools/build-shaheen-c.py -- "$out"
python3 tools/preview-shaheen-c.py "$out" --install
blender -b "$out/Shaheen-C.blend" -t 2 -P tools/render-shaheen-c.py -- 1580 27 face arriere profil dessus dessous trois-quarts cockpit poupe
node tools/planche-shaheen-c.cjs "$out"
node --test tests/shaheen-*.test.mjs
node tools/verify-shaheen-c.cjs "$out/controle" "$out/Shaheen-C.html"
```

Omettre `--install` pour fabriquer uniquement la visionneuse autonome. Pour contrôler le chargement web, servir `dist` sur le port 4185 et lancer la dernière commande sans le chemin du HTML.

Le contrôle du GLB vérifie les quatre points d’appui, les ancrages, les animations, la taille et la liberté de rotation des turbines. Chaque turbine est contrôlée dans 32 directions à trois hauteurs. Le contrôle navigateur utilise le tactile émulé et le clavier. Il ne mesure pas la cadence sur un iPhone physique.
