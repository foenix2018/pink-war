# PINK WARS AAA — Plan directeur

Établi le 7 décembre 2026 à partir de l'état réel du dépôt `foenix2018/pink-war` (`main`, commit `016ae4e3`), identique octet par octet à la production https://pink-war.vercel.app pour les fichiers du prologue (contrôle par empreinte le 7 décembre 2026). Le dépôt cité dans la directive (`flashover-x/foenix2018`) n'existe pas dans ce compte : le dépôt de travail est `foenix2018/pink-war`.

## 1. État de l'art constaté (Phase 00)

| Élément | Constat vérifié |
|---|---|
| Moteur | three.js r18x, deux bundles dans `dist/vendor/` : `three.webgpu.min.js` (WebGPURenderer, repli WebGL2 automatique) et `three.module.min.js` (WebGLRenderer). Politique de choix dans `dist/renderer-policy.js`. |
| Taille | 3 701 fichiers suivis, `dist/` 319 Mo (dont `dist/assets` 228 Mo, `dist/art` 23 Mo, `dist/audio` 3,2 Mo), 1 074 modules JS dans `dist/`. Historique local superficiel (73 commits visibles) : l'historique complet n'est pas disponible dans cet environnement. |
| Structure | Une page par chapitre (`niveau3.html`, `niveau4.html`, `ligne9.html`, `foret.html`, `niveau10` à `niveau20`, `niveau19bis`), refuge AEGIS (`planque.html`), préquel (`prologue.html`), stands (tir, armurerie, ombres), laboratoires (ennemis, tenues, compagnons, armes), galerie. |
| Chapitres (noms lus dans `dist/story-map-data.js`) | 1 Le dernier signal · 2 Les profondeurs · 3 Le convoi des oubliés · 4 Le protocole interdit · 5 La ligne noyée · 6 Le cœur d'acier · 7 Mémoires locales · 8 Les ordres de JANUS · 9 Les jardins suspendus · 10 La couronne HELIX · 11 La traversée · 12 La nuit d'ORDRE · 13 Les vies sous contrôle · 14 La tour de convergence · 15 Les quatre enfants · 16 Ce qui reste de nous · 17 Le soulèvement des hommes · 18 Le prix de la liberté · 19 Débrancher un dieu · 20 La dernière veille. **Le chapitre 20 s'appelle « La dernière veille » dans le dépôt** (la directive parle de « CONVERGENCE », qui est le nom du chapitre 14) : les noms du dépôt font foi. |
| Outils de revue existants | Registre `docs/campaign-architecture-review.json` (21 niveaux, état par chapitre, preuves, 3 secteurs « visuel en attente » : N14 `pink`, N16 `access`, N20 `sector-7`), charte `docs/pink-wars/CHARTE_CREATION_AAA_V2.md`, audit `dist/campaign-architecture-audit.js`, plus de 400 documents `docs/pink-wars/*` et ~730 fichiers de tests. |
| Blender | **Non disponible dans cet environnement** (`bpy` absent, binaire `blender` absent). Les sources Blender existantes du dépôt (`tools/*.py`, `tools/blender/`) ne peuvent pas être rejouées ici. Toute modélisation nouvelle passe donc par du code (géométrie procédurale, instanciation) ou par des sources déjà exportées ; cette limite est dite explicitement dans chaque rapport. |
| Rendu de test | Chromium + SwiftShader (rendu logiciel, WebGL2 ; **aucun adaptateur WebGPU**). Aucun iPhone 14 Pro, MacBook M2, PC ni Quest 3 physique : aucune cadence matérielle ne peut être annoncée. |
| Génération d'images | Compte Higgsfield gratuit à crédits épuisés : pas d'images IA nouvelles. Les captures « avant / après » sont toutes produites par le jeu qui tourne. |

## 2. Principe de travail

Un chantier à la fois, dans l'ordre de la directive : 00 audit → 01 prologue → 02–21 niveaux 1–20 → 22 épilogue → 23 refuge AEGIS → 24 stand de tir → 25 arène → 26 galerie 3D et RA → 27 menus → 28 harmonisation → 29 tests finaux. Chaque chantier suit les phases A (audit) à H (livraison) et produit : captures réelles avant / après, tests, mesures avant / après, note /100, commit poussé sur `main`, vérification des octets en production.

Ne sont jamais modifiés sans accord : scénario, chronologie, dialogues, objectifs, progression, fin. Les fonctionnalités existantes (profils graphiques, VR, sauvegardes, compagnons GAB-1 / CAR-14, armures, NPS-03) sont préservées.

## 3. Réalisme du périmètre

La directive couvre l'équivalent de plusieurs années-studio. Le plan est donc exécuté **par lots vérifiés** : un lot n'est déclaré livré que s'il est joué, testé, documenté et en production. Ce qui n'est pas fait est écrit dans `AAA_PROGRESS.md` et `AAA_KNOWN_ISSUES.md`, jamais présenté comme fait.

## 4. Barème (/100)

Direction artistique 10 · modélisation 15 · architecture 10 · textures 10 · éclairage 10 · level design 10 · gameplay 10 · son 5 · narration 5 · collisions 5 · optimisation 10. Cible ≥ 90 ; une erreur bloquante annule la validation.

## 5. Documents associés

`AAA_ART_DIRECTION.md` · `AAA_PROGRESS.md` · `AAA_ASSET_REGISTRY.md` · `AAA_PERFORMANCE_REPORT.md` · `AAA_KNOWN_ISSUES.md` · `AAA_TEST_REPORT.md` · `AAA_CHANGELOG.md`.
