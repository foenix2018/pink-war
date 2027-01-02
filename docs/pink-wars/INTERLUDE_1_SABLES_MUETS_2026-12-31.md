# Interlude I « Les Sables muets » : scénario et direction (31 décembre 2026)

Demande : reprendre l'interlude 1 avec la même exigence narrative et graphique que les niveaux.
La bible V4 reste la seule référence. Ses faits ne bougent pas : mine du désert, Secteur Zéro, relais neutralisé avec la sphère,
cinq étages du noyau, sortie par la grotte, schémas des unités, plan de NOX-1. Ce document dit **comment on les joue**.

## L'idée
Le grand relais ne sert pas seulement à transmettre les alertes d'ORDRE. Il **retient les voix humaines**. Depuis la Chute, tout appel qui passe
par le désert est reçu, rangé, et jamais transmis. D'où le nom : les sables sont muets parce qu'on les fait taire.

Dans la file des appels retenus, il y en a un que le joueur connaît : 17/11/2089, 05 h 02, LYLU et GHJU vers VEILLE-4 (préquel, niveau 5).
Personne n'avait répondu. Ici, on apprend pourquoi : le message n'est jamais arrivé.

Neutraliser le relais, c'est donc rendre la parole. La première voix entendue en direct vient des serres de Vesper : c'est l'appel qui mène au niveau 9.

## Le parcours

| Scène | Ce qu'on fait | Ce qu'on ressent |
|---|---|---|
| **1. Le désert** | Suivre le signal au chaud-froid, sans repère. La liaison avec l'autre meurt au milieu d'une phrase : « Fais attention à… » | On est seul, et quelque chose avale les mots. |
| **Sur la route** (facultatif) | Un autocar du poste de nuit ensablé ; des tôles posées sur une dune, lisibles d'en haut : **ON EST 11**. | Quelqu'un a appelé, ici aussi. |
| **2. Le puits** | Le chevalement sous la lune, la cage bloquée, l'échelle. | |
| **3. La mine** | Lampisterie : onze jetons manquent. Salle des pendus : onze chaînes descendues. Au tableau, neuf jours comptés, « Appelé. Pas de réponse. » On essaie leur radio : elle s'allume, elle écoute, elle ne transmet pas. | On les croit morts, abandonnés. |
| **4. Le sas** | De la roche à l'acier : ORDRE s'est installée derrière la mine. | |
| **5. Le Secteur Zéro** | Rétablir l'énergie, pirater le signal avec la sphère. Sous les ordres d'ORDRE, il y a des gens. **214 806 appels reçus. Aucun transmis.** | |
| **6. Les archives** | Schémas des unités, plan de NOX-1, et la file des appels retenus. On en lit quelques-uns. Le dernier est le leur. | **Silence** : pas d'ennemi, pas de musique, pas d'objectif. |
| **7. Couper** | Tenir l'action jusqu'au bout. Les appels partent tous ensemble, puis plus rien. | |
| **8. Les cinq étages** | Monter sous le feu des sentinelles. À chaque palier, un appel libéré passe : ce sont les onze, jour après jour. Au dernier : « On a trouvé un passage. On remonte. » | On comprend en montant qu'ils ont pris ce chemin. |
| **9. La grotte et l'aube** | Suivre leurs marques. Dehors, onze lampes alignées, onze jetons, une flèche : **VESPER · LES SERRES**. Une voix en direct demande si quelqu'un entend. **On tient l'action pour répondre.** | « Ils nous entendent ! » |

La phrase coupée du début arrive enfin, en retard : « …à toi. »

## Répliques clés
- ORDRE, quand on coupe : « Ces appels n'avaient pas de réponse. Je leur ai épargné l'attente. »
- GHJU et Gaby, devant le message de 05 h 02 : « C'est qui, VEILLE-4 ? — Notre mère. — …Je peux le porter ? Il est à vous. Mais je peux le porter. »
- LYLU et Cara, au même endroit : « C'est qui, VEILLE-4 ? — Notre mère. — Elle chantait ? — Pourquoi tu demandes ça ? — …Je ne sais pas. »
- À la fin : « On a le plan de NOX. Il va parler. Beaucoup. — Tant mieux. »

## Règles tenues
- Les parents : on apprend que le message n'est pas arrivé, rien de plus. Ni leur sort, ni le laboratoire.
- Aucune sphère n'est appelée Gabrielle ou Carla. Aucun document ne dit qu'elles sont des personnes.
- ORDRE se dit « elle ». Tony commande les missions.
- Les onze mineurs n'ont pas de nom propre et vont aux serres : aucun fait nouveau pour les niveaux suivants.
- Les sphères restent drôles jusqu'aux archives.

