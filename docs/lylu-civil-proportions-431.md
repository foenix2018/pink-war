# LYLU civil : proportions et prise de muscle (431)

Demande : « Vérifie le personnage de LYLU sans tenue. Je le trouve pas du tout proportionnel et encore moins quand il prend
du muscle. »

## Diagnostic

Le modèle civil de LYLU (`assets/heroes/lylu-civil-v6.glb`, homme de 1,83 m issu de MakeHuman) n'a pas de peau sous les
vêtements : le t-shirt et le pantalon forment directement la surface du corps. Mesures dans la pose de liaison :

- **T-shirt « oversized »** : un tube droit de 42 × 30 cm, aussi large à la taille qu'à la poitrine. On voit une boîte, pas
  un torse.
- **Manches** : 9 à 10 cm de rayon autour d'un bras de 4 cm, soit 62 cm de tour. Elles ont l'air de manches ballon sur des
  bras grêles.
- **Avant-bras** : 26 cm de tour, trop fin pour la carrure.
- **Jambes et tête** : correctes. La tête mesure 1/8,3 de la hauteur et n'est pas modifiée.
- **Prise de muscle** : l'ancienne déformation générique (`hero-athletic-shape.js`) écartait les sommets des os, sans tenir
  compte de l'anatomie. Le t-shirt gonflait comme un ballon, la taille grossissait autant que la poitrine et les manches
  s'élargissaient encore.

## Correction : `dist/lylu-civil-fit.js`

Les vêtements sont réajustés au chargement, dans la pose de liaison : position = origine + ajustement + niveau × croissance.
Les os, les mains, les pieds, le visage, les cheveux et les animations gardent leurs données d'origine.

- **Torse** : chaque tranche de 2 cm du t-shirt suit une silhouette cible (demi-largeur, avant, dos) d'homme athlétique
  portant un t-shirt ajusté. La taille est rentrée, la poitrine et le dos sont dessinés. Au-dessus des aisselles, la ligne
  d'épaule et l'encolure d'origine sont conservées.
- **Manches** : rayon absolu de 6 cm environ autour du bras, à la place des 9 à 10 cm d'origine.
- **Bras, avant-bras et cou** : volume de peau augmenté, coude laissé fin.
- **Prise de muscle (0 → 100 séances)** : deltoïdes, pectoraux, dorsaux, trapèzes, bras, avant-bras, cou, quadriceps,
  fessiers et mollets. La taille ne prend presque rien, ce qui donne un V.
- **Ordre des couches** : le t-shirt reste sur le pantalon, la peau du bras reste dans la manche et le col reste sur le cou,
  à 0 % comme à 100 %. Une carte polaire d'occupation (hauteur × angle) pousse les sommets fautifs.
- **Râtelier dorsal** : il suit le dos réajusté (`backShift`) au lieu de flotter derrière.

GHJU et les tenues blindées gardent la déformation générique, qui sert aussi de repli si le modèle de LYLU change.

| Mesure (cm)              | Livré       | Après, 0 %  | Après, 100 % |
|--------------------------|-------------|-------------|--------------|
| Poitrine (largeur × prof.) | 42,2 × 28,3 | 38,2 × 27,4 | 42,3 × 30,0  |
| Taille (largeur × prof.)   | 42,3 × 30,1 | 34,2 × 26,6 | 35,5 × 27,1  |
| Tour de manche           | 62          | 36          | 44           |
| Tour d'avant-bras        | 26          | 29          | 34           |
| Tour de cuisse           | 73          | 73          | 79           |
| Tour de mollet           | 58          | 58          | 62           |

## Défaut corrigé en cours de route

À la première version, l'encolure avant était écrasée de 6 cm et la peau du cou ressortait devant le col. Au-dessus des
épaules, le contour mesuré du t-shirt ne contient que l'arrière du col. Le rapport « cible / mesuré » écrasait donc l'avant.
L'ajustement du torse est maintenant un déplacement additif borné, nul quand la cible égale le contour d'origine. Le col ne
bouge plus que de 3 mm au maximum.

## Vérification

- `tests/431-lylu-civil-proportions.test.mjs` reconstruit le maillage depuis le GLB, sans navigateur. Le test vérifie :
  - les dimensions ajustées ;
  - la progression (poitrine, manche, avant-bras, cuisse, mollet en hausse, taille presque stable) ;
  - le visage, les cheveux, les mains et les chaussures inchangés ;
  - l'absence de croisement des couches à 0 % et à 100 % ;
  - le retour exact à 0 % et le râtelier qui suit le dos.
- Rendus orthographiques (face, profil, dos ; liaison et repos) et captures dans la planque, avant et après, à 0 % et 100 %,
  avec Chromium et le rendu logiciel SwiftShader.
- Aucun essai sur iPhone, Dell ni Quest.
