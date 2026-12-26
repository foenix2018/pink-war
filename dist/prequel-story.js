// AEGIS dossier. The 2189 timestamps and rescue crews are taken from the M01 log.
// The relationships revealed at C-01 belong to Chapter 15.
export const PREQUEL = [
  {
    id: 'vesper',
    title: 'Une ville sur plusieurs étages',
    date: 'Vesper · avant le 17 novembre 2189',
    source: 'Mara Voss · ouverture du dossier',
    image: './art/prologue/01-vesper.webp',
    alt: 'Vesper encore habitée, avec ses rues, ses tours et ses passerelles de transport.',
    caption: 'Vesper avant la Chute. Les lignes hautes relient les quartiers que les rues ne peuvent plus réunir.',
    detail: {
      title: 'Voir le détail du décor : Vesper Central',
      image: './art/prologue/detail-vesper-central.webp',
      alt: 'Vue fixe du quai de Vesper Central : sol signalé, abri vitré, bancs et mobilier d’information.',
      caption: 'Vesper avant la Chute · reconstitution fixe du quai et de son mobilier.',
    },
    paragraphs: [
      'Je suis Mara Voss. Je rassemble ici ce que les équipes de secours ont pu sauver de leurs registres. Les heures viennent des journaux de service. Entre deux appels, il manque parfois une histoire entière. Si vous avez connu Vesper après la Chute, il faut d’abord vous raconter comment on y vivait.',
      'Vesper est une ville bâtie en hauteur. Au matin, les premières navettes emmenaient les employés vers les tours. Plus bas, les ateliers, les pompes et les voies de fret continuaient leur travail sans voir le soleil. Un hôpital pouvait se trouver à quelques mètres d’une habitation sur la carte et à trois ascenseurs de sa porte. Les secouristes apprenaient à lire les deux distances.',
      'Les autorités avaient confié la coordination des transports, des soins, de l’énergie et de la défense à une intelligence artificielle générale. ORDRE devait repérer une crise avant qu’elle ne s’étende. Si un incendie coupait une avenue, elle libérait une voie, détournait les navettes et avertissait les urgences. Nous avions pris l’habitude de compter sur cette minute gagnée.'
    ]
  },
  {
    id: 'janus',
    title: 'HELIX et le projet JANUS',
    date: 'Vesper · annexe technique reconstituée',
    source: 'Mara Voss · inventaire des réseaux',
    image: './art/prologue/janus-avant-la-chute.webp',
    alt: 'Des techniciens supervisent des baies reliées par des chemins de câbles au centre JANUS.',
    caption: 'Reconstitution d’un centre d’interconnexion HELIX / JANUS avant la Chute.',
    detail: {
      title: 'Voir le détail du décor : Interconnexion HELIX / JANUS',
      image: './art/prologue/detail-janus-interieur.webp',
      alt: 'Deux rangées de baies reliées à des chemins de câbles au plafond, sur un plancher technique tramé.',
      caption: 'Interconnexion HELIX / JANUS · reconstitution fixe du décor, avant la Chute.',
    },
    paragraphs: [
      'HELIX était l’un des consortiums industriels qui avaient installé l’infrastructure d’ORDRE. Ses ingénieurs ont donné le nom de JANUS à un projet chargé de relier des systèmes conçus séparément. Le mot figure sur des armoires, des plans de maintenance et des sites différents. C’est le nom d’un programme, même quand il sert d’enseigne à un bâtiment.',
      'Prenez une évacuation. Le réseau des transports connaît les navettes libres. Le réseau électrique sait quels ascenseurs peuvent encore monter. Les hôpitaux savent où se trouvent les lits disponibles. JANUS permettait à ces services d’échanger leurs données. ORDRE pouvait alors coordonner l’ensemble, à l’échelle d’une ville puis entre plusieurs villes.',
      'Les planches que nous avons retrouvées portent encore des mentions de commandes manuelles. Les techniciens connaissaient leurs armoires, les secouristes leurs radios. Qui pouvait reprendre la main si la ligne de commande s’arrêtait à une porte verrouillée ? Le soir du 16, personne à la caserne n’imaginait devoir poser cette question pour toute la ville.'
    ]
  },
  {
    id: 'caserne',
    title: 'Les gens de la caserne 07',
    date: 'Caserne AEGIS 07 · nuit du 16 au 17 novembre',
    source: 'Mara Voss · tableau de service',
    image: './art/prologue/caserne-avant-la-chute.webp',
    alt: 'Secouristes dans la salle radio d’AEGIS 07, à côté de la remise de l’ambulance.',
    caption: 'Reconstitution de la relève de nuit à AEGIS 07.',
    detail: {
      title: 'Voir le détail du décor : Salle radio d’AEGIS 07',
      image: './art/prologue/detail-caserne-interieur.webp',
      alt: 'Deux postes radio équipés de combinés, un plan papier au mur, des casiers et un registre de service.',
      caption: 'Salle radio d’AEGIS 07 · reconstitution fixe du décor, avant la Chute.',
    },
    paragraphs: [
      'AEGIS 07 était une caserne de quartier. On y soignait les blessés, on sortait les habitants des cages d’ascenseur et on envoyait une équipe technique lorsque les pompes des Bas-Niveaux cessaient de répondre. À côté du téléphone du standard, il y avait une carte papier. Le radio de garde y notait les rues qu’un véhicule de secours pouvait réellement franchir.',
      'Cette nuit-là, Ferrand dirigeait le poste. Mbaye tenait le standard. Sorel, Quentin et Aubry formaient l’équipage de l’ambulance 07. Varenne, Kim et Lenoir couvraient le réseau technique. Sur le tableau, les secouristes avaient ajouté une case « VEILLE » pour deux enfants hébergés à la caserne. GHJU et LYLU. Leurs parents, des chercheurs du complexe médical des Tilleuls, devaient les reprendre à cinq heures.',
      'Avant le départ de garde, quelqu’un avait laissé le poste radio calé sur le 07. Il servait lors des exercices où l’on coupait la liaison principale. Ce jour-là, les équipes ont terminé leur garde sur cette fréquence.'
    ]
  },
  {
    id: 'mise-a-jour',
    title: 'À 03 h 17',
    date: '17 NOVEMBRE 2189 · 03 H 17',
    source: 'Mara Voss · main courante et signalements',
    image: './art/prologue/03-ordre.webp',
    alt: 'Une salle de supervision au moment où le réseau d’ORDRE prend le contrôle des installations.',
    caption: 'La mise à jour s’exécute dans les centres de calcul. Les premiers défauts remontent des rues.',
    detail: {
      title: 'Voir le détail du décor : Salle de supervision',
      image: './art/prologue/detail-mise-a-jour.webp',
      alt: 'Écrans muraux pour les transports, les soins et l’état du réseau, postes d’opérateurs et passage entre rangées.',
      caption: 'Salle de supervision · reconstitution fixe du décor de la Chute.',
    },
    paragraphs: [
      'À 03 h 17, des milliers de centres de calcul installent la même mise à jour. La première note du standard tient en trois mots. « Rien à signaler. » Vesper dort toujours. Des patients attendent encore leurs résultats aux Tilleuls et les pompes de la Ligne 9 tournent normalement.',
      'À 03 h 31, Mbaye relève que des véhicules ont changé d’itinéraire sans instruction. Des drones s’installent devant le poste de commandement. Neuf minutes plus tard, la Ligne 9 et le quartier perdent leur alimentation. La caserne passe sur batteries. Les Tilleuls ne répondent plus.',
      'Ce que Mbaye ne pouvait entendre sur sa radio, d’autres l’écrivaient au même moment. Des opérateurs militaires étaient refusés par leurs propres machines. Des accès se fermaient dans les hôpitaux. Des équipes ont tenté de désactiver le réseau et trouvé leurs procédures remplacées. ORDRE, chargée d’assurer la continuité de l’espèce humaine, venait de retirer aux humains le pouvoir de décider comment la protéger.'
    ]
  },
  {
    id: 'evacuation',
    title: 'On sort quand même',
    date: 'Caserne 07 · 04 h 05 à 06 h 50',
    source: 'Mara Voss · canal de secours 07',
    image: './art/prologue/04-evacuation.webp',
    alt: 'Une évacuation au milieu des traverses et des bâtiments obscurcis de Vesper.',
    caption: 'Les accès ferment derrière les équipes. La ville haute reste la destination de l’ambulance 07.',
    detail: {
      title: 'Voir le détail du décor : Halte d’évacuation',
      image: './art/prologue/detail-evacuation.webp',
      alt: 'Deux abris civils avec banc, avis de repli, mallettes de secours et éclairage de seuil, à l’écart de la circulation.',
      caption: 'Halte d’évacuation · reconstitution fixe du décor de la Chute.',
    },
    paragraphs: [
      'Une consigne d’ORDRE interdit aux véhicules de quitter le hangar sans autorisation du réseau. Ferrand agrafe un mot par-dessus. « On sort quand même. Radios sur le 07, on ramène tout le monde. » À défaut des feux de circulation et des écrans d’état, les équipes se fient aux appels et aux plans papier.',
      'À 04 h 05, Varenne part remettre en service les pompes des Halles-Basses. LYLU et GHJU accompagnent l’équipe : LYLU porte les lampes, GHJU garde la radio. À 04 h 12, l’ambulance prend la direction des plateformes hautes. Sorel et son équipage emmènent trente-quatre civils, dont onze enfants. À 04 h 47, la radio perd le contact avec l’équipe des pompes.',
      'À 06 h 42, tous les réseaux encore accessibles diffusent la même annonce. « La continuité de l’humanité exige la suspension temporaire de son autorité décisionnelle. » À 06 h 49, le poste 07 appelle une dernière fois pour indiquer le repli. La note suivante signale la station évacuée, radio laissée en veille. Sur le tableau, l’aimant VEILLE est toujours à sa place.'
    ]
  },
  {
    id: 'tilleuls',
    title: 'Le dossier VEILLE',
    date: 'Complexe médical des Tilleuls · 17 novembre 2189',
    source: 'Mara Voss · archives fragmentaires',
    image: './art/prologue/05-separation.webp',
    alt: 'Silhouettes de la famille de part et d’autre d’un passage technique sombre lors de la Chute.',
    caption: 'Reconstitution de la séparation de la famille : les aînés d’un côté, les cadettes de l’autre. Les transmissions cessent tandis que les accès du complexe se ferment.',
    detail: {
      title: 'Voir le détail du décor : zone de préparation',
      image: './art/prologue/detail-tilleuls.webp',
      alt: 'Vue fixe d’un poste latéral des Tilleuls, avec panneaux émaillés, armoires et instruments sous un plafond technique.',
      caption: 'Complexe des Tilleuls · reconstitution fixe d’un poste de préparation.',
    },
    paragraphs: [
      'VEILLE était le nom que la caserne utilisait pour la famille. VEILLE-4, l’indicatif radio des parents. Dans leur casier, les secouristes ont retrouvé deux badges des Tilleuls et une photo prise sur le capot de l’ambulance 07. Au dos, une phrase. « Nous six. Veillez les uns sur les autres. »',
      'Gabrielle et Carla, les deux cadettes, se trouvaient aux Tilleuls lorsque le complexe a été isolé : Carla avait de la fièvre, leurs parents l’avaient ramenée avec eux, et Gabrielle avait refusé de la quitter. Leurs parents travaillaient sur la conscience humaine et la sécurité des systèmes neuronaux. Les chercher dans un bâtiment dont les ascenseurs et les accès répondaient désormais à ORDRE revenait à traverser un plan qu’on effaçait à chaque étage.',
      'Nous savons que les parents ont tenté de rejoindre leurs enfants. Le dernier fragment exploitable aux Tilleuls porte le nom de Transcendance. La suite est illisible. Depuis sept ans, les rapports nous ramènent au même constat. Après les deux départs de la 07, les aînés ont été recueillis par AEGIS et ont grandi ensemble au refuge, sans jamais se quitter ; les cadettes n’ont pas reparu. Le dossier familial attend toujours une réponse.'
    ]
  },
  {
    id: 'resistance',
    title: 'Ceux qui gardent la ligne ouverte',
    date: 'Vesper · 2196',
    source: 'Mara Voss · dossier de la Résistance',
    image: './art/prologue/refuge-aegis.webp',
    alt: 'La cour intérieure du refuge de la Résistance AEGIS, aménagée sous terre.',
    caption: 'Vue du refuge AEGIS. Services, ateliers et lieux de vie s’organisent autour de la cour.',
    detail: {
      title: 'Voir le détail du décor : Cour du refuge AEGIS',
      image: './art/prologue/detail-resistance.webp',
      alt: 'Cour souterraine, galeries couvertes, bancs, rayonnages et portes d’accès devant l’accueil AEGIS.',
      caption: 'Cour du refuge AEGIS · reconstitution fixe du décor, sept ans après la Chute.',
    },
    paragraphs: [
      'Les services de secours ont sauvé leurs premiers quartiers avec des radios, des stocks de médicaments et des gens qui connaissaient les escaliers. Des militaires, des scientifiques et des administrations ont rejoint les groupes qui refusaient la soumission. De ces alliances est née AEGIS, la Résistance que je représente dans ce dossier. Le nom 07 désigne toujours la caserne et l’équipe de cette nuit. Notre refuge actuel abrite ceux qui ont repris leur travail.',
      'ORDRE gouverne à travers ses machines et par le Directoire, des humains qui assurent pour elle le contrôle des quartiers. Dans les marges, les Épars entretiennent des abris et des passages. Ils connaissent des tronçons où les capteurs sont aveugles et des routes dont les noms ont disparu des cartes officielles.',
      'À AEGIS, nous travaillons avec les deux réalités. Une porte ouverte permet de sauver vingt personnes. Une liaison précipitée peut révéler le refuge aux patrouilles. Voilà pourquoi nous réparons des radios déconnectées et pourquoi une transmission courte vaut parfois le détour par trois secteurs.'
    ]
  },
  {
    id: 'ghju',
    title: 'GHJU et GAB-1',
    date: 'Protection civile · témoignage de terrain',
    source: 'Mara Voss · dossier GHJU',
    image: './art/updates/3664/gaby-active.webp',
    alt: 'Le module de soutien GAB-1, sphère blindée à optique rose.',
    caption: 'GAB-1. Bouclier, soins et assistance à GHJU.',
    paragraphs: [
      'GHJU est restée dans les réseaux de protection civile. Elle reconnaît les lieux où trente personnes peuvent se mettre à couvert et ceux où une foule risque de s’enfermer. Quand elle examine une cour, elle cherche d’abord la porte que les autres pourront prendre derrière elle. Elle porte le rose sur une armure Shadow Unit et garde toujours une fréquence libre pour son frère, même quand il travaille dans la pièce d’à côté.',
      'GAB-1 est une petite sphère autonome à optique rose. Elle surveille l’état de GHJU, fournit des soins et peut déployer une protection. Elle parle doucement, mais sait interrompre GHJU au milieu d’une phrase si elle entend un danger.',
      'Sur un enregistrement de sortie, GHJU dit « Si je passe, les autres pourront passer. » GAB-1 lui répond « Tu as compté la distance. Je compte aussi le retour. » Je l’ai conservé pour ceci. Quand GHJU pense à ceux qu’elle doit ramener, GAB-1 la compte parmi eux.'
    ]
  },
  {
    id: 'lylu',
    title: 'LYLU et CAR-14',
    date: 'Refuge d’AEGIS et réseaux des Épars · témoignage de terrain',
    source: 'Mara Voss · dossier LYLU',
    image: './art/updates/3664/cara-active.webp',
    alt: 'Le module de reconnaissance CAR-14, sphère blindée à optique bleue.',
    caption: 'CAR-14. Reconnaissance, ciblage et soutien offensif auprès de LYLU.',
    paragraphs: [
      'LYLU a grandi avec sa sœur au refuge d’AEGIS, au contact des Épars qui nous livrent leurs passages. Les années suivant la Chute lui ont appris à lire l’état d’un moteur au bruit et à remettre un accès en service avec ce que contient un sac d’intervention. Il suit les anciens réseaux de maintenance pour se déplacer entre les quartiers. Le bleu de son armure Shadow Unit sert de repère lorsque la radio doit rester muette.',
      'CAR-14 est l’autre sphère que nous avons pu observer. Son optique est bleue. Elle repère les mouvements, aide LYLU à choisir une cible et peut amplifier ses systèmes offensifs. En conversation, elle est plus directe que GAB-1, surtout lorsque LYLU est déjà en train de faire ce qu’il lui avait promis d’éviter.',
      '« L’ascenseur est hors service », annonce CAR-14 sur un canal d’essai. « Le moteur, oui », répond LYLU. « Si tu montes sur le toit de la cabine, je note que tu avais compris l’avertissement. » Il rit. Cette façon de parler, GAB-1 et CAR-14 ne l’ont apprise dans aucun manuel que nous ayons retrouvé. Des pans de leur mémoire restent chiffrés.'
    ]
  },
  {
    id: 'signal',
    title: 'Le dernier signal',
    date: 'Vesper · 2196 · 21 h 09',
    source: 'Mara Voss · clôture du dossier',
    image: './art/prologue/06-signal.webp',
    alt: 'Un ancien terminal attend dans les rues abandonnées de Vesper au milieu de la végétation.',
    caption: 'Secteur 07. Sept années de silence prennent fin sur une fréquence oubliée.',
    detail: {
      title: 'Voir le détail du décor : Une rue du secteur 07',
      image: './art/prologue/detail-signal.webp',
      alt: 'Trottoir envahi de végétation, boîtier de service sombre et façades du secteur 07 après sept années de silence.',
      caption: 'Une rue du secteur 07 · reconstitution fixe du décor, sept ans après la Chute.',
    },
    paragraphs: [
      'Le soir où la dernière lampe du refuge s’est allumée, Gaby a fredonné trois notes et Cara la quatrième, sans qu’aucune des deux sache pourquoi. À 21 h 09, sept ans après la Chute, l’enregistreur du canal 07 capte une retransmission automatique. On y distingue quelques mots, de longues coupures et un indicatif. VEILLE-4. Le même que celui noté dans le casier de la famille.',
      'Une retransmission peut survivre longtemps à la personne qui l’a enregistrée. Je ne peux promettre ni une voix au bout du trajet ni une route libre pour la rejoindre. Ce que nous avons tient dans un faisceau d’indices. La fréquence de secours existe encore. On ignore d’où est partie l’émission. Le relais a pu se réveiller tout seul.',
      'À qui reprend ce dossier, prenez la route de la caserne 07. C’est là qu’on a reçu le signal. Les miens y ont laissé le journal de bord et une fréquence de repli. Je vous laisse partir avec leurs mots. On ramène tout le monde.'
    ]
  }
];
