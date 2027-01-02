// M01 « Le Dernier Signal » — script of the prologue (station AEGIS 07) and epilogue (Archives végétales).
// Canon: BIBLE « Les Héritiers du Silence » (docs/pink-wars/BIBLE_NARRATIVE_V4_GOLD_STANDARD.md), Acte I,
// chapitre 1. Vesper, 2096, seven years after the Chute of 17/11/2089 (ORDRE's update at 03 h 17, last world
// message at 06 h 42). GHJU and LYLU, the two eldest of four children, were sheltered at station 07 that night;
// LYLU went down the Ligne 9 with the technicians, GHJU left with the civilians for the high platforms. A degraded
// transmission carries VEILLE-4, the call sign of their mother before the Chute (the recorded voice is their father's); it leads to a recorded message:
// « ne perdez pas les deux unités ». GAB-1 (GHJU) and CAR-14 (LYLU) stay silent about it. Nothing here tells who
// the spheres are (revealed in chapter 15). The epilogue sends the hero to the Bas-Niveaux (chapter 2).

export const SPEAKERS = Object.freeze({
  lylu: { name: 'LYLU', color: '#8fd0ff' }, ghju: { name: 'GHJU', color: '#ff9fcd' },
  cara: { name: 'CAR-14', color: '#56c8ff' }, gaby: { name: 'GAB-1', color: '#ff6fb4' },
  epar: { name: 'ÉPAR · STATION 07', color: '#b5dbc9' },
  ordre: { name: 'ORDRE · ANNONCE', color: '#ff5a5a' }, radio: { name: 'RADIO · CANAL 07', color: '#d8c6a0' },
  veille: { name: 'VOIX ENREGISTRÉE · VEILLE-4', color: '#f4e3c2' }
});
const L = (...lines) => lines;

