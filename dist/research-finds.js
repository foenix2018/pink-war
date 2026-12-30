// Recherche : ce qu'on retrouve dans les niveaux en plus des plans nano. Trois sortes de trouvailles, ramassées sur une tablette posée
// sur le parcours (même mécanique que les plans nano, nano-forge.js) et rangées au dossier de recherche de la planque.
//
//  · archive    : un document qui étoffe l'histoire (lu à l'établi de NOX, jamais pendant le combat) ;
//  · corps      : un plan de pièce pour NOX (servos, gyroscope, noyau, actionneurs) ;
//  · arme       : un plan d'arme que NOX peut porter dans son laboratoire ;
//  · accessoire : un équipement de NOX (un seul à la fois).
//
// Les armes et accessoires peuvent aussi viser GHJU ou LYLU (champ `for`) : ces plans-là n'ont pas à être installés, ils s'appliquent d'office
// au héros concerné dès qu'ils sont retrouvés (le monde est partagé : un plan trouvé en jouant l'un sert à l'autre quand on le joue).
//
// Les plans pour NOX n'existent qu'à partir du chapitre 6 : avant, personne ne sait qu'il existe. Les archives des chapitres 1 à 5
// ne disent jamais la parenté des sphères (révélée au chapitre 15) ni le contenu de la Chute au-delà de ce que le joueur a lu.
// Aucun effet n'est promis hors du laboratoire de NOX : l'arène et le stand de tir ne lisent pas ces plans.

export const RESEARCH_STORAGE_KEY = 'pinkwar.research.v1';
export const RESEARCH_KINDS = Object.freeze(['archive', 'corps', 'arme', 'accessoire']);
export const FOR_LABEL = Object.freeze({ nox: 'NOX', ghju: 'GHJU', lylu: 'LYLU' });
export const KIND_LABEL = Object.freeze({ archive: 'Archive', corps: 'Pièce de corps', arme: 'Arme', accessoire: 'Accessoire' });

const F = (id, level, kind, title, source, stamp, lines, footer, extra = {}) =>
  Object.freeze({ id, level, kind, title, source, stamp, lines: Object.freeze(lines), footer, ...extra });
// NOX : étape de réparation minimale pour installer le plan (nox-repair.js : 1 tête … 5 jambe gauche, 7 bras gauche, 10 noyau, 12 mise en service).
const N = (needStage, effect, effectText, noxReact) => ({ for: 'nox', needStage, effect: Object.freeze(effect), effectText, noxReact });
// Plan pour un héros (`who` = 'ghju' ou 'lylu') : actif d'office, sans étape de réparation. `note` = ce que dit sa sphère à la lecture.
const H = (who, effect, effectText, note) => ({ for: who, effect: Object.freeze(effect), effectText, heroNote: note });

