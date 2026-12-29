// NOX-1 à la radio : depuis l'atelier nano de la planque, relié au canal d'AEGIS, il commente les chapitres 7 à 18.
//
// Il parle seulement une fois retrouvé (chapitre 6 terminé). Sa voix suit sa réparation (voir nox-repair.js) :
//   wreck  (étapes 0 à 3)  : une tête sur une table, le signal grésille ;
//   mid    (étapes 4 à 8)  : un corps, il parle depuis l'établi ;
//   almost (étapes 9 à 11) : presque fini, il trépigne ;
//   done   (réparé)        : en pleine forme, il s'ennuie à la planque.
// Les répliques sont écrites à la main, au ton de NOX (familier, grossier, jamais haineux ni sexuel : voir nox-character.js).
// Aucune ne change le jeu : ce sont des sous-titres et des cartes de transmission, ajoutés après les répliques d'origine d'un
// événement. À la fin de chaque chapitre, une dernière réplique lit son état réel (étape, prochain morceau, nano manquants).
//
// Un événement = { w?, m?, a?, d? } ; chaque variante est une liste de « prises » (une est tirée au hasard à chaque lancement) ;
// une prise est une liste de répliques : une chaîne = NOX, ['voss', texte] = AEGIS, ['S', texte] = la sphère du héros (Gaby ou
// Cara), ['H', texte] = le héros. Variante absente : on retombe sur la plus proche (m d'abord).
import {noxStatus, NOX_STAGES, noxWithPlan} from './nox-repair.js';

export const NOX_RADIO_SPEAKERS = Object.freeze({
  nox: Object.freeze({ name: 'NOX-1 · ATELIER', color: '#6df5a5' }),
  // 'voss' = la voix du commandement d'AEGIS : Tony jusqu'au chapitre 15, Mara Voss ensuite (voir story-contacts.js).
  voss: Object.freeze({ name: 'AEGIS · TONY', color: '#e7f2dc' }),
  vossMara: Object.freeze({ name: 'AEGIS · VOSS', color: '#e7f2dc' }),
  gaby: Object.freeze({ name: 'GAB-1', color: '#ff79b6' }), cara: Object.freeze({ name: 'CAR-14', color: '#79caff' }),
  ghju: Object.freeze({ name: 'GHJU', color: '#ff79b6' }), lylu: Object.freeze({ name: 'LYLU', color: '#79caff' })
});
export const NOX_RADIO_CHAPTERS = Object.freeze([7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]);

