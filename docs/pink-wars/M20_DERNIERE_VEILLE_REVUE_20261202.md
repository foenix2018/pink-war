# M20 · La dernière veille

Neuf secteurs reçoivent des surfaces distinctes à l'échelle : refuge minéral, acier de galerie, béton au relais, céramique dans PINK, sol plus chaud aux mémoires, dalle de veille, béton de la dernière ligne, grille au canal et dalle claire à l'aube. Les quatre chemins secondaires ont du gravier et les liaisons principales du bitume. Les raccords suivent le terrain, sans touche aux collisions portantes, et le son des pas suit le support.

Les quatorze commandes existantes restent en place. Les huit autres interfaces reçoivent un volume solide hors du passage, et les 22 actions se déclenchent depuis la face de la commande. La séparation demande toujours un consentement délibéré. Les quatre portes conservent leurs états après la reprise ; leur son est localisé au bon appareil. La cabine de télémétrie du secteur 7 affiche la veille, le transfert ou le canal fermé selon l'action. L'épilogue « Aube nouvelle » révèle une silhouette en pixels du bas vers le haut, puis les deux signaux rose et bleu.

## Vérification

- Dix tests ciblés réussis : 30 points principaux avec les portes au bon état, quatre voies annexes, passage physique de la cabine, 22 fronts de commandes, consentement sans activation automatique, reprise après la fermeture et apparition graduelle de la silhouette.
- Neuf secteurs et la cabine visualisés dans le jeu en WebGL. La cabine a aussi été rendue en WebGPU logiciel. Les 91 parois attendues de l'architecture contrôlée sont rendues, sans mobilier manquant, et les neuf ensembles PBR (27 fichiers) sont chargés. Le drone passe la sélection de secteur, la télémétrie et l'affichage des collisions.
- Sur profil iPhone 14 Pro émulé paysage : parcours de validation des 22 étapes, quatre portes, quatre archives secondaires, reprise après la fermeture du canal et ouverture de l'épilogue.
- Avant/après du vrai jeu à caméra identique, épilogue inclus. Aucun appareil physique testé. Le contrôle de publication continue de bloquer la mise en production ; son fichier d'approbation n'est pas modifié.

Refonte suivante : [l’épilogue Aube nouvelle](M20_AUBE_NOUVELLE_2026-12-03.md).