## Direction d'image
- **Désert** : nuit claire, lune basse, vraies dunes à crête nette et rides de vent ; ombres longues. Le chevalement se découpe au loin.
- **Mine** : roche taillée, boisages, rouille, lampes à flamme chaudes et rares. Matières chaudes, traces de vie.
- **Secteur Zéro** : acier noir et béton lisse, lumière froide et rare, le noyau sur cinq étages. Rien d'humain.
- **Grotte et aube** : grès, sable qui entre, premier ciel rose.
- Peu lumineux partout, jamais bouché : on voit toujours où poser le pied.

## Méthode
Même chaîne que les niveaux 18, 1, 2, 3 et 8 : zones modelées dans Blender, lumière cuite, collisions tirées du décor visible, HUD, mouvements
et pause communs, fluidité commune, textures de téléphone, parcours complet avant livraison. Cotes du cœur, du colimaçon et de la grotte conservées.

## Réalisation (31 décembre 2026)
Huit zones modelées et éclairées dans Blender (`tools/blender/m21/zones/`), sorties dans `dist/assets/m21/` : désert, lointain, mine, portes, noyau du
Secteur Zéro, salles (énergie, radio, archives), grotte, aube. Les modules `m21-desert*`, `m21-sand`, `m21-cave-portal`, `m21-landscape` et leurs
formes simples sont supprimés.

- **Désert** (`m21-monde.js`) : relief en deux grilles, route enterrée, poteaux, éoliennes, autocar du poste de nuit, « ON EST 11 » en tôles, chevalement.
- **Mine** : boisages, lampisterie (onze lampes manquantes), salle de garde, vestiaire et son tableau du 17 au 25 novembre, porte d'acier neuve d'ORDRE.
- **Secteur Zéro** : lumière cuite en deux couches, l'une fixe, l'autre pilotée par le jeu (veilleuses, courant, alerte, appels libérés, silence).
- **Archives** : un tiroir par appel retenu.
- **Grotte et aube** : marques à la craie, onze lampes et onze jetons, sortie face aux dunes, appel des serres.
- **Récit** (`m21-recit.js`) : scènes jouées une fois, file des appels, appels des mineurs libérés étage par étage, message de 05 h 02 dans le
  silence (ni ennemi, ni musique, ni objectif), réponse à tenir.
- **Voix** : synthèse Piper `fr_FR-gilles-medium` (CC0), produite par `tools/m21_voix.py`. Elles n'ont pas été écoutées par une personne.

Collisions : `dist/m21-solides.js` est produit par `tools/blender/m21/solides21.mjs` à partir des triangles visibles ; ne pas le modifier à la main.
Refaire les textures de téléphone après chaque cuisson : `python tools/blender/commun/textures_iphone.py dist/assets/m21`.

### Défauts trouvés et corrigés au passage
- Courant coupé, les ennemis restaient invisibles au-delà de 2,6 m : ils se voient toujours.
- Tous niveaux : la bulle du bouclier s'affichait avant l'arrivée de son porteur (`projected-shield-fx.js`).

### Contrôles
- Parcours joué par les vraies commandes, du désert à l'écran de fin, en trois tronçons : GHJU (ordinateur) et LYLU (format téléphone), joueur protégé
  des dégâts ; reprise de sauvegarde et retour au désert.
- Mémoire graphique en format téléphone : 69 Mo dans le désert, 80 Mo au plus dans le Secteur Zéro.
- Tests : `tests/interlude1-sables.test.mjs`, `tests/m21-*.test.mjs`.

### Limites
Rendu logiciel seulement : aucun iPhone, PC, casque ni manette physique ; aucune cadence mesurée ; équilibre des combats non jugé à la main.

## Pièces de décor retrouvées (1er janvier 2027)

Le tri de visibilité de l'atelier écartait à tort des faces pourtant visibles du joueur : vêtements pendus et crochets de la salle des pendus, lampes, rails, coudes de tuyaux, garde-corps et voyants du Cœur. Les cinq zones (portes, salles, Cœur, mine, grotte) ont été recuites avec le tri corrigé.

Avant (lignes 1 et 3) / après (lignes 2 et 4) : ![pièces retrouvées](captures/sables-muets-pieces-retrouvees.jpg)

- Triangles dessinés, iPhone émulé, vue la plus chargée essayée (le Cœur) : 177 000 → 456 000. Textures : nombre et dimensions inchangés.
- Parcours complet joué en iPhone émulé, sans blocage ni erreur. Aucun iPhone réel essayé.
