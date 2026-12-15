# JANUS (N8) — gardes augmentés de l’ORDRE

Trois opérateurs humains, un au guichet des badges et un dans chacune des deux tours.
Visages visibles, plastrons graphite, prothèses de service et implants temporaux asymétriques.
Les postes restent distincts des patrouilles robotiques existantes : ni vague, ni accès, ni objectif supplémentaires.

## Source et fabrication

`tools/blender/m08_augmented_guards.py` part du GLB utilisateur `assets/nox/nox-1.glb`.
Il conserve les 56 articulations et leur hiérarchie. Les positions au repos sont ajustées aux corps humains
et les maillages (corps et équipement) sont pondérés sur leurs propres instances du squelette.
Les trois corps/atlas viennent du Rocketbox déjà intégré au N13
(© Microsoft 2020, MIT, voir `dist/assets/m13/LICENSE-Rocketbox-MIT.md` et `ROCKETBOX-SOURCES.md`).
Les objets cybernétiques et les gestes de veille sont spécifiques à JANUS; pas de reprise des clips robot.
Le modèle exporté contient trois squelettes et un seul fichier à charger. Les mises à jour de pose sont
limitées à 20 Hz (12 Hz en compact), seulement à proximité. Les deux tours gardent leur accès et leur
console : la coupure de surveillance ne déplace ni ne retire les gardes.

## Vérifications

Les tests `m08-augmented-guards` vérifient l’identité de la hiérarchie, le budget de triangles,
les positions et le dégagement entre consoles et trappes, ainsi que les animations désynchronisées.
Aucun déploiement n’est nécessaire pour cette passe.

## Gestes en poste et armement visuel

La responsable du guichet utilise le bouton radio au plastron, NOD-2 à la ceinture.
La première vigie surveille la baie avec la carabine fictive VIGIE-8 tenue à deux mains et
orientée vers le bas. La seconde porte un NOD-2 à l’étui et utilise le pupitre, avec une réaction
à la coupure de la surveillance. Les avant-bras prennent leurs appuis avec le solveur à deux segments
déjà présent dans le jeu; seul le budget de pose actuel des personnages proches est utilisé.
Les accessoires de pure fiction sont visuels : aucun nouveau tir, obstacle, ennemi ni objectif.

## Treillis de service

Treillis gris anthracite pour les trois postes, avec grain de toile, plis conservés,
poches cargo et renforts souples aux genoux. L’atlas tissu est retouché seul par
`tools/blender/m08_guard_uniform_atlas.py` (Pillow), les deux tuiles visage/cheveux
restent intactes. Les poches sont liées aux cuisses et les renforts aux jambes dans Blender.

## Révision des équipements et des appuis

Le squelette conserve la hiérarchie NOX mais les gardes n'utilisent plus sa pose
debout verrouillée : genoux fléchis, bassin abaissé, appuis décalés et buste qui
accompagne le transfert de poids. Les semelles gardent leurs points d'appui
pendant la transition. Le soldat de vigie utilise deux gants articulés du jeu
pour fermer ses mains sur la VIGIE-8. Les contrôles radio et pupitre restent distincts.
Le porte-plaques enveloppe le torse, les bretelles et sangles suivent sa courbe,
et l'optique est fixée au crâne. Le boîtier de la carabine est fuselé avec une
section variable; l'étui est attaché au bassin. Les pièces ne modifient pas les
interactions ou le combat de la mission.

## Neutralisation non létale

Les gardes de JANUS reçoivent les tirs directs du joueur derrière le même test de
couverture que le reste du niveau. Ils ne font pas partie des vagues robotiques et
ne génèrent ni élimination, ni explosion de mort, ni nanos. Le rang de l’impact
(haut, torse, jambes), sa direction et sa puissance modulent la chute; un choix
d’appui garde le corps sur son propre plancher, hors de la trappe. Un garde reste
au sol et ne retourne pas au combat. À proximité et à portée, F / Rond permet de
prendre la pièce électronique sur son équipement. Le corps reste sur place après
la collecte et ne donne rien de plus. Un reçu local distinct du solde nano est
conservé par personnage et par garde, y compris au rechargement du jeu.

### Chutes articulées

