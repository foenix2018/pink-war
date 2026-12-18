# Fonds d'écran en plein écran, portrait et paysage (18 décembre 2026)

Demande : « Adapte les fonds d'écran également pour qu'ils prennent tout l'écran en paysage ou portrait ».

## Relevé (iPhone émulé 393 × 852 et 852 × 393)
- **Écran titre** : illustration affichée en entier (`contain`) sur un fond flou : bandes floues en haut et en bas en portrait, sur les côtés en paysage.
- **Affiches des chapitres 1 à 20** (chargement et départ) : `contain` sur fond noir, donc bandes noires.
- Déjà en plein écran, non modifiés : accueil, carte des chapitres, écran de chargement de la planque.

## Correction
- `mission-briefing.css` (version `plein-ecran-1`) : affiches en `cover`, calées en haut (`center top`) : le recadrage se fait par le bas, le logo et le titre du chapitre, dessinés en haut des illustrations, restent visibles. Les écrans de fin et de défaite ne changent pas.
- `title-splash.js` (version `plein-ecran-1`) : l'illustration couvre tout l'écran, centrée en largeur, calée en haut (2 % au plus rognés au-dessus du logo). Si le bouton « Touchez pour commencer » dessiné dans l'image sort de l'écran (iPhone en paysage, iPad en portrait), un vrai bouton au même style le remplace en bas de l'écran ; sinon le bouton invisible reste posé sur celui de l'image. Recalcul à chaque rotation ou redimensionnement.

## Vérifications
- Rendu logiciel : iPhone portrait et paysage, iPad 820 × 1180, ordinateur 1280 × 720 ; affiches des chapitres 1 et 7 et écran titre remplissent tout l'écran, logo et titre visibles.
- Test `tests/472-fonds-plein-ecran.test.mjs` ; `358`, `371`, `400` passent. Échecs déjà présents avant : `362-interface` (2), `374-heritiers-du-silence` (1), `424-planque-wallpaper` (numéro de version).

## Limites
- Le recadrage enlève une partie du bas des illustrations (sol, décor) sur les écrans très allongés, et des bords sur les côtés en portrait.
- En mode « écran d'accueil » sur iPhone, le haut de l'image passe sous la barre d'état.
- Aucun essai sur iPhone, iPad, Dell ou MacBook réels.
