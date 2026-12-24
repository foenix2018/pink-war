# Épilogue « Le Premier Matin » : refonte Blender (24 décembre 2026)

**Demandes** : « Refais la séquence finale épilogue avec la même qualité que les niveaux. Mais plus longue et mieux construite. » puis « N'oublie pas c'est une scène de fin de jeu. Où le monde a connu la guerre. »

## Le film

Environ 3 min 20 avant la scène après générique (environ une minute auparavant).

| Acte | Durée | Ce qu'on voit |
|---|---|---|
| I. La rue avant l'aube | 49 s | « Vesper. Cinq semaines après le silence d'ORDRE. » Rue blessée, sans courant. Une fillette glisse une fleur dans une machine d'ORDRE éteinte. Un électricien et son apprentie relèvent un disjoncteur : la rue se rallume. |
| II. Le refuge | 14 s | Les deux socles de GAB-1 et CAR-14 veillent encore. Vides. |
| III. Le toit | 54 s | Les gestes et les six répliques de GHJU et LYLU, **inchangés** ; nouveau recul au-dessus de la ville. |
| IV. Le matin | 75 s | Une borne attend une décision humaine, et la reçoit. Le marché, le tram conduit par quelqu'un, le mur des noms (Gabrielle et Carla), la fresque, puis la rue entière. |
| Titre | 8 s | Pink Wars, Les Héritiers du Silence. |

La voix du film est la radio de Mara Voss (sous-titres). Son dernier mot : « Il est huit heures quarante. Bonjour, Vesper. »
Les deux pixels et la chambre de reconstruction suivent le titre, sans changement de décor.

## La guerre, partout

Immeuble éventré et étayé, façades noircies et fenêtres condamnées, impacts de rafales, cratères rebouchés, viaduc coupé réparé par un pont Bailey, blindé d'ORDRE brûlé, hérissons antichars, tours aux étages arrachés, grues. Sur le toit : parapet refait, sacs de sable, casques devenus pots de fleurs.

## Technique

- Quatre décors modélisés et éclairés dans Blender (`tools/blender/epilogue`), rendus par `dist/m18-rendu.js`. L'ancien toit et l'ancienne ville en boîtes ne sont plus chargés par le film.
- `dist/epilogue-scenario.js` : découpage pur (plans, textes, sons). `dist/epilogue-actes.js` : scènes, habitants, tram, falot. `dist/m20-first-morning.js` : le toit. `dist/m20-film-controller.js` : enchaînement.
- Un acte se charge pendant que le précédent joue, puis la mémoire du précédent est rendue. Un acte qui ne se charge pas est sauté, le film continue.
- Le film impose WebGL, son exposition et ses ombres, et rend ses réglages à la partie en se fermant.
- Portrait : champ élargi, mouvement propre au refuge.
- Habitants : corps Rocketbox (MIT) déjà utilisés, plus trois enfants, épilogue seulement. Sons : enregistrements CC0 (`dist/audio/cc0-epilogue/manifest.json`). Musique : « Titanium Hearts at Dawn », déjà dans le jeu.

## Contrôles

`tests/522-epilogue-premier-matin.test.mjs` : enchaînement, répliques intactes, temps de lecture, sons présents, caméra continue en paysage et en portrait, aucun habitant qui en traverse un autre ou passe devant le tram.
Captures en rendu logiciel, paysage et portrait. **Aucun essai sur iPhone, MacBook, Dell ni casque ; les sons n'ont pas été écoutés ; cadence non mesurée.**

![Avant et après](EPILOGUE_PREMIER_MATIN_BLENDER.jpg)
