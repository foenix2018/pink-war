# Fond d'écran du stand de tir (et de l'arène) en portrait — 18 décembre 2026

## Symptôme
« Le fond d'écran stand de tir n'est pas bon… sur iPhone c'est pas ça qui sort. »

## Cause
L'écran de chargement est un `<picture>` dont la source `media="(orientation: portrait)"`
l'emporte sur `img.src` (en portrait, donc sur iPhone). Seul NOX-1 posait son portrait ;
pour le stand de tir et l'arène, le code remettait la source du **chapitre 1**
(`art/chapters/chapter-01-portrait.webp`) : en portrait on voyait l'affiche de la campagne.
Le test existant figeait ce comportement pour l'arène.

## Correction
- Deux portraits 720 × 1280 (WebP, ≈ 180 Ko chacun) : `art/loading/stand-de-tir-portrait.webp`
  et `art/loading/arene-portrait.webp`, **découpés dans les images paysage existantes**
  (aucune image générée), sur la zone centrale qui évite le logo « PINK WARS » incrusté en haut à droite.
- `scenario-loading.js` : `syncLoadingPortrait(img, mode)` pose le portrait propre au mode
  (`portrait` dans `SCENARIO_LOADING_ART`), sinon restitue la source de campagne.
  `syncNoxLabPortrait` est conservé (appelle la même fonction).
- `menu-art.js` (aperçu du menu) et `beginScenarioLoading` utilisent la même règle ; versions d'adresse
  (`entry.js`, `game.js`, `scenario-loading.js`, `menu-art.js`) changées pour casser le cache iPhone.
- Tests : `476-stand-portrait` (nouveau), `nox-lab-wallpaper` (arène : portrait propre, campagne restituée).

## Vérifié
Chromium en émulation iPhone (390 × 844) : `currentSrc` = portrait du stand / de l'arène au menu et à
l'écran de chargement (720 × 1280) ; bureau 1280 × 720 : paysage inchangé.

## Limites
Portraits obtenus par recadrage et agrandissement ×1,36 : un peu moins nets qu'une illustration
portrait dédiée (crédits de génération d'image épuisés). Le logo incrusté reste dans les versions paysage
(rogné sur les écrans plus carrés que 16:9). Rien essayé sur iPhone physique.
