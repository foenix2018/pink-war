# Pink Wars — contrôle des textures

**Aucun motif de texture ne doit se répéter de façon perceptible**, quel que soit
le niveau ou le réglage de qualité. Une maçonnerie peut être composée d’assises
régulières ; deux pierres voisines ne doivent pas montrer les mêmes taches,
joints, éclats ou veines. La règle concerne notamment sols, murs et plafonds.

Pour chaque passe : faire une vue rasante d’approche et une vue d’ensemble à
hauteur de joueur, avec l’éclairage normal. Contrôler aussi le profil compact.
Si un damier, un alignement de marques clonées, une jonction nette entre deux
textures ou un morceau d’atlas trop reconnaissable ressort, corriger la surface
avant de valider la zone. Préserver la géométrie d’origine, les collisions et la
circulation quand le défaut n’est que visuel. Une démo ou un aperçu de modèle
isolé ne remplace pas ce contrôle dans le jeu.

## Application : église du niveau 17

Chaque mur a sa propre carte de calcaire, la voûte et les dalles les leurs.
Les strates, les joints et l’humidité sont continus dans les mètres du bâtiment.
Les douze verrières latérales ont des motifs distincts, dans les ouvertures
existantes. La patine mate des dalles remplace les anciennes plaques brillantes
dans la nef ; les points d’éclairage et les rayons de jour restent en place.

Régénérer les cartes locales avec
`python tools/pink-wars/build_m17_church_surfaces.py` (NumPy et Pillow).
Aucun changement des GLB, et aucun déploiement compris dans ce travail.

## Structures métalliques

Ne pas remplacer l'acier par un simple gris. Contrôler le relief, la rugosité
et la réponse à la lumière en jeu. La peinture intacte reste mate et non
métallique ; les éclats révèlent le métal ou l'oxydation. Garder les reflets
nets et l'aspect poli pour les pièces réellement nues, galvanisées ou usinées,
pas pour toutes les poutres. Les variations d'usure ne doivent pas former un
motif reconnaissable ni se répéter à chaque travée.

## Place AEGIS : surface humide, pas de plaque

Conserver la chaussée, les grilles, le pochoir et les collisions. Le film
d'eau résiduel se concentre dans cinq cuvettes de surface attenantes aux
avaloirs existants. La couleur s'assombrit sans reflet bleu prépeint ; la
rugosité et le relief baissent ensemble au centre, et les pavés restent
lisibles. Les deux tailles réutilisent les mêmes coordonnées métriques ;
les raccords lointains ne reçoivent pas cette humidité. Les structures
métalliques du Relais et du Fret ne sont pas modifiées.

Les anciens câbles diagonaux de la place AEGIS passent désormais sous
les pavés. Les prises entrent dans les coffrets par des sorties courtes
au ras du sol ; quatre trappes métalliques et quatre platines boulonnées
rendent les fixations de l'estrade et du mât lisibles. Seul l'acier exposé
reçoit le matériau galvanisé et les reflets du ciel du niveau.
