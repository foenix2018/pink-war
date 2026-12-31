# Hangar B : monter à bord et sortir dans la vallée

Demandes : sortir du hangar B avec le T-01 et le Shaheen sans écran de chargement (30 décembre), puis agrandir la zone R&D pour pouvoir tourner, monter à bord en s'approchant, porte à détection automatique et sortie à pied cohérente (31 décembre).

## En jeu

| Action | Ce qui se passe |
| --- | --- |
| S'approcher d'un côté ou de l'avant du 4×4 | « Conduire le 4×4 » : un seul appui, on est au volant. |
| S'approcher de l'arrière du 4×4 | « Monter au poste de tir ». |
| S'approcher de la rampe, du flanc ou du nez du Shaheen | « Monter à bord » : marche, rampe, siège et fermeture s'enchaînent. |
| Avancer vers la porte extérieure (à pied, en 4×4, en vol) | Elle s'ouvre seule, des deux côtés, et ne se ferme jamais sur quelqu'un. |
| Rentrer | Passer la porte, se garer ou se poser, descendre et s'éloigner. |

## Lieu

- Double sas supprimé. Un grand hall en équerre de 38 × 13 m, 7 m de haut (`grand-hall.glb.gz`), prolonge la grotte R&D jusqu'à une porte unique de 16,8 × 4,5 m.
- Le 4×4 y fait un tour complet (cercle de 7,4 m) dans les deux sens. `serre` augmente son braquage dans le hangar seulement.
- La porte est au même endroit dans les deux vallées : x 17,2, z −1. Repère : hangar vers vallée = translation (22,6 ; −74,8).
- `vallee.html` (vallée de l'histoire, à pied) montre la même façade et le même tablier, porte close : `vallee-hangar.js` et `vallee-hangar.bin.gz`. L'Interlude III garde le relief d'origine.

## Fonctionnement

- `sortie-monde.js` : une seconde scène, dessinée par le moteur du refuge. Le vrai hangar de la planque y est déplacé le temps de la sortie, puis remis en place. Aucun changement de page, à pied non plus.
- `sortie-terrain.js` : sol commun, porte automatique, limites du Shaheen, places de stationnement. Module pur, testé par `tests/sortie-vallee.test.mjs`.
- `aegis-hangar-passage.js` : `HANGAR_ACCESS` donne les points d'embarquement et le poste proposé.
- `aegis-t01.js` : le panneau de cibles du banc sort du sol pendant un tir d'essai ; sinon l'arrière du 4×4 est libre.

## À pied hors d'un engin (31 décembre 2026)

- `sortie-pied.js` : descendre du Shaheen ou du T-01 passe au moteur commun `ArenaGame` : HUD, commandes tactiles, vues FPS / 3P, course, saut, escalade, couvert, mêlée, armes et compagnon des niveaux. Une seule instance pour les deux engins (`hote.pied`). Ne pas réécrire de marche ni de HUD propre à un engin.
- `sortie-marche.js` : sol, obstacles et engin garé vus par ce moteur. Module pur, testé par `tests/sortie-marche.test.mjs`.
- `sortie-pied-armes.js` : chargé en armure seulement. En tenue civile et dans le hangar, la zone est calme.
- La santé, le bouclier et les armes viennent de la planque (`equipement`).

## Pose en pente

- `PENTE_POSE` = 15° au plus, creux de 35 cm au plus sous l'appareil. Il épouse le sol ; la personne reste droite. Au-delà, un message donne la pente.

## Retour au refuge

- `rentreAuRefuge` : seulement après avoir passé la porte, ou en s'éloignant de l'engin garé. Descendre de l'appareil, même dans le hangar, ne ramène jamais au refuge.

## Préparation

- Décor, code et engin se chargent en parallèle, dès l'approche de la zone B. `chauffer` envoie des lots pesés en octets, plus gros quand le joueur attend déjà devant l'engin (`presser`).

## Mémoire graphique sur iPhone

- Diagnostic reçu le 31 décembre 2026 : contexte WebGL coupé par l'appareil au bout de 186 s dans le refuge, sans erreur. Cause probable : mémoire graphique ; non reproduite sur un vrai iPhone.
- `sortie-memoire.js` (`libererGPU`) rend géométries, textures et programmes sans perdre la copie du processeur. Ce qui n'a plus de copie est laissé.
- Téléphone : un seul engin préparé à la fois. À plus de 6 s hors de la zone B, `liberer()` rend tout ; l'engin est renvoyé sans téléchargement au retour.
- `chauffer` garde le même nombre de lampes et la même ombre qu'en jeu. Les changer fait compiler chaque matière deux fois.
- Coupure confirmée **en vol** avec le Shaheen. Rien ne grossit en parcourant la carte : c'est le total qui est trop haut. Porte close et à plus de 60 m, `mettreAuRepos` rend géométries et textures du hangar et du refuge (programmes gardés) : 155 → 104 Mo mesurés sur téléphone simulé. Les textures reviennent une par image à moins de 120 m de la porte, puis au refuge.
- `reprendreRefuge` (`planque.js`) : si l'appareil coupe quand même, la page repart seule au même endroit ; à la deuxième coupure en cinq minutes, en mode léger (sans sortie directe).

## Règles

- Le relief creusé vient de `tools/blender/porte-hangar/` (`percer.py`, `percer.py --vallee`, `portail.py`, `ouvrir_hall.py`, `grand_hall.py`, `escamoter_cibles.py`). Ne pas retoucher les fichiers compressés à la main.
- Dans `percer.py`, roche, mousse et gravier suivent la même loi de déformation : des lois différentes ouvrent des fentes dans le talus.
- Le refuge reste maître de ses objets : tout ce que `adopter()` change est rétabli par `rendre()`.
- Les collisions du hall viennent de `RD_COLLIDERS` ; un engin est arrêté par tout solide dont le bas est à moins de 2,2 m.

## Ce qui garde un chargement

- « Sortie libre de la planque » (vallée de l'histoire), le casque VR, le mode de secours et un navigateur sans WebGL.
- Si l'on monte avant la fin de la préparation de l'engin, un message demande de patienter près de lui.

### Arrêt brutal à l'embarquement (31 décembre 2026)

- Diagnostic : « le lancement précédent (planque.html) s'est arrêté brutalement · étape : Refuge prêt », au moment de monter dans le Shaheen. Aucune erreur, pas de coupure de l'affichage : iOS a fermé la page. Cause probable : mémoire **du processeur** ; non reproduite sur un vrai iPhone.
- `m18-rendu.js`, **tous les niveaux refaits sous Blender** : après la fusion des matières, les formes d'origine restaient retenues par une fonction créée dans `zone`. Elles sont rendues (≈ 70 Mo rien qu'au refuge). Ne pas remettre de fonction fléchée ou anonyme dans `onUpload` à l'intérieur de `zone`.
- `planque.js` : sur téléphone, dès la zone B et sas fermé, le refuge rend sa mémoire graphique **avant** le chargement de la vallée. Il la reprend, une texture par image, quand on repart vers le sas.
- `nature-audio.js` : le vent (13 Mo décodé) était décodé deux fois ; `sonPartage` n'en garde qu'un exemplaire pour l'ambiance, les machines et le casque.
- Mesures, iPhone émulé (graphique + tableaux + son, en Mo) : refuge prêt 382 → 313, pic à l'embarquement 680 → ≈ 580. Outil : `emb.mjs` (atelier). Quantités comparées sur le même banc, pas celles d'un iPhone réel.
