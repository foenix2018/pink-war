# Niveau 15 — Les Quatre Enfants · audit Blender intégral

Staging cumulatif du niveau 14 : `5ef9662f62ceaf84ea23f2b7e91cbc4d9fa331a0`. Aucun déploiement. Travail Astra 6.2 + Blender 4.3.2. Aucun élément tiers ajouté ; amélioration originale du meuble et réauthoring des géométries propriétaires Pink Wars déjà autorisées. Les actifs originaux PWM, atlas et textures sont réutilisés sous leurs droits existants ; aucune nouvelle licence tierce requise. Le maître ne contient pas de nouveaux corps/visages ni de nouvelle représentation narrative.

## Trois lots

1. Registre familial hors racine du niveau : meuble et cadre photo fabriqués sous Blender, pieds et ancrages, clavier détaillé, support d'écran et câble, émetteur. Géométrie compacte 8 208 triangles, complète 19 936 ; 2 maillages atlacés. 23 pièces statiques originales remplacées atomiquement ; position, collision, original écran, hologramme, anneau et quatre silhouettes physiques conservés, ainsi que l'interaction Gold.
2. Couverture de tous les éléments physiques procéduraux identifiés : panneaux, arch, équipements industriels, affichages fixes, vitrage, stations, sas NYX, laboratoire bleu et structures physiques de la mémoire. Maîtres Blender constitués par groupes à partir du véritable inventaire 3D du niveau : géométrie, matériaux, UV, normales, instances et transformations d'origine préservés exactement lors du transfert. La géométrie est recréée/exportée dans Blender, pas présentée comme une refonte esthétique arbitraire.
3. Derniers neuf objets statiques : trois sets d'éboulis instanciés, quatre faces d'identification C-01, un vitrage, un panneau de quarantaine NYX. Export gzip sans perte et chargement transactionnel ; en cas d'échec de réseau la scène canonique originale demeure, sans remplacement partiel. Les écrans actifs, particules, hologrammes, visuels de météo, flux, animations et HUD restent gérés par le moteur ; ce ne sont pas des formes statiques décoratives. Les deux modèles corporels/visages explicitement autorisés du laboratoire, quatre caissons Blender d'origine et mobilier PWM ne sont pas remodélisés.

## Audit de géométrie et coût réel (WebGL logiciel)

| Mesure | Compact | Complet |
| --- | ---: | ---: |
| Placements de maillages statiques associés | 1 506/1 506 | 1 523/1 523 |
| Formes distinctes Blender | 274 | 274 |
| Instances exactes capturées et vérifiées | 10 557/10 557 | 13 608/13 608 |
| Triangles des gabarits placés avant/après | 378 415 / 378 415 | 592 025 / 592 025 |
| GLB bruts → gzip | 6 910 208 → 2 566 157 octets | 8 270 248 → 3 048 332 octets |
| Somme des appels de rendu, 11 cadrages identiques | 9 116 → 8 969 | 9 375 → 9 228 |
| Somme des triangles rendus, 11 cadrages | 4 054 759 → 4 109 583 (+1,35%) | 5 534 611 → 5 671 531 (+2,47%) |
| Géométries en mémoire | 1 043 → 594 | 1 049 → 600 |
| Textures en mémoire | 186 → 189 | 189 → 192 |

Le modèle de mobilier plus détaillé ajoute un coût de triangles limité ; les gabarits statiques ne changent pas leur nombre de triangles. La comparaison ne constitue pas un benchmark FPS sur iPhone ou sur MacBook M2. La scène complète conserve les vrais matériaux déjà livrés. Les 37 paquets de streaming pertinents pour chaque profil sont chargés, 3 autres sont les variantes rochers du profil opposé ; 0 erreur. 44/44 meubles PWM réels, leurs triangles dans les colliders existants ; 32 abris/éléments restants, total 76/76. 206/206 murs : 197 opaques vérifiés et 9 vitrages physiques (les ouvertures transparentes intentionnelles n'étaient pas comptées par l'ancien audit). 1 449 collisions, 166 murs ajoutés, 8 abris, 23 interactions, 9 zones identiques avant/après. Le nouvel audit ne déplace ni n'ajoute de collision.

## Tests du jeu et du récit

- Mode campagne réel : entrée N15 normale, profil compact, déplacement clavier, menu pause, vérification HUD à chaque étape ; 23 objectifs jusqu'à l'écran final « Les quatre enfants ». Pour ce contrôle de progression, déplacements de diagnostic et validation accélérée des attentes/combat ; ce n'est pas une partie complète manuelle. Registre verrouillé avant vérité, ouvert seulement après, vraie fermeture du panneau et reprise de la mission. Les trois générateurs NYX sont isolés et la porte se libère après la victoire simulée. 0 erreur JavaScript. Les scripts histoire/mission/chronologie et le boss n'ont pas été modifiés.
- Contrôle direct haut profil avec moteur réel : 8 répliques Gold originales, échantillonnage de 12 moments (dont les neuf silences), avant révélation seule photo statique, transitions de mémoire intactes, trace finale ; beam original du registre 0 → actif → 0, panneaux physiques du sas NYX fermés à 14 m, ouverts à 18,12 m, retour à 14 m. Aucune réplique ni période de silence changée.
- Échec de réseau simulé sur le nouveau meuble et un shard Blender compact : conservation du registre d'origine, pas d'application partielle du remplacement statique, les états de mémoire, silences, hologramme et sas continuent à fonctionner, 0 erreur JavaScript.
- Mobile simulé 844×390, touch 1, profil compact dans Chromium : HUD visible, santé 100, bouclier 0 et munitions 8 au démarrage, 0 erreur JS. Appareil réel iPhone, M2 et Quest 3 non testés.

Les masters Blender, inventaires 3D sources, exports bruts/transport, captures du véritable moteur et bancs de tests sont archivés séparément. Pas de modification des autres niveaux, du récit Gold V3 ni de la production.