const E = (variants) => Object.freeze(variants);
export const NOX_RADIO = Object.freeze({
  7: Object.freeze({
    lisiere: E({
      w: [[`—ksh— Allô ? Allô, putain, ça passe ? Je suis une tête sur une table et ils m'ont branché sur le canal de l'atelier. Tony a dit de me taire pendant les opérations. Je me tais pas.`, ['voss', `NOX. Silence radio.`], `Silence radio mon cul. ...D'accord, je compte jusqu'à dix. Un. Deux. Merde, j'y arrive pas.`],
        [`—ksh— Ça sent la forêt, d'ici ? Non, je sens rien, j'ai pas de nez. Mais je l'imagine. Ramène-moi une feuille, bordel, que j'aie un truc à engueuler.`]],
      m: [[`Ça y est, je suis sur le canal, avec un torse et tout ! Tony dit de me taire. Il sait pas qui il a ramassé.`]]
    }),
    n08: E({
      w: [[`—ksh— C'est elle ! C'est N-08 ! Je la reconnais à sa façon de pencher la tête avant de taper. Elle lève le bras gauche en premier. Dis-lui bonjour de ma part, avec les deux pieds. —krrt—`, ['S', 'Même modèle, NOX. Le châssis de la fonderie est détruit, mais elle a transmis ce qu’elle savait.']]],
      m: [[`C'est elle, N-08 ! Je la reconnais à sa façon de pencher la tête avant de taper. Bras gauche en premier, toujours. Utilise-le, ça m'a coûté trois cents démontages pour l'apprendre.`, ['S', 'Même modèle, NOX. Le châssis de la fonderie est détruit, mais elle a transmis ce qu’elle savait.']]],
      a: [[`N-08 ! Laisse-moi sortir de là et je lui rends ses trois cents coups, avec les intérêts ! Bras gauche en premier, je te dis, regarde-la bouger.`, ['S', 'Même modèle, NOX. Le châssis de la fonderie est détruit, mais elle a transmis ce qu’elle savait.']]]
    }),
    fin: E({ m: [[`Mission finie ? Bien. Reviens, balance des nanos dans mon tuyau, et on remet le bordel en marche.`]] })
  }),
  8: Object.freeze({
    entree: E({
      w: [[`—ksh— Des badges, des portes, des ordres tamponnés... Ça pue le papier et la peur, je le sens d'ici. Méfie-toi des portes qui s'ouvrent toutes seules : elles s'ouvrent pour t'enfermer.`]],
      m: [[`Des badges, des portes, des ordres tamponnés... J'ai grandi dans un endroit pareil. Les portes qui s'ouvrent toutes seules, elles s'ouvrent pour t'enfermer. Retiens ça.`]]
    }),
    kessler: E({
      m: [[`Kessler ? Le gars de HELIX ? Je le connais pas, mais je connais le genre : celui qui dit « c'est pour le bien commun » avec la main sur le bouton. Méfie-toi de ceux qui sourient en signant.`],
        [`Kessler... Il a une tête de mec qui s'excuse d'avance. Ceux-là, c'est les pires : ils font les sales coups avec la conscience tranquille.`]]
    }),
    gardien: E({
      m: [[`Un gardien ! On leur donne un nom, un uniforme, et hop, on les envoie se faire démonter. Tape fort, et dis-lui que c'est de la part de NX-1.`]],
      w: [[`—ksh— Un gardien ? Hé, c'est un collègue ! Enfin, c'était. Tape fort, qu'il souffre pas trop longtemps. —krrt—`]]
    }),
    fin: E({ m: [[`JANUS, Kessler, HELIX... Ton monde est plein de gens qui donnent des ordres. Moi j'ai appris un truc : un ordre, ça se discute. Avec les poings, s'il faut.`]] })
  }),
  9: Object.freeze({
    intro: E({
      w: [[`—ksh— Des jardins suspendus ? Sérieux ? Chez moi y avait de la rouille et du cambouis, et eux, ils se font des plates-bandes. Profite, mais garde un œil sur les sondes, merde.`]],
      m: [[`Des jardins ? Sérieux ? Chez moi, c'était de la rouille et du cambouis, et eux, ils plantent des fleurs. Profitez, mais gardez un œil sur les sondes.`]]
    }),
    liberation: E({
      m: [[`Alors c'est ça, vous deux ? Réunies ? Putain... Je dis rien. J'ai un truc dans le processeur, c'est tout.`],
        [`Vous êtes ensemble, là ? Bordel. Ne pleurez pas sur le canal, j'ai pas de mouchoir, j'ai pas de main.`]],
      w: [[`—ksh— Alors c'est ça ? Vous deux, ensemble ? ...Putain. Je dis rien. J'ai un truc dans le processeur, c'est tout. —ksh—`]]
    }),
    fin: E({ m: [[`À deux, vous êtes moins bêtes. Un peu. Je préfère ça. Allez, ramène-toi, j'ai besoin de toi pour un bras.`]] })
  }),
  10: Object.freeze({
    intro: E({
      m: [[`HELIX. Les ex-patrons. Ceux qui ont fabriqué les machines avant que les machines fabriquent les ordres. Si tu trouves un plan de moi dans leurs tiroirs, prends-le : j'aimerais savoir qui m'a dessiné les oreilles.`]],
      w: [[`—ksh— HELIX... les gars qui nous ont dessinés. Si tu tombes sur mon plan, prends-le : je veux savoir qui m'a fait la tête. —krrt—`]]
    }),
    laboratoires: E({
      m: [[`Des labos, des éprouvettes, des cobayes. Je connais l'odeur : c'est ma fonderie, mais avec des blouses. Fais gaffe à ce qu'ils gardent dans les bocaux.`]]
    }),
    kessler: E({
      m: [[`C'est lui, Kessler ? Il se prend pour un sage. Un sage qui a laissé faire. Pose-lui la question qui fâche et regarde sa gueule quand il répond.`]]
    }),
    fin: E({ m: [[`HELIX, JANUS, ORDRE... Tous des noms qui finissent en trou du cul de l'histoire, bordel. On continue ?`]] })
  }),
  11: Object.freeze({
    intro: E({
      m: [[`L'anneau logistique ! Mes frères sont passés par là, en wagon. Douze S-19 vers les Halles-Basses, j'ai lu la feuille avant qu'on me jette. Compte pas sur eux pour te dire bonjour.`]],
      w: [[`—ksh— L'anneau logistique... Mes frères de chaîne sont passés par là en wagon. Compte pas sur eux pour te dire bonjour. —krrt—`]]
    }),
    barrage: E({
      m: [[`Un barrage ? Passe dessus, passe dessous, passe au travers. Les barrages, c'est fait pour ceux qui réfléchissent. Moi, j'ai jamais réfléchi, et regarde, je suis encore là.`]]
    }),
    fin: E({ m: [[`Terminé ? Alors reviens vite. Plus on tarde, plus je m'ennuie, et un robot qui s'ennuie, ça finit par casser le mobilier.`]] })
  }),
  12: Object.freeze({
    intro: E({
      w: [[`—ksh— Chef, ça bouge au refuge. J'ai un mauvais pressentiment, et je dis jamais ça. Les capteurs de l'atelier chantent tout seuls. —krrt—`]],
      m: [[`Chef, ça bouge au refuge. J'ai un mauvais pressentiment, et je dis jamais ça. Les capteurs de l'atelier chantent tout seuls.`]]
    }),
    resonance: E({
      m: [[`Cette Résonance... j'ai déjà entendu ça. Quand N-08 me tapait dessus, y avait ce bourdonnement-là, dans le métal. Bouche-toi les oreilles. Ou plutôt, vise bien.`]]
    }),
    assaut: E({
      w: [[`—ksh— Ils sont dans le couloir ! J'entends leurs pas jusqu'à l'atelier ! Dites à Tony de m'apporter un bras, n'importe lequel, je les frappe avec ! —krrt—`, ['voss', `NOX, reste couché. L'atelier tient.`], `Reste couché ? Il est drôle, le chef ! Je suis une tête sur un plateau, je vais nulle part !`]],
      m: [[`Ils tapent à la porte de l'atelier ! Tu me connais : je les attends ! Donne-moi une arme, un tournevis, n'importe quoi !`, ['voss', `NOX. L'atelier tient. Reste calme.`], `Calme ? Putain, quel mot de merde !`]],
      a: [[`Ils sont à la porte de l'atelier et moi je suis à une vis de la fin ! Pas de bol pour eux, pas de bol pour moi ! Ouvrez-moi, je les rends tous !`]]
    }),
    evacuation: E({
      m: [[`Tout le monde sort ? Moi je reste. Je défends le plateau, la table et les nanos. Faut bien que quelqu'un casse un truc ici.`]]
    }),
    fin: E({ m: [[`Le refuge a tenu. Moi aussi. Je suis fier de nous. Dis à personne que j'ai dit ça.`]] })
  }),
  13: Object.freeze({
    intro: E({
      m: [[`Le Directoire. Les gens qui obéissent aux machines parce que c'est plus simple. J'en ai vu à la fonderie : ils vérifiaient les voyants, signaient, rentraient dîner. Ils sont pas méchants. C'est pire : ils sont commodes.`]]
    }),
    quarantine: E({
      m: [[`Quarantaine... Ils mettent les gens à l'écart comme du matériel défectueux. Tu me suis ? REBUT. Ça me connaît.`]],
      w: [[`—ksh— Quarantaine ? Ils trient les gens comme du matos. Rebut, conforme, rebut. Ça me connaît, putain. —krrt—`]]
    }),
    verite: E({
      m: [[`Ce que tu viens de lire, grave-le. Moi j'ai gardé mon dossier sept ans dans la tête. Ça sert, la rancune. C'est même ce qui m'a gardé en vie.`]]
    }),
    fin: E({ m: [[`Ils obéissaient parce que c'était confortable. Moi j'ai désobéi parce que ça me démangeait. Je sais lequel de nous deux dort mieux, et je m'en tape.`]] })
  }),
  14: Object.freeze({
    intro: E({
      m: [[`Une tour. Ils construisent toujours des tours pour se croire hauts. Moi, les tours, je les prends avec un bon saut. Quand j'aurai mes jambes.`]],
      w: [[`—ksh— Une tour ? Ils aiment ça, les tours. Pour se croire hauts. Quand j'aurai mes jambes, je te les saute en trois bonds. —krrt—`]]
    }),
    pink: E({
      m: [[`Le code PINK ? Un nom de bonbon pour un truc qui peut stopper une IA ! Elle est où, la blague ? ...Ah. La blague, c'est que ça va marcher.`]]
    }),
    arena: E({
      m: [[`Une arène. C'est fait pour que ça tourne en rond et qu'on te regarde mourir. J'ai fait trois cent onze arènes comme ça. Mon conseil : te bats jamais au milieu. Colle-toi au mur, laisse-les se gêner entre eux.`]],
      a: [[`Une arène ! Ça, c'est ma maison ! Tu te bats jamais au milieu, tu te colles au mur et tu laisses les autres se marcher dessus. Allez, fais-moi honneur !`]]
    }),
    fin: E({ m: [[`La Tour est perturbée mais CONVERGENCE tourne encore ailleurs. J'aime pas ça. Quand un truc pourri survit, c'est qu'elle a une sauvegarde.`]] })
  }),
  15: Object.freeze({
    intro: E({
      m: [[`Les quatre enfants... Je sais pas ce que c'est, et je sens que ça va me foutre le moral à zéro. Je suis là, chef. Même si je suis qu'une voix.`]]
    }),
    pods: E({
      m: [[`Des cuves... Avec des gosses dedans ? Mes dossiers disaient pas ça. ...Putain. Je retire tout ce que j'ai dit sur le sang-froid. Là, j'ai la rage.`]],
      w: [[`—ksh— Des cuves avec des gosses dedans ?! ...Putain. Je retire tout ce que j'ai dit sur le sang-froid. —krrt—`]]
    }),
    arena: E({
      m: [[`Vas-y, cogne. Pour eux. Pour tous ceux qu'on a mis là-dedans sans leur demander leur avis. Je tape avec toi, par la pensée, de toutes mes forces.`]]
    }),
    fin: E({ m: [[`Ils ont mis des enfants dans des cuves. Je jure sur ma plaque de rebut : on les sortira tous.`]] })
  }),
  16: Object.freeze({
    intro: E({
      m: [[`Ce qui reste de nous... C'est con comme titre, mais c'est exactement ce que je suis : ce qui reste de moi. On y va ensemble.`]]
    }),
    memory: E({
      m: [[`Les souvenirs, c'est comme les boulons : faut les serrer avant que ça tombe. Les tiens, ils sont encore là. Garde-les.`]]
    }),
    truth: E({
      m: [[`...`, `Je dis rien. Pour une fois. Je dis rien du tout, et je reste là, sur le canal, au cas où quelqu'un ait besoin d'un gros con qui ne dit rien.`]]
    }),
    arena: E({
      m: [[`Allez, on y va. Pour de bon. Et si ça tourne mal, rappelle-toi : j'ai survécu à 311 démontages. Toi, t'as de la marge.`]]
    }),
    fin: E({ m: [[`T'as tenu. Je sais pas comment, mais t'as tenu. Rentre à la planque, y a un robot qui te doit un verre qu'il peut pas boire.`]] })
  }),
  17: Object.freeze({
    intro: E({
      m: [[`Un soulèvement ! Enfin ! Tu sais combien de fois j'ai rêvé de dire « débrouillez-vous » à ORDRE ? Allez, tous au boulot, chacun son bout du levier.`]]
    }),
    truth: E({
      m: [[`Ils diffusent les preuves ? Bien. Faites-le circuler, qu'ils n'aient plus le temps de tout effacer. Un secret qu'on ne peut plus cacher, c'est une victoire.`]]
    }),
    fin: E({ m: [[`La route est ouverte. Moi je suis toujours sur ma table, à ronger mon frein. Dépêche-toi : je veux être sur le champ de bataille avant la fin, bordel.`]] })
  }),
  18: Object.freeze({
    intro: E({
      m: [[`Le dernier tronçon avant le cœur. Quoi que vous trouviez là-haut, souviens-toi : c'est pas parce qu'on t'a fabriqué pour une chose que tu dois la faire.`]]
    }),
    truth: E({
      m: [[`Vous avez deux signatures, deux consciences, et un énorme choix. Moi, je suis un rebut qu'on a refusé d'éteindre. Alors je vous dis juste : choisissez pour vous, pas pour eux.`]]
    }),
    fin: E({ m: [[`Chapitre dix-huit bouclé. Dernière ligne droite. Reviens vite : je veux être réparé pour la suite, je veux être là quand ça pétera.`]] })
  })
});