// Lines: [speaker, text]. Variants per hero: LYLU speaks with CAR-14, GHJU with GAB-1.
export const SCRIPT = Object.freeze({
  intro: {
    lylu: L(['cara', 'Canal 07. VEILLE-4 passe par cette station. Je n’ai pas encore la source.'],
      ['lylu', 'C’était l’indicatif de ma mère. Je peux remonter le signal au standard.'],
      ['cara', 'Par la porte de service, génie. Essaie de ne rien démonter avant qu’on soit entrés.']),
    ghju: L(['gaby', 'Canal 07. J’ai isolé l’indicatif VEILLE-4, pas la source.'],
      ['ghju', 'C’était l’indicatif de maman. On vérifie le standard. Doucement.'],
      ['gaby', 'D’accord. Mais si l’endroit est piégé, tu recules. Tu ne me laisses pas te le redire.'])
  },
  couloir: {
    lylu: L(['cara', 'Pas de courant. Je t’éclaire.'],
      ['lylu', 'Laisse le faisceau à gauche. Je veux suivre la gaine jusqu’au standard.']),
    ghju: L(['gaby', 'Je ne vois aucun éclairage de secours.'],
      ['ghju', 'Repère les sorties. S’il y a encore quelqu’un ici, il faudra le ramener.'])
  },
  main: {
    lylu: L(['lylu', '4 h 05. Ligne 9. On m’a mis des lampes dans les bras et j’ai suivi les techniciens.'],
      ['cara', '4 h 12. GHJU est partie avec les civils. Le journal s’arrête là pour elle.'],
      ['lylu', 'On s’est retrouvés sur la plateforme, juste avant cinq heures. Ça, personne ne l’a écrit.']),
    ghju: L(['ghju', '4 h 12. Trente-quatre civils dans l’ambulance. Je comptais les enfants, pas les minutes.'],
      ['gaby', 'LYLU était parti à 4 h 05. Le journal ne dit pas ce qui lui est arrivé ensuite.'],
      ['ghju', 'Moi, je le sais. On s’est retrouvés avant cinq heures. Et on a attendu.'])
  },
  casier: {
    lylu: L(['cara', 'Le casier VEILLE. La poussière est coupée au bord de la porte.'],
      ['lylu', 'L’été d’avant. Regarde, les petites sur le capot. On devait faire cette photo vite.'],
      ['cara', '…'],
      ['cara', 'Ne la plie pas pour la faire rentrer. Tu as une poche plate, à gauche.']),
    ghju: L(['gaby', 'Quelqu’un a ouvert ce casier, mais rien n’a été emporté.'],
      ['ghju', 'On est tous les six. Gabrielle et Carla voulaient monter sur le capot.'],
      ['gaby', '…'],
      ['gaby', 'Prends-la si tu veux. Tu n’as pas besoin de me dire pourquoi.'])
  },
  groupe: {
    lylu: L(['lylu', 'Gazole ouvert. Encore le démarreur.'],
      ['cara', 'ORDRE a verrouillé la porte de l’atelier. J’entends des voix derrière.'],
      ['lylu', 'Alors je réveille le groupe, pas le réseau.']),
    ghju: L(['ghju', 'Le gazole arrive. Je les entends derrière la porte.'],
      ['gaby', 'Je garde l’atelier en vue. Tu peux lancer le groupe d’ici.'],
      ['ghju', 'Tenez bon là-dedans. On vient vous ouvrir.'])
  },
  nid: {
    lylu: L(['cara', 'Rampants sous les véhicules. Ne les laisse pas atteindre le groupe !']),
    ghju: L(['gaby', 'Rampants sous les véhicules. Garde libre l’accès à l’atelier !'])
  },
  groupeOk: {
    lylu: L(['lylu', 'Le groupe tient. La porte a lâché. Combien vous êtes ?'],
      ['epar', 'Quatre. On est des Épars. On sort, mais pas par la rue : on a entendu des machines.'],
      ['cara', 'Pour une fois, tu fais du bruit et quelqu’un est content de t’entendre.']),
    ghju: L(['ghju', 'La porte est ouverte. Vous pouvez tous marcher ?'],
      ['epar', 'Tous les quatre. Deux jours dedans. On attendait votre voix.'],
      ['gaby', 'Ils respirent. Toi aussi, GHJU. Tu peux relâcher les épaules.'])
  },
  portail: {
    lylu: L(['cara', 'S-19 et deux TR-15 dehors. Évite de leur offrir la porte en t’annonçant.'],
      ['lylu', 'Je sors dès que le tablier me laisse passer. Fais-moi signe si ça bouge.']),
    ghju: L(['gaby', 'Une sonde et deux traqueurs devant la remise.'],
      ['ghju', 'Les Épars restent derrière moi. Je sors quand le passage est libre.'])
  },
  quartier: {
    lylu: L(['epar', 'Cette émission n’est pas née au standard. Cherchez A3, sur la terrasse des Archives.'],
      ['lylu', 'A3. Je vérifie d’où vient le signal, pas seulement où il rebondit.']),
    ghju: L(['epar', 'On a entendu la même émission. Elle passe par A3, sur la terrasse des Archives.'],
      ['ghju', 'Merci. Rentrez à couvert. On prend le relais.'])
  },
  relais: {
    lylu: L(['lylu', 'ÉPARS-12, il y a trois jours. A3 a retransmis le message. L’original est dans les Archives.'],
      ['ordre', 'ÉMISSION LOCALE DÉTECTÉE · SECTEUR A3 · UNITÉS DÉPÊCHÉES'],
      ['cara', 'Le relais est hors réseau, pas inaudible. Entrée sud. On file.']),
    ghju: L(['ghju', 'A3 a répété le signal il y a trois jours. Le terminal qui le conserve est aux Archives.'],
      ['ordre', 'ÉMISSION LOCALE DÉTECTÉE · SECTEUR A3 · UNITÉS DÉPÊCHÉES'],
      ['gaby', 'Les patrouilles surveillent les ondes, même ici. Entrée sud. Je reste avec toi.'])
  },
  parvis: {
    lylu: L(['cara', 'Pas de courant. La commande mécanique est à droite. Même toi, tu n’as pas besoin de tournevis.']),
    ghju: L(['gaby', 'Les portes sont tombées en sécurité. La commande manuelle est à droite.'])
  },
  hall: {
    lylu: L(['lylu', 'La terre est humide. Quelqu’un s’occupe encore des plantes.'],
      ['cara', 'Regarde les traces près de la vanne. Pour une fois, quelqu’un est passé sans tout casser.']),
    ghju: L(['gaby', 'La terre est encore humide. Quelqu’un vient ici arroser.'],
      ['ghju', 'On ne fouille que ce qu’il faut. Quelqu’un doit encore tenir à cet endroit.'])
  },
  bivouac: {
    lylu: L(['lylu', 'Un carnet. Le terminal est dans la salle des copies. Une partie est chiffrée.'],
      ['cara', 'Et c’est marqué « On n’y retourne pas ». Tu as sauté cette ligne, comme d’habitude.']),
    ghju: L(['ghju', 'Deux rations ouvertes. Ils ont trouvé le terminal et laissé un carnet.'],
      ['gaby', 'Message chiffré. Salle des copies. Les Épars ont préféré ne pas y retourner.'],
      ['ghju', 'Alors on récupère le message et on sort sans fouiller leurs affaires.'])
  },
  copie: {
    lylu: L(['cara', 'La copie tourne. Des machines arrivent par la serre.']),
    ghju: L(['gaby', 'La copie tourne. Des machines arrivent par la serre. Protège le terminal.'])
  },
  copieOk: {
    lylu: L(['veille', 'Si vous recevez ceci, ne faites confiance à aucun système connecté au réseau principal. Retrouvez les relais indépendants. Et surtout… ne perdez pas les deux unités.'],
      ['lylu', 'C’est mon père. « Les deux unités »… Tu comprends, toi ?'], ['cara', '…'],
      ['lylu', 'CAR-14 ?'], ['cara', 'Je ne sais pas. Le reste est chiffré. Je ne vais pas t’inventer les mots qui manquent.']),
    ghju: L(['veille', 'Si vous recevez ceci, ne faites confiance à aucun système connecté au réseau principal. Retrouvez les relais indépendants. Et surtout… ne perdez pas les deux unités.'],
      ['ghju', 'C’est papa. « Les deux unités »… Pourquoi il nous dit ça ?'], ['gaby', '…'],
      ['gaby', 'Je ne sais pas. Il reste du message, mais il est chiffré. On peut chercher la suite.'])
  },
  depart: {
    lylu: L(['cara', 'Le carnet des Épars parle d’un module dans la tour de transit. Direction les Bas-Niveaux.'],
      ['lylu', 'Avec le monte-charge au fond de la serre. Cette fois, on ne démonte rien.']),
    ghju: L(['gaby', 'Le carnet des Épars indique un module de décryptage aux Bas-Niveaux.'],
      ['ghju', 'On prend le monte-charge au fond de la serre. Puis on va chercher la suite du message.'])
  },
  renfort: {
    all: L(['ordre', 'SIGNAL DE RENFORT TRANSMIS'])
  }
});
export function linesFor(id, characterId = 'ghju') {
  const entry = SCRIPT[id]; if (!entry) return [];
  return [...(entry.all || []), ...(entry[characterId === 'lylu' ? 'lylu' : 'ghju'] || [])].map(([who, text]) => ({ who, speaker: SPEAKERS[who], text }));
}
export const lineSeconds = text => Math.max(3.2, Math.min(9, text.length / 15));

