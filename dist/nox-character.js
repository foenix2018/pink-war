// NOX-1 : le caractère. Une tête brûlée, façon Ted dans le film : grande gueule, vulgaire, sans filtre, sale gosse attachant, loyal
// jusqu'au bout, qui fait toujours passer l'action avant la prudence et la blague avant le sens du moment. Retrouvé en pièces dans
// les débris de la fonderie, il parle déjà, il hurle pour qu'on le remonte, et il déteste rester allongé sur une table.
// Langage : familier et grossier (« putain », « bordel », « merde », « con », « va chier »), jamais d'insulte visant un groupe ni de
// propos sexuels ou haineux. Les répliques sont écrites à la main ; rien n'est généré.
//
// Quatre phases selon l'avancement de sa réparation (voir nox-repair.js) :
//   wreck  : étapes 0 à 3, des morceaux sur une table (surtout une tête qui l'ouvre trop)
//   mid    : étapes 4 à 8, il a un corps, des jambes, des bras
//   almost : étapes 9 à 11, presque fini, il trépigne
//   done   : étape 12, réparé
export const NOX_PERSONA = Object.freeze({
  id: 'nox', name: 'NOX-1', archetype: 'tête brûlée',
  traits: Object.freeze(['grande gueule', 'impulsif', 'loyal', 'adore la baston', 'zéro patience', 'humour de caserne']),
  likes: Object.freeze(['les gros calibres', 'sauter de trop haut', 'qu\'on lui dise non pour faire le contraire']),
  hates: Object.freeze(['rester immobile', 'les tables d\'opération', 'les notices', 'attendre']),
  creed: 'On m\'a pas construit pour regarder le plafond.'
});
export const NOX_PHASES = Object.freeze(['wreck', 'mid', 'almost', 'done']);

const L = (id, text) => Object.freeze({ id, text });
const P = (id, wreck, mid, almost, done) => Object.freeze({
  wreck: Object.freeze(wreck.map((t, i) => L(id + 'w' + i, t))), mid: Object.freeze(mid.map((t, i) => L(id + 'm' + i, t))),
  almost: Object.freeze(almost.map((t, i) => L(id + 'a' + i, t))), done: Object.freeze(done.map((t, i) => L(id + 'd' + i, t)))
});

// Ce qu'il dit quand on s'approche de sa table.
export const NOX_GREETINGS = P('g',
  ['Putain, enfin quelqu\'un ! Je suis une tête. UNE TÊTE, sur une table ! Trouve-moi un corps, merde !',
   'Ah, la visite. Regarde ce qu\'ils ont fait de moi : des morceaux. Je suis un puzzle de merde avec une grande gueule.',
   'Hé ! Ouais, toi. Si t\'as des nanos, balance-les dans le tuyau. J\'ai pas l\'intention de rester en vrac jusqu\'à Noël.'],
  ['Tiens, regarde : j\'ai un torse ! Et des jambes ! Y manque encore deux ou trois trucs, mais ça sent la baston d\'ici.',
   'Ça avance, bordel. Je sens mes jambes qui me démangent. Un jour, je te le jure, je me lève et je tape dans tout.',
   'Eh, chef ! Une jambe de plus et je te fais un croche-pied pour dire bonjour.'],
  ['Presque ! Je sens tout ! Même les trucs que je devrais pas sentir, genre le courant d\'air dans le coude !',
   'Il me reste trois conneries à visser et je suis dehors. Dépêche-toi, ou je me dévisse tout seul.',
   'Je suis à deux doigts de me lever. Fais pas chier, ajoute les nanos, que je me barre d\'ici.'],
  ['ENFIN ! Regarde-moi ça : complet, bordel ! Tu m\'as pas oublié une vis, au moins ? Non ? Alors on y va, on casse tout !',
   'Tu vois ? Je te l\'avais dit que j\'étais indestructible. Bon, un peu détruit pendant quelques semaines, mais le principe est là.',
   'Réparé, branché, chargé. Montre-moi qui doit manger.']);