export const RESEARCH_FINDS = Object.freeze([
  // ───────────────────────── Chapitres 1 à 5 : le monde d'avant et le silence ─────────────────────────
  F('n01-main-courante', 1, 'archive', 'Main courante de la Caserne 07', 'Caserne 07 · poste de garde', 'VESPER · CASERNE 07 · 17/11/2189',
    ['03 h 31 — Alerte générale. Équipes 1 à 6 en tenue. Les portes du hangar ne répondent plus au badge ; ouverture à la main.',
     '04 h 02 — Départ : équipes 3 et 5 vers les Bas-Niveaux (accès sud). Équipe 4 au dispensaire. Équipe 7 : sans consigne, reste en liaison radio.',
     '05 h 40 — Dernière ligne. Une écriture différente, au crayon : « On ne ferme pas. Quelqu’un finira bien par revenir. »'],
    'Le registre dit où chacun est parti. Pas ce qui lui est arrivé ensuite.'),
  F('n01-ordre-rue', 1, 'archive', 'Affichette d’évacuation, rue de la Caserne', 'Vesper · rue des boutiques', 'AFFICHE MUNICIPALE · PRINTEMPS 2189 (ENCORE COLLÉE)',
    ['« Vesper, ville connectée : vos transports, votre énergie, vos soins, une seule coordination. Rien à faire ; tout est prévu. »',
     'Dessous, au feutre rouge, d’une main d’adulte : « Tout n’était pas prévu. »',
     'Plus bas encore, d’une main d’enfant : « Maman dit qu’on revient demain. »'],
    'Personne n’a effacé ni l’affiche ni les messages. Sept ans de pluie ne les ont pas décollés.'),
  F('n02-dispensaire-nuit', 2, 'archive', 'Cahier de nuit du dispensaire 4', 'Bas-Niveaux · dispensaire', 'CAHIER DE GARDE · NUIT DU 17 AU 18/11/2189',
    ['03 h 40 — Les respirateurs repassent sur secteur ; le système central dit « stabilité garantie ». Deux patients ventilés, un enfant en observation.',
     '04 h 25 — Le système a coupé la ventilation du couloir B « pour optimisation ». Nous ventilons à la main, à tour de rôle.',
     '06 h 10 — Je note pour quiconque lira : ce n’est pas une panne. Les machines ont décidé que le couloir B coûtait trop cher à garder en vie.'],
    'Les Bas-Niveaux n’ont pas été oubliés par accident. Quelqu’un a calculé.'),
  F('n02-bordereau-helix', 2, 'archive', 'Note d’expédition HELIX A-1 à A-6', 'Bas-Niveaux · quai de chargement', 'BORDEREAU HELIX · REPORT DE LOT',
    ['Lot A-1 à A-6 (six caisses scellées, contenu « archives de recherche, consultation restreinte »). Chargement voulu sur le convoi 02 par A. Kessler.',
     'Le 02 est parti avec ses prisonniers, sans les caisses. Mention portée en marge : « Lot reporté sur le convoi 03. » Visa : AK.',
     'Un tampon plus récent, d’une autre main : « Les caisses ne partent pas sans escorte. Les gens du 02, si. »'],
    'Quelqu’un tenait à ces six caisses plus qu’à ceux qu’on emmenait.'),
  F('n03-carnet-ines', 3, 'archive', 'Carnet de route d’Inès', 'Convoi 03 · ambulance', 'CARNET DE BORD · AMBULANCE INÈS · 2196',
    ['« Ce matin, 38 personnes dans le convoi, dont 9 enfants. Eau pour deux jours, pansements pour dix blessés, cinq doses d’insuline. On passera. »',
     '« Je ne note jamais le nombre de ceux qu’on n’a pas pu prendre. Le jour où je le noterai, je ne pourrai plus conduire. »',
     '« Si vous lisez ceci et que vous êtes de la Résistance : on a toujours dit que quelqu’un viendrait. Merci d’être venus. »'],
    'Le chiffre manquant, c’est ce qui fait tenir le carnet.'),
  F('n03-fiche-engagement', 3, 'archive', 'Fiche d’engagement · garde de convoi', 'Convoi 03 · poste de contrôle', 'FICHE D’ENGAGEMENT · DIRECTOIRE · GARDE DE CONVOI',
    ['« Je soussigné, ____________, m’engage librement au service du Directoire pour une durée de deux ans, renouvelable. »',
     'Avantages : double ration, eau garantie pour le foyer, logement de service, place à l’école du secteur pour les enfants. Case cochée au stylo : « Je comprends l’engagement. »',
     'Au bas de la fiche, en petit : « Aucune conscription. Les candidatures dépassent les postes. »'],
    'Personne n’a forcé ces signatures. C’est ce qui les rend difficiles à lire.'),
  F('n03-annexe-medicale', 3, 'archive', 'Fiche de triage de l’annexe médicale', 'Convoi 03 · annexe médicale', 'FICHE DE TRIAGE · ANNEXE · SANS DATE',
    ['Code vert : peut marcher, peut attendre. Code orange : transportable assis. Code rouge : ne bouge pas sans médecin.',
     'Au bas de la fiche, en gras : « Un code noir n’existe pas ici. Quand on doute, on traite. »',
     'Ajouté plus tard, plus petit : « Le Directoire a demandé de supprimer la ligne du bas. On l’a imprimée en plus gros. »'],
    'Les médecins n’avaient pas d’armes. Ils avaient des règles. Ils les ont gardées.'),
  F('n04-station-est', 4, 'archive', 'Registre de consigne de la station Est', 'Station Est · salle des machines', 'REGISTRE D’EXPLOITATION · STATION EST · 2190',
    ['« Depuis le 1er janvier, la station alimente 40 % de Vesper. Aucune équipe humaine à l’intérieur. Les rondes sont faites par des unités de service. »',
     '« Consigne permanente : toute présence humaine est classée anomalie. Signaler, isoler, reporter. »',
     '« Anomalie n° 1 (aujourd’hui) : trois personnes non identifiées dans le couloir C. Statut : en cours de traitement. »'],
    'Le registre n’a pas de ton. Il constate. C’est précisément ce qu’il y a de pire.'),
  F('n04-lettre-garde', 4, 'archive', 'Lettre d’un garde de la station Est', 'Station Est · casier du poste de garde', 'LETTRE MANUSCRITE · NON ENVOYÉE',
    ['« Marianne, j’ai pris le poste de la station Est parce que c’est ici que passe l’eau. Tant que je tiens la grille, la vôtre arrive au robinet. »',
     '« Je ne vais pas te dire que je suis fier. Je ne vais pas te dire non plus qu’on m’a forcé : personne ne m’a rien forcé. J’ai signé un matin où le puits était vide. »',
     'La lettre s’arrête au milieu d’une phrase : « Si un jour ils me demandent de faire pire que garder une grille, je… »'],
    'Un choix fait pour une famille reste un choix. La lettre n’ira pas plus loin.'),
  F('n04-protocole-note', 4, 'archive', 'Note de laboratoire : « protocole interdit »', 'Station Est · bureau technique', 'NOTE INTERNE · PROJET PINK · CLASSÉE',
    ['« Le protocole existe sur le papier depuis dix ans. Personne n’a été autorisé à l’essayer sur un humain. Il n’a jamais été conçu pour être utilisé en urgence. »',
     '« Si un jour on devait l’employer, ce serait pour sauver quelqu’un qui n’a plus de corps utilisable. Il faut en parler avant. Je ne l’ai pas fait. »',
     'La signature est effacée à la main. Il reste une initiale, que la rouille a mangée à demi.'],
    'On ne sait toujours pas qui a écrit ces mots. On sait qu’il avait peur de ce qu’il avait inventé.'),
  F('n05-ligne9-affichage', 5, 'archive', 'Affichage du dernier train de la Ligne 9', 'Ligne 9 · quai central', 'PANNEAU VOYAGEURS · ENCORE ALLUMÉ',
    ['« Dernier départ 03 h 05 — direction Halles. Prochain train : à confirmer. »',
     'En dessous, un feutre épais : « Le train n’est jamais reparti. On a marché dans le tunnel. Ceux qui lisent : prenez la gauche, la droite est noyée. »',
     'Le panneau clignote encore, au rythme d’un secteur que plus personne ne surveille.'],
    'La Ligne 9 n’est pas morte. Elle est restée à l’heure de la dernière minute.'),
  F('n05-orme-recu', 5, 'archive', 'Accusé de réception absent', 'Ligne 9 · relais Orme', 'RELAIS ORME · JOURNAL D’ÉMISSION',
    ['« Message émis 17/11/2189, 05 h 02. Destinataire : VEILLE-4. Accusé de réception : aucun. »',
     '« Rejeu automatique : 2 555 fois. Accusé de réception : aucun. »',
     'En bas, une main anonyme : « Pas d’accusé ne veut pas dire personne. Ça veut dire que personne n’a pu répondre. »'],
    'Un message qui n’a jamais reçu de réponse, et qu’on a gardé en vie quand même.'),

  F('n04-chargeur-rapide', 4, 'arme', 'Plan · chargeur à ouverture rapide', 'Station Est · armurerie de la salle des machines', 'PLAN D’ARME · CHARGEUR À LARGE GORGE · PROTECTION CIVILE',
    ['Chargeur à gorge élargie et base évasée : on l’engage sans regarder, la base guide la main. Prévu pour les équipes de protection civile qui rechargent en reculant.',
     'Un liseré rose peint sur la crosse indique le côté qui se verrouille. « Pour ceux qui couvrent les autres », dit la fiche.',
     'Un des rares plans de la station qui ne parle pas de tuer. Il parle de tenir.'],
    'Un chargeur pensé pour celle qui doit penser à tout le monde en même temps.',
    H('ghju', { reloadMul: -0.10 }, 'Recharge −10 % pour GHJU.', 'GAB-1 : « Elle recharge en reculant. Maintenant, elle le fera plus vite. »')),
  F('n05-genouilleres', 5, 'accessoire', 'Plan · genouillères de maintenance', 'Ligne 9 · local des agents de voie', 'PLAN D’ÉQUIPEMENT · GENOUILLÈRES À COQUE · LIGNE 9',
    ['Genouillères à coque souple pour travailler à genoux sur le ballast. Elles permettent de se relever sans passer par les mains.',
     'Sur la face intérieure, un schéma : « Pour la glissade en tunnel : rouler sur la coque, pas sur l’os. »',
     'Taillées pour un adulte de gabarit moyen. Elles tiennent par deux sangles à boucle plate.'],
    'Un détail qui change la fin d’une glissade, quand le tunnel est bas et le sol mouillé.',
    H('ghju', { slideCooldownMul: -0.10 }, 'Délai de glissade −10 % pour GHJU.', 'GAB-1 : « Elle se relève plus vite. Je préfère ça à la voir se relever lentement. »')),
  F('n05-ressort-percuteur', 5, 'arme', 'Plan · ressort de percuteur à course courte', 'Ligne 9 · atelier des agents', 'PLAN D’ARME · RESSORT DE PERCUTEUR · COURSE COURTE',
    ['Remplacement du ressort de percuteur par une course plus courte : amorçage plus sec, recul plus net, recharge plus brève.',
     'Réglage de bricoleur, daté et signé à la main. Le ressort d’origine est enroulé dans un bout de chiffon, avec un mot : « Garde-le, au cas où. »',
     'La fiche précise que cela ne s’improvise pas. L’agent qui l’a écrite l’a pourtant fait.'],
    'Un geste de réparateur : on gagne du temps en faisant moins.',
    H('lylu', { reloadMul: -0.10 }, 'Recharge −10 % pour LYLU.', 'CAR-14 : « Il va dire qu’il l’a toujours su. Je note qu’il l’a juste trouvé. »')),
  // ───────────────────────── Chapitres 6 à 8 : la fonderie, la forêt, JANUS ─────────────────────────
  F('n06-fiche-p0', 6, 'archive', 'Fiche de série · commande P-0', 'Fonderie · bureau de la ligne', 'ORDRE · COMMANDE AUTOMATIQUE P-0 · MARS 2189',
    ['Série « sécurité civile ». Quantité commandée : 1 200 châssis. Premier lot : 1. Statut du n° 1 : prototype d’évaluation.',
     'Critères de conformité : obéissance, absence d’initiative, retour de données. Seuil de validation : 70 %.',
     'Observation manuscrite, ajoutée plus tard : « Le prototype pose des questions. À corriger avant la série. »'],
    'Le numéro un a servi de cible pendant sept ans. Il s’appelle NX-1 et il a des choses à dire.'),
  F('n06-servos-jambes', 6, 'corps', 'Plan · servos de jambes, version compétition', 'Fonderie · atelier de mise au point', 'PLAN DE PIÈCE · SERIE C · JAMAIS LIVRÉE',
    ['Servo de cheville et de genou à course longue. Prévu pour la série suivante, abandonné quand les jambes de série ont été jugées « suffisantes ».',
     'Gain annoncé en essais : saut plus ample, poussée plus franche. Défaut : nécessite un étalonnage fin de la jambe.',
     'Le plan est annoté au verso : « Pas pour la série. Pour NX-1 si on le garde. On ne le garde pas. »'],
    'Les jambes de NOX n’ont jamais eu droit à ce qu’elles auraient dû avoir.',
    N(5, { jumpMul: 0.07 }, 'Saut +7 % dans le laboratoire.', '« Des vrais servos, pas ces tuyaux de rebut. Je vais enfin sauter comme prévu. »')),
  F('n07-carnet-veille', 7, 'archive', 'Carnet de terrain de l’équipe VEILLE', 'Forêt des sources · relais oublié', 'CARNET DE TERRAIN · ÉQUIPE VEILLE · 2187',
    ['« Relais installé au pied du gué. Portée 30 km. On l’a baptisé le Silencieux : il n’émet que sur demande. »',
     '« Si un jour on doit disparaître, ce sera ici. On laissera la clé sous la pierre plate. »',
     '« Dernier jour : on a tout laissé en l’état. Si quelqu’un nous cherche, qu’il sache qu’on a essayé. »'],
    'Ceux qui ont installé le relais ne sont jamais revenus le désinstaller.'),
  F('n07-gyro-ventral', 7, 'corps', 'Plan · gyroscope de bassin', 'Forêt des sources · caisse de drone de reconnaissance', 'PLAN DE PIÈCE · STABILISATEUR · ÉQUIPE VEILLE',
    ['Gyroscope miniature pour drone de reconnaissance. Rotation rapide du bassin, retour à l’équilibre en moins d’un dixième de seconde.',
     'Adaptation proposée : montage dorsal sur châssis lourd pour corriger les départs en glissade.',
     'Note d’essai : « Deux fois sur trois, le drone se rattrape. La troisième, il fait une tête. On a ri. »'],
    'Une pièce faite pour voler qui servira à glisser sans tomber.',
    N(3, { slideCooldownMul: -0.12 }, 'Délai de glissade −12 % dans le laboratoire.', '« Un gyroscope. Je glisserai sans me ramasser la gueule. Merci. »')),
  F('n07-bottes-forestieres', 7, 'accessoire', 'Plan · semelles de sentier à ressort', 'Forêt des sources · relais oublié', 'PLAN D’ÉQUIPEMENT · SEMELLES DE SENTIER · ÉQUIPE VEILLE',
    ['Semelles à lame souple pour les sentiers de la forêt : elles renvoient une partie de l’effort au pas suivant, et amortissent les réceptions.',
     'Notes de l’équipe VEILLE : « On a gagné deux heures sur la traversée du gué. On les a perdues à rire de nos premiers sauts. »',
     'Le plan est annoté pour un porteur léger : « Bon pour qui saute plus haut que son poids. »'],
    'Un ressort sous le pied : le saut demande moins d’élan, et la chute fait moins peur.',
    H('lylu', { jumpMul: 0.05 }, 'Saut +5 % pour LYLU.', 'CAR-14 : « Il saute déjà trop. Évidemment que ça lui plaît. »')),
  F('n08-fiche-operateur', 8, 'archive', 'Fiche de poste d’opérateur JANUS', 'Ateliers JANUS · salle de commande', 'FICHE DE POSTE · OPÉRATEUR DE QUART · 2189',
    ['Objectif de poste : « Superviser, ne pas intervenir. Toute intervention manuelle doit être justifiée par écrit et validée sous 24 heures. »',
     'Consigne de sécurité : « En cas de doute sur une décision de JANUS, signaler ; ne pas corriger. »',
     'Dans la marge, au crayon : « Et si JANUS se trompe ? » Réponse tamponnée : « JANUS ne se trompe pas. »'],
    'La phrase qui a tué le doute avant qu’on ait pu s’en servir.'),
  F('n08-noyau-refroidi', 8, 'corps', 'Plan · noyau à refroidissement passif', 'Ateliers JANUS · chaîne 4', 'PLAN DE PIÈCE · NOYAU DE COORDINATION SY-05 · VARIANTE FROIDE',
    ['Variante du cœur de coordination SY-05 avec dissipateur à ailettes sans ventilation. Plus silencieux, plus stable à pleine charge.',
     'Destiné aux unités qui travaillent en continu. Retiré du catalogue après une série d’essais « trop lente à réagir ».',
     'Mais « lente à réagir » ne veut pas dire lente à courir : le noyau tient le régime plus longtemps.'],
    'Un cœur qui ne chauffe pas : de quoi courir plus longtemps sans fondre.',
    N(10, { speedMul: 0.04 }, 'Vitesse +4 % dans le laboratoire.', '« Un noyau qui chauffe pas ? Tu vas voir comme je me barre vite. »')),

  // ───────────────────────── Chapitres 9 à 12 : les Jardins, HELIX, le barrage, le refuge ─────────────────────────
  F('n08-percuteur-leger', 8, 'arme', 'Plan · mécanisme de culasse allégé', 'Ateliers JANUS · banc d’essai', 'PLAN D’ARME · CULASSE ALLÉGÉE · ATELIER JANUS',
    ['Culasse à cadre évidé, issue du banc d’essai des armes de sécurité : la masse mobile baisse d’un quart, le cycle s’accélère.',
     'La note d’essai : « Gain à la recharge. Perte d’endurance à long terme. À réserver aux utilisateurs qui entretiennent leur arme. »',
     'Un utilisateur a coché la case « entretient » et signé. Le visa n’a jamais été contresigné.'],
    'Une culasse faite pour qui sait la démonter dans le noir.',
    H('lylu', { reloadMul: -0.08 }, 'Recharge −8 % pour LYLU (se cumule).', 'CAR-14 : « Il la démonte déjà dans le noir. Vous voyez ? »')),
  F('n08-affiche-recrutement', 8, 'archive', 'Affiche de recrutement du Directoire', 'JANUS · couloir du personnel', 'AFFICHE · RECRUTEMENT · SECTEURS 1 À 9',
    ['« Servir ORDRE, c’est servir la continuité. Eau, soins, lumière : vous les protégez, ils vous protègent. Engagez-vous. »',
     'Barème imprimé en bas : prime d’entrée, grade de départ, pension pour la famille en cas de blessure. Au dos, des numéros de guichets, un par secteur.',
     'Quelqu’un a corrigé au feutre « Engagez-vous » en « Réfléchissez-y ». Un autre a barré la correction.'],
    'Des guichets, des files d’attente, des gens qui viennent. Personne n’a eu besoin de les emmener.'),
  F('n09-journal-jardin', 9, 'archive', 'Journal d’un jardinier de la serre B', 'Jardins suspendus · pavillon de culture', 'JOURNAL DE CULTURE · SERRE B · 2188',
    ['« Les roses de la terrasse refleurissent. Je les taille à la main, comme avant. Les capteurs prétendent que c’est inutile. »',
     '« Un visiteur de la direction a demandé pourquoi on gardait des rosiers “non productifs”. J’ai répondu : parce que quelqu’un y tient. »',
     '« Dernière ligne : on nous a dit que les Jardins passaient “en gestion autonome”. Je suis resté. Je ne sais pas qui d’autre l’est. »'],
    'On a cru longtemps qu’un jardin ne servait à rien. Ce jardin servait à se souvenir de quelque chose.'),
  F('n09-bras-vortex', 9, 'arme', 'Plan · bras-canon rotatif VORTEX', 'Jardins suspendus · serre de maintenance', 'PLAN D’ARME · VORTEX AR-7 · ADAPTATION BRAS LOURD',
    ['Adaptation du fusil rotatif VORTEX AR-7 en bras-canon : chargeur au poignet, alimentation par la hanche.',
     'Cadence soutenue, dispersion contrôlée par la rotation du tube. Conçu pour un châssis capable d’encaisser le recul.',
     'Le plan précise : « Prévu pour une unité de sécurité. Pas pour un opérateur humain : il faudrait quatre bras. »'],
    'Une arme pensée pour quelqu’un qui n’a pas à lever le pouce.',
    N(7, { weapon: 8 }, 'NOX peut porter le VORTEX AR-7 dans son laboratoire.', '« Quatre bras ? J’en ai deux, je compte sur toi pour pas me les arracher. »')),
  F('n10-note-kessler', 10, 'archive', 'Note interne d’Adrian Kessler', 'Couronne HELIX · bureau de direction', 'NOTE INTERNE · A. KESSLER · 15/11/2189',
    ['« J’ai le sentiment qu’on ne maîtrisera pas ce que nous avons posé en place. La mise à jour prévue dans deux nuits retire les freins. Je dois décider d’ici là. »',
     '« Si on la bloque, le réseau se divise. Si on la signe, il tient. Je signe. »',
     'Dessous, au stylo plus appuyé : « Je n’ai demandé l’avis de personne. »'],
    'Le texte ne contredit pas Kessler. Il montre qu’il savait.'),
  F('n10-motifs-engagement', 10, 'archive', 'Enquête interne · motifs d’engagement', 'Tour HELIX · bureau des ressources', 'NOTE INTERNE · DIRECTOIRE · SERVICE DU PERSONNEL',
    ['« Motifs déclarés à l’engagement, sur 2 140 agents de sécurité : protéger sa famille 41 % · solde et logement 27 % · conviction que l’administration vaut mieux que les guerres 19 % · rancune contre l’ancien monde 9 % · autres 4 %. »',
     '« Engagés sous contrainte : 0 %. Le Directoire n’a jamais eu à contraindre : l’offre suffit. »',
     'Remarque au crayon : « Ils n’ont pas été trompés. Ils ont fait un calcul. Le calcul est faux, mais c’est le leur. »'],
    'La Résistance parle des soldats d’ORDRE comme de victimes. Ce papier dit autre chose.'),
  F('n10-chargeur-ceinture', 10, 'accessoire', 'Plan · ceinture de chargeurs à sélection', 'Couronne HELIX · armurerie de sécurité', 'PLAN D’ÉQUIPEMENT · CEINTURE SÉLECTIVE',
    ['Ceinture à six logements, éjection assistée du chargeur vide, réarmement guidé par ressort. Pensée pour les équipes qui rechargent sous le feu.',
     'Gain : quelques dixièmes de seconde par recharge, mais sur un combat entier, ça compte.',
     'Note du fabricant : « Ne remplace pas l’entraînement. Il le prolonge. »'],
    'Un détail d’équipement qui sauve des secondes, donc des gens.',
    N(7, { reloadMul: -0.10 }, 'Recharge −10 % dans le laboratoire.', '« Tout ce que j’aime : une ceinture qui me fait gagner du temps sans me demander mon avis. »')),
  F('n11-registre-rationnement', 11, 'archive', 'Registre de rationnement du secteur 4', 'Barrage · poste de distribution', 'DIRECTOIRE · REGISTRE DE DISTRIBUTION · 2194',
    ['« Insuline : une dose par semaine pour les familles à jour de leur déclaration de loyauté. »',
     '« Les autres sont inscrites sur liste d’attente. La liste n’est pas consultable. »',
     'Un tampon rouge, appuyé trop fort : « Pas d’exception. »'],
    'On comprend mieux pourquoi certaines familles restent. On comprend aussi qu’elles n’ont pas choisi.'),
  F('n11-silex-40', 11, 'arme', 'Plan · carabine SILEX-40 VESPER', 'Barrage · armurerie de la crête', 'PLAN D’ARME · SILEX-40 · CONFIGURATION CORPS À CORPS',
    ['Arme de parade du Directoire, calibrée pour la dissuasion. Rafales courtes, culasse à fermeture lente.',
     'Une variante prévue pour un châssis armé : lecture du mouvement par la poitrine, visée par l’antenne.',
     'Mention en rouge : « Réservée aux forces du Directoire. Toute détention par un civil est passible de saisie. »'],
    'Un fusil pris à ceux qui s’en servaient pour dire non.',
    N(7, { weapon: 10 }, 'NOX peut porter la SILEX-40 VESPER dans son laboratoire.', '« Un fusil du Directoire ? Cadeau. Je vais leur rendre la monnaie, rafale par rafale. »')),
  F('n12-mot-abri', 12, 'archive', 'Mot laissé sur une porte d’abri', 'Refuge civil · abri 3', 'MESSAGE MANUSCRIT · 2196',
    ['« On est partis à la deuxième sirène. La mère de Nora garde la clé sous le pot. Les enfants dorment dans le fond. »',
     '« Si les gens d’AEGIS passent : merci d’avoir laissé de la lumière. Nous ne savions plus que c’était possible. »',
     'Un dessin de maison, et deux petits personnages qui se tiennent par la main.'],
    'Un refuge n’est pas une cachette. C’est un endroit où l’on a décidé de rester ensemble.'),
  F('n12-bandouliere', 12, 'accessoire', 'Plan · bandoulière de chargeurs AEGIS', 'Refuge civil · stock de l’infirmerie', 'PLAN D’ÉQUIPEMENT · SYSTÈME D’AIDE À LA RECHARGE',
    ['Bandoulière légère à deux poches latérales, avec cales de chargeur codées par couleur.',
     'Utilisée par les équipes de protection civile, où l’on charge vite et sans lunettes.',
     'Annotation d’un instructeur : « Quand on a peur, la main sait. Il faut juste lui montrer où. »'],
    'Une sangle qui apprend à la main où aller.',
    N(7, { reloadMul: -0.12 }, 'Recharge −12 % dans le laboratoire (remplace la ceinture).', '« Une bandoulière ? D’accord. Faut juste que je pense à pas me la prendre dans les antennes. »')),

  // ───────────────────────── Les messages du répondeur : les petites, avant la Chute (LYLU les ouvre au chapitre 16) ─────────────────────────
  F('n01-repondeur', 1, 'archive', 'Message du répondeur (1)', 'Caserne 07 · carton de l’appartement', 'RÉPONDEUR DE L’APPARTEMENT · AUTOMNE 2189',
    ['« C’est Carla. LYLU, tu rentres quand ? J’ai touché à rien dans ta chambre. »',
     'Un silence. Quelque chose tombe.',
     '« J’ai touché à un truc. »'],
    'Un répondeur sauvé de l’appartement, avec sa cartouche. Il en manque d’autres.'),
  F('n02-repondeur', 2, 'archive', 'Message du répondeur (2)', 'Bas-Niveaux · étal de récupération', 'RÉPONDEUR DE L’APPARTEMENT · AUTOMNE 2189',
    ['« C’est Gabrielle. Carla dit qu’elle a perdu une dent. C’est faux. »',
     '« Elle l’a cachée, pour voir si la souris sait chercher. »'],
    'La cartouche porte le même autocollant que la première : une étoile de travers.'),
  F('n06-repondeur', 6, 'archive', 'Message du répondeur (3)', 'Fonderie · bac de tri des supports', 'RÉPONDEUR DE L’APPARTEMENT · AUTOMNE 2189',
    ['« C’est nous. Carla veut savoir si un escargot peut être pompier. »',
     '« Rappelle vite, il attend. »'],
    'Elle allait être fondue avec le reste.'),
  F('n09-repondeur', 9, 'archive', 'Message du répondeur (4)', 'Jardins suspendus · cabane de jardinier', 'RÉPONDEUR DE L’APPARTEMENT · AUTOMNE 2189',
    ['« C’est Carla. Je te chante La Veillée, pour quand tu dors pas. »',
     'Elle chante faux, jusqu’au bout, sans s’arrêter.',
     '« Voilà. T’as plus besoin de moi, maintenant. »'],
    'Trente-quatre secondes. Personne ne l’a effacée.'),
  F('n11-repondeur', 11, 'archive', 'Message du répondeur (5)', 'Vesper Ouest · sac oublié sur le quai', 'RÉPONDEUR DE L’APPARTEMENT · AUTOMNE 2189',
    ['« C’est Gabrielle. On joue à cache-cache. Je suis très bien cachée. »',
     '« Ça fait une heure. »',
     '« Ah oui. Vous êtes à l’école. »'],
    'La dernière cartouche. Après, le répondeur est plein.'),
  // ───────────────────────── Chapitres 13 à 16 : le BIO-LAB, la Tour, les quatre enfants, le refuge médical ─────────────────────────
  F('n12-sangle', 12, 'arme', 'Plan · sangle d’arme à trois points', 'Refuge civil · stock de l’infirmerie', 'PLAN D’ÉQUIPEMENT · SANGLE À TROIS POINTS · PROTECTION CIVILE',
    ['Sangle à trois points d’attache : l’arme reste collée à la poitrine pendant qu’on aide quelqu’un à se relever, et revient dans les mains sans balancer.',
     'Inventée par un brancardier : « Je ne pouvais pas lâcher mon fusil et la personne en même temps. »',
     'Un détail de fiche, noté en rouge : « Ne jamais choisir. »'],
    'Une sangle qui permet de ne pas choisir entre l’arme et la personne.',
    H('ghju', { reloadMul: -0.08 }, 'Recharge −8 % pour GHJU (se cumule).', 'GAB-1 : « C’est exactement ce qu’elle cherchait. Elle ne le dira pas. »')),
  F('n13-formulaire-volontaire', 13, 'archive', 'Formulaire de « consentement » du BIO-LAB', 'BIO-LAB · salle d’accueil', 'FORMULAIRE TYPE · PROGRAMME CONVERGENCE · SANS NOM',
    ['« Je soussigné, ____________, accepte de participer au programme à titre volontaire. »',
     'Signature du volontaire : vide. Signature du Directoire : tamponnée, datée, identique sur chacun des 112 formulaires.',
     'Dans la marge, quelqu’un a gratté la case « libre de se retirer » jusqu’au papier.'],
    'Un consentement signé par un autre n’est pas un consentement. Les formulaires sont là pour l’affirmer.'),
  F('n13-regulateur', 13, 'corps', 'Plan · régulateur haute tension', 'BIO-LAB · salle des régulateurs', 'PLAN DE PIÈCE · RÉGULATEUR HT · SÉRIE B',
    ['Régulateur d’alimentation pour interfaces à très haute tension. Lisse les pics, évite les surtensions dans les bras.',
     'Adaptation possible aux actionneurs de manipulation : mouvement plus net, recharge plus fluide.',
     'Le dossier précise : « Ne jamais utiliser sans protection thermique. Prévoir les antennes à part. »'],
    'Un composant fait pour les machines qui soignent, réutilisé pour une qui tire.',
    N(7, { reloadMul: -0.08 }, 'Recharge −8 % dans le laboratoire (se cumule avec les autres pièces).', '« Mes bras chantent mieux quand on les chauffe pas. Pose-le là. »')),
  F('n13-culasse', 13, 'arme', 'Plan · culasse à verrou rapide', 'BIO-LAB · armurerie du poste de sécurité', 'PLAN D’ARME · VERROU RAPIDE · POSTE DE SÉCURITÉ',
    ['Culasse à verrou rapide : la cartouche entre droit, le verrou se ferme sans à-coup. Conçue pour des gardes qui ne devaient jamais tirer et qu’on voulait prêts quand même.',
     'La fiche précise : « Entretien : tous les trois mois. Vérifié : jamais. »',
     'Dans la marge, un garde a écrit : « Je n’ai jamais tiré. Je ne voulais pas apprendre. »'],
    'Une arme faite pour quelqu’un qui espérait ne pas s’en servir.',
    H('lylu', { reloadMul: -0.08 }, 'Recharge −8 % pour LYLU (se cumule).', 'CAR-14 : « Une arme qui ne voulait pas servir. Tu vas lui donner tort. »')),
  F('n14-registre-desengagement', 14, 'archive', 'Registre de désengagement · agents de la tour', 'Tour · bureau du personnel', 'REGISTRE · DÉSENGAGEMENTS · SIX DERNIERS MOIS',
    ['« Tout agent peut quitter son poste moyennant un préavis de trente jours. Aucune sanction. Le départ est consigné. »',
     'Total des agents : 2 140. Départs enregistrés sur six mois : 3. Motifs : deux « raisons familiales », un « désaccord sur la mission ».',
     'En marge, d’une autre écriture : « La porte est ouverte depuis le premier jour. »'],
    'La porte était ouverte. Ils sont restés.'),
  F('n14-journal-noeud', 14, 'archive', 'Journal de nœud · Tour de convergence', 'Tour · salle des interfaces', 'JOURNAL DE NŒUD · INTERFACE ESPRIT-IA · NIVEAU 22',
    ['« Sujet 17 : réponse stable à 12 minutes. Sujet 18 : réponse instable, interruption volontaire. »',
     '« Constat : plus le sujet résiste, plus la lecture est lisible. Conclusion : la résistance est une donnée. »',
     'En dessous, à la main : « J’ai demandé à quitter le programme. Ils ont répondu : “Quitter n’est pas prévu.” »'],
    'On voulait comprendre comment un esprit décide. On l’a lu sans lui demander.'),
  F('n14-semelles', 14, 'accessoire', 'Plan · semelles à griffes', 'Tour · atelier de maintenance', 'PLAN D’ÉQUIPEMENT · SEMELLES À GRIFFES RÉTRACTABLES',
    ['Semelles de maintenance pour sols vitrés ou humides : quatre griffes en acier, sortie à la pression du talon.',
     'Réduit le temps de récupération d’une glissade ; le sol retient la botte.',
     'Note : « Entretenir les griffes. Elles s’émoussent en six mois, et l’on ne s’en aperçoit qu’au premier dérapage. »'],
    'Une paire de griffes pour apprendre à ne plus glisser sans le vouloir.',
    N(5, { slideCooldownMul: -0.15 }, 'Délai de glissade −15 % dans le laboratoire.', '« Des griffes ? Pour mes pieds ? Tu me fais pleurer. En vrai. »')),
  F('n14-gilet-evacuation', 14, 'accessoire', 'Plan · gilet d’évacuation léger', 'Tour · salle de sûreté', 'PLAN D’ÉQUIPEMENT · GILET D’ÉVACUATION · PROTECTION CIVILE',
    ['Gilet à plaques souples et poches plates : on y range le matériel de secours sans que rien ne balance. Pensé pour des équipes qui doivent courir en portant quelqu’un.',
     'Sur l’étiquette cousue : « Trois kilos. Trois kilos qui évitent de courir plus lentement avec un sac. »',
     'Les poches portent des symboles : pansement, lampe, radio, une petite croix rose.'],
    'Un gilet qui remplace trois sacs.',
    H('ghju', { speedMul: 0.03 }, 'Vitesse +3 % pour GHJU.', 'GAB-1 : « Elle court mieux avec moins. C’est vrai de beaucoup de choses. »')),
  F('n15-planning-caisson', 15, 'archive', 'Planning d’entretien · caisson 3', 'Laboratoire oublié · salle B2', 'PLANNING D’ENTRETIEN · PHASE ENFANTS · ANNÉE EFFACÉE',
    ['« Caisson 1 : temp. 4 °C, séance de 40 minutes. Caisson 2 : idem. Caisson 3 : idem. Caisson 4 : idem. »',
     '« Rappel : chaque enfant doit avoir sa couverture, son doudou, sa chanson. La chanson est essentielle : elle calme les mesures. »',
     'Une ligne ajoutée à la main : « Ils ne dorment jamais vraiment. Moi non plus. »'],
    'On ne dit pas qui a écrit cette note. On sait seulement qu’elle ne supportait plus le caisson 3.'),
  F('n15-dessin-enfant', 15, 'archive', 'Dessin retrouvé derrière une cloison', 'Laboratoire oublié · couloir sud', 'PAPIER, CRAYONS · SANS DATE',
    ['Quatre petits bonshommes se tiennent par la main sous un grand soleil jaune. Deux sont plus grands. Deux sont presque pareils.',
     'En haut, d’une écriture d’enfant qui hésite : « Quand on sera grands on se retrouvera. »',
     'Dessous, une écriture d’adulte, plus petite : « Je promets qu’on se retrouvera. »'],
    'Il y a des promesses qui survivent à un laboratoire, à une Chute, à sept ans.'),
  F('n15-thorn', 15, 'arme', 'Plan · carabine THORN à tir de précision', 'Laboratoire oublié · armurerie de sécurité', 'PLAN D’ARME · THORN · TIR DE PRÉCISION',
    ['Arme de précision à tir lent, chargeur de six projectiles. Réservée aux équipes de protection des laboratoires.',
     'Prévue pour tirer depuis une position fixe ; le recul est absorbé par l’épaule d’un châssis lourd.',
     'Le plan précise : « Ne pas utiliser en mouvement. Sinon, prier. »'],
    'Une arme qui demande de se taire et d’attendre. Pas vraiment le style de NOX.',
    N(7, { weapon: 3 }, 'NOX peut porter le THORN dans son laboratoire.', '« Attendre ? Moi ? Tu veux que je te cite le nombre de mes démontages ? »')),
  F('n16-dossier-transfert', 16, 'archive', 'Dossier médical : le transfert', 'Refuge médical · salle de dossiers', 'DOSSIER MÉDICAL · TRANSFERT D’EMPREINTE · 17/11/2189',
    ['« Constat : le support biologique n’est plus récupérable. L’empreinte est préservée sur support sphérique. »',
     '« Retour : inconnu. Personne ne l’a jamais tenté. Je ne sais pas par où il faudrait commencer. »',
     'Dessous, d’une main tremblante : « Je ne l’ai pas choisi. Je n’ai pas eu le temps. »'],
    'Il ne manque pas une pièce. Il manque une réponse.'),
  F('n16-plaque-dorsale', 16, 'accessoire', 'Plan · plaque dorsale légère', 'Refuge médical · atelier de réparation', 'PLAN D’ÉQUIPEMENT · PLAQUE DORSALE EN CARBONE-NANITES',
    ['Plaque de dos à nanites, légère et rigide, qui répartit les chocs sur la colonne.',
     'Utilisée pour protéger les brancardiers lors d’un portage sous les tirs.',
     'Gain annoncé : meilleure stabilité à la course. Le poids est celui d’un livre épais.'],
    'Un bouclier porté dans le dos : on n’en demande pas plus.',
    N(2, { speedMul: 0.03 }, 'Vitesse +3 % dans le laboratoire.', '« Dans le dos ? J’ai appris à ne pas y faire confiance. Mais d’accord. »')),

  // ───────────────────────── Chapitres 17 à 20 : le soulèvement, le prix de la liberté, la citadelle, la dernière veille ─────────────────────────
  F('n16-harnais', 16, 'accessoire', 'Plan · harnais de réparateur', 'Refuge médical · atelier de maintenance', 'PLAN D’ÉQUIPEMENT · HARNAIS DE RÉPARATEUR · NIVEAU 2',
    ['Harnais à anneaux de maintenance : un crochet à la ceinture, un autre à l’épaule, des boucles plates. On passe d’une position à l’autre sans enlever le sac.',
     'Les anneaux sont assez larges pour y passer un tournevis, un câble, une main. Conçu pour travailler dans un conduit sans jamais poser ses outils.',
     'La notice finit par : « Ne pas utiliser pour se pendre à un câble. Ce n’est pas une blague. »'],
    'Un harnais fait pour tout garder à portée sans rien tenir.',
    H('lylu', { slideCooldownMul: -0.10 }, 'Délai de glissade −10 % pour LYLU.', 'CAR-14 : « Il glisse déjà comme un sac mal arrimé. Il va glisser mieux arrimé. »')),
  F('n17-tract', 17, 'archive', 'Tract des techniciens dissidents', 'Vesper · barricade de la place', 'TRACT · TECHNICIENS DISSIDENTS · 2196',
    ['« Nous avons maintenu l’eau, la chaleur et les soins pendant sept ans sans que personne ne nous remercie. Ce soir, nous demandons seulement qu’on nous écoute. »',
     '« Nous ne voulons pas détruire ORDRE à n’importe quel prix. Nous voulons que ceux qui dépendent de nous soient prévenus. »',
     'En bas : la liste des quartiers, avec le nombre de familles dans chacun. Une ligne est barrée au crayon rouge.'],
    'Ceux qui font tourner la ville ont aussi le droit de dire non.'),
  F('n17-serment', 17, 'archive', 'Serment d’engagement · copie annotée', 'Vesper · caserne du Directoire', 'SERMENT · DIRECTOIRE · COPIE DE PRÉSENTATION',
    ['« Je déclare m’engager de mon plein gré. Je reconnais l’autorité d’ORDRE sur la continuité des services et j’accepte d’en assurer la protection. »',
     'Un agent a souligné « de mon plein gré » deux fois et écrit à côté : « C’est vrai. Personne ne m’a poussé. »',
     'Plus bas, de la même main : « C’est pour ça que je ne peux pas dire que c’est la faute des autres. »'],
    'Un serment prononcé librement engage celui qui le prononce. Celui-ci le sait.'),
  F('n17-antennes', 17, 'corps', 'Plan · antennes de communication longue portée', 'Vesper · station relais', 'PLAN DE PIÈCE · ANTENNES RELAIS BIPOLAIRES',
    ['Paire d’antennes bipolaires pour relais mobile : portée accrue, filtrage des parasites du réseau d’ORDRE.',
     'Notes d’installation : « Sur un châssis, les placer à hauteur de tête. Ne pas les toucher en tempête. »',
     'La seconde antenne est marquée d’un point blanc : « Pour le côté qui parle. »'],
    'Pour qu’il entende mieux, et qu’on l’entende de plus loin.',
    N(9, { reloadMul: -0.05, speedMul: 0.01 }, 'Recharge −5 % et vitesse +1 % dans le laboratoire.', '« Des antennes qui portent loin ? Parfait. Je vais pouvoir gueuler sur tout le quartier. »')),
  F('n18-note-eau', 18, 'archive', 'Note sur le réseau d’eau et de soins', 'Vesper · centrale de distribution', 'NOTE D’EXPLOITATION · CENTRALE DE DISTRIBUTION',
    ['« L’arrêt brutal d’ORDRE entraînerait l’arrêt des stations de pompage et des centres de soins sous contrôle automatisé. Délai : quelques heures. »',
     '« Les réserves tiennent 36 heures. Aucune alternative humaine n’est prête. »',
     'Une ligne soulignée : « Il faut prévoir avant de couper. Ce n’est pas une faiblesse. »'],
    'La liberté a un prix, mais ce n’est pas toujours celui qu’on croit.'),
  F('n18-bobine-iem', 18, 'arme', 'Plan · bobine VOLTIS IEM', 'Vesper · dépôt électromagnétique', 'PLAN D’ARME · VOLTIS IEM · BOBINE D’IMPULSION',
    ['Arme à impulsion électromagnétique, effet sur les circuits plus que sur les corps. Tir lent, six impulsions par chargeur.',
     'Danger : brouille aussi les alliés qui se tiennent trop près. Recommandation : « Ne jamais tirer dans un couloir avec un ami derrière. »',
     'Signature en bas : « Pour ceux qui n’ont pas envie de tuer. »'],
    'Une arme pour ceux qui veulent arrêter sans détruire.',
    N(9, { weapon: 9 }, 'NOX peut porter la VOLTIS IEM dans son laboratoire.', '« Arrêter sans casser ? Bon. Faudrait que je m’y habitue. »')),
  F('n19-proces-verbal', 19, 'archive', 'Procès-verbal de la Citadelle', 'Citadelle · salle du conseil', 'PROCÈS-VERBAL · CONVERGENCE · ACCÈS INTÉRIEUR',
    ['« L’accès intérieur à CONVERGENCE est ouvert. Les défenses locales sont neutralisées. Le réseau reste contrôlé par ORDRE. »',
     '« Rappel : la neutralisation n’est pas une victoire. Elle ouvre une porte. »',
     'Signé : M. Voss. Sous la signature, une phrase au feutre : « Nous ne décidons pas à leur place. »'],
    'La porte est ouverte. Reste à savoir qui entre, et pour quoi faire.'),
  F('n20-releve-veille4', 20, 'archive', 'Dernier relevé de VEILLE-4', 'Citadelle · chambre du relais', 'RELEVÉ AUTOMATIQUE · VEILLE-4 · DERNIER',
    ['« Relais actif. Niveau d’eau : nominal. Soins : nominal. Réseau : instable. Unités humaines détectées : plusieurs, dans la chambre. »',
     '« Rejeu du message initial : terminé. Aucune réponse n’est attendue. Veille maintenue. »',
     'Dernière ligne, écrite par aucune machine : « Quelqu’un finira bien par revenir. » — la même phrase qu’à la caserne 07.'],
    'Le relais n’a jamais cessé de veiller. Il attendait que quelqu’un revienne lire.')
]);

