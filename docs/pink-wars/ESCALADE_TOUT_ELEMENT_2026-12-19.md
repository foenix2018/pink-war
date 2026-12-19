# Escalade : tout élément d'au moins 1 m (19 décembre 2026)

## Demande
« Je veux pouvoir escalader n'importe quel élément d'au moins un mètre du jeu. »

## Avant
Seuls les obstacles dont le nom contenait caisse, conteneur, jersey, barrière, bloc, pneu (ou marqués `mantle:true`) étaient
grimpables, et au plus 1,55 m au-dessus des pieds. Un générateur, un établi, une épave, un banc haut ou un muret de 1,2 m
arrêtaient le joueur.

## Maintenant (`dist/player-mantle.js`)
- Tout obstacle **physique** (ni sol praticable, ni rampe, ni escalier, ni ascenseur) dont la hauteur est **≥ 1 m** est
  grimpable, quel que soit son nom (`GENERIC_CLIMB_MIN = 1`). Les caisses et barrières plus basses restent grimpables comme avant.
- La hauteur grimpable monte à **2,25 m** au-dessus des pieds (`GENERIC_CLIMB_MAX_RISE`) ; la montée dure plus longtemps
  à mesure que l'élément est haut (+0,3 s par mètre au-delà de 1,3 m).
- **Exclus, pour ne pas contourner la progression :** portes, sas, portails, grilles, rideaux, ascenseurs, trappes, vannes,
  écluses, barrages (d'après le nom), tout obstacle marqué `gate`, `door`, `locked` ou `mantle:false`.
- Les éléments étroits ou profonds suivent les mêmes règles qu'avant (enjambement si fin, hissage sinon), avec les mêmes
  contrôles d'espace libre (plafond, limites du monde, sol d'arrivée).
- Le chapitre 13 (mode « legacy ») garde sa liste et son rayon unique d'origine.

## Vérifié
Test `tests/490-escalade-tout-element-un-metre.test.mjs` (8 cas) ; `487`, `hero-mantle`, `hero-mantle-m17`,
`hero-vault-controls` passent. Trois attentes de tests existants ont été relevées (objet de 1,6 m et de 1,9 m désormais
grimpables : remplacés par 2,6 m ; mur de 1,1 m rendu infranchissable par `mantle:false` pour tester les murs).

## Limites
- Aucun essai à la main dans les niveaux : je n'ai pas relevé un par un tous les obstacles de tous les chapitres. Un élément
  de décor ≥ 1 m qui servait de barrière de progression sans porter un nom de passage (ou `gate` / `locked`) peut maintenant
  être escaladé : le signaler, et le marquer `mantle:false`.
- L'animation de grimpe est celle de 1 m, simplement plus lente pour les éléments hauts.
- Aucun essai sur iPhone, Dell, Quest, MacBook ni à la manette.