// Trois façons de lui parler ; chacune pioche dans sa propre liste, par phase.
export const NOX_TOPICS = Object.freeze([
  Object.freeze({
    id: 'how', label: 'Ça va, NOX ?', sub: 'Prendre de ses nouvelles',
    replies: P('h',
      ['Si ça va ? Je suis une tête qui parle sur un plateau. J\'ai le menton qui traîne dans la rouille. Génial, merci de demander.',
       'Je me sens incomplet. Genre un burger sans steak. Du pain, de la salade, et la grosse déception qui va avec.',
       'Ça irait mieux si on arrêtait de me débrancher en pleine phrase, bordel de merde !'],
      ['Ça va ! J\'ai un corps, putain, c\'est dingue ce que ça change. Reste les bras à finir, mais je tiens la forme.',
       'Je suis en pleine forme. Enfin, la moitié de moi. L\'autre moitié est sur le plateau, à côté. Charmant.',
       'Mieux. Les nanos, c\'est comme la bière : au début ça pique, après on en veut encore.'],
      ['Je vais bien. Je vais même TROP bien, je tiens plus en place. Si je pouvais me lever, je ferais déjà le tour du bloc.',
       'Ça va, ça va ! Mais lâche-moi les baskets, j\'ai le noyau qui ronronne et ça me donne envie de défoncer un mur.',
       'Plus que quelques réglages et je suis vivant à cent pour cent. Un peu plus de patience, merde, je suis presque con !'],
      ['Ça va fort. Tout marche. Même mes blagues, ce qui est un miracle de la technique.',
       'Je suis réparé, j\'ai les nanos qui chantent et j\'ai envie de sauter de très haut. Ça va bien, merci.',
       'Au top. Tu veux que je te le prouve ? Mets-moi devant un truc à casser.']) }),
  Object.freeze({
    id: 'plan', label: 'Qu\'est-ce que tu comptes faire ?', sub: 'Quand tu seras fini',
    replies: P('p',
      ['Sortir, taper dans tout ce qui bouge, et recommencer. Mais d\'abord, qu\'on me trouve des jambes, merde.',
       'Sauter de très haut. Sans raison. Juste pour entendre le bruit à l\'arrivée. Ça fait un bruit de pur bonheur, tu verras.',
       'Retrouver ceux qui m\'ont foutu en pièces dans cette fonderie et leur montrer ce qu\'un robot de comptoir peut faire à un mur.'],
      ['Entrer par la grande porte. Le plan, c\'est qu\'il y a pas de plan. Tout le monde adore mes plans de merde.',
       'Te couvrir quand ça tournera mal. Et ça va tourner mal, putain. Ça tourne toujours mal avec moi, c\'est ma marque de fabrique.',
       'Une grosse arme, un gros bordel, et personne pour me dire « fais attention ». Voilà. Je suis pas compliqué.'],
      ['Avec ces bras-là, je démonte une porte blindée à mains nues. Je dis ça, je dis rien. Juste, laisse-moi essayer.',
       'Ce que je compte faire ? Tout. D\'un seul coup. Dans le désordre. Avec beaucoup de bruit.',
       'Je veux foncer dans le tas, pas réfléchir. Réfléchir, c\'est pour ceux qui ont des problèmes de moteur.'],
      ['Je suis sur tes talons, chef. Où que tu ailles, je passe devant et je frappe le premier. C\'est le deal.',
       'Faire le plus de dégâts possible en un minimum de temps. Et ensuite, sauter de très haut. Parce que.',
       'Te suivre, te couvrir, et gueuler dans ton oreille quand t\'écoutes pas. Le contrat habituel.']) }),
  Object.freeze({
    id: 'calm', label: 'Reste tranquille.', sub: 'Essayer de le calmer',
    replies: P('c',
      ['Tranquille ? Moi ? T\'as déjà dit à un chien de rester sage devant un steak ? Eh ben voilà. Et en plus je suis une tête.',
       'Si tu me redis de rester tranquille, je te jure que dès que j\'aurai des jambes, c\'est la dernière fois que tu l\'ouvres.',
       'Je suis ligoté sur une table, j\'ai plus de corps, et toi tu me dis de me calmer. Elle est bonne, celle-là. Va chier.'],
      ['D\'accord, d\'accord. Je me calme. ...C\'est bon, j\'ai tenu quatre secondes. Record battu, putain de merde.',
       'Je suis calme ! JE SUIS CALME ! Ça se voit pas ? C\'est juste que j\'ai la voix qui porte, bordel.',
       'Dis-moi de me calmer encore une fois et je te montre ce que c\'est, un robot qui a PAS envie d\'être calme.'],
      ['Me calmer ? Je suis à un boulon de ma liberté. Tu ferais pas mieux, à ma place, alors ferme-la.',
       'Je reste tranquille. Parole. Le jour où j\'aurai plus de jambes, je veux dire. Aujourd\'hui, je trépigne.',
       'Calme, d\'accord. Dis-moi seulement quand je peux taper, et je ferai tout ce que tu veux. Après.'],
      ['Tranquille ? Je suis réparé, bordel ! Y a plus personne pour me dire de rester tranquille. Va falloir t\'y faire.',
       'Ouais, ouais. Je me calmerai quand j\'aurai explosé quelque chose. Demande-moi encore après.',
       'Je suis calme. Calme comme un volcan. Regarde pas trop près, ça sent le soufre.']) })
]);

