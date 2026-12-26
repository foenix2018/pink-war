# PINK WARS — N11 La Traversée : audit Blender

Base N10 finale b7f05ccec808c8188e8712d172ad7ea4e67ace47.
Deux lots N11 avec agent Astra 6.2 + Blender 4.3.2, aucun autre niveau changé.
56 fichiers source vérifiés et 34 variantes GLB authentiques préchargées avant inspection.

## 1. Équipements et raccords de vrais locaux

Dix gabarits Blender originaux, atlas PBR, variantes compact/full :
- Bureau de transmission HELIX, interphone avec combiné, câbles, registre et tiroirs sur leurs colliders.
- Brancard de secours civil, matelas, roulettes à freins, garde-corps et plateau de soins.
- Pupitre hydraulique de secteur, trois vrais manomètres analogiques visibles, levier, armoire et raccordements.
- Quatre ensembles muraux avec supports, lampes, prises, goulottes et matériels adaptés.
- Grille de drainage et trappe d'accès technique AEGIS.
- Rack VIGIE de secours uniquement si le vrai GLB historique du poste échoue.

Huit implantations actives regroupées en 5 batches (contre 11 auparavant), 23516 triangles
compact / 57896 full; deux variantes supplémentaires restent exclusivement en secours réseau.
Le plan initial fixait les pièces vers l'ouest même lorsque le mur de fond était à l'ouest et
l'entrée à l'est. Les nouveaux raccords utilisent les vrais murs de fond -back et leur épaisseur
de 0,24 m, orientent les meubles vers la porte réellement existante et restent dans les enveloppes.
Les éléments muraux du local médical sont bien sur le mur de fond et non dans l'entrée.
Les pieds, tiroirs et orientation de l'oreiller correspondent aux colliders discrets existants.
Aucun changement des collisions/portes/interactions ni du GLB VIGIE préexistant.

## 2. Couverture des maillages physiques du décor

289 implantations compact / 296 full, 209 gabarits uniques chacun : cellules de la traversée
(routes, appareils et vitrages), annexes, planchers, néons physiques, façades, ouvrage du barrage,
volants et balises. Les vraies géométries sont reconstruites dans Blender en conservant
implantations, normales, UV, matériaux, couleurs et état animé. 289/289 et 296/296 correspondances.
Triangles posés 137364 → 137316 compact, 194182 → 194134 full : 48 triangles dégénérés
sans surface supprimés. Sommets uniques 311510 → 137089 compact, 477897 → 194255 full.
Transport GLB gzip sans perte 1,089/1,666 Mo contre 5,182/7,339 Mo bruts.
Les refits Blender préexistants (VIGIE, relief, secours, ponts, tour, relais et AEGIS)
sont conservés sans recréation arbitraire. Les masters contiennent les objets éditables,
les implantations mesurées et les matériaux disponibles du jeu.

Aucun modèle tiers ajouté : matériaux PBR originaux des modèles de service ou matériaux
autorisés du niveau existant. Les sources CC0/HF déjà présentes ne sont pas remplacées.

## Contrôle exhaustif et limites

L'inventaire réel final confirme 345 colliders, positions de mobilier, murs, refuges
et interactions inchangés. Tous les groupes physiques statiques visibles sous la racine
Vesper · La Traversée sont soit refits Blender d'origine, soit nouveaux GLB ci-dessus.
Ciel, pluie, eau, écume, brouillard, éclairs, halo des néons, ombres de projection,
acteurs, compagnons et HUD restent runtime par fonction.
En mode normal, le maillage de détecteur au sol est déjà issu du master
ORDRE_Detecteur_Sous_Bois.blend (campaign-floor-sensor-mesh.js), son optique animée
est un effet runtime. Aucun nouvel objet de quête hors racine statique non classé.
Les replis de réseau conservent leurs formes natives si un refit est indisponible.

19 cadrages identiques et résolutions identiques sur profil compact et full :
draw calls 3170→3141 / 3263→3234; géométries résidentes 408→395 /409→390;
triangles cumulés 1888636→2000440 (+5,9%) /2669774→2977634 (+11,5%).
Les nouveaux équipements sont détaillés et groupés, sans promesse de FPS.
Chrome WebGL logiciel sur ordinateur cloud; émulation iPhone 844×390 tactile.
Aucun test physique iPhone 14 Pro, MacBook M2 ou Meta Quest 3.

## Vérification jeu normal

Entrée normale, déplacement clavier W, pause/reprise et HUD; parcours isolé via les hooks
debug existants pour neutraliser les rencontres et accélérer les temporisations, avec
progression réelle des 10 objectifs. Détecteur de sol allée-vigie activé, renforts,
surveillance coupée, relais, vannes, contre-attaque, extraction, FIN; aucune erreur JS.
Écran final corrigé uniquement de « Les Jardins suspendus » vers « La Traversée »,
texte effectivement vérifié sur l'écran de fin du vrai moteur. Aucun autre texte ou mécanique.
Repli réseau vérifié avec refit200 VIGIE volontairement bloqué : loaded false, 10 implantations
Blender (rack et mur de secours), HUD visible et stage access, kit résiduel désactivé
atomiquement et libéré si inventaire différent, aucune erreur JS.

Planches et sources archivées : N11_La_Traversee_Equipements, N11_La_Traversee_Architecture,
N11_La_Traversee_Studio_Blender et archive N11_Blender_Final.
