# ORDRE : les postes à défendre dans la campagne

## Règles de jeu

- Un humain n'apparaît que si sa présence a une fonction dans la scène.
  Il patrouille ou surveille un poste déjà présent, sur son plancher et sans
  bloquer les interactions. Pas de garde dans un refuge AEGIS ou une scène de
  dialogue, et pas de ronde humaine ajoutée par-dessus un boss.
- Le joueur est repéré de façon lisible : observation locale, avertissement,
  réaction. Un mur ou une porte retire le contact. Une ronde inspecte le
  secteur limité puis revient, sans poursuite entre les étages.
- Le poste d'observation, l'opérateur et l'intervenant ont des comportements
  différents. Le contrôle par un puzzle (couper une surveillance, par exemple)
  reste utile et la progression ne dépend pas d'éliminer ces humains.
- Les ennemis humains sont **neutralisés**, pas tués. Ils restent au sol; la
  pièce d'équipement se récupère une fois et ne rapporte aucun nano.
- La difficulté augmente avec le délai d'observation, la fenêtre de réaction
  et la coordination de l'IA. Elle ne s'appuie pas sur une vue à travers les
  obstacles, une précision instantanée, ou l'ajout systématique de vagues.

## Première implantation, JANUS (N8)

| Poste existant | Comportement |
| --- | --- |
| Guérite du badge | Ronde courte côté guichet, signale le passage observé. Ne génère pas une vague. |
| Vigie est | Ronde tenue dans la cabine, observation, charge signalée puis impulsion énergétique esquivable si le passage est dégagé. |
| Vigie sud | Alterne surveillance et pupitre. Regarde et signale une présence visible; ne double pas le tir de l'autre cabine. |

Le modèle de collision du niveau décide si le garde peut se déplacer
ou voir. Le viseur/pupitre, le verre et la cage d'échelle gardent leurs
collisions. L'impulsion se déplace via les tirs du moteur, traverse aucun
mur, sollicite le bouclier existant et laisse une fenêtre d'esquive. Lors
d'une montée contrôlée par le jeu, la vigie peut se préparer mais n'accumule
pas de tir; une nouvelle fenêtre de réaction démarre après avoir rendu
le contrôle au joueur.

Les trois routes sont limitées à des positions contrôlées dans la guérite
et leur propre cabine. La ronde ne peut pas traverser l'avatar, la trappe
ou les pupitres. Aucun changement dans le nombre de machines, les
objectifs, la neutralisation Mixamo ou les récompenses.

## Déploiement des gardes humains, par secteur (pas encore actif hors N8)

| Niveaux | Points à vérifier dans le niveau avant placement |
| --- | --- |
| 1–2 | Garder les espaces d'accueil/formation et d'évacuation libres. N'introduire un humain de l'ORDRE que si le récit identifie un poste occupé. |
| 3 | Relais A3 ou poste du viaduc, pas le groupe des détenus. |
| 4–5 | Poste du badge et sas de contrôle de la station, plutôt que répéter une ronde à chaque relais. |
| 6 | Grille du chantier et accès du pont, pas dans les espaces où Varenne et Kim doivent être libérés. |
| 7 | Centre VEILLE et accès à la liaison, pas dans la forêt ni dans l'abri. |
| 8 | Guérite et tours vérifiées d'abord. Le nœud et les archives ne justifient un nouveau poste qu'après vérification du trafic existant. |
| 9–10 | Secteur des données PINK et sas HELIX. Éviter la scène de rencontre ou le trajet d'extraction. |
| 11–12 | Surveillance des relais ORDRE. Les civils, évacuations et refuges restent des espaces distincts. |
| 13–14 | Contrôle d'accès, habilitations et accès des archives, sans bloquer leur interaction. |
| 15–16 | Sas et salle de sécurité; garder les capsules et la salle des mémoires libres. |
| 17–18 | Contrôles de rue et accès au bunker/archives dans 18bis; épargner l'abri civil et la scène de Kessler. |
| 19–20 | Relais du noyau en N19. N20 : laisser jouer les machines et la scène finale; pas d'interruption humaine pendant la séparation. |

Avant activation dans un niveau : lire les objectifs du scénario et le
décor, contrôler les lignes de déplacement et de réaction sur place,
mesurer qu'aucune nouvelle ronde ne gêne la mission, tester FPS/TPS
et l'entrée puis la sortie de l'endroit, conserver les sauvegardes et
le butin. Tester ensuite Mac/PC/iPhone avec le nombre d'acteurs du
secteur, sans extrapoler depuis un navigateur émulé.

## Passe d’ensemble : machines et renforts des vingt niveaux

La logique commune utilise désormais le numéro du chapitre pour le temps
de repérage et la durée de mémoire. Les escouades de renfort non affectées à
une ronde restent autour de leur rassemblement une fois la recherche terminée.
Une mise sous pression de mission ne transmet plus périodiquement la position
actuelle d'un joueur caché : elle prolonge seulement un contact obtenu en
jeu. Les robots de scénario, boss, drones spécialisés et dispositifs fixes
gardent leurs comportements déjà écrits.

