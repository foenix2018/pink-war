# M07 · Mémoires locales · première passe d’immersion

| Secteur | Contrôle de cette passe |
| --- | --- |
| Lisière et sous-bois | Lecture depuis le sentier et contrôle des deux panneaux de part et d’autre du portail, depuis l’entrée. Parcours boisé et modèles de chêne/épicéa conservés. [Détail du lot signalétique](M07_LISIERE_CENTRE_SIGNALISATION_2026-12-03.md). |
| Gué | Parcouru à hauteur de joueur sur quatre jalons ; les dalles en eau et la position du treuil sont conservées. |
| Moulin et ruines | Vanne et progression vérifiées. Les arcs en pierres clavées s’engagent dans leurs piles en dessous du tablier ; la brèche et le registre du moulin sont conservés. |
| Cascade et grotte | Approches cadrées depuis le jeu ; le plafond lisse a été remplacé par une roche stratifiée. Le grain et la teinte varient entre la zone de suintement et le haut de voûte, à l’aide du scan local Rocky Terrain (Poly Haven, CC0). Galerie et salle du relais parcourues à pied, sans changer les colliders. Les câbles suivent le côté du rack, avec attaches au lieu de traverser le haut de la salle. |
| Centre et cour | Enseignes au-dessous des appuis des fenêtres. Les dalles, joints et grille suivent le terrain simulé plutôt qu’une cote plate qui pouvait flotter près de la cour ; cheminement du premier parvis jusqu’à la cour et reprise au Centre vérifiés. Les plantes visuelles ne percent plus le passage ni le marquage de l’aire ; les arbres et rochers simulés ne changent pas. |
| Aqueduc d’extraction | Arcs ramenés sous le tablier. La plaque gauche est calculée côté lecteur sur le pilier, en dehors du passage, pour éviter de guider contre la pile. |

La progression, l’embuscade et la sauvegarde restent intactes. Les comparatifs sont cadrés à l’identique dans le moteur WebGL. La campagne et les marches de contrôle sont vérifiées sur profil iPhone émulé ; un rendu isolé en WebGPU logiciel contrôle les deux textures de la grotte, pas les performances sur iPhone/Quest physiques. Une autre passe pourra travailler l’éclairage, les sons d’eau et la visibilité sur appareil à taille réelle.
