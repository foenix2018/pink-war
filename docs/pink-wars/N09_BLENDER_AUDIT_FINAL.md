# Pink Wars N09 — Les Jardins suspendus / audit Blender intégral du décor physique

Base N8 : `fffa703cc421d619f47a67e7a31ecf0ac1137f83` (cumul N7/N8 hors production, main de référence 23fec892).
Auteur des nouveaux actifs : Astra 6.2 avec Blender 4.3.2, aucun asset externe supplémentaire. Les modèles et matériaux déjà présents dans le projet sont des ressources existantes de l'auteur, maintenues dans leur contexte autorisé. Aucune ressource à licence inconnue n'est importée.

## Lot 1 — objets botaniques
968e7d3b2115900b092a95b30ffa89e29127ef26
10 modèles originaux éditables, 61 placements : collecteurs, vannes, porte-échantillons, prises de sève, boîtier de service, deux regards de sol, paillasse avec vrai instrument optique, rack 5 modules, console logistique. PBR atlas original et 12 lots spatiaux à la place de 14. Compact 80 028 tris, full 182 208 tris placés. L'instrument tient sous 1,25 m, comme le collider d'origine. Les emplacements, les informations de gameplay, les collisions et les interactions sont conservés.

## Lot 2 — raccords JANUS et finition des 3 annexes
50891e909bfc564fae5162d2381b087a1aac178e
Les 8 grandes tiges bronze d'origine ne rejoignaient aucun support à leurs extrémités. Elles disposent désormais de manchons, brides et platines vissés au sol ainsi que de deux couronnes et entretoises physiquement liées au tronc. Le socle, le tronc, les tiges existantes, la circulation et les colliders restent inchangés. Les 3 annexes ont panneaux métal, joints, vis, raccordements et câbles d'alimentation réels, à l'intérieur des parois d'origine sans fermer les ouvertures. 4 assemblages Blender, 41 224 tris compact et 97 548 full.

## Lot 3 — couverture statique physique complète
195 placements compact/202 full, 153/160 modèles uniques, 13 familles : verrière de jonction (états fixes intact et rompu), toitures et serres suspendues, jardins botaniques, locaux techniques, skyline Vesper, sas coulissant et mécaniques de porte, jardins de passerelles, suspentes/accessoires de passage, finitions et couronnements, écrans de contrôle, balises d'objectifs, sous-faces cultivées/tours d'eau et raccords de service des serres.
- Reconstruction réelle Blender des positions, normales, UV, couleurs et groupes de matériaux capturés dans le moteur, conservation exacte des transformations, textures du jeu et contrôleurs. La géométrie des deux états fixes du verre est Blender ; les débris animés restent runtime. Réutilisation des templates géométriques identiques.
- Compact : 539 988→230 575 sommets uniques (−57,3%), 187 734 triangles uniques et 206 818 placés strictement conservés.
- Full : 1 157 026→464 863 sommets uniques (−59,8%), 395 696 triangles uniques et 416 170 placés strictement conservés.
- GLB gzip sans perte : 2 550 591 octets au lieu de 9 170 860 compact, 6 756 460 au lieu de 17 876 300 full. Traitement séquentiel des fragments pour réduire le pic mémoire. Les sources maîtres Blender et GLB standard non compressés sont disponibles dans l'archive éditable. Le master inclut les instances réelles (869/876 objets de placement), les textures projet disponibles dans le cache (3/6 images packées) ; les textures dynamiques ou canvas sont conservées dans le moteur.
- Application atomique : aucun mesh original retiré si le modèle, le manifeste ou les empreintes des templates ne correspondent pas.

## Inventaire final mesuré
Compact : 195/195 statiques chargés; sous le root du niveau, les 128 meshes visibles non remplacés par les 3 lots sont 104 imports PWM Blender existants (architecture, machines et régulateurs) et 24 FX (eau, chutes/canaux, brume, halo, pétales). Full : 202/202 et 146 meshes non remplacés = 113 imports PWM Blender +33 FX. Aucune géométrie statique physique non classée dans les deux scènes inspectées. Les acteurs, données HUD, débris et animations de gameplay ne sont pas recréés arbitrairement en Blender. Les modèles d'origine servent de repli uniquement en cas d'échec de chargement.

## Comparaisons et performances vérifiées
Chromium/WebGL SwiftShader sur ordinateur cloud. 12 vrais cadrages identiques entre lot 2 et lot 3 :
- Compact 1 974 appels, 8 284 967 triangles, textures 63 : strictement identiques ; géométries résidentes 324→300.
- Full 2 168 appels, 12 928 303 triangles, textures 75 : strictement identiques ; géométries résidentes 348→325.
- Cumul original→final sur 11 cadrages compact communs : appels 1 900→1 910, triangles 7 266 218→7 866 770 (+8,26% dû au détail réel ajouté lots 1–2), géométries résidentes 322→300, textures 57→63. Modification qualitative pas gratuite en calcul, mais géométrie statique optimisée et absence de perte visuelle.
- Exactitude 1 076 collisions, mobilier et interactions strictement identiques dans les deux profils. Orchestration de mission, contrôles, HUD, animation et scénario Gold inchangés.
Ces mesures sont des compteurs de rendu et de mémoire résidente, pas des FPS matériels. iPhone, MacBook M2 et Quest physiques non testés.

## Gameplay réel
Entrée normale (pas l'inspection créateur), pause/reprise et parcours accéléré via les hooks debug existants. Test séparé clavier sur le build final, avec suffisamment de frames du GPU logiciel : KeyW conduit la position (-105 ; 122 ; altitude 10) à (-105 ; 121,19 ; altitude 10), soit 0,81 m, HUD actif, pause vérifiée et zéro erreur JS. 15 points enregistrés, 9 objectifs accomplis : sas, recherche, pavillon, pont, retrouvailles (film, impact, Brute et sphères), cœur, contrôle, libération, extraction, FIN; 0 erreur JS, kit lot 1 et lot 2 actifs, statiques Blender actifs. HUD/capteurs santé, bouclier et munitions conservés avant et après cinématique ; écran de fin masque naturellement le HUD.
iPhone paysage simulé 844×390, tactile 1, HUD True, santé 100, bouclier 0, munitions 8, zéro erreur JS. Capture réelle du HUD incluse. Pas de validation manuelle intégrale du parcours ni sur matériel utilisateur.

## Publication
Branche isolée uniquement, aucune modification N1/N2, aucune publication Vercel. Les trois lots N9 préservent les N7/N8 cumulés. Candidats à intégrer après demande explicite de livraison Antony.
