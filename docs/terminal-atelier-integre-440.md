# Terminal de maintenance intégré à l’atelier de la planque (440)

Demande du 5 décembre 2026 : « Intègre le terminal ». Le terminal bi-ton de l’aperçu 437 **remplace l’écran de l’atelier** de
la planque. Il lit et écrit la vraie sauvegarde nano du personnage : réserve de nanoparticules, tenues fabriquées, armes
possédées, modules montés et désormais l’**état de chaque pièce** (usure et crans MK).

L’aperçu autonome `apercu-terminal-atelier.html` reste en ligne (`noindex`) pour comparer avec le rig vivant.

## Dans la planque

- **Ouverture** : station « Atelier » (marche jusqu’à l’établi) ou toucher d’un objet de l’établi. Par défaut, l’arme portée
  s’affiche ; le viseur, le laser, le canon ou le chargeur touché sur l’établi ouvre directement la pièce correspondante ; la
  tenue ouvre la tenue portée ; AURORA ouvre la forge. Le bouton « Viseurs et cellules » de l’armurerie ouvre le viseur.
- **Plein écran**, opaque : la planque n’est plus dessinée derrière le terminal (économie GPU sur iPhone et Dell). La séquence
  de démarrage ne s’affiche qu’à la première ouverture de la session.
- **Onglets** : `01 ARMES`, `02 TENUES`, `03 CASQUES`, `04 ÉQUIPEMENT`, et `05 FORGE`, qui reprend la fabrication des tenues,
  des armes et d’AURORA (ancien écran de la nano-forge, repeint en deux tons). Rien de l’ancien atelier n’est perdu : les
  variantes des pièces à module (canon, chargeur, visée, laser, module de tenue) passent par les vrais modules de la nano-forge,
  avec les mêmes plans requis et les mêmes coûts.
- **Quitter** : bouton `QUITTER ✕` en haut à droite, ou `Échap` (un premier `Échap` referme la pièce ouverte, le suivant ferme
  le terminal).
- **Sauvegarde** : chaque réparation, amélioration ou variante est écrite tout de suite. Si l’écriture échoue, l’opération est
  annulée et les nanoparticules sont rendues.
- **Silhouettes** : armes construites par le vrai constructeur du jeu ; héroïnes lues depuis les **silhouettes capturées hors
  ligne** sur le vrai rig (`dist/assets/terminal/silhouette-<héroïne>-<tenue>.bin.gz`, 0,3 à 0,6 Mo par fichier, deux
  tenues en mémoire au plus). Aucune héroïne animée supplémentaire dans la planque. Recapture :
  `node tools/bake-terminal-silhouettes.mjs [lylu|ghju]` avec le serveur local sur `dist`.
- **VR** : le menu de l’atelier garde le montage des modules et gagne `Tout réparer` (même prix que l’écran, même sauvegarde).

## Usure réelle

Pendant une mission de campagne (jamais dans la planque ni en entraînement), le jeu compte l’usage réel : tirs et
rechargements par arme, coups d’AURORA, dégâts encaissés par la santé et par le bouclier, coups de crosse, grappin, arc
électrique et poussées du jetpack. L’usure est appliquée **une seule fois**, au retour à la planque, puis sauvegardée.

- Une mission ordinaire use de quelques points. L’efficacité reste pleine jusqu’à **70 %**, puis baisse jusqu’à 70 %
  d’efficacité ; l’usure de mission s’arrête à **5 %** : une arme n’est jamais rendue inutilisable faute de nanoparticules.
- Les crans MK II à MK V améliorent la pièce ; une pièce usée perd une partie de son effet.

## Pièces opérationnelles et pièces « à venir »

Les pièces marquées ✔ agissent réellement en mission (usure et crans). Les autres sont **consultables** dans le terminal, avec
l’étiquette `EFFET À VENIR` : elles ne s’usent pas, ne se réparent pas et ne s’améliorent pas, faute de mécanique de jeu.

| Famille | Opérationnelles ✔ | À venir |
| --- | --- | --- |
| Armes | canon (dégâts), chargeur (rechargement), laser (dispersion), condensateur (charge), bobine IEM (paralysie), lance-grenades GROZA (recharge) | visée, grossissement, crosse, assistance (le **module** de visée reste montable) |
| AURORA | lame (dégâts), cellule (cadence) | garde, poignée |
| Tenues 1 à 6 | plastron (santé), épaulières (bouclier), générateur (capacité du bouclier, tenue 2+), jambières (vitesse) | bottes |
| Casques 1 à 6 | — | coque, visière, vision, HUD, communications, filtre |
| Bras | bouclier, batterie (tenue 2+), grappin (portée, tenue 4+), canon à arc (dégâts, tenue 6) | — |
| Gants | phalanges (coup de crosse), doigts (rechargement) | paume, capteurs |
| Jetpack | réservoir (durée de sustentation, tenue 3+) | tuyères, stabilisateurs, régénération |

## Fichiers

- `nano-maintenance.js` : état des pièces, efficacité, formules des pièces opérationnelles, suivi et application de l’usure.
- `nano-forge.js` : `maintenance` dans la sauvegarde nano, effets appliqués aux armes et à la tenue, `recordMaintenanceWear`.
- `workshop-terminal-game.js` : profil du terminal relié au jeu, réparation complète pour la VR.
- `workshop-terminal-baked.js` : lecture des silhouettes capturées.
- `workshop-terminal-models.js` : armes du jeu pour le terminal ; `workshop-terminal-hero-live.js` : rig vivant, réservé à
  l’aperçu et à l’outil de capture.
- `workshop-terminal-flat.js` : même vue sur canevas 2D pour les profils compacts de la planque (sans WebGL).
- Tests : `tests/440-terminal-integre.test.mjs`, `tests/437-terminal-atelier.test.mjs`, `tests/441-terminal-silhouette-2d.test.mjs`.

## Vérifications faites

- Tests : nouveaux tests 440 (8/8), 437, 429, nano-forge, planque. La suite complète ne montre aucun nouvel échec par rapport
  à la version précédente (les échecs restants existent déjà à l’identique sur cette version).
- Planque réelle sous Chromium (rendu logiciel), Lylu et Ghju, 1280 × 800 et 844 × 390 tactile : ouverture, réparation payée et
  écrite dans la sauvegarde, `Échap` en deux temps, tenues en silhouette capturée, forge, fermeture avec libération du rendu.
- **Aucun essai sur iPhone, sur la Dell ni au casque Quest.**
