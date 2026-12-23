# Avant-bras de la vue à la première personne (23 décembre 2026)

Demande : « les avant bras à refaire, bien aligné et ajustés parfaitement aux armes, incluant le modèle d'armure ».

![Avant, après, et dans le jeu](avant-bras-fps-2026-12-23.jpg)

## Ce qui n'allait pas
- La manche du gant FPS était un tube de 13 cm de large ; pour la couvrir, les protections de chaque tenue étaient agrandies et poussées vers l'extérieur : grande dalle lisse décalée du poignet à droite, manche annelée surdimensionnée à gauche.
- La direction de l'avant-bras était la même pour toutes les armes.

## Ce qui est fait
- **Modèle Blender** `tools/blender/fps_bras.py` → `dist/assets/heroes/fps_manche.pwm` et `fps_bras_1…6.pwm`. La section de la combinaison du personnage est relevée tous les 6 mm autour des os : même bras qu'en vue extérieure, échelle 1. Plis au poignet et au coude, coutures rabattues, bord-côte, ombre par sommet.
- **Une armure par tenue**, construite sur cette même section : 1 plaque en deux parties et sangles à boucle ; 2 canon en deux coques céramiques ; 3 trois lames de titane à pans coupés ; 4 coques fines en carbonatium ; 5 lames lourdes et boulons ; 6 canons segmentés en carbone. Coudière dès la tenue 2. Liserés rose pâle (GHJU) ou bleus (LYLU). Le canon déborde côté pouce, celui que l'on voit en jouant.
- **Alignement** (`dist/fps-outfit-arms.js`) : pour chaque arme, l'avant-bras part du poignet réel vers un point de sortie sous l'image ; flexion du poignet limitée (37° à droite, 40° à gauche) ; le haut du bras rejoint l'épaule hors champ. Coude plus bas pour les armes de poing.
- **Bras gauche libre** (coup de poing, grappin, bouclier, canon à énergie) : même manche et même armure (`gun.userData.brasFPS.suivre(gant)`).
- Le gant RLH garde sa main et sa manchette courte ; sa longue manche ne sert plus que pendant le téléchargement.

## Vérifications
- `tests/435-fps-outfit-arms.test.mjs` (8 tests) : échelle, poignet ajusté, onze armes, six tenues, deux héros, bras libre.
- Dix-sept tests de gants, armes, grappin, bouclier et mêlée relancés : les huit échecs constatés existent à l'identique sur la version précédente (`026c2454`).
- Images : onze armes à la hanche, neuf en visée, portrait et paysage, puis le Creuset et le chapitre 1 dans le vrai jeu (rendu logiciel).

## Limites
- Aucun essai sur iPhone, Dell, Quest ou MacBook, ni avec une vraie manette ; aucune cadence mesurée. Environ 24 000 à 33 000 triangles par bras.
- Haut du bras tendu quand l'arme est portée loin devant (le plus souvent hors champ) ; l'avant-bras n'est jamais étiré.
- Pistolet en visée avec la tenue 5 : la plaque de poignet occupe le bas de l'image à droite, sans toucher le viseur.
- Poing, grappin, bouclier et canon : raccordement vérifié par test, pas capturé en jeu.