// Quand on verse des nanos dans sa réserve (par phase) et quand on n'en a pas.
export const NOX_THANKS = P('t',
  ['Ah, ça, c\'est bon ! Ça pique, ça brûle, j\'adore. Continue, merde, j\'ai des bouts à rattraper.',
   'Putain, des nanos ! Je sens déjà mes circuits qui frétillent. Remets-en, j\'ai plein de vide à combler.',
   'Merci. Dis à personne que j\'ai dit merci. Ma réputation s\'en remettrait pas.'],
  ['Hé, c\'est du bon matériel ! Ça va me recoller tout ça en moins de deux. Continue comme ça.',
   'Ouais, ouais ! Ça circule jusque dans mes jambes ! T\'es pas si con que t\'en as l\'air.',
   'Encore ! Je te jure que je finis par te l\'offrir, ma gratitude. Faut juste que je la retrouve dans mes soudures.'],
  ['Allez, encore un coup de pouce et je me lève ! J\'ai déjà la moitié du corps en ordre de marche, putain.',
   'Voilà ! Ça fait du bien par où ça passe ! Je suis à deux vis de la perfection.',
   'Merci, chef. Sérieusement. Après ça, je te suis jusqu\'en enfer et je te paie un coup là-bas.'],
  ['Pas besoin, je suis plein à ras bord, mais merci quand même. Garde-les pour moi, qu\'on se refasse une santé en cas de pépin.',
   'Réserve pleine ! Je pourrais courir un marathon. Ou démolir un immeuble. Au choix, ça me va.',
   'Ça suffit ! Garde le reste, t\'en auras besoin pour tes conneries. Moi, je suis prêt.']);
export const NOX_BROKE = Object.freeze([
  L('b1', 'T\'as rien ? Pas une nano ? Bordel, je suis branché sur la réserve, pas sur le vide ! Va ramasser, quoi !'),
  L('b2', 'Pas de nano, pas de réparation. C\'est pas compliqué. Fais-moi plaisir et va casser quelque chose pour en récupérer.'),
  L('b3', 'Tu me laisses en rade pour un poil de nano ? Je note, hein. Je note TOUT.')
]);
export const NOX_WAITING = Object.freeze([
  L('w1', 'La réserve est bonne, mais ils disent qu\'il faut finir la prochaine mission avant de me remonter. Fais ça vite, merde.'),
  L('w2', 'Les nanos sont là. Y a plus qu\'à attendre que tu reviennes de mission. Va te battre, rapporte-moi un bout de moi.'),
  L('w3', 'Tout est prêt de mon côté. Termine ta mission, putain, que je sorte de là !')
]);

// Quand on le laisse tranquille : il râle tout seul.
export const NOX_GRUMBLES = P('m',
  ['Bordel de merde, ils ont mis combien de temps à me démonter comme ça ? Je veux mes bras !',
   'Hé ! Y a quelqu\'un ? Ça pue le fer chaud et l\'incompétence, ici. Je dis ça, je dis rien.'],
  ['Un bras. Un putain de bras. C\'est pas la mer à boire, merde !',
   'Je vais finir par me détacher tout seul, et là ça va chier pour tout le monde, c\'est juré.'],
  ['Allez, un dernier boulon. Un tout petit. Même un con y arriverait !',
   'Je sens mes doigts qui bougent. Fais pas semblant de pas voir, bordel !'],
  ['Prêt. Toujours prêt. Je t\'attends devant la porte. Magne-toi, bordel.',
   'Si on bouge pas bientôt, je vais ronger le mur.']);

export function createNoxTalk(seed = 1, { onSay = null } = {}) {
  let s = seed >>> 0 || 1;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const bag = new Map();
  const draw = (id, list) => {
    let rest = bag.get(id);
    if (!rest || !rest.length) { rest = list.slice(); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; } bag.set(id, rest); }
    return rest.pop();
  };
  const ph = p => NOX_PHASES.includes(p) ? p : 'wreck';
  const say = line => { try { onSay?.(line); } catch { /* voix indisponible */ } return line; };
  let current = draw('greet:wreck', NOX_GREETINGS.wreck), turns = 0;
  return {
    get current() { return current; },
    get turns() { return turns; },
    topics: NOX_TOPICS,
    greet(phase = 'wreck') { phase = ph(phase); current = draw('greet:' + phase, NOX_GREETINGS[phase]); turns = 0; return say(current); },
    ask(topicId, phase = 'wreck') { phase = ph(phase); const t = NOX_TOPICS.find(x => x.id === topicId); if (!t) return current; current = draw(t.id + ':' + phase, t.replies[phase]); turns++; return say(current); },
    thanks(phase = 'wreck') { phase = ph(phase); current = draw('thanks:' + phase, NOX_THANKS[phase]); turns++; return say(current); },
    broke() { current = draw('broke', NOX_BROKE); turns++; return say(current); },
    waiting() { current = draw('waiting', NOX_WAITING); turns++; return say(current); },
    grumble(phase = 'wreck') { phase = ph(phase); current = draw('grumble:' + phase, NOX_GRUMBLES[phase]); return say(current); }
  };
}
