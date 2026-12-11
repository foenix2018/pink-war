# Les Profondeurs · Mobilier et matières

Cette passe couvre les huit scènes du chapitre 2 jouable. La colonne de gauche montre la version `1b325fa6` et celle de droite la révision `896c1311`. Les comparatifs proviennent de Chromium WebGL 2, au même emplacement et à la même résolution de 980 × 600. La caméra d’inspection dégage le champ des armes. [Captures PNG avant](avant-png.zip) · [Captures PNG après](apres-png.zip)

| Lieu | Ajouts et finitions | Images |
| --- | --- | --- |
| Arrivée | Téléphone mural à combiné et main courante dans le monte-charge, béton de service et acier peint dans la circulation. | [Cabine](montecharge.jpg) · [Couloir](couloir.jpg) |
| Dispensaire | Armoires à étagères, flacons et boîtes de pansements visibles derrière les vitrages ou dans les niches ouvertes. Trousse au bureau et moniteurs au chevet. Faïence murale, sol antidérapant et textile tissé. | [Bureau](dispensaire.jpg) · [Armoires](armoire.jpg) · [Lits](lits.jpg) |
| Poste radio | Multimètre sur l’établi, cordons et tournevis suspendus. Stratifié usé et rangement des pièces revu. | [Établi](radio.jpg) · [Outils](outils.jpg) |
| Marché couvert | Fontaine de distribution à robinet, balance à cadran, sacs à sangles et rayonnages réorganisés. Auvents tissés, stratifié et béton distincts. | [Étals](marche.jpg) · [Fontaine](distribution.jpg) · [Balance](balance.jpg) |
| Rue et poste d’Inès | Coffrets muraux à capot ventilé, lampe et trousse sur le comptoir de soins, panneau de raccordement HELIX câblé. Asphalte, béton de trottoir et brique ont chacun leurs cartes de surface. | [Rue](rue.jpg) · [Comptoir](soins.jpg) · [HELIX](helix.jpg) |
| Passerelles et sas | Lanternes à bras recourbés, tôle antidérapante et interphone avec grille de haut-parleur et conduit. | [Tablier](passerelle.jpg) · [Sas](sas.jpg) · [Interphone](interphone.jpg) |
| Tour du Transit | Clavier moulé, combiné câblé et casiers munis de poignées et de porte-étiquettes. | [Pupitre](tour.jpg) |
| Coffre et quai | Berceau à mors, sondes et tiroir d’instruments. Porte-documents du conteneur et balise montée sur le pupitre de verrouillage. | [Coffre](coffre.jpg) · [Quai](quai.jpg) |

Les objets reposent sur le mobilier existant, s’ancrent aux parois ou s’appuient sur les garde-corps. Les seuils de portes, les objectifs et les emprises de collision existantes ont été conservés. Le meuble de pharmacie ouvert reste dans l’emprise des anciennes armoires.

Les textures sont partagées entre les scènes. Les matériaux de mur, de voirie, de revêtement de sol et de tôle viennent des bibliothèques CC0 existantes. Le stratifié est une création procédurale dont le générateur est fourni. [Crédits des textures CC0](../../../dist/assets/cc0/LICENSE.md) · [Crédits Ligne 9](../../../dist/assets/ligne9/LICENSE.md) · [Sources](../../../art/m02bis) · [Huit scènes Blender](scenes-blender.zip)

Les huit modèles GLB compressés pèsent ensemble 5 570 064 octets, soit 174 188 octets de plus que la version de référence. Sur les 54 tests ciblés, 53 passent. Le test de calendrier des vagues du quai échoue aussi sur `1b325fa6`. La reprise avec LYLU au quai par la page officielle a chargé les huit scènes et déclenché les trois premiers renforts en WebGL sur iPhone émulé et en WebGPU logiciel. Ces vérifications donnent des résultats de chargement et de jeu ciblés. La fluidité en combat sur appareils physiques et la fin jouée de l’affrontement du quai restent à vérifier. [Reprise WebGL](validation-webgl.json) · [Reprise WebGPU](validation-webgpu.json)
