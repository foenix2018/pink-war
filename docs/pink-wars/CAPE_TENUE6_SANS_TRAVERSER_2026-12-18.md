# Tenue 6 : la cape et le tabard ne traversent plus le corps (18 décembre 2026)

Demande : « toutes les capes […] ne doivent jamais passer à travers le corps ». Périmètre choisi par l'utilisateur : **tenue 6 seulement** (cape dans le dos, tabard devant) ; aucune cape ajoutée aux tenues 1 à 5. Le mouvement fluide de la livraison précédente (inertie, balancier) est conservé.

## Cause mesurée
Le tissu suivait un profil de buste fixe d'environ 14 cm de profondeur, alors que le dos des plaques Ultimate Carbon atteint environ 20 cm. Au repos, la cape était déjà jusqu'à 8 cm dans les plaques ; en course, jusqu'à 20 cm. Les bras, les cuisses (plaques décalées d'environ 2 cm vers l'avant de l'os), les pieds et le jetpack n'étaient pas pris en compte correctement.

## Correction (`dist/personnage-cape-addon.js`, version `cape-corps-1`)
- **Profil mesuré** (`measureBodyProfile`) : relevé des vrais sommets du corps et des plaques en pose de référence, une fois quand la tenue 6 est prête (`refitCloth` dans `shadow-unit-game.js`, refait si les plaques ou l'équipement changent). Il donne un « rideau » (dos/ventre au centimètre), des capsules ajustées aux vraies pièces des bras, jambes, pieds et de la tête, et des points de surface par cellule de 2 cm.
- **Buste à 4 os** (bassin, trois vertèbres) au lieu d'un mélange poitrine/bassin : le tissu suit la flexion du buste.
- **Surface vivante** : les points de surface sont reprojetés à chaque image ; le tissu reste au-dessus (6 mm).
- **Bras, mains, tête** : capsules des deux côtés, avec mémoire du côté de l'image précédente ; sortie au vrai point de sortie (marche puis bissection), même avec un avant-bras dans l'axe.
- **Jambes et pieds** : poussée immédiate, relâchement amorti (pas de claquement) ; le sol est appliqué avant les collisions (sinon l'ourlet remontait dans un pied posé).
- **Jetpack NPS-03** : boîte réelle du module (toutes ses pièces visibles), la cape passe dessous.
- **Couture du haut** (rangée 0) : volontairement glissée sous les plaques et fixe, c'est l'attache.

## Mesure (sonde par cellules de 2 cm, ≈ 8 200 échantillons par allure et par héros, rangée 0 exclue)
| Allure | Avant | Après (GHJU / LYLU) |
|---|---|---|
| Repos | ≈ 1 067 sommets, pire 8,2 cm | 0 / 0 |
| Visée | — | 0 / 0 |
| Marche | — | 1 (doigt du gant, 5 mm) / 1 |
| Course | ≈ 1 188, pire 19,6 cm | 2 (tabard sur l'avant-bras droit, 3,6 cm) / 0 |
| Pas de côté | — | 5 (pieds, 2,2 cm) / 5 |
| Accroupi, saut, chute, recul | — | 0 / 0 |
| Accroupi en marche | — | 1 (casque, 8 mm) / 0 |

Coût : animation complète du héros avec les deux tissus ≈ 6,8 ms par image en Node (processeur de la machine de test, non représentatif d'un iPhone).

## Tests
`tests/471-cape-sans-traverser.test.mjs` (nouveau), `470-cape-inertie`, `366-heroes-reference`, `428-ultimate-visor-face-cape`, `m01bis-tenue6`, `392-outfit-stages` passent. `346-shadow-unit-game` : 2 échecs déjà présents avant (tests 7 et 8, « mirrored plates »). Pages `tenues.html` et `personnage-cape.html` chargées en rendu logiciel sans erreur.

## Limites
- Quelques cas restent : talon levé contre l'ourlet en pas de côté, tabard qui frôle l'avant-bras en course, doigts des gants (les mains sont des sphères), casque en accroupi en marche.
- Aucun essai sur iPhone, Dell, Quest ou MacBook.