L'arrivée continue de privilégier le chemin explicitement construit
(couloir ou véhicule existant), puis une approche locale du même étage
seulement si elle commence à couvert et s'avère praticable sur toute sa
longueur. Si aucun chemin sûr n'est trouvé, le portail existant reste valable.
Une arrivée mal dégagée peut être recentrée de moins de deux mètres dans
son logement, sans changer l'ordre des vagues, augmenter leurs effectifs
ou modifier une ronde écrite à la main. Aucun fichier de sauvegarde
n'a changé.

Les contrôles ont également conduit à des corrections de placement réelles :

- **N4 :** la vigie reste dans la cour de contrôle derrière le scanner,
  avec une ronde dégagée des accessoires de la station.
- **N7 :** les deux éclaireurs longent maintenant le sol praticable du
  sous-bois. Les sauts d'altitude entre les points ont été supprimés.
- **N8 :** les deux patrouilleurs des tours ne sont plus comptés parmi
  les quatre défenses du badge. Les effectifs du quai logiques restent
  les mêmes dans leur ensemble. Les renforts vers le nœud contournent
  le nouvel appui du sas et n'empruntent pas la porte si elle est fermée.
- **N17 :** les deux rondes de la rue des ateliers sont replacées sur
  des segments ouverts, sans traverser le décor ajouté.

`node tools/audit-campaign-enemies.mjs` inventorie les groupes écrits
des vingt niveaux (y compris les deux variantes utilisées par les actes
18 et 19, et la zone indépendante du marché). Les tests de parcours
complètent l'inventaire. Il ne faut pas confondre l'audit des positions
et une campagne intégrale jouée sur un appareil physique.

## Mise à couvert : vérifier le corps entier

Pour les robots au sol, le planificateur partage les volumes de collision
des tirs. Il teste la tête, le buste et les extrémités contre la vraie
surface d’impact du décor, et rejette un mur trop bas, trop étroit ou
ajouré. Un robot ne valide pas la posture à l’arrivée au voisinage du mur :
il finit le déplacement, baisse sa silhouette, et vérifie à nouveau les
volumes à sa position réelle. Une modification de l’angle perçu invalide
la protection si une partie du corps redevient exposée. Un robot ne tire
pas en phase couverte; il revient au bord pour reprendre un contact visuel.
Un robot de corps à corps peut aussi chercher une protection lorsqu’il
subit un tir proche, sans remplacer sa fonction habituelle.

À JANUS, les trois humains n’utilisent un repli que lorsqu’une surface
opaque locale masque leurs zones de collision. Les garde-corps et le verre
ne sont pas des caches. Les deux cabines ont chacune un écran métallique
ancré, du côté du plancher plein, hors de la trappe et de la sortie de
l’échelle. Une armoire du guichet fournit un repli local sans boucher son
entrée. Le garde choisit un trajet court réellement praticable, conserve
le dernier point vu, s’accroupit (les zones de collision suivent la pose),
puis ressort par le chemin d’entrée. Si aucune cache complète n’est
accessible, il ne prend pas une fausse position couverte. La neutralisation
et le butin restent les mêmes. Le mur protège par la collision ordinaire :
il n’existe pas de bonus d’invulnérabilité derrière le décor.

## Gardes humains — niveau 2, Les Profondeurs
Trois humains augmentés s’ajoutent aux groupes de robots existants : un gardien
du contrôle de la tour, une sentinelle des archives saisies dans le coffre et
un garde des accès du convoi à quai. Les résidents et les étapes de l’enclave
(dispensaire, radio, marché, rue de soins) ne reçoivent aucun garde humain.
Les rondes suivent des points sur les sols et contre les volumes déjà utilisés
par le jeu, sans barrer le badge, le module ni la commande du convoi.

Le niveau reprend les trois modèles et l’armature animée de JANUS. Il fournit
ses propres secteurs, positions, enveloppes de ronde et zones de chute au
composant partagé. Les renforts, conditions d’ouverture, choix final et
sauvegardes ne sont pas modifiés. Les humains sont facultatifs, neutralisables
et ne donnent ni kill robot ni nanos. Les pièces électroniques portent désormais
des identifiants par niveau ; l’ancienne collecte de JANUS reste lisible et ne
peut ni être effacée par la collecte du niveau 2, ni dupliquer les récompenses.

## Présence humaine sur les vingt niveaux de la campagne
Les gardes augmentés protègent des lieux expliqués par la mission, à raison
d’un à trois postes par niveau, sans ajouter de condition à l’extraction.
Les faibles effectifs de la caserne/du viaduc, de Ligne 9, de la forêt et
du refuge contrastent avec les contrôles des dépôts, des laboratoires et
des infrastructures centrales. Aucun garde n’a été ajouté aux refuges
civils, aux arènes de boss ni à l’épilogue. Au chapitre 12, le seul garde
se trouve au relais ORDRE à l’écart du refuge.

Les postes et leurs rondes sont définis par carte et débloqués au bon
moment, pas au moyen de groupes générés uniformément. Un poste ne peut
servir d’abri que si le couvert masque la silhouette touchable entière.
Les humains neutralisés ne sont pas des robots détruits et laissent
une seule pièce électronique récupérable à la main. Le module partagé
conserve les intercepteurs des tourelles/caméras déjà en place. Sont
utilisées les versions officielles reconstruites (dont 18bis et 19bis
sur leurs URL de campagne), pas les éditions anciennes ou d’inspection.