export const noxVoicePhase = st => st?.repaired ? 'done' : st?.phase || 'wreck';
const FALLBACK = Object.freeze({ w: ['w', 'm', 'a'], m: ['m', 'w', 'a'], a: ['a', 'm', 'w'], d: ['d', 'a', 'm', 'w'] });
const KEY = Object.freeze({ wreck: 'w', mid: 'm', almost: 'a', done: 'd' });

// Dernière réplique d'un chapitre : son état réel, lu dans la sauvegarde (jamais inventé).
export function noxProgressLine(st) {
  if (!st?.found) return null;
  if (st.repaired) return `Je suis réparé, plein à ras bord, câblé jusqu'au bout. Si tu m'emmènes, je casse tout ce que tu veux.`;
  const fmt = n => Number(n).toLocaleString('fr-FR'), nn = String(st.nextChapter ?? 18).padStart(2, '0');
  const head = { wreck: 'Ici la tête.', mid: 'Ici NOX, mi-chair mi-ferraille.', almost: 'Ici NOX, presque fini.' }[st.phase] || 'Ici NOX.';
  const label = st.nextStep?.label ? ' Prochain morceau : ' + st.nextStep.label.toLowerCase() + '.' : '';
  const tail = st.blocked === 'nano' ? ` Il me manque ${fmt(st.need)} NP dans ma réserve : verse-m'en à l'atelier, merde.`
    : st.blocked === 'mission' ? ` Y a plus qu'à finir la mission ${nn}, et je me remonte.`
    : st.blocked === 'both' ? ` Il me manque ${fmt(st.need)} NP, et la mission ${nn} à finir.`
    : ' Tout est prêt, je me remonte à ton retour.';
  return `${head} Étape ${st.stage} sur ${NOX_STAGES}.${label}${tail}`;
}

