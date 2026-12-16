# Humains réalistes — soldats ORDRE, civils, mouvements (16 décembre 2026)

Demande : « une implantation et une modélisation logique des ennemis… les humains qui n'ont pas tous une tenue adaptée ni une
position adaptée au combat… mouvements d'après Mixamo, tenues gris foncé pour les humains d'ORDRE… intelligence de combat… logique
humaine pour les PNJ… plus de personnages lambda, des réalistes partout ».

## 1. Relevé de l'existant (avant)

| Famille | État | Constat |
|---|---|---|
| Robots de l'arène (RECO-1, stalker, brute…) | déjà de bonne qualité | capture de mouvement Mixamo (`enemy-mocap.js`), IA réelle (`enemy-brain.js`, `enemy-squads.js`, `enemy-engagement.js`, `CoverNavigation`) |
| Gardes ORDRE humains (`campaign-human-guards.js`, `m08-augmented-guards.js`) | postes fixes | poses procédurales, aucune IA de combat, corps de 2 modèles |
| Foules civiles (`campaign-crowd.js`, 6 paquets, ≈ 100 figurines) | « lambda » | mannequins de pièces rigides (~300 triangles), sans visage ni peau, jambes et bras animés par sinusoïdes |

## 2. Ce qui est livré

**Corps** (`assets/humans/`, voir `SOURCES.md`) : 12 corps Microsoft Rocketbox (MIT) sur un squelette commun `Bip01`, 3,7 à 7,7 k triangles,
visages et textures. Quatre tenues ORDRE **gris foncé** (jamais de camouflage ; casque et équipement plus sombres que le corps), huit civils
vêtus de façon différente (chemisier, pull, gilet, veste, soignante, ouvrier…).

**Mouvements** (`human-clips.glb`, 26 clips) : mouvements Mixamo retargetés par Blender (`tools/blender/human_roster.py`) : marche, course, sprint,
fusil au repos / en joue / marche / course / pas de côté, accroupi, coup reçu, recul, rechargement, pistolet, roulade, trois chutes mortelles.

**Acteur** (`human-actor.js`) : fusion des clips d'après la vitesse réelle (cadence calée sur la foulée), visée du buste, secousse à l'impact,
recul au tir, regard, **main gauche posée sur la poignée avant par cinématique inverse**, doigts refermés sur l'arme, fusil ajusté à la pose en joue.

**IA** (modules purs, testés sans navigateur) :
- `human-combat-ai.js` : champ de vision et ouïe, temps de réaction, mémoire, rôles d'escouade (commandement / suppression / débordement), couvert qui
  cache réellement de la menace, penché au-dessus d'un couvert bas, tir par rafales, dispersion selon la distance, rechargement à l'abri, repli
  quand le moral baisse, aboiements.
- `human-civil-ai.js` : files d'attente, discussions en groupe, marche à droite, distance personnelle, regard vers le joueur, puis surprise → peur
  → abri loin du tir → retour au calme.

**Dans le jeu** :
1. **Arène** : nouvelle forme d'ennemi `trooper` (soldat ORDRE humain) à partir de la vague 2 (`arena-defense.js`, `game-logic.js`, `enemy-combat.js`) :
   hauteur de visée et rayon d'un humain, bouche du fusil à 1,40 m (plus bas accroupi), vie 150. `trooper-enemy.js` traduit l'état de l'ennemi en
   intentions pour l'acteur : marche / course selon la vitesse, en joue quand il est engagé, recul au tir, secousse à l'impact, **chute animée** à la mort
   (corps conservé 7 s) au lieu de l'explosion des robots. Il hérite de l'IA existante de l'arène (couverts, escouades, recherche).
2. **Vesper (prologue)** : les six passants et la famille de la veille deviennent des acteurs humains réalistes qui marchent avec une vraie foulée
   (`m00-vesper-life.js`). Trajets, vitesses et mise en scène inchangés. La mère s'accroupit auprès du lit quand le signal monte.
3. **Visionneuse** `humains.html?mode=roster|solo` : galerie des 12 corps, tous les mouvements, arme et main gauche.

## 3. Vérifications

- `tests/451-humains-ia.test.mjs` (15) et `tests/452-humains-integration.test.mjs` (4) passent.
- Dans le vrai jeu (arène, rendu logiciel) : le soldat apparaît, s'engage, tire sur le joueur, encaisse un impact (secousse + étincelle), meurt et tombe.
- Prologue : passants rendus sur le trottoir, en pleine foulée.
- Tests existants relancés (vagues, arène, forteresse, rythme de campagne, Vesper) : mêmes résultats qu'avant les changements. Cinq tests échouaient déjà
  avant (`338-enemies`, `all-enemy-signatures`, `enemy-specialists`, `371-vesper-props`, `372-vesper-realism`).

## 4. Limites

- **L'IA `human-combat-ai.js` n'est pas encore branchée dans le jeu** : le soldat de l'arène utilise l'IA déjà présente pour les robots (couverts,
  escouades, débordement). Le module neuf est prêt et testé, mais seul son équivalent existant joue pour le moment.
- **Remplacés** : Vesper uniquement. Restent en figurines « lambda » : refuge d'AEGIS, triage du chapitre 12, quartier du 13, soulèvement du 17, épilogue du 20.
  Les gardes ORDRE humains en poste des chapitres 3 à 20 gardent leur modèle d'origine.
- Poids : chaque corps pèse 0,8 à 1,3 Mo (textures comprises). Vesper en charge huit, l'arène trois. Aucune mesure de cadence ni de mémoire sur mobile.
- Texte seulement : aucune voix, aucun bruit de pas propre aux humains.
- Rendu logiciel uniquement ; rien n'a été essayé sur iPhone, Dell, Quest ou MacBook physiques.
- **Droits à vérifier avant vente / App Store** : mouvements Mixamo (conditions Adobe) ; mentions Rocketbox à reprendre dans l'écran Crédits.
