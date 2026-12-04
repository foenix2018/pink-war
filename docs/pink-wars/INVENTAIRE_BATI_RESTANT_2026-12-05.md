# Pink Wars : inventaire de la suite architecturale

Les deux premières passes ont touché les 20 chapitres. Cela ne vaut pas
validation de chaque bâtiment. Voir le [détail de la passe initiale](PASSE_BATIMENTS_2026-12-05.md)
et le [journal des lots ciblés](REVUE_BATIMENTS_2026-12-05.md).
Cet inventaire donne des points de contrôle, pas vingt nouveaux travaux
déjà faits ni la certitude qu’un bâtiment à vérifier est défectueux.

## Reprises confirmées par le code

- **N01 · Caserne 07.** Le local électrogène, la salle de radio et les
  vestiaires ont encore trois dalles extérieures sans volume de couverture.
  Remplacer ces silhouettes jointives par une ligne de toiture cohérente,
  lisible depuis la cour. Conserver le hangar à sheds, le couloir et ses
  portes. Source : `m01-extension-layout.js` et boucle `buildRooms` de
  `m01-extension-art.js`.
- **N01 · Archives végétales.** Les registres et les herbiers adjacents
  utilisent toujours la même dalle. Préserver les deux ouvertures réelles
  du hall et la voûte indépendante de la serre ; ne pas superposer une
  seconde toiture au-dessus de leurs lanternaux.
- **N13 · Annexes.** Les protections des huit postes techniques ont été
  refaites, mais leurs quatre socles de terrasse sont encore des volumes
  rectangulaires dans la boucle des annexes de `m13-art.js`. Revoir les
  sous-faces et ancrages rocheux sans changer la surface des terrasses.
- **N18 · Contexte HELIX.** Les six bâtiments techniques de
  `HELIX_MACHINE_SHEDS` emploient encore les mêmes pans de toiture et la
  même façade côté lointain. Ce décor est hors parcours : priorité
  inférieure aux seuils et bâtiments que le joueur peut visiter.

## Prochain contrôle par chapitre

| N | Points de contrôle non couverts par la livraison de la deuxième passe |
|---|---|
| 01 | Caserne et ailes d’archives ci-dessus, puis pignons des îlots jouables du quartier principal. |
| 02 | Dernières façades et sous-faces du quai à distinguer du marché couvert ; garder les dortoirs et leurs accès. |
| 03 | Volumes arrière de la clinique et du dépôt ; vérifier ce qui est visible depuis le trajet du convoi. |
| 04 | Cour et bâtiments périphériques distincts de l’atelier serveur et du relais déjà revus. |
| 05 | Bâtiments de sortie et émergences de la Ligne 9 ; préserver les zones inondables, vidanges et pompes. |
| 06 | Façades visibles de la fonderie derrière le quai ; garder les baies, rampes et ouverture des travées. |
| 07 | Locaux périphériques du centre médical ; protéger les accès de l’aqueduc et la structure des archives. |
| 08 | Socles et façades visibles des volumes de service ; ne pas refermer les fentes des toits ou l’ascenseur. |
| 09 | Liaisons et bâtiments annexes hors du socle des serres et du pavillon ; retrouver les passages réels avant de dessiner. |
| 10 | Annexes et façades hors des deux entrées déjà traitées ; garder la traversée de la passerelle. |
| 11 | Édicules du barrage et bâtiment de sortie ; repasser au pied et en haut des escaliers en jeu. |
| 12 | Les quatorze silhouettes extérieures ont été reprises ; contrôler leurs façades proches et leurs joints avec les reliefs. |
| 13 | Quatre socles ci-dessus, puis bâtiments visibles depuis la jonction au quartier habité sans toucher ses vitrines. |
| 14 | Les cinq bâtiments principaux ont un nouveau toit ; examiner les stations secondaires hors parcours à part. |
| 15 | Bâtiments et raccords de façade extérieurs aux trois galeries ; le laboratoire bleu et la séquence familiale ne sont pas un chantier de façade. |
| 16 | Façades des bâtiments accessibles depuis les cours de service, puis raccord avec le relief ; conserver la Salle des mémoires. |
| 17 | Tissu proche de la Rue des ateliers et de la Place de la résistance, distinct du décor lointain déjà revu. |
| 18 | Façades et ouvertures à hauteur du joueur sous les sept couvertures déjà livrées ; six dépendances lointaines à contrôler ensuite. |
| 19 | Bâtiments annexes et arrière des ailes, distincts des contreforts ; conserver la composition de la Citadelle. |
| 20 | Vérifier les derniers volumes hors de la Chambre PINK au sol ; ne pas changer le sacrifice, l’aube ou la scène post-générique. |

## Règle de clôture

Un édifice n’est clos que lorsque sa forme, ses vraies ouvertures, les
accès et collisions éventuels et ses matériaux ont été revus dans le
moteur. Comparer à cadrage constant, mesurer triangles et appels et
garder les tests iPhone/Mac physiques distincts des tests logiciels.
Priorité au bâti visitable près du joueur, puis structures visibles,
puis horizon. Publier sur la branche GitHub de travail sans déployer
Vercel. Ne pas traiter la Planque ou le stand comme des niveaux de la
campagne dans ce décompte.