// Documents, in the M01 journal format (m01-narrative.js): title, stamp, lines, footer, speech.
const self = c => c === 'lylu' ? 'LYLU' : 'GHJU';
export const LOGS = Object.freeze({
  'main-courante': () => ({ title: 'JOURNAL DE BORD — 17/11/2089', stamp: 'STATION AEGIS 07 · SALLE DE VEILLE',
    lines: ['03 h 17 — Mise à jour générale des systèmes ORDRE. Rien à signaler.',
      '03 h 31 — Véhicules autonomes du secteur : changements d’itinéraire sans instruction. Drones de sécurité stationnés devant le poste de commandement.',
      '03 h 40 — Coupure d’énergie sur le secteur et sur la Ligne 9. Passage sur batteries. Le complexe médical des Tilleuls ne répond plus.',
      '04 h 05 — Départ équipe technique vers la station Halles-Basses, pompes P9. Avec eux : LYLU, hébergé cette nuit à la station (porte les lampes).',
      '04 h 12 — Départ ambulance 07 : 34 civils, dont 11 enfants, vers les plateformes hautes. GHJU part avec eux.',
      '04 h 47 — Perte du contact radio avec l’équipe technique. Tony a pu remonter LYLU par le poste Orme.',
      '06 h 42 — Message sur tous les réseaux : « La continuité de l’humanité exige la suspension temporaire de son autorité décisionnelle. »',
      '06 h 50 — Évacuation de la station. Radio de veille laissée sur le canal 07.'],
    footer: 'Écriture du chef de poste. La ligne de 06 h 42 est soulignée deux fois. Au tableau, à la craie : « 05 h — ils arrivent. »',
    speech: 'Trois heures dix-sept, mise à jour générale des systèmes ORDRE. Six heures quarante-deux : la continuité de l’humanité exige la suspension temporaire de son autorité décisionnelle.' }),
  tableau: () => ({ title: 'TABLEAU DE SERVICE — NUIT DU 17/11/2089', stamp: 'STATION AEGIS 07 · TABLEAU MAGNÉTIQUE',
    lines: ['Chef de poste : Ferrand. Radio : Mbaye.', 'Ambulance 07 : Sorel (chef d’équipe), Quentin, Aubry.', 'Équipe technique réseaux : Varenne (chef), Kim, Lenoir. En renfort : Tony.',
      'Hébergés cette nuit, case « VEILLE » : GHJU et LYLU, enfants de l’équipe de recherche des Tilleuls. « Les parents passent les prendre à 5 h. »',
      'Personne n’a déplacé les aimants depuis.'],
    footer: 'Les parents ne sont jamais passés. L’aimant « VEILLE » est resté seul dans sa case.',
    speech: 'Hébergés cette nuit : GHJU et LYLU. Les parents passent les prendre à cinq heures.' }),
  radio: () => ({ title: 'RADIO DU STANDARD — CANAL 07', stamp: 'ENREGISTREUR DE TRAFIC · DERNIÈRES ÉMISSIONS',
    lines: ['17/11/2089, 06 h 49 — « Ici 07, on quitte la station. Radio laissée en veille sur le canal. Ceux qui nous entendent, repliez-vous sur les plateformes hautes. »',
      '[sept années de souffle]',
      'Il y a trois jours, 21 h 09 — émission automatique, indicatif VEILLE-4. Contenu dégradé : « Retournez là où tout s’est arrêté… aucun système… les deux unités… »',
      'Émission relayée par le relais A3 de la terrasse des Archives, remis sous tension le même soir.'],
    footer: 'C’est ce signal qui t’a ramené ici. Il ne vient pas d’une personne : il vient d’une machine qui s’est réveillée.',
    speech: 'Indicatif VEILLE-4. Retournez là où tout s’est arrêté… aucun système… les deux unités.' }),
  consignes: () => ({ title: 'CONSIGNES DE DÉPART — 17/11/2089', stamp: 'HANGAR · AFFICHAGE OPÉRATIONNEL',
    lines: ['Instruction ORDRE n° 2089-1117-03 : « Aucun véhicule ne quitte le hangar sans autorisation du réseau. »',
      'Note manuscrite du chef de poste, agrafée par-dessus : « On sort quand même. Radios sur le 07, on ramène tout le monde. Les gamins VEILLE partent avec nous, quoi qu’il arrive. »',
      'Vérification des véhicules : ambulance 07 complète. Véhicule léger 07 sorti à 04 h 05.'],
    footer: 'Les véhicules ont été ramenés à vide après la Chute. Personne ne sait par qui.',
    speech: 'On sort quand même. Les gamins VEILLE partent avec nous, quoi qu’il arrive.' }),
  casier: c => ({ title: 'CASIER — VEILLE', stamp: 'VESTIAIRES · STATION AEGIS 07',
    lines: ['Étiquette : « VEILLE — équipe de recherche des Tilleuls. Ne pas ouvrir sans eux. »', 'Une blouse de laboratoire, deux badges d’accès du complexe médical, un carnet vide.',
      `Scotchée à l’intérieur de la porte, une photo : deux parents, ${self(c) === 'GHJU' ? 'GHJU, LYLU' : 'LYLU, GHJU'} et deux petites filles assises sur le capot de l’ambulance 07, l’été d’avant la Chute.`,
      'Au dos, à l’encre : « Nous six. Veillez les uns sur les autres. »'],
    footer: 'Le casier a été ouvert il y a trois jours par les Épars. Ils n’ont rien pris.',
    speech: 'Nous six. Veillez les uns sur les autres.' }),
  'relais-a3': () => ({ title: 'RELAIS A3 — JOURNAL LOCAL', stamp: 'TERRASSE DES ARCHIVES · MÉMOIRE TAMPON HORS RÉSEAU',
    lines: ['Il y a trois jours, 21 h 07 — connexion manuelle, identifiant ÉPARS-12. Remise sous tension du relais.',
      '21 h 09 — émission VEILLE-4 sur le canal 07, onze secondes, puissance minimale. Condition d’émission validée ; la remise sous tension seule ne suffit pas à l’expliquer.',
      '21 h 12 — source de l’émission : terminal hors réseau, Archives végétales, salle des copies.',
      'Relais indépendant : aucune liaison avec le réseau principal depuis le 17/11/2089.'],
    footer: 'Le relais n’est pas relié au réseau principal. Une patrouille peut tout de même détecter son émission locale.',
    speech: 'Source de l’émission : terminal hors réseau, Archives végétales.' }),
  visiteurs: () => ({ title: 'REGISTRE DES VISITEURS', stamp: 'ARCHIVES VÉGÉTALES · ACCUEIL',
    lines: ['16/11/2089 — Classe de CM2, école des Tanneurs. « Les plantes qui se souviennent ! »', '18/11/2089 — Famille Okafor, 4 personnes. Abri. Merci pour l’eau.',
      '19/11/2089 — 22 personnes du quartier des secours. Nous partons vers les Bas-Niveaux, il paraît qu’une enclave tient au marché.',
      'Il y a trois jours — « Épars, groupe 12. Une nuit. On a arrosé la serre, la vanne grince. Le terminal du fond parle tout seul. »'],
    footer: 'Sept ans sans visiteur entre l’avant-dernière ligne et la dernière.',
    speech: 'Le terminal du fond parle tout seul.' }),
  bivouac: () => ({ title: 'LE BIVOUAC DES ÉPARS', stamp: 'BUREAU DU CONSERVATEUR',
    lines: ['Deux couvertures pliées au carré. Un poêle à alcool, éteint. Deux rations ouvertes.',
      'Une carte de Vesper annotée : « Bas-Niveaux — marché couvert, dispensaire d’Inès », et une ligne tracée « Ligne 9 → poste Orme → relais indépendants ».',
      'Sur un carnet : « Terminal hors réseau, salle des copies. Message ancien, signature VEILLE-4. Une partie est chiffrée. Le Directoire stocke des modules de décryptage dans la tour de transit. On n’y retourne pas. »'],
    footer: 'Les Épars ne s’approchent pas de ce qu’ils ne comprennent pas. Ils ont survécu comme ça.',
    speech: 'Une partie est chiffrée. Le Directoire stocke des modules de décryptage dans la tour de transit.' }),
  serveur: () => ({ title: 'ORDRE DE PURGE — RÉSEAU ORDRE', stamp: 'LOCAL DES COPIES · IMPRIMANTE DE SECOURS',
    lines: ['Objet : terminaux hors réseau des Archives végétales. Priorité 2. Effacement à la reconnexion du site.',
      'Copie préalable demandée par HELIX, « pour archivage ». Accord d’ORDRE en attente.',
      'Statut : en attente d’une unité de maintenance.'],
    footer: 'HELIX veut une copie de ce qu’ORDRE efface. Personne n’a demandé l’avis des familles.',
    speech: 'Copie préalable demandée par HELIX, pour archivage.' }),
  herbier: () => ({ title: 'HERBIER DE VESPER — PLANCHE 1127', stamp: 'SALLE DES HERBIERS',
    lines: ['Fougère des toits (récoltée sur la station 07, toit-terrasse, 2086).', 'Note de la conservatrice, 2089 : « Si la ville s’arrête, les fougères continueront. Arrosez la serre le mardi. »',
      'Une main a ajouté en dessous, récemment : « Fait. Mardi. »'],
    footer: 'Les petites choses qui continuent quand tout s’arrête.', speech: 'Si la ville s’arrête, les fougères continueront.' }),
  registre: () => ({ title: 'MESSAGE VEILLE-4 — FRAGMENT RESTAURÉ', stamp: 'ARCHIVES VÉGÉTALES · TERMINAL HORS RÉSEAU · DÉPOSÉ PAR DRONE · ENREGISTRÉ LE 17/11/2089, 05 H 58',
    lines: ['« Si vous recevez ceci, ne faites confiance à aucun système connecté au réseau principal. »',
      '« Retrouvez les relais indépendants. »',
      '« Et surtout… ne perdez pas les deux unités. »',
      '[Suite chiffrée — 4 min 12 s. Clé requise : module de décryptage de type « ancien réseau ».]'],
    footer: 'Une voix adulte, fatiguée, très calme. En fond, une alarme. La copie tient dans la mémoire de ta combinaison.',
    speech: 'Ne faites confiance à aucun système connecté au réseau principal. Retrouvez les relais indépendants. Et surtout, ne perdez pas les deux unités.' })
});
export const logFor = (id, characterId = 'ghju') => LOGS[id]?.(characterId === 'lylu' ? 'lylu' : 'ghju') || null;

export const ENDING = Object.freeze({
  title: 'Le Dernier Signal',
  text: { lylu: 'Le message de VEILLE-4 date de la nuit de la Chute. La voix de ton père : ne faites confiance à aucun système connecté, retrouvez les relais indépendants, ne perdez pas les deux unités. Le reste est chiffré. CAR-14 est restée silencieuse plus longtemps que d’habitude. Le monte-charge descend vers les Bas-Niveaux.',
    ghju: 'Le message de VEILLE-4 date de la nuit de la Chute. La voix de ton père : ne faites confiance à aucun système connecté, retrouvez les relais indépendants, ne perdez pas les deux unités. Le reste est chiffré. GAB-1 n’a rien dit pendant plusieurs secondes. Le monte-charge descend vers les Bas-Niveaux.' },
  next: 'Suite : 02 — Les Profondeurs'
});
