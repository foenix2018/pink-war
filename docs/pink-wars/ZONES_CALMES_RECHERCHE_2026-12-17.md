# Zones calmes de recherche — proposition de conception (17 décembre 2026)

Demande : des zones calmes où l'on allume des ordinateurs, cherche des informations sur l'histoire, trouve des clés et
des codes pour l'intrigue, déclenche des animations ou des hologrammes ; « réfléchis-y, et quand ». **Proposition, rien
de construit.** Les chapitres cités viennent de la bible narrative V2 ; les contenus sont à valider.

## Ce qui existe déjà et se réutilise

| Brique | Fichier | Rôle |
|---|---|---|
| Ordinateurs récupérés (modèle, écran Doto) | `archive-terminals.js` | l'objet « terminal » du chapitre 1 |
| Journaux de terrain | `EXPLORATION_LOGS` (`m15`, `m16`), `BREACH_LOGS` | lire un texte à un point précis |
| Tablettes de recherche (54 trouvailles) | `research-finds.js`, `research-sites.js` | trouvailles ramassées, rangées à la planque |
| Hologramme de transmission | `hologram-comms.js` | panneau holographique de répliques |
| Étapes de mission et points de reprise | `*-mission.js`, `checkpoint-index.js` | clés et codes persistants |
| Terminal de l'atelier et établi de NOX | `workshop-terminal-*.js`, `nox-research-panel.js` | où l'on relit tout |

Ce qui manque : un lieu dédié et sûr, une **chaîne d'enquête** (indice → code → ouverture), un **hologramme-souvenir**
rejouable (distinct de la transmission radio) et un **tableau d'enquête** qui relie les indices.

## Le poste de veille (la zone calme)

Une pièce ou un petit bâtiment par chapitre concerné, jamais sur le chemin critique, **sans ennemi** : le combat s'arrête
à son seuil, la musique baisse, le HUD de combat se replie (comme à la planque), le compagnon commente. On y entre quand on
veut, on peut repartir sans rien faire. Un point de reprise y est posé.

Quatre gestes, du plus simple au plus profond :

1. **Allumer** : un terminal éteint ; il faut rétablir le courant (disjoncteur dans la pièce, ou fusible trouvé ailleurs),
   puis une séquence de démarrage (écran Doto, bruit de ventilation).
2. **Fouiller** : dossiers sur le terminal, tiroirs et armoires ouvrables, tablettes posées. Chaque lecture ajoute une carte
   au tableau d'enquête.
3. **Recouper** : trois indices (un nom, un chiffre, un lieu) donnent un **code** à saisir sur un clavier (pas
   d'indice affiché en clair : on recoupe). Un **badge** ou une **clé** trouvé ailleurs ouvre la serrure du chapitre suivant.
4. **Projeter** : une clé mémoire posée sur la table holographique lance un souvenir en 3D (silhouettes de GAB-1 et
   CAR-14, des parents, de NOX avant sa chute) ; il se rejoue depuis le journal.

Récompenses : jamais du pouvoir brut. Du lore, un plan pour NOX ou pour GHJU / LYLU, une porte raccourci, quelques nano.
Rien n'est obligatoire pour finir le chapitre ; une clé d'intrigue (badge d'un chapitre, code d'une porte) est
**rattrapable** à la planque pour qu'on ne soit jamais bloqué.

## Quand (cadence proposée)

Pas à chaque chapitre : le rythme de la campagne est celui du combat ; une zone calme rare reste un événement.

| Chapitre | Poste | Enjeu d'enquête |
|---|---|---|
| 2 Les profondeurs | **premier poste, tutoriel** : un terminal, un disjoncteur | apprendre allumer / lire |
| 4 Le protocole interdit | terminal + premier code | ce que la Chute a interdit |
| 6 Le cœur d'acier | station de maintenance | indices sur NOX, clé de ses premières pièces |
| 8 Les ordres de JANUS | salle d'ordres | comment ORDRE donne ses ordres ; **« des humains ont accepté de servir »** (fiches d'engagement) |
| 10 La couronne HELIX | laboratoire | « notre ancien laboratoire » de Kessler reste sans réponse : première hypothèse |
| 12 La nuit d'ORDRE | poste de garde | motivations des engagés (famille, solde, conviction) |
| 13 Les vies sous contrôle | salle de supervision | qui est surveillé, comment |
| 15 Les quatre enfants | **le grand poste** : holographie des quatre enfants, mise en scène de la révélation (GHJU a deux sœurs, Gabrielle et Carla) | pivot narratif |
| 16 Ce qui reste de nous | archive des souvenirs | ce qui est resté des sphères |
| 17 Le soulèvement des hommes | poste de désengagement | les humains qui partent |
| 19 Débrancher un dieu | salle des codes finale | tous les codes de la campagne servent |
| 20 La dernière veille | poste ultime | souvenir final rejouable, tableau complet |

À chaque fois : **une seule intrigue** (pas de poste sans enjeu), 5 à 10 minutes, jouable à l'écran, au toucher et à la manette
(les menus du jeu le sont déjà).

## Ordre de construction suggéré

1. **Moteur d'enquête** (sans décor) : sauvegarde des indices, codes, clés ; tableau d'enquête dans le journal ; test.
2. **Un poste complet au chapitre 2** (terminal, disjoncteur, serrure à code, une projection) : valider le ressenti.
3. **Hologramme-souvenir** réutilisable (sur la table, rejouable).
4. Déploiement chapitre par chapitre, du plus court au plus lourd (15 en dernier : c'est le pivot).

## Risques et limites

- Le contenu narratif est une proposition ; rien n'est écrit. La parenté des sphères ne doit pas être dite avant le chapitre 15.
- Coût : chaque poste est une pièce modélisée de plus ; budget triangles et lumières à tenir (aucune lumière dynamique ajoutée).
- Les clés rattrapables à la planque évitent le blocage mais demandent une règle de sauvegarde claire.
