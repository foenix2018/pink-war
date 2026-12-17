// Enquêtes des postes de veille (zones calmes). Un poste = une enquête : des indices qu'on trouve en lisant ce qui traîne,
// une serrure à code qu'on ouvre en recoupant ces indices (jamais affichée en clair), une clé qu'elle donne.
// Rien ici ne dit la parenté des sphères (révélée au chapitre 15) ni ne promet de pouvoir : lore, clé mémoire, une charge.
//
//  clue.sources : documents du niveau dont la lecture donne l'indice (n'importe lequel suffit)
//  lock.digits  : le code (chaîne de chiffres), composé dans l'ordre de lock.parts
//  lock.parts   : [{clue, ask}] ce que le joueur doit retrouver, dans l'ordre du code ; `ask` n'est révélé qu'après 2 erreurs

const C = (id, label, text, sources, extra = {}) => Object.freeze({ id, label, text, sources: Object.freeze(sources), ...extra });

export const ENQUETES = Object.freeze({
  'ch2-enclave': Object.freeze({
    id: 'ch2-enclave', level: 2, title: 'POSTE DE VEILLE · ENCLAVE DES ÉPARS',
    intro: 'Le poste de la fréquence civile. Inès y notait les messages et les chiffres de la réserve. Elle a laissé une consigne, pas le code.',
    // Notes laissées par Inès sur le terminal : la recette, pas le résultat.
    notes: Object.freeze([
      'Réserve du dispensaire : quatre chiffres.',
      'Je les ai choisis dans ce qu’on a tous sous les yeux, pour que personne d’autre ne les retrouve : l’âge du petit qui compte les néons, le nombre de bols de la cuisine, l’heure du départ du convoi.',
      'Dans cet ordre. Deux chiffres pour les bols, un pour chacun des autres. Je n’écris pas plus : le Directoire lit aussi nos écrans.'
    ]),
    clues: Object.freeze({
      age: C('age', 'L’âge du petit', 'Malik, 9 ans : il compte les néons, il dessine l’école du marché.', ['registre-soins', 'dessins'], { value: '9' }),
      bols: C('bols', 'Les bols de la cuisine', 'La cuisine commune a servi 19 bols hier. Le reste est parti à la tour.', ['cuisine'], { value: '19' }),
      heure: C('heure', 'Le départ du convoi 03', 'Départ du convoi 03 à 4 h, d’après la fréquence civile.', ['radio'], { value: '4' })
    }),
    locks: Object.freeze({
      'reserve-ines': Object.freeze({
        id: 'reserve-ines', label: 'RÉSERVE DU DISPENSAIRE', digits: '9194',
        parts: Object.freeze([{ clue: 'age', ask: 'l’âge du petit' }, { clue: 'bols', ask: 'le nombre de bols' }, { clue: 'heure', ask: 'l’heure du départ' }]),
        opens: 'memoire-vesper', reward: Object.freeze({ charges: 1, notice: 'RÉSERVE D’INÈS OUVERTE · CLÉ MÉMOIRE · UNE CHARGE' })
      })
    }),
    keys: Object.freeze({
      'memoire-vesper': Object.freeze({ id: 'memoire-vesper', label: 'Clé mémoire « Vesper avant »', memory: 'vesper-avant',
        text: 'Une clé de stockage au ruban rose. Étiquette d’Inès : « Pour ceux qui voudront savoir comment c’était. »' })
    })
  }),
  'ch6-coeur': Object.freeze({
    id: 'ch6-coeur', level: 6, title: 'POSTE DE MAINTENANCE · CŒUR DE LA FONDERIE', kicker: 'Poste de maintenance',
    searchHint: 'Cherche dans le parc à ferraille et dans la halle de coulée : un document n’a pas encore été lu.',
    intro: 'Le poste de maintenance de la colonne de coordination. Un technicien y a laissé une consigne pour l’armoire des pièces de rechange, pas le code.',
    notes: Object.freeze([
      'Armoire des pièces de rechange : quatre chiffres. Je les ai pris sur des plaques qu’on voit tous les jours, pour ne pas avoir à les écrire.',
      'Les deux premiers : l’année de mise en service d’un quadrupède de chantier, les deux derniers chiffres, ceux de la plaque rivetée sur sa patte, au parc à ferraille. Les deux suivants : de combien on nous augmente la cadence, en pour cent, sur l’écran de la halle de coulée.',
      'Ne cherchez pas plus loin. La fonderie lit nos terminaux, et je ne veux pas qu’elle lise ça. — Haddad'
    ]),
    clues: Object.freeze({
      service: C('service', 'L’année de mise en service', 'Plaque d’un quadrupède QC-4 : mise en service 2186. Les deux derniers chiffres : 86.', ['plaque'], { value: '86' }),
      cadence: C('cadence', 'La hausse de cadence', 'Tableau de cadence de la halle de coulée : objectif révisé de +12 %.', ['cadence'], { value: '12' }),
      commande: C('commande', 'La commande P-0', 'Commande P-0 : 1 200 châssis, de mars à octobre 2189. Les prototypes retenus ont été éprouvés sur place.', ['bon-p0'], { value: '' }),
      lecons: C('lecons', 'Ce que la SY-05 apprend', 'La SY-05 n’apprend pas dans le vide : chaque leçon vient d’un adversaire qu’elle a eu en face d’elle.', ['journal-n08'], { value: '' })
    }),
    locks: Object.freeze({
      'armoire-nx': Object.freeze({
        id: 'armoire-nx', label: 'ARMOIRE DES PIÈCES DE RECHANGE', digits: '8612',
        parts: Object.freeze([{ clue: 'service', ask: 'l’année de mise en service d’un quadrupède' }, { clue: 'cadence', ask: 'la hausse de cadence' }]),
        opens: 'cle-armoire-nx', reward: Object.freeze({ charges: 1, notice: 'ARMOIRE OUVERTE · CLÉ MÉMOIRE · UNE CHARGE' })
      })
    }),
    keys: Object.freeze({
      'cle-armoire-nx': Object.freeze({ id: 'cle-armoire-nx', label: 'Clé de l’armoire « NX »', memory: 'cible-nx1',
        text: 'Une clé de stockage sur un cordon gris. Étiquette de Haddad : « Pour celui qu’on a jeté. Il avait un numéro, personne ne lui a demandé son nom. »' })
    })
  }),
  // Chapitre 10 : laboratoires HELIX. Première hypothèse sur « notre ancien laboratoire » de Kessler : jamais la parenté des sphères.
  'ch10-helix': Object.freeze({
    id: 'ch10-helix', level: 10, title: 'POSTE DE RECHERCHE · LABORATOIRES HELIX', kicker: 'Poste de recherche',
    searchHint: 'Cherche dans le laboratoire : le cahier sur la paillasse, le journal du terminal, l’historique de la liaison de Kessler.',
    intro: 'Le poste de recherche des laboratoires HELIX. La chercheuse que vous avez libérée y a laissé le mot de passe du coffre des lots, sans le chiffrer, parce qu’elle ne comptait pas revenir.',
    notes: Object.freeze([
      'Coffre des lots d’essai : quatre chiffres. Deux numéros de série, dans l’ordre où on les a collés sur les berceaux.',
      'Le premier est dans mon cahier de paillasse, sur la paillasse à l’ouest, à la page du lot T-2. Le second est dans le journal du terminal du laboratoire, à la dernière ligne d’inventaire.',
      'Kessler appelle ça « notre ancien laboratoire ». Je n’ai jamais su quel laboratoire. L’historique de sa liaison le dit peut-être. — la chercheuse'
    ]),
    clues: Object.freeze({
      un: C('un', 'Le premier numéro de série', 'Cahier de paillasse, lot T-2 : deux unités sphériques de supervision. La première porte le numéro de série 01.', ['cahier-paillasse'], { value: '01' }),
      quatorze: C('quatorze', 'Le second numéro de série', 'Journal du terminal : « T-2 / unité 14 : la plus vive des deux, à surveiller. » Numéro de série : 14.', ['journal-labo'], { value: '14' }),
      site: C('site', 'Où le lot a été assemblé', 'Historique de la liaison : Kessler parle du complexe médical des Tilleuls, où HELIX avait un laboratoire de transcendance prêté à l’équipe VEILLE. Fermé en novembre 2189.', ['liaison-kessler'], { value: '' }),
      destin: C('destin', 'Pour qui elles ont été faites', 'Le cahier de paillasse note une affectation : « veille de terrain ». Le nom du destinataire est arraché.', ['cahier-paillasse'], { value: '' })
    }),
    locks: Object.freeze({
      'coffre-t2': Object.freeze({
        id: 'coffre-t2', label: 'COFFRE DES LOTS D’ESSAI', digits: '0114',
        parts: Object.freeze([{ clue: 'un', ask: 'le numéro de série de la première unité' }, { clue: 'quatorze', ask: 'le numéro de série de la seconde unité' }]),
        opens: 'cle-t2', reward: Object.freeze({ charges: 1, notice: 'COFFRE OUVERT · CLÉ MÉMOIRE · UNE CHARGE' })
      })
    }),
    keys: Object.freeze({
      'cle-t2': Object.freeze({ id: 'cle-t2', label: 'Clé du lot T-2', memory: 'lot-t2',
        text: 'Une clé de stockage tiède, étiquetée à la main : « T-2 — ne pas séparer ». L’écriture n’est pas celle de la chercheuse.' })
    })
  }),
  'ch15-quatre': Object.freeze({
    id: 'ch15-quatre', level: 15, title: 'POSTE DU REGISTRE FAMILIAL · CAISSONS PINK', kicker: 'Poste de la famille',
    searchHint: 'Cherche dans le complexe : le carnet de maintenance B2, le journal de refroidissement du ravin, et relis les registres des caissons.',
    intro: 'Le poste du registre familial, au milieu de la salle des caissons. Il n’a pas été allumé depuis sept ans. Un message attend, laissé pour ceux qui sauraient regarder.',
    notes: Object.freeze([
      'Un coffre de famille, quatre chiffres. Papa et moi avons fermé deux caissons à la main, un soir où personne n’avait le droit de le faire. Les numéros sont sur les scellés.',
      'Ils sont aussi dans les carnets des techniciens du complexe : B2 pour les caissons, le journal de refroidissement pour l’eau. Ils ont tout noté, sans comprendre. Vous direz merci à ceux qui ont gardé les carnets.',
      'Ouvrez-le dans l’ordre des scellés. Le souvenir à l’intérieur n’est pas le dernier. C’est celui d’avant. — Maman'
    ]),
    clues: Object.freeze({
      scelle3: C('scelle3', 'Le scellé 03', 'Carnet de maintenance B2 : « Scellé 03 : fermé à la main, hors procédure, le même soir que le 04. Je n’ai pas le droit de dire pour qui. » Registre scellé 03.', ['maintenance', 'pod-c'], { value: '03' }),
      scelle4: C('scelle4', 'Le scellé 04', 'Journal de refroidissement : « Scellé 04 : même main, même soir. Les deux caissons refroidis à part, jamais en même temps que les autres. » Registre scellé 04.', ['ravine', 'pod-d'], { value: '04' }),
      quatre: C('quatre', 'Quatre caissons, quatre registres', 'Les registres 01 et 02 sont ouverts, au nom de Lisandru et de Ghjulia. Les registres 03 et 04 sont scellés. Quatre enfants, deux grands et deux petits : le complexe les a notés dans le même ordre.', ['pod-a', 'pod-b'], { value: '' })
    }),
    locks: Object.freeze({
      'coffre-famille': Object.freeze({
        id: 'coffre-famille', label: 'COFFRE DE FAMILLE', digits: '0304',
        parts: Object.freeze([{ clue: 'scelle3', ask: 'le numéro du premier scellé' }, { clue: 'scelle4', ask: 'le numéro du second scellé' }]),
        opens: 'cle-famille', reward: Object.freeze({ charges: 1, notice: 'COFFRE DE FAMILLE OUVERT · CLÉ MÉMOIRE · UNE CHARGE' })
      })
    }),
    keys: Object.freeze({
      'cle-famille': Object.freeze({ id: 'cle-famille', label: 'Clé du coffre de famille', memory: 'les-quatre',
        text: 'Une clé de stockage tiède, au dos d’une photo d’identité : quatre visages, deux grands, deux petits. Au crayon : « Pour plus tard, quand vous saurez. »' })
    })
  }),
  'ch17-guichet': Object.freeze({
    id: 'ch17-guichet', level: 17, title: 'POSTE DE DÉSENGAGEMENT · CORRIDOR DE VESPER', kicker: 'Poste de désengagement',
    searchHint: 'Cherche dans la ville : le registre de diffusion des Épars, la passation des services civils, l’itinéraire d’évacuation.',
    intro: 'Le guichet des départs, au coin de la place. Une table, un carnet, un carton écrit à la main. Ceux qui ont servi ORDRE y rendent leur badge ; personne ne leur demande pourquoi ils étaient là.',
    notes: Object.freeze([
      'Le carnet des remises est fermé par un code à quatre chiffres : les numéros des deux premières remises, dans l’ordre. On les a notés ailleurs dans la ville, pas ici, pour que personne ne les retrouve par hasard.',
      'La première remise est dans la passation des services civils : un technicien qui n’a pas attendu qu’on le lui demande. La seconde est dans le registre de diffusion des Épars : une garde qui a refusé qu’on raye son nom.',
      'Personne ici n’a été obligé de servir. Ils ont signé de leur plein gré. Ce qui compte, c’est qu’ils aient aussi pu partir. — la bénévole du guichet'
    ]),
    clues: Object.freeze({
      premiere: C('premiere', 'La première remise', 'Passation des services civils : « Remise n° 06 : un technicien du poste des pompes a rendu son badge de lui-même, sans qu’on le lui demande. »', ['ravine'], { value: '06' }),
      seconde: C('seconde', 'La seconde remise', 'Registre de diffusion : « Remise n° 19 : une garde de la porte nord, venue avec ses deux enfants, a demandé qu’on ne raye pas son nom du registre. »', ['maintenance'], { value: '19' }),
      porte: C('porte', 'La porte reste ouverte', 'Itinéraire d’évacuation : « La route reste ouverte à qui part. Personne n’est repris. » Le corridor n’est pas un piège pour ceux qui se rendent.', ['ridge'], { value: '' })
    }),
    locks: Object.freeze({
      'carnet-remises': Object.freeze({
        id: 'carnet-remises', label: 'CARNET DES REMISES', digits: '0619',
        parts: Object.freeze([{ clue: 'premiere', ask: 'le numéro de la première remise' }, { clue: 'seconde', ask: 'le numéro de la seconde remise' }]),
        opens: 'cle-guichet', reward: Object.freeze({ charges: 1, notice: 'CARNET OUVERT · CLÉ MÉMOIRE · UNE CHARGE' })
      })
    }),
    keys: Object.freeze({
      'cle-guichet': Object.freeze({ id: 'cle-guichet', label: 'Clé du carnet des remises', memory: 'les-departs',
        text: 'Une clé de stockage glissée dans une pochette de plastique, avec un badge gris rendu et un mot : « Il ne voulait pas qu’on le garde. »' })
    })
  }),
  'ch20-veille': Object.freeze({
    id: 'ch20-veille', level: 20, title: 'POSTE DE VEILLE · LA DERNIÈRE VEILLE', kicker: 'Poste ultime',
    searchHint: 'Cherche dans CONVERGENCE : le journal du canal vide, la consigne du poste de séparation, l’inventaire des sauvegardes, la mesure du relais.',
    recap: Object.freeze(['ch2-enclave', 'ch6-coeur', 'ch10-helix', 'ch15-quatre', 'ch17-guichet']),
    intro: 'Le dernier poste, dans la salle de veille. Il n’est relié à rien : ce qu’il sait de vous, il l’a appris des postes que vous avez ouverts depuis le début. Ce qu’on n’a pas ouvert reste fermé ; personne ne le fera à votre place.',
    notes: Object.freeze([
      'Le coffre de la veille s’ouvre avec deux nombres, dans l’ordre : le nombre d’essais de LYLU sur le canal vide, puis le nombre de consciences que le protocole exige.',
      'Les essais sont consignés dans le journal du canal vide. L’exigence est dans la consigne du poste de séparation. Les deux autres archives ne donnent pas de chiffre : elles disent ce que le relais isole et ce que les sauvegardes ne peuvent pas faire.',
      'Le Tableau garde aussi la trace des cinq postes de la campagne. Un souvenir qu’on n’a pas gagné ne se rejoue pas.'
    ]),
    clues: Object.freeze({
      essais: C('essais', 'Les essais de LYLU', 'Essai du canal vide : « Essai de LYLU n° 12 : même résultat. Le relais seul ne tient pas. »', ['ravine'], { value: '12' }),
      consciences: C('consciences', 'Les consciences exigées', 'Consigne au poste de séparation : « Le protocole exige 02 consciences, enregistrées séparément. »', ['supply'], { value: '02' }),
      sauvegardes: C('sauvegardes', 'Ce que les sauvegardes ne peuvent pas', 'Inventaire des sauvegardes : on peut exporter les images, les sons et les messages. « Une voix enregistrée ne répond pas. »', ['maintenance'], { value: '' }),
      relais: C('relais', 'Ce que le relais isole', 'Mesure du relais de secours : les circuits d’eau et de soins restent alimentés quand le relais se détache du réseau principal.', ['ridge'], { value: '' })
    }),
    locks: Object.freeze({
      'coffre-veille': Object.freeze({
        id: 'coffre-veille', label: 'COFFRE DE LA VEILLE', digits: '1202',
        parts: Object.freeze([{ clue: 'essais', ask: 'le nombre d’essais de LYLU' }, { clue: 'consciences', ask: 'le nombre de consciences exigées' }]),
        opens: 'cle-veille', reward: Object.freeze({ charges: 1, notice: 'COFFRE DE LA VEILLE OUVERT · CLÉ MÉMOIRE · UNE CHARGE' })
      })
    }),
    keys: Object.freeze({
      'cle-veille': Object.freeze({ id: 'cle-veille', label: 'Clé du coffre de la veille', memory: 'la-veille',
        text: 'Une clé de stockage en forme de petite lune, avec un carnet à quatre colonnes plié autour. Au crayon, sur la couverture : « Tour de veille. »' })
    })
  })
});

