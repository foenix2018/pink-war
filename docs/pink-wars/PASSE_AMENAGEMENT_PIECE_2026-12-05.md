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

### Niveau 1 : Le dernier signal

21 comparatifs vérifiés : cinq pièces et passages du cœur de Vesper, quinze espaces dans la Station 07 et les Archives, plus le seuil de sortie du hangar. Mobilier modelé dans le contexte : mallette et multimètre à l’atelier, soins au triage, câbles du laboratoire, interphone du passage couvert, registre du commerce ; vestiaires, outils, table de veille, registres, presse botanique, arrosage de serre, boîtier de monte-charge et raccords du réservoir dans l’extension. Les rues, grands volumes d’enveloppe et toits du quartier original ne sont pas déclarés nouvellement modifiés. Les comparatifs isolent l’art de mission ; le lancement jouable de Vesper a été contrôlé séparément.

### Niveau 2 : Les Bas-Niveaux
14 vues, dont onze lieux intérieurs et trois aménagements distincts du marché. Local radio et ses raccordements, cuisine, dispensaire, accès et monte-charge, contrôle Transit, coffre des copies, quai couvert ; les trois dortoirs ont des châssis tubulaires, lattes et accessoires propres plutôt que les mêmes blocs. Un boulier, un étal reconverti en couchette et le flexible fixé à la citerne complètent la lecture du marché. Collisions d’origine conservées, captures de la scène réelle en profil mobile logiciel. Entrée jouable N02 démarrée dans le navigateur, sans erreur JavaScript.

### Niveau 3 : Le convoi des oubliés
Sept espaces d’aménagement : atelier, soins, archives de l’annexe médicale, dépôt, usine, poste accessible devant la cabine de régulation et plateforme A3. Mallette et compresses posées sur l’armoire, archives dans un support physique, sangles de fret, gabarits industriels sur établi et câblage sur la plateforme. L’intérieur visible du train n’est pas exploré : une collision pleine ferme le véhicule dans le niveau d’origine, et n’a pas été modifiée. Les routes extérieures et le combat restent en dehors de ce lot mobilier. Entrée N03 démarrée dans le navigateur, mobilier chargé et aucune erreur JavaScript.

### Niveau 4 : Station JANUS

11 espaces, notamment quai, accès de maintenance, hangar et les trois secteurs d’atelier, avec 12 comparatifs (un détail de l’établi en plus). Outillage de diagnostic, raccords ancrés, étiquetage d’expédition et équipements de quai disposés près de leurs points d’usage. Les cadrages et le rendu natif logiciel ont été vérifiés ; le navigateur automatisé n’a pas confirmé le parcours initié depuis l’entrée publique, y compris sur la référence.

### Niveau 5 : La Ligne noyée

20 zones du trajet. Les objets distinguent rue, billetterie, Halles, quai, pompes, écluse, JANUS-9, Orme et cabine technique : casiers, diagnostic, conduites, repères d’inspection et rangement des fournitures. 20 vues appariées directes du moteur, pas de changement de circulation. WebGPU logiciel vérifié séparément ; le lancement automatisé du parcours a expiré avant comme après. Les suites ciblées N04/N05 totalisent 20 tests réussis.

Renfort commun : huit postes complets en plus des petites fixations, montrés en plan large et en gros plan. N04 : banquette et protection sanitaire, collecteur de cour, dévidoir à câble, baie de brassage. N05 : trieur de la billetterie, matériel de soins sur table, collecteur P9 et lampe articulée au poste Orme. Aucun collisionneur ajouté. 22 tests ciblés sur ce lot.

### Niveau 6 : Le cœur d’acier

11 aménagements vérifiés : réception ferroviaire, tri, sécurité de coulée, moules dans la halle, cabine de coulée, stock de pièces, diagnostic, cabine du pont roulant, gabarits N-08, palettes du quai, expédition AEGIS. Les formes sont liées à l’usage de chaque poste ; remplacement dans l’emprise des objets existants. Les 543 composants sont regroupés en 22 lots visibles par secteur. Sur les onze cadrages WebGL Bas, les appels de rendu baissent de 2 à 47 et les triangles de 52 à 37 244. Ce ne sont pas des mesures de FPS. 29 tests ciblés : réussis. Vue rendue avec la géométrie de la mission hors combat.

### Niveau 7 : Mémoires locales
12 cadrages : annexe d’examen et archives, triage, relais en grotte, fret, cour et approches. La lisière, le gué, le moulin, la cascade et l’aqueduc gardent leurs propres aménagements techniques au lieu de recevoir des objets hors contexte. Accrochages et pieds contrôlés ; démarrage jouable validé séparément jusqu’à la lisière.

### Niveau 8 : Les ordres de JANUS
14 aménagements, depuis la guérite jusqu’au boîtier de service de l’ascenseur : contrôle des badges, pièces de rechange, établi et réseau, rangements d’archives, desserte de supervision. Cadrages de la scène réelle identiques, collisions inchangées. Démarrage jouable validé séparément.

### Niveau 9 : Les Jardins suspendus

11 aménagements : trois annexes (analyses botaniques, distribution optique, logistique AEGIS), les postes et conduites des serres, les regards des paliers et du pont, l’arrosage et la zone des retrouvailles. Les groupes sont assis sur leurs bacs ou supports d’origine, les ouvertures et la mise en scène sont préservées. Comparaisons au même cadrage en WebGL Bas, hors combat. Aucun changement de collisions ; écart observé de −4 à +5 appels de rendu selon le cadrage.

### Niveau 10 : La Couronne HELIX
12 cadrages dans les secteurs HELIX : accueil, contrôle, salles de recherche, archives, service et départ AEGIS. Les outils et dossiers prennent place sur un vrai support ; l’instrumentation de recherche repose sur un chariot dans l’empreinte d’origine. Pour ces comparaisons des décors, le chargement des acteurs n’appartenant pas à la passe a été omis des deux côtés. L’entrée du jeu avec tous ses acteurs a aussi été démarrée séparément.

