# iPhone : plus de bande noire en bas, plein écran adaptatif sur toutes les pages de jeu (18 décembre 2026)

Demande : « le jeu a une coupure écran quand je joue en bas, une bande noire, comme si le jeu n'était pas adapté à mon iPhone : on ne peut pas le rendre adaptatif pour tous les mobiles ? »

## Cause relevée dans le dépôt

Le même symptôme avait déjà été corrigé le 1er novembre (v3.86, « iPhone 14 Pro – Safari/standalone dynamic viewport rendering ») en remplaçant `inset:0 / height:100%` par `width:100vw; height:100dvh` : avec l'ancienne règle, la zone fixe de Safari est plus courte que la surface visible et laisse une bande à la couleur du fond (#05070a, presque noir). **Ce correctif n'avait été posé que page par page.** Les pages restées sur l'ancienne règle :

- **chapitre 2** (`niveau2.html`, `niveau2bis.html`) : `html,body{height:100%}` + `canvas{height:100%}`, aucun `dvh` ;
- **chapitre 1** (`niveau1bis.html`) : règle de canvas à `100%` ;
- `foret-exploration.html`, `couronne-helix.html` (règle `inset:0` seule dans la page).

Autres écarts relevés : une vingtaine de pages sans `viewport-fit=cover` (sans lui, Safari laisse des bandes noires sous la barre d'accueil), et les balises d'application plein écran (`apple-mobile-web-app-capable`, barre d'état) présentes sur l'accueil seulement.

## Correction : un module commun, additif

`dist/mobile-fit.js` (chargé dans `<head>`, juste après la balise viewport, sur **42 pages de jeu** : accueil, planque, chapitres 1 à 20 dont variantes `bis`, `drone` et `preview`, forêt, Couronne HELIX) :

1. **Plein écran sans bande** : le canvas principal (`#game`, `#world`, `#view`), `html` et `body` prennent `max(100dvh, hauteur visible mesurée)` et `max(100vw, largeur mesurée)`. La valeur ne descend jamais sous le correctif v3.86 (`100dvh`) ; elle monte si Safari annonce une surface plus haute (hauteur périmée après une rotation, bande sous la barre d'accueil). La zone des commandes tactiles (`.pw-hud` en mode immersion) suit la même hauteur.
2. **`viewport-fit=cover` imposé** si la page ne l'a pas.
3. **Remesure** de `--pw-vw` / `--pw-vh` à chaque `resize`, `orientationchange`, `pageshow`, retour d'onglet, plein écran et `visualViewport`, puis à 60, 180, 400, 800 et 1 500 ms (Safari rapporte parfois l'ancienne taille juste après une rotation).
4. Les pages reçoivent aussi les balises plein écran (`apple-mobile-web-app-capable`, `mobile-web-app-capable`, barre d'état translucide) : ajoutées à l'écran d'accueil de l'iPhone, **n'importe quelle page** s'ouvre en application plein écran, sans barre Safari.

Le module est **additif** : aucune règle de page n'est supprimée (les règles de la v3.86 et le test `404` sont intacts) ; les siennes l'emportent par spécificité (`html[data-pw-fit] …`).

## Vérifié

- Test `tests/469-mobile-fit.test.mjs` (4 tests) : règle `max(100dvh, …)`, viewport-fit, balises, **toute page à canvas `#game` / `#world` / `#view` doit charger le module** (une page ajoutée plus tard sans lui fait échouer le test), règles v3.86 conservées.
- Navigateur (Chromium émulant un iPhone, avec les zones de sécurité simulées : encoche 59 px, barre d'accueil 21 / 34 px) : **42 pages × 4 appareils** (iPhone 14 Pro paysage et portrait, iPhone SE paysage, iPad portrait), soit 168 combinaisons : le canvas occupe exactement tout l'écran, aucun défilement, module actif, `viewport-fit=cover` présent. **0 écart.**
- Simulation du défaut : une hauteur annoncée de 414 px pour une fenêtre de 393 px (`100dvh`). **Sans le module**, le canvas reste à 393 px (21 px de fond noir en bas) ; **avec le module**, canvas, `html` et `body` passent à 414 px, puis reviennent à 393 px quand la mesure se normalise. Testé sur le chapitre 2, le chapitre 6 et l'accueil.

## Limites

- **Pas d'iPhone physique ni de WebKit** : Chromium n'a pas la barre d'outils dynamique de Safari ni son bug de hauteur périmée. Le mécanisme est vérifié par simulation, pas sur l'appareil. Si une bande subsiste, il faut sa capture et savoir si le jeu est ouvert dans Safari ou depuis l'écran d'accueil.
- Une barre d'outils **de Safari lui-même** (touche près du bord bas en paysage) n'est pas une bande du jeu et ne peut pas être supprimée par la page : **« Partager » → « Sur l'écran d'accueil »** ouvre le jeu sans cette barre.
- Pages de visionneuse (galerie, ennemis, armes, tenues, personnage…) non modifiées : leur canvas n'est pas plein écran.
- Le test `404` (grenade, premier sous-test) échouait déjà avant ce travail.

## Suite : la bande était encore là (capture iPhone 14 Pro, portrait)

Sur la capture, la bande sombre mesure 177 px sur 2 556 (écran 3x), soit **59 pt : exactement la zone de sécurité du haut** (Dynamic Island). Sa couleur (`#0a0e17`) est celle du fond de la page. Le jeu se dessine sous la barre d'état, mais la hauteur annoncée par WebKit est celle de l'écran **moins** cette zone : `100dvh` et `innerHeight` sont donc tous deux trop courts. La première version du module ne corrigeait que le cas d'un `innerHeight` périmé, pas celui-ci.

`mobile-fit.js` (version `mobile-fit-3`) : la **taille de l'écran** sert de plancher (largeur identique à 2 px, au plus 120 px de plus que la mesure) dans deux cas seulement :
- application ajoutée à l'écran d'accueil (`navigator.standalone` ou `display-mode: standalone`) ;
- ou écart écran moins fenêtre égal à la zone de sécurité du haut (±3 px), mesurée par un élément `env(safe-area-inset-top)`. Une barre d'outils de Safari donne un autre écart et n'est pas touchée.

Vérifié en émulation (fenêtre 393 x 793 sur un écran 393 x 852, zone de sécurité de 59 pt simulée) : le canvas passe à 852 px dans les deux cas. Une barre de Safari simulée (742 px) et une fenêtre normale restent inchangées.

**Relevé sur l'appareil :** ouvrir une page avec `?fitdebug=1` (par exemple `index.html?fitdebug=1`) affiche en bas à gauche `standalone`, `inset`, `inner`, `screen`, `fit` et la hauteur de la page. Utile si une bande subsiste. Une application ajoutée à l'écran d'accueil garde l'ancienne version en cache : la fermer complètement (balayage) puis la rouvrir.
