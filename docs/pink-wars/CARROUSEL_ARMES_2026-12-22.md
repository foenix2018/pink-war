# Carrousel d'armes (menu du compagnon) — 22 décembre 2026

Demande : choisir l'arme par un carrousel vertical (glisser haut / bas au téléphone, molette sur ordinateur, manette), en Liquid Glass fidèle à Apple, ouvert et fermé par le bouton rond de Gaby / Cara du HUD. Maquette : `Pink_Wars_Carrousel_Armes.html`.

- `dist/weapon-carousel.js` : trois cartes (arme d'avant, arme choisie, arme d'après), deux flèches ▲ ▼. Glisser vers le haut = arme suivante ; un geste doit être franchement vertical (≥ 30 px). Molette = une arme par cran, flèches ↑ ↓ du clavier, bouton des flèches. Toucher la carte choisie valide et referme. Le choix n'est appliqué que 240 ms après le dernier défilement, ou à la fermeture (aucune arme équipée à chaque cran).
- `dist/art/weapon-carousel/{0,1,2,3,4,6,8,10}.webp` : silhouettes de la maquette (≈ 10–16 Ko chacune). VX-9 DUO = VX-9 dessiné deux fois ; ÉCLIPSE-01 et VOLTIS IEM gardent le pictogramme du HUD (pas de silhouette fournie).
- `dist/weapon-carousel.css` : verre clair (flou 26 px, saturation 190 %, liseré spéculaire, reflet courbe), teinte d'accent rose pâle (GHJU) / bleu (LYLU) sur la carte choisie seulement, cartes voisines plus petites, aucun encadré, aucun titre : seuls les armes, les flèches et la ligne « NP cumulés » restent. Replis : `prefers-reduced-transparency`, `prefers-reduced-motion`, navigateurs sans `backdrop-filter`.
- `dist/combat-hud.js` : la liste de boutons est remplacée par le carrousel ; le bouton du compagnon, Échap et ○ ferment. `dist/controller-journal.js` : `setWeaponMenuRoute`.
- Manette : **Triangle (« arme suivante ») ouvre le carrousel** au lieu de changer d'arme d'un cran ; ouvert, croix ↑ ↓ / L1 R1 font défiler, ✕ ou ○ valident, le déplacement et le tir sont suspendus.
- Correction au passage : plusieurs niveaux déclarent un `header{position:fixed}` global qui arrachait l'en-tête du menu ; l'en-tête est retiré.
- Test : `tests/498-weapon-carousel.test.mjs`. Vérifié en Chromium émulé (bureau, iPhone paysage / portrait, molette, flèche, glisser, manette simulée). Aucun iPhone, aucune vraie manette. `combat-liquid-glass.test.mjs` (2 échecs) et `378` échouaient déjà avant.
