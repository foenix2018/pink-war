# Bouton « Charge » : enchaînement crosse, pied, poing au contact (18 décembre 2026)

## Retour
- « Quand j'appuie sur le bouton Charge ça marche plus. »
- Au contact, le bouton doit enchaîner coup de crosse, coup de pied et coup de poing de la main libre (et non deux fois crosse et pied).

## Cause
Sur tactile, le bouton « Charge » (icône poing) lançait une charge à impulsion. Il était **désactivé dès que le stock de charges était vide**
(`chargeButton.disabled=!active||!can`, `can` = charges > 0 et recharge écoulée), donc mort après deux lancers. Et au contact il lançait la
charge sur place au lieu de frapper. Aucun coup de pied ni coup de poing n'existait dans le moteur : seul le coup de crosse (touche X).

## Correction
- `armor-combat.js` : `MELEE_COMBO` (crosse 80, pied ×0,75, poing ×0,6 ; recul faible dans la chaîne, fort au dernier coup),
  `meleeCombo`, `meleeInContact`, état `game.meleeChain` / `meleeKind` / `meleeHit`. Chaque coup porte au moment du contact de son
  geste ; le suivant n'enchaîne que si le précédent a touché ; le délai de reprise est respecté après la chaîne. Le coup de crosse seul
  (touche X, `game.melee`) est inchangé.
- `game-logic.js` : `meleeCombo()` et `meleeInContact()`.
- `armor-feedback.js` : poses de l'arme par coup (`meleePoseAt(t, kind)`, `KICK_TIME`, `PUNCH_TIME`) et sons dédiés (`melee-kick`,
  `melee-punch`, `melee-thud`).
- `combat-hud.js` : le bouton Charge, **au contact** (ennemi à portée, dans le cône, sans mur), lance la chaîne ; sinon il lance la charge
  si le stock le permet ; **à court de charges il donne un simple coup de crosse**. Il n'est plus désactivé faute de charges.
  Le bouton Grenade (tiroir de compétences) est inchangé.
- Versions de cache : `combat-hud.js?v=…-charge-1`.

## Vérifié
- `tests/482-melee-combo-charge.test.mjs` (7) : chaîne dans l'ordre, trois coups distincts, arrêt si un coup rate, pas de relance en cours,
  hors de portée / dos / mur = pas de chaîne, délai de reprise, câblage du HUD.
- Navigateur (Chromium, téléphone émulé, toucher réel sur le bouton du vrai HUD, stock de charges à 0) : crosse, pied, poing touchent ;
  sans ennemi le bouton envoie le coup de crosse.
- Existants : `363-armor` (même 3 échecs qu'avant, hors sujet ; le test du son de la crosse mis à jour), `353`, `arena-defense`, `planque-fitness`.

## Limites
- Animation : seule la pose de l'arme (vue à la première personne) change selon le coup ; il n'y a ni jambe ni main libre modélisées,
  et aucun clip de coup de pied ou de poing pour le personnage en 3ᵉ personne.
- Rien essayé sur iPhone réel, Dell, Quest ni MacBook, ni à la manette ; sons de synthèse, non écoutés.
- Quest / clavier : les touches existantes (X = crosse seule, B = charge) ne changent pas ; seul le bouton tactile Charge enchaîne.
