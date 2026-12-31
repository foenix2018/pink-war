# AEGIS T-01 • le 4×4 et son banc d’essai

Le T-01 se trouve dans la deuxième grotte de la planque, au-delà du laboratoire, face au Shaheen du hangar 02. L’accueil du forum propose **AEGIS T-01** quand le banc est disponible. Les deux portes du sas se commandent toujours à leurs pupitres. Au bout de l’allée, le pupitre du 4×4 se trouve près de sa roue avant gauche.

## Le véhicule

Le modèle suit les cinq vues fournies par le créateur. Les cotes retenues sont 5,30 m de longueur, 2,24 m de largeur et 2,10 m de hauteur pour un empattement de 3,11 m. Les indications gauche et droite suivent le conducteur. La vue de dessus fixe la répartition des postes en cas de divergence entre les dessins.

| Partie | Réalisation dans Blender |
| --- | --- |
| Avant | Glacis blanc à pans coupés, optiques, prises d’air, pare-buffle et treuil |
| Cabine | Deux baquets, volant à gauche, console centrale, montants, rétroviseurs et pare-brise fumé transparent |
| Flancs | Quatre roues à crampons décalés, jantes à sept branches, marchepieds et amortisseurs |
| Dessous | Demi-arbres, triangles de suspension, berceau, protections et trappes ventilées |
| Arrière | Deux logements séparés des sièges, plateau antidérapant, arrimages, pivot de tourelle, poignées et canon |
| Banc | Pont avec cales, portique d’éclairage, pupitre et trois cibles fixes |

Les pièces ont été dessinées sous Blender 4.3.2 par le script Python du projet. Les surfaces utilisent des matériaux PBR, des émissions et une occlusion de contact calculée par lancer de rayons dans Blender puis exportée en couleurs de sommets. Les modèles et matériaux du T-01 sont originaux. La visionneuse réutilise Three.js et le chargeur glTF du dépôt. Le pupitre utilise le son de commande existant du refuge.

## Essai dans le refuge

Gaby (GAB-1, rose) protège le véhicule. Cara (CAR-14, bleue) oriente la tourelle. Leurs projections sur le banc laissent intactes les sphères de la campagne, les tenues, les armes et les sauvegardes. Les postes se déconnectent indépendamment entre deux essais.

Un cycle de 5,4 secondes fait jouer trois tirs de contrôle sans dégât dans le refuge. Les cibles se trouvent au fond du banc. Le canon revient au centre et le bouclier se dissipe. Le banc simule aussi trois impacts entrants. Le 4×4 reste calé sur le pont. La conduite et le tir se testent dans le simulateur décrit plus bas. Le combat en mission reste à intégrer lorsqu’un niveau l’utilisera.

| Configuration | Cibles atteintes | Impacts interceptés |
| --- | --- | --- |
| Les deux postes | 3 sur 3 | 3 sur 3 |
| Gaby seule | 1 sur 3 | 3 sur 3 |
| Cara seule | 3 sur 3 | 0 sur 3 |
| Postes libres | 1 sur 3 | 0 sur 3 |

Le centre du pont est en (9, 50,40) dans le repère horizontal local R&D. Les pneus reposent à 0,2144 m du sol. Le banc ne coupe ni l’allée centrale ni la porte du hangar. Les volumes de collision distinguent les roues, la caisse, le pont, la borne, les logements, la tourelle et le portique. Le jeu ajoute le banc et ses collisions ensemble. Si le téléchargement du T-01 échoue, le laboratoire reste accessible et la baie reste vide.

## Fichiers et articulations

Le GLB autonome garde les quatre roues mobiles. Les axes sont en mètres, le haut en +Y, le nez en −X. Dans Blender le haut est en +Z. Le GLB de la planque regroupe les roues immobiles avec la carrosserie.

| Nœud du GLB autonome | Fonction |
| --- | --- |
| Roue_AV_G, Roue_AV_D, Roue_AR_G, Roue_AR_D | Rotation autour de Z local. Rayon de roulement proche de 0,516 m |
| Direction_G, Direction_D | Braquage des roues avant autour de Y |
| Assise_G, Assise_D | Ancrages de cabine |
| Poste_GAB1, Poste_CAR14 | Ancrages indépendants des projections Gaby et Cara |
| Azimut, Canon, Sortie | Rotation horizontale, recul local et origine de tir |

Le fichier AEGIS-T01.html embarque le modèle, le banc amovible et ses bibliothèques. Il fonctionne hors connexion dans un navigateur récent avec WebGL 2 et décompression gzip. Le bouton **Train roulant** anime les roues sur place. **Dessous** retire le pont pour dégager la vue.

## Contrôles et comparatif

Avant au commit `ed433756` et après au commit fonctionnel `2de90ebf`. Même point de vue FPS en (73,85 m, 28,70 m), même qualité basse et même résolution de 1280 × 800. Le nouvel éclairage local est fixé au portique. Le jeu garde le HUD, le mobilier voisin et le circuit du laboratoire.

