# Couvert automatique quand on se colle de face à un abri (20 décembre 2026)

**Demande :** « Si je me colle à une barre de face ça me met automatiquement à couvert. »

**Règle** (`player-cover.js`) : face à un abri utilisable (solide, 0,78 m et plus), poussée vers l'avant, regard dirigé vers la face
(à moins de 44° de la normale), quasi immobile (< 0,4 m/s), au sol, sans saut : après **0,35 s** le couvert s'enclenche, comme avec
le bouton ou G (caméra devant le héros, accroupi si l'abri est bas). Rien ne se déclenche de dos, de biais, sans pousser, en marche
ou en reculant. Troisième personne seulement, comme le couvert manuel.

**Ordre avec l'escalade.** Tout obstacle solide de 1 m et plus se grimpe (V. escalade tolérante) : une poussée franche l'enjambe dès
0,11 s, bien avant le couvert, et le saut enjambe toujours. Le couvert automatique concerne donc les abris que l'on ne grimpe pas :
obstacles de 0,78 à 1 m, portes et grilles, `mantle:false`.

**Défaut trouvé en vérifiant.** Un abri de 0,78 à 1 m faisait quitter le couvert aussitôt (le test « monté dessus » comparait l'altitude
du héros à `hauteur − 1 m`, toujours dépassée sous 1 m) : avec le bouton, le couvert s'enclenchait puis sautait à la même image.
Corrigé : on ne quitte l'abri que si le héros est monté sur lui (au-dessus de la moitié de sa hauteur sous 1 m).

**Vérifié** : test `493` (déclenchement, refus de dos, de biais, sans poussée, en marche, abri de 0,9 m) et la ligne 9 en rendu logiciel
(caisse abaissée à 0,9 m, poussée de face : couvert actif et accroupi). Non essayé sur iPhone, Dell, Quest ni manette.