### Niveau 11 : La Traversée

- Poste de sortie HELIX : téléphone de service, registre de quart, raccordement et rangement.
- Local de secours civils : table de soins avec châssis et pansements, rail mural et distributeurs à portée.
- Local de surveillance : rack orienté côté maintenance, tiroirs, boucles de câbles et chemins sur la paroi.
- Poste du barrage : pupitre à manomètres, levier, garde au sol et conduites reliées à leurs supports.
- Palier de crête et aire AEGIS (extérieurs) : cadre de drainage et doubles trappes d’alimentation séparées des axes de marche.

Quatre vrais intérieurs de service et deux zones extérieures. Collisions, missions et cheminement inchangés. Quatre cadrages WebGPU logiciels isolent la géométrie consolidée de chaque local. Les six comparatifs du décor final ont ensuite été repris avec les pièces équipées et sans les modèles des personnages : mêmes 320 collisions, de 0 à 8 appels visibles de plus selon le cadrage. 5 724 triangles au total pour le lot compact, répartis en 14 lots par pièce et par matière ; 58 tests du niveau.

### Niveau 12 : La nuit d’ORDRE
14 vues, 20 équipements d’usage regroupés en 13 lots : abris civils, infirmerie, maintenance, noyau, optique de Résonance, relais, poste d’embarquement et réserve ouverte. Collisions et événements inchangés. Chaque paire rendue avec la scène du jeu sans HUD. Les 12 objectifs ont été franchis, dont reprise depuis la sauvegarde de la brèche. WebGPU logiciel vérifié séparément.

### Niveau 13 : Les vies sous contrôle
26 vues de postes et salles à travers le chapitre, dont trois commerces visibles mais hors du parcours. Supports d’analyse, de conservation, de soin et de maintenance remplacés dans leurs volumes. WebGPU logiciel vérifié séparément. Les 22 objectifs de la mission ont été franchis, dont reprise depuis la sauvegarde de la salle d’archives, sur profil mobile émulé. 91 tests ciblés pour le lot N12/N13.

### Niveau 14 : La Tour de convergence

14 postes rénovés, du sas à l’héliport AEGIS : administration (registres et expédition), recherche (optique et échantillons), archives (rangement et index), contrôle réseau (brassage et calcul), salle PINK, secours de la contre-offensive et transfert AEGIS. Les formes sont ajustées à l’enveloppe existante et tournées vers l’accès. 14 vues appariées issues de l’art de mission ; 788 collisions avant et après. Les petits éléments sont regroupés par meuble, deux appels au plus par meuble présent.

### Niveau 15 : Les quatre enfants
26 vues (18 suites et 8 abris), 44 remplacements : optique et préparation, instruments de laboratoire, archives et traces de vie, baies de données et soins. Supports des moniteurs fixés au cadre et civières alignées sur le grand axe de la structure. Capsules et scène familiale conservées.

### Niveau 16 : Ce qui reste de nous
22 vues de 16 locaux et 6 postes : dossiers et index, établis, trois postes de soins distincts (oxygène, surveillance et consommables), accessibilité conservée.

### Niveau 17 : Le soulèvement des hommes
12 vues, de six locaux de service à six postes d’appui en extérieur : transmissions, rack optique, triage, ateliers et fournitures. Décor uniquement, aucune simulation du combat dans le contrôle des pièces.

### Niveau 18 : Le prix de la liberté
16 vues de locaux et postes d’accueil : instruments d’analyse, préparation d’échantillons, transfert, répartition de l’alimentation et accessoires de service. Les objets gardent leurs attaches et le cheminement d’origine.

### Niveau 19 : Débrancher un dieu
17 vues : modules optiques, refroidissement, racks de calcul, plateau de maintenance, liaisons et table de coordination. Les accessoires sont distincts des éléments interactifs et du cœur d’ORDRE.

### Niveau 20 : La dernière veille
13 vues : dossiers, soins, liaison et table de préparation. Pas de modification des scènes de sacrifice, silence, épilogue ni post-générique.

N15–20 : 106 vues appariées, calculées par les modèles, plans et moteurs de mobilier du jeu dans des pièces isolées et éclairées de façon identique ; pas une validation des contrôles de mission de bout en bout. 9 tests d’implantation, sobres budgets de maillage et nettoyage des ressources réussis. Aucun nouveau collider ou objectif.

### Planque AEGIS

26 comparatifs au même cadrage : cinq espaces privés, quatre ailes intérieures, le quartier d’AEGIS, cinq lieux communs et sept zones de service. Quelques exemples : réveil et carnets au chevet, thé sur une table de salon, téléphone de quart au commandement, rail de soins en clinique, berceau de diagnostic posé à l’établi, vaisselle au réfectoire et sangles ancrées au stock.

Aucune modification de circulation ou des effets de recharge des compagnons. Accès intérieurs à l’atelier, au gym, aux tenues et à l’armurerie revérifiés. Le modèle d’armure n’est pas chargé à la première image en profil mobile émulé.

## Limites du contrôle

Les assertions préexistantes sur le budget de vitesse du récit N07 et sur l’exposition du siège N01 échouent aussi sur la version de référence. Ces systèmes ne sont pas modifiés dans la passe d’aménagement.

Les captures représentent des lieux effectivement traités, pas un parcours continu de chaque extérieur du jeu. Rendu logiciel sur navigateur, pas de mesure sur iPhone 14 Pro, MacBook M2 ou Quest physique. Aucune publication Vercel : cette branche est prévue pour remettre les modifications à Codex.