// Souvenirs rejouables sur la table holographique : pas de dialogue radio, une courte scène lue ligne à ligne.
export const MEMORIES = Object.freeze({
  'la-veille': Object.freeze({
    id: 'la-veille', title: 'LES TOURS DE VEILLE', stamp: 'SOUVENIR RECONSTITUÉ · CONVERGENCE · COFFRE DE LA VEILLE',
    scene: 'veille',
    lines: Object.freeze([
      'Vesper, la chambre du fond, une veilleuse en forme de lune. Dans la famille, on se partage la nuit : chacun tient un tour de veille, pour que les autres dorment.',
      'Ghjulia prend le premier tour, un livre contre les genoux. Lisandru prend le deuxième et démonte la veilleuse pour voir comment elle marche.',
      'Gabrielle prend le troisième, sans bruit, et recouvre Carla qui a donné un coup de pied dans sa couverture. Carla ne s’en aperçoit pas.',
      'Carla tient le dernier tour, celui d’avant l’aube. Elle s’endort toujours avant la fin, et personne ne le lui reproche.',
      'Le carnet des veilles a quatre colonnes, une par enfant. La dernière case de la dernière colonne est vide, avec un seul mot au crayon : « à décider ».'
    ]),
    footer: 'On ne tient jamais seul la dernière veille.'
  }),
  'les-departs': Object.freeze({
    id: 'les-departs', title: 'LE GUICHET DES DÉPARTS', stamp: 'SOUVENIR RECONSTITUÉ · CORRIDOR DE VESPER · CARNET DES REMISES',
    scene: 'guichet',
    lines: Object.freeze([
      'Vesper, le matin du soulèvement. Une table à tréteaux, une lanterne, un carnet. Au-dessus, un carton écrit à la main : « On rend, on part. Personne n’est repris. »',
      'Le premier est un technicien des pompes. Il pose son badge gris, demande de l’eau pour ses mains et s’assoit sur le trottoir sans rien dire.',
      'Une garde de la porte nord arrive avec ses deux enfants. Elle demande qu’on ne raye pas son nom du registre : « J’ai signé, je veux qu’on le sache. »',
      'Ils étaient quarante au matin. À midi, le tas de badges dépasse le carnet. Personne ne leur dit qu’ils avaient tort, personne ne leur dit qu’ils avaient raison.',
      'Le carnet se ferme sur un chiffre : 213 remises. La route reste ouverte. L’enregistrement ne dit pas combien sont restés.'
    ]),
    footer: 'Ils avaient accepté de servir. Ils ont aussi accepté de partir.'
  }),
  'les-quatre': Object.freeze({
    id: 'les-quatre', title: 'LES QUATRE', stamp: 'SOUVENIR RECONSTITUÉ · CAISSONS PINK · COFFRE DE FAMILLE',
    scene: 'family',
    lines: Object.freeze([
      'Vesper, une cuisine, un soir d’hiver. Ghjulia fait ses devoirs en faisant semblant de ne pas écouter. Lisandru démonte une radio sur la table.',
      'Gabrielle, la plus calme, range ses crayons par couleur. Carla les mélange exprès, pour voir.',
      'Leur mère chante la berceuse en lavant la vaisselle. Carla proteste qu’elle n’a pas sommeil et s’endort avant la fin du deuxième couplet.',
      'Leur père prend la photo : quatre enfants, un seul cadre, personne ne regarde l’objectif.',
      'La photo est datée de la semaine d’avant. L’enregistrement s’arrête là : le reste est verrouillé.'
    ]),
    footer: 'Elles se souviendront du reste quand elles seront prêtes.'
  }),
  'lot-t2': Object.freeze({
    id: 'lot-t2', title: 'LE LOT T-2', stamp: 'SOUVENIR RECONSTITUÉ · LABORATOIRES HELIX · ARCHIVE DE PAILLASSE',
    scene: 'lab',
    lines: Object.freeze([
      'HELIX, laboratoire de transcendance, 2188. Deux berceaux sur une paillasse, deux petites sphères qui s’allument l’une après l’autre.',
      'La première se tait. La seconde clignote tout de suite, trop vite : « T-2 / unité 14 : à surveiller ».',
      'Un technicien colle les numéros, 01 et 14. Quelqu’un demande si on peut les séparer. « Non. Elles sont faites pour aller ensemble. »',
      'Le lot part pour les Tilleuls, au nom de l’équipe VEILLE. La ligne d’affectation dit : « veille de terrain ».',
      'La dernière ligne du registre est une seule phrase : « Utilisation conforme ». Le nom du destinataire est arraché.'
    ]),
    footer: 'Il manque pour qui elles ont été faites.'
  }),
  'vesper-avant': Object.freeze({
    id: 'vesper-avant', title: 'VESPER AVANT', stamp: 'SOUVENIR RECONSTITUÉ · ENCLAVE DES ÉPARS · COPIE D’INÈS VARGA',
    scene: 'skyline',
    lines: Object.freeze([
      'Une ville en néons roses et bleus, des fougères sur les toits. Le marché couvert est plein.',
      'Un enfant court entre les étals, un dessin à la main : « Papa répare le robot ».',
      'Des machines à quatre pattes portent des caisses. Personne ne les regarde : elles font partie de la ville.',
      'Un haut-parleur grésille : « Mise à jour du réseau, ce soir. Aucun service ne sera interrompu. »',
      'Les néons tremblent. Le dessin tombe. La fin de l’enregistrement est vide.'
    ]),
    footer: 'Il manque la fin : quelqu’un l’a effacée avant Inès.'
  }),
  'cible-nx1': Object.freeze({
    id: 'cible-nx1', title: 'LA CIBLE', stamp: 'ENREGISTREMENT D’ESSAI · HALL DE LA FONDERIE · COPIE DE HADDAD',
    scene: 'foundry',
    lines: Object.freeze([
      'Un hall d’essai de la fonderie. Un châssis sans nom tient debout au milieu des cibles : on l’a numéroté NX-1.',
      'Une unité SY-05 s’entraîne sur lui. Chaque tir, chaque esquive est enregistré. Sept ans de leçons pour elle, sept ans de coups pour lui.',
      'Un jour, le châssis ne reste pas à sa place : il esquive. Une seconde d’initiative que personne n’avait prévue.',
      'Rapport automatique : « unité non conforme, 61 % ». Une étiquette REBUT est rivetée sur son torse.',
      'Une grue le soulève vers le parc à ferraille. Le plan se fige sur une diode qui clignote encore.'
    ]),
    footer: 'Il manque la dernière image : ce qu’il a dit en tombant.'
  })
});
export const enqueteFor = id => ENQUETES[id] || null;