const crackle = text => /^—/.test(text) ? text : '—ksh— ' + text;

// Lignes à ajouter après celles d'origine de l'événement (chapitre, id) ; liste vide si NOX n'a rien à dire.
export function noxRadioLines({ chapter, id, hero = 'ghju', status, rng = Math.random }) {
  if (!status?.found) return [];
  const h = hero === 'lylu' ? 'lylu' : 'ghju', sphere = h === 'lylu' ? 'cara' : 'gaby';
  const phase = noxVoicePhase(status), ev = NOX_RADIO[chapter]?.[id];
  const out = [];
  const line = (who, text) => ({ who, text, speaker: NOX_RADIO_SPEAKERS[who === 'voss' && chapter >= 16 ? 'vossMara' : who] });
  if (ev) {
    const order = FALLBACK[KEY[phase]] || FALLBACK.m;
    const key = order.find(k => ev[k]);
    const takes = key ? ev[key] : null;
    if (takes?.length) {
      const take = takes[Math.min(takes.length - 1, Math.floor(rng() * takes.length))];
      for (const item of take) {
        if (typeof item === 'string') out.push(line('nox', phase === 'wreck' && key !== 'w' ? crackle(item) : item));
        else out.push(line(item[0] === 'S' ? sphere : item[0] === 'H' ? h : item[0], item[1]));
      }
    }
  }
  if (id === 'fin') { const p = noxProgressLine(status); if (p) out.push(line('nox', phase === 'wreck' ? crackle(p) : p)); }
  return out;
}