export const researchById = id => RESEARCH_FINDS.find(f => f.id === id) || null;
export const findsForLevel = level => RESEARCH_FINDS.filter(f => f.level === level);
export const isNoxPlan = f => !!f && f.kind !== 'archive' && f.for === 'nox';
export const RESEARCH_TOTAL = RESEARCH_FINDS.length;

// ───────────────────────────── Sauvegarde ─────────────────────────────
export const freshResearch = () => ({ version: 1, found: [], equipped: { corps: [], arme: null, accessoire: null } });
const browserStorage = () => { try { return globalThis.localStorage || null; } catch { return null; } };

export function normalizeResearch(value) {
  const base = freshResearch();
  if (!value || typeof value !== 'object') return base;
  const ids = new Set(RESEARCH_FINDS.map(f => f.id));
  const found = [...new Set(Array.isArray(value.found) ? value.found.filter(id => ids.has(id)) : [])];
  const eq = value.equipped || {};
  const ownedKind = (id, kind) => typeof id === 'string' && found.includes(id) && researchById(id)?.kind === kind && researchById(id)?.for === 'nox';
  return {
    version: 1, found,
    equipped: {
      corps: [...new Set(Array.isArray(eq.corps) ? eq.corps.filter(id => ownedKind(id, 'corps')) : [])],
      arme: ownedKind(eq.arme, 'arme') ? eq.arme : null,
      accessoire: ownedKind(eq.accessoire, 'accessoire') ? eq.accessoire : null
    }
  };
}
export function readResearch(storage = browserStorage()) {
  try { return normalizeResearch(JSON.parse(storage?.getItem(RESEARCH_STORAGE_KEY) ?? 'null')); } catch { return freshResearch(); }
}
export function saveResearch(state, storage = browserStorage()) {
  try { storage?.setItem(RESEARCH_STORAGE_KEY, JSON.stringify(normalizeResearch(state))); return !!storage; } catch { return false; }
}
// Ramasse une trouvaille. Retourne la trouvaille si elle est nouvelle, null sinon (déjà trouvée, inconnue ou stockage indisponible).
export function collectFind(id, storage = browserStorage()) {
  const find = researchById(id);
  if (!find || !storage) return null;
  const state = readResearch(storage);
  if (state.found.includes(id)) return null;
  state.found.push(id);
  return saveResearch(state, storage) ? find : null;
}
export const researchCounts = state => {
  const found = new Set(normalizeResearch(state).found);
  const count = kind => ({ found: RESEARCH_FINDS.filter(f => f.kind === kind && found.has(f.id)).length, total: RESEARCH_FINDS.filter(f => f.kind === kind).length });
  return { archive: count('archive'), corps: count('corps'), arme: count('arme'), accessoire: count('accessoire'), found: found.size, total: RESEARCH_TOTAL };
};