La perte d’appui est animée avant le contact avec le sol : bassin puis buste
partent à des vitesses différentes; pieds, coudes et mains n’atteignent pas leur
pose finale en même temps. Les appuis par membre sont calculés séparément. La
morphologie du maillage sert à caler le corps et une seconde passe refixe les
extrémités. Les variantes sur le dos et le flanc ne sont plus de simples
rotations du personnage debout. Une fois au sol, le mouvement reste limité à la
respiration. La vigie relâche sa VIGIE-8, les gants suivent ses poignets et
l’arme reste inerte. La tenue a gardé ses couleurs et ses plis; les éléments
rigides des genoux qui se décollaient au pli ont été supprimés.

### Correction du squelette et capture de mouvement Mixamo

Les trois gardes gardent la hiérarchie de NOX-1, mais les axes des pivots
sont recalés sur l’anatomie humaine dans Blender. Les poids de peau sont
lissés aux jonctions du cou, des épaules, des coudes, des poignets, des
genoux et des chevilles. La flexion des bras et jambes n’utilise plus les
mêmes limites que la pose robotique.

La réaction brève `pain_back` est utilisée lors des impacts. La capture
Mixamo `Standing React Death Backward` est reciblée sur le squelette
humain, et ne joue en entier que pour une bascule arrière au poste des
badges dans la direction qui offre assez de dégagement. Dans les tours,
qui ne peuvent pas accueillir le balayage des jambes de la source, la
réaction Mixamo précède une chute contrainte à la cabine. La capture
s’arrête au sol, sans état de mort. Le moteur utilise le maillage déformé
pour éviter un corps qui flotte et ne remet pas le garde debout. Les
clips originaux FBX ne font pas partie du jeu. Voir
`dist/assets/motion/janus-mixamo-sources.json`.

Reconstruction : convertir le FBX avec Blender à l’aide de
`tools/blender/fbx2glb_mixamo.py`, décompresser le GLB des gardes dans
un fichier de travail, puis exécuter `tools/bake_janus_fall.py`.

### Refonte textile et réserve de personnages

Les trois gardes gardent leur silhouette, leur squelette et leurs poses
existantes. Les treillis anthracite reçoivent des cols montants, poches
cargo, rabats et renforts cousus. Les panneaux souples épousent la
géométrie de l’uniforme et reprennent ses poids de peau. Les bottes
de service ont une semelle moulée et une tige reliée au pied et au
tibia. Le guichet conserve son badge, les deux vigies ont leur étui
dorsal. Ni les armes ni les pièces électroniques n’ont changé.

La réserve distincte comprend dix modèles GLB riggés issus de
Microsoft Rocketbox (MIT, commit `0943055db6ec570bcef9f2c8b41c9e5467c808f9`).
Les textures sont adaptées à la palette de l’ORDRE. Ils conservent
le squelette Rocketbox et ne sont ni distribués dans les scènes
du jeu, ni chargés par JANUS. Le script optionnel
`tools/blender/m08_ordre_roster.py` reproduit les exports avec les
FBX et les textures consentis par cette licence. Pour intégrer une
base choisie, recaler le squelette NOX et vérifier la pose, le contact
au sol et la portée des interactions.

### Insigne et mouvements par rôle

Le marquage bordeaux à trois barres reprend le drapeau du laboratoire
C-01. Il suit les poids du haut de la manche; il ne s’agit pas d’un
autocollant attaché dans l’espace de la scène. Les dix modèles de réserve
ont deux écussons et des pistes nommées (attente, marche, réaction,
chute non létale, et selon le rôle vigie, course ou posture basse).
Le script `tools/retarget_ordre_roster.py` produit les versions animées
à partir des mouvements référencés du projet. Les GLB de réserve ne sont
pas distribués dans les scènes ni chargés par le niveau.

Pour les trois gardes au niveau 8, la surveillance est une couche de
présentation : regard vers le joueur visible, radio au badge,
détournement du pupitre ou suivi du débouché de l’échelle. Le contrôle
occulte les personnages derrière les obstacles de tir, limite
l’observation par angle/étage et ne modifie ni le comportement des
robots, ni les chutes/collisions validées, ni le butin.
