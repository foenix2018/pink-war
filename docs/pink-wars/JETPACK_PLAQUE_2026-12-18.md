# Jetpack NPS-03 plaqué sur la tenue (18 décembre 2026)

Demande : « le jetpack n'est pas collé à la tenue. Corrige ça. »

## Cause mesurée (écran des tenues, Chromium, avant)
- Le jetpack était posé à une distance fixe du dos : 0,271 m en tenue 6, 0,128 à 0,134 m en tenues 3 à 5, valeurs réglées à l'œil.
- Tenue 6 : le dos des plaques Ultimate Carbon culmine à 0,200 m (médiane 0,160 m) dans l'emprise du module : l'avant du jetpack restait à ≈ 6 cm du point le plus saillant et ≈ 10 cm en moyenne. Visible de profil (le module flottait derrière les épaules).

## Correction (`dist/shadow-unit-game.js`)
- À chaque changement de tenue et quand les plaques ou l'équipement finissent de charger, le dos **réel** de la tenue portée est relevé en pose de liaison (`measureBodyProfile`) dans l'emprise du coussin du module (x ±10 cm, y 1,28–1,52 m).
- Le coussin se pose sur le 85e centile de ce dos (+ 4 mm de compensation de l'avancée du module) : il touche les plaques ; seules les arêtes les plus saillantes entrent dans le volume du module (invisibles). Valeurs fixes d'avant = repli si la mesure échoue.
- Mesuré après (avant du jetpack − dos médian) : 0,5 à 0,8 cm pour les tenues 3 à 6, GHJU et LYLU.
- La cape de la tenue 6 passe toujours sous le module : elle n'est jamais repoussée dans les plaques (`personnage-cape-addon.js`, version `cape-flotte-2`).

## Tests
`480-jetpack-plaque` (nouveau). `471-cape-sans-traverser` : le jetpack n'est plus compté comme « corps » (la cape passe sous le module, cachée par lui) ; aucun sommet dans les plaques. `470`, `479`, `366`, `392`, `411`, `412`, `426`, `m01bis-tenue6` passent ; `346-shadow-unit-game` : tests 7 et 8 échouaient déjà avant.

## Limites
- Vérifié sur l'écran des tenues en rendu logiciel (vue de profil), pas en partie réelle ni sur iPhone, Dell, Quest ou MacBook.
- La mesure se fait en pose de liaison : en mouvement, le module suit l'os du haut du dos comme avant.