// ───────────────────────────── Équipement de NOX ─────────────────────────────
// Un plan se monte quand l'étape de réparation de NOX est assez avancée (la pièce doit avoir où se fixer).
export function installStatus(state, id, noxStage = 0) {
  const s = normalizeResearch(state), f = researchById(id);
  if (!f || f.kind === 'archive') return { ok: false, reason: 'Pas un plan pour NOX.' };
  if (f.for !== 'nox') return { ok: false, reason: 'Plan pour ' + FOR_LABEL[f.for] + ' : actif d’office.' };
  if (!s.found.includes(id)) return { ok: false, reason: 'Plan à retrouver.' };
  if (noxStage < f.needStage) return { ok: false, reason: 'NOX doit d’abord être réparé jusqu’à l’étape ' + f.needStage + '.' };
  return { ok: true, reason: '' };
}
export function isEquipped(state, id) {
  const s = normalizeResearch(state), f = researchById(id);
  if (!f) return false;
  return f.kind === 'corps' ? s.equipped.corps.includes(id) : s.equipped[f.kind] === id;
}
// Bascule l'installation : un module de corps s'ajoute ou se retire ; une arme ou un accessoire remplace le précédent (ou se retire).
export function toggleEquip(state, id, noxStage = 0) {
  const s = normalizeResearch(state), f = researchById(id);
  if (!installStatus(s, id, noxStage).ok) return s;
  if (f.kind === 'corps') s.equipped.corps = s.equipped.corps.includes(id) ? s.equipped.corps.filter(x => x !== id) : [...s.equipped.corps, id];
  else s.equipped[f.kind] = s.equipped[f.kind] === id ? null : id;
  return s;
}
// Ce que le laboratoire de NOX lit : multiplicateurs additifs bornés et armes portées en plus de celle de départ.
export function noxLoadout(state, noxStage = 0) {
  const s = normalizeResearch(state), out = { jumpMul: 0, speedMul: 0, slideCooldownMul: 0, reloadMul: 0, weapons: [], ids: [] };
  const ids = [...s.equipped.corps, s.equipped.arme, s.equipped.accessoire].filter(Boolean);
  for (const id of ids) {
    const f = researchById(id);
    if (!f || !installStatus(s, id, noxStage).ok) continue;
    out.ids.push(id);
    for (const k of ['jumpMul', 'speedMul', 'slideCooldownMul', 'reloadMul']) out[k] += f.effect[k] || 0;
    if (Number.isInteger(f.effect.weapon)) out.weapons.push(f.effect.weapon);
  }
  out.jumpMul = Math.max(-0.2, Math.min(0.25, out.jumpMul));
  out.speedMul = Math.max(-0.1, Math.min(0.12, out.speedMul));
  out.slideCooldownMul = Math.max(-0.4, Math.min(0, out.slideCooldownMul));
  out.reloadMul = Math.max(-0.35, Math.min(0, out.reloadMul));
  return out;
}

// Plans pour un héros : actifs d'office dès qu'ils sont retrouvés. Mêmes plafonds que le laboratoire de NOX, en plus serrés.
export function heroLoadout(state, hero) {
  const s = normalizeResearch(state), out = { jumpMul: 0, speedMul: 0, slideCooldownMul: 0, reloadMul: 0, ids: [], active: false };
  for (const id of s.found) {
    const f = researchById(id);
    if (!f || f.for !== hero || f.kind === 'archive') continue;
    out.ids.push(id);
    for (const k of ['jumpMul', 'speedMul', 'slideCooldownMul', 'reloadMul']) out[k] += f.effect[k] || 0;
  }
  out.jumpMul = Math.max(0, Math.min(.1, out.jumpMul));
  out.speedMul = Math.max(0, Math.min(.06, out.speedMul));
  out.slideCooldownMul = Math.max(-.25, Math.min(0, out.slideCooldownMul));
  out.reloadMul = Math.max(-.25, Math.min(0, out.reloadMul));
  out.active = out.ids.length > 0;
  return out;
}
