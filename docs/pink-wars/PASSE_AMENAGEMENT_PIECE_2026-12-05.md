# Pink Wars : objets et aménagement, pièce par pièce

## Références de direction artistique

- [The Last of Us, récit raconté par les lieux (équipe Naughty Dog)](https://blog.playstation.com/2023/02/07/the-last-of-us-developers-hbo-creators-on-building-the-world-around-joel-and-ellie/) : sélectionner les traces qui révèlent qui habitait une pièce ; montrer d’abord l’usage, l’abandon ou la réparation plutôt que remplir uniformément.
- [Metro Exodus (Deep Silver)](https://www.deepsilver.com/games/metro-exodus) : le refuge est aussi un lieu de travail. Support visible sous un objet lourd, câble raccordé, outils rangés au point d’usage ; patine localisée sur les poignées, rebords et sols de passage.
- [Warhammer 40,000: Darktide, les strates de Tertium (Fatshark)](https://forums.fatsharkgames.com/t/warhammer-40-000-darktide-writer-reveal/45461) : forte hiérarchie entre équipements de maintenance et volumes monumentaux ; garder cette monumentalité pour les sites qui la méritent.
- [Cyberpunk 2077, les lieux de Night City (CD Projekt Red)](https://www.cyberpunk.net/en/news/50110/your-trip-to-night-city-best-spots-for-street-photography) : une technologie et un éclairage propres au rôle du local. Écran sur un poste de travail, luminaire au-dessus de ce qu’il doit éclairer, contraste entre espace public et coulisses.

Ces références guident les choix ; ni leurs modèles, ni leurs logos ni leur architecture ne sont importés.

## Critères pour fermer une pièce

1. Donner le rôle du lieu et inventorier les objets trop sommaires, répétitifs ou déplacés.
2. Travailler le geste courant du lieu : s’asseoir, réparer, entreposer, entretien, consulter des archives ; relier meubles, surfaces de travail, accessoires et points de service.
3. Vérifier l’échelle, les appuis, la circulation, la lecture des interactions et la cohérence avec la narration et les fonds d’écran Pink Wars. Préserver les parcours, seuils et objectifs.
4. Capturer l’avant et l’après depuis les mêmes caméra, éclairage, cadrage et profil. Indiquer moteur et entrée réellement utilisés. Ne pas confondre rendu isolé et parcours joué ; ne pas déduire les performances des appareils physiques d’un test logiciel.
5. Les pièces simplement inspectées restent distinctes des pièces modifiées. Une zone extérieure ou semi-ouverte est documentée avec son vrai statut, sans l’appeler intérieur.

## Lots vérifiés

Seuls les lots dont les rendus et preuves ont été contrôlés figurent ci-dessous.

### Prologue : Le jour de la Chute

- Boulevard : banc à lames et tri, regroupés sur le trottoir, hors voie.
- Borne des archives civiles : tablette, commandes et supports ancrés, sans toucher à la mise en scène du souvenir familial.
- Quai de Vesper Central : bornes à hauteur de main, emplacements de collecte et bande tactile. Le même espace est aussi contrôlé après l’extinction.
- Aile médicale : rangements et tables de préparation avec tiroirs, tubes montés contre la paroi ; aucun objet entre le spectateur et les capsules.
- Retour à Vesper : chariots renversés et affaires abandonnées le long des bordures plutôt qu’au hasard sur les axes.

Six cadrages appariés (cinq lieux, dont deux états du quai), capturés dans le moteur. Entrée et six séquences vérifiées sans erreur en WebGL et WebGPU logiciels ; 22 tests ciblés, pas de test sur matériel physique.

### Niveau 14 : La Tour de convergence

14 postes rénovés, du sas à l’héliport AEGIS : administration (registres et expédition), recherche (optique et échantillons), archives (rangement et index), contrôle réseau (brassage et calcul), salle PINK, secours de la contre-offensive et transfert AEGIS. Les formes sont ajustées à l’enveloppe existante et tournées vers l’accès. 14 vues appariées issues de l’art de mission ; 788 collisions avant et après. Les petits éléments sont regroupés par meuble, deux appels au plus par meuble présent.

### Planque AEGIS

26 comparatifs au même cadrage : cinq espaces privés, quatre ailes intérieures, le quartier d’AEGIS, cinq lieux communs et sept zones de service. Quelques exemples : réveil et carnets au chevet, thé sur une table de salon, téléphone de quart au commandement, rail de soins en clinique, berceau de diagnostic posé à l’établi, vaisselle au réfectoire et sangles ancrées au stock.

Aucune modification de circulation ou des effets de recharge des compagnons. Accès intérieurs à l’atelier, au gym, aux tenues et à l’armurerie revérifiés. Le modèle d’armure n’est pas chargé à la première image en profil mobile émulé.

### Niveau 6 : Le cœur d’acier

11 aménagements vérifiés : réception ferroviaire, tri, sécurité de coulée, moules dans la halle, cabine de coulée, stock de pièces, diagnostic, cabine du pont roulant, gabarits N-08, palettes du quai, expédition AEGIS. Les formes sont liées à l’usage de chaque poste ; remplacement dans l’emprise des objets existants. Les 543 composants sont regroupés en 22 lots visibles par secteur. Sur les onze cadrages WebGL Bas, les appels de rendu baissent de 2 à 47 et les triangles de 52 à 37 244. Ce ne sont pas des mesures de FPS. 29 tests ciblés : réussis. Vue rendue avec la géométrie de la mission hors combat.