| Avant | Après |
| --- | --- |
| ![Baie vide](aegis-t01/avant.png) | ![Pont avec le T-01](aegis-t01/apres.png) |

[Console dans la planque](aegis-t01/console.png) · [Console au format mobile](aegis-t01/mobile.png) · [Visionneuse autonome](aegis-t01/viewer.png) · [Visionneuse au format mobile](aegis-t01/phone.png)

- Les cinq tests propres au T-01 vérifient le contact au sol, les pivots, l’intersection des tirs avec les cibles, les quatre configurations, la circulation locale, les obstacles et le calcul d’itinéraire depuis l’accueil.
- Chromium WebGL sur SwiftShader a chargé la vraie planque, activé les deux postes et terminé un cycle avec les deux sphères. Aucune erreur de page. La vérification utilise le déplacement de débogage pour aller au banc. Les trajets à pied sont contrôlés séparément dans le moteur de navigation et de collision.
- Visionneuse chargée hors connexion dans Chromium, cadrages, train roulant, pont, essais avec et sans assistance, format 393 × 852. Aucun test physique sur iPhone, casque VR ou GPU WebGPU.
- Export de la baie avec effets compris, 130 212 triangles et 46 lots, 1 404 069 octets compressés. Masquage au-delà de 22 m en vue joueur. Le téléchargement est effectué en parallèle avec celui de l’aile R&D.
- Les contrôles élargis retrouvent les quatre échecs du point de départ. Ils concernent le nombre de tenues en VR, le balisage du HUD, le raccourci de l’armurerie et le nombre de phases du tableau d’accueil.

## Reproduction depuis la racine du dépôt

```sh
blender -b -t 2 -P tools/build-aegis-t01.py -- /tmp/atelier
blender -b /tmp/atelier/AEGIS-T01.blend -P tools/aegis-t01-sources.py -- /tmp/livraison
blender -b /tmp/atelier/AEGIS-T01.blend -t 2 -P tools/render-aegis-t01.py -- 1260 28
python3 tools/preview-aegis-t01.py /tmp/atelier
node tools/verify-t01-export.mjs /tmp/atelier
node --test tests/aegis-t01.test.mjs tests/aegis-rd*.test.mjs
```

Le fichier destiné au jeu est `/tmp/atelier/aegis-t01.glb.gz`. Le vérifier dans `dist/assets/aegis-rd/`. Pour le parcours en navigateur, servir `dist` sur le port 4181 et lancer `node tools/verify-aegis-t01.cjs /tmp/controle` avec Chromium et Playwright installés.

## Essai routier : conduite et poste de tir

Depuis le refuge, la sortie vers la vallée se fait sans changement de page : voir [Zone B](HANGAR_B_SORTIE_VALLEE.md).

Accès : pupitre du T-01 (deuxième grotte, zone R&D), boutons **Prendre le volant** ou **Poste de tir**. La page `t01-essai.html` rejoue le relief de l’île du chapitre 19 comme un simulateur : aucun ennemi, aucune conséquence sur la campagne, les tenues ou les sauvegardes. « Retour à la planque » dans la pause ramène devant l’engin.

- **Conduite** (`t01-conduite.js`) : moteur électrique, roues arrière motrices, un seul rapport, récupération d’énergie au lever de pied, antipatinage débrayable, frein à main sur l’essieu arrière, adhérence selon le sol. Valeurs mesurées en test : 0 à 80 km/h en 6 s environ, 119 km/h au maximum, arrêt depuis 50 km/h en 14 m environ. Ce sont des réglages de jeu, pas une fiche technique.
- **Poste de tir** (`t01-tourelle.js`) : la tourelle monte sur un mât télescopique pour tirer par-dessus l’arceau. Canon à impulsion avec chauffe et blocage, zoom, huit cibles basculantes dont deux mobiles. L’engin peut avancer au pas depuis ce poste.
- **Gaby (GAB-1)** se verrouille dans le logement droit : bouclier, les chocs entament sa réserve avant la caisse. **Cara (CAR-14)** se verrouille dans le logement gauche : tourelle trois fois plus vive, visée tenue quand la caisse bouge, suivi de la cible proche de l’axe. Chaque sphère s’implante ou se retire en roulant.
- **Commandes** : ZQSD ou flèches, Espace frein à main, E changement de poste, V vue, G Gaby, C Cara, T antipatinage ; manette R2 accélérer, L2 freiner, stick gauche direction, croix frein à main ; tactile avec manche, accélérateur, frein, frein à main et tir.
- **Fichiers** : `t01-essai-play.js` (boucle, caméras), `t01-vehicule.js` (montage, suspension, personne à bord), `t01-hud.js`, `t01-sons.js`, `t01-terrain.js`, `t01-plan.js`. Modèles : `tools/build-aegis-t01.py --sans-studio` (véhicule routier avec volant et mât séparés) et `tools/build-t01-essai.py` (cible et plot).
- **Non fait** : mode casque, dégâts visibles sur la carrosserie, usage en mission. Rien n’a été essayé sur un iPhone, une manette ou un ordinateur physiques.