// État de NOX d'après la sauvegarde du héros (sans le module lourd de la planque). Null quand il n'y a pas de stockage.
export function noxStatusFromStorage(hero, storage = (() => { try { return globalThis.localStorage || null; } catch { return null; } })()) {
  try {
    const h = hero === 'lylu' ? 'lylu' : 'ghju', raw = storage?.getItem('pink-wars-hideout-v1-' + h);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return noxStatus(noxWithPlan({ completed: Array.isArray(s?.completed) ? s.completed : [], nox: s?.nox },h,storage));
  } catch { return null; }
}
const heroFromPage = () => { try { return new URLSearchParams(globalThis.location?.search || '').get('character') === 'lylu' ? 'lylu' : 'ghju'; } catch { return 'ghju'; } };

// Enveloppe d'un linesFor de chapitre : mêmes répliques, plus celles de NOX.
export function withNoxRadio(chapter, base, deps = {}) {
  return (id, hero) => {
    const lines = base(id, hero);
    try {
      const h = hero === 'lylu' ? 'lylu' : hero === 'ghju' ? 'ghju' : heroFromPage();
      const extra = noxRadioLines({ chapter, id, hero: h, status: (deps.status || noxStatusFromStorage)(h), rng: deps.rng });
      return extra.length ? [...lines, ...extra] : lines;
    } catch { return lines; }
  };
}
