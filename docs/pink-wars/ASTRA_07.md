# Astra · Tenue 07

La tenue se consulte sur `tenues.html?tenue=astra` ou dans la galerie de GHJU et LYLU. L’atelier propose son assemblage gratuit après Ultimate Carbon, avec le plan du chapitre 17. Les statistiques et les capacités restent celles de la tenue 6. Les sauvegardes existantes gardent la tenue équipée.

Astra est aussi exposée sur le troisième présentoir du laboratoire R&D, dans la deuxième grotte AEGIS. À partir du chapitre 15, les trois modèles sont Bastion, Ultimate Carbon et Astra. Astra porte le statut « DÉVELOPPEMENT » aux chapitres 15 et 16, puis « VALIDÉE » à partir du chapitre 17. Les premières fenêtres de recherche conservent leurs modèles.

La console « Recherche — nouvelles armures » propose Ivoire et Noir brillant pour le personnage exposé. Le choix agit directement sur le modèle de la vitrine et partage la sauvegarde du vestiaire et des tenues portées. La console ne fabrique pas la tenue et ne modifie ni les nanoparticules, ni les plans, ni l’équipement porté.

Le laboratoire utilise une capture statique du personnage natif, avec ses bottes PW-B06, ses gants et sa pose d’inspection. Le changement de finition réutilise cette capture. Les modèles se chargent successivement à l’approche du laboratoire et sont libérés douze secondes après le départ.

## Finitions et chaussures

[Comparer Ivoire et Noir brillant](astra/finitions.png) · [Détail des PW-B06](astra/pw-b06.png)

Dans le vestiaire ou les chambres de la planque, sélectionner la tenue 7 et la finition. Le jeu enregistre le choix par personnage dans le navigateur. L’ivoire reste la finition initiale. La sélection agit sur les coques du casque et de l’armure, les gants, les avant-bras FPS et les chaussures. Les balises, la visière et les joints conservent leurs couleurs.

Astra réutilise le fichier Blender exporté pour la tenue 6, `dist/assets/hero-boots/pw-b06.glb.gz`. Les sommets liés au tibia suivent le décalage de 52 mm de la cheville. Les crampons et les 95 points de contact de chaque pied restent identiques. À la sortie de la tenue 7, les chaussures reprennent leur carbone d’origine.

## Comparer la posture

[Version précédente](astra/avant.png) · [GHJU](astra/ghju.png) · [LYLU](astra/lylu.png) · [Porteur neutre](astra/autre.png)

Les planches utilisent le squelette animé du jeu, une caméra orthographique, les mêmes trois angles et une hauteur de cadre de 2,08 m. L’échelle de présentation est commune pour faciliter les comparaisons. Le vestiaire conserve les tailles propres à chaque personnage.

* La mentonnière vient au contact du gorgerin. Une fois le casque posé, l’allonge du cou de 34 mm sur GHJU et 36 mm sur LYLU est annulée. La tête nue conserve sa position habituelle.
* Le bassin remonte de 47 mm. La répartition entre les trois segments dorsaux maintient les épaules à la hauteur de leurs pivots. Le dessin des cuisses et des jambières suit les nouveaux genoux. Les appuis se calculent sur les semelles exportées.
* En inspection, les poignets tombent plus bas, les coudes reculent, les doigts se détendent. Les prises sur les armes utilisent toujours les animations du jeu.
* Les balises du casque, des gants, du plastron, du dos et des membres suivent le porteur. GHJU porte le rose, LYLU le bleu. Tout autre identifiant donne le blanc. La visière et l’optique dorée conservent leurs matériaux. La vue neutre emploie le corps de secours et ne crée aucun personnage jouable.

## Fichiers et vérifications

Le modèle de liaison vient de Blender 4.3.2. Les scripts dans `tools/blender/astra/` construisent les 44 objets éditables, les biseaux, la patine et l’occlusion de proximité. Le moteur charge à la demande les sept maillages Astra et les quatre maillages partagés des PW-B06, soit 87 436 et 12 176 triangles respectivement. L’ensemble représente 99 612 triangles hors gants. En vue FPS, il reprend les plaques des avant-bras. Les silhouettes précalculées de l’atelier sont archivées sous `dist/assets/terminal/`.

Pour régénérer les pièces, lancer la première commande depuis la racine du dépôt. La seconde sert les fichiers du jeu pour la capture.

```sh
blender -b --python-exit-code 1 -P tools/blender/astra/build.py -- /tmp/Astra
python3 -m http.server 4181 -b 127.0.0.1 --directory dist
```

En cas de modification du maillage, copier le binaire et la patine dans `dist/assets/heroes/` et reporter le nombre d’octets affiché par l’export dans `loadAstra`. Avec Playwright et Chromium disponibles, ouvrir un second terminal pour capturer la pose et créer les six fichiers Blender. La variable `CHROMIUM_PATH` permet d’utiliser le navigateur du système.

```sh
node tools/blender/astra/inspection.cjs /tmp/Astra
for hero in ghju lylu autre; do
  blender -b --python-exit-code 1 -P tools/blender/astra/studio.py -- /tmp/Astra /tmp/Astra/$hero.json Astra --pose-only
  blender -b --python-exit-code 1 -P tools/blender/astra/studio.py -- /tmp/Astra /tmp/Astra/$hero.json Astra --pose-only --black
done
node --test tests/hero-astra.test.mjs tests/pw-b06-boots.test.mjs tests/hero-shared-gloves.test.mjs
```

Le contrôle sur Chromium WebGL porte sur les trois angles, les transitions 6 → 7 → 5 → 7 → 6 → 7, les manches FPS et le retrait du casque. Le vestiaire est contrôlé aux formats bureau et 393 × 852. Les performances sur iPhone physique et le rendu WebGPU restent à mesurer.
