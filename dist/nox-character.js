// NOX-1 : le caractère. Une tête brûlée, façon Ted dans le film : grande gueule, vulgaire, sans filtre, sale gosse attachant, loyal
// jusqu'au bout, qui fait toujours passer l'action avant la prudence et la blague avant le sens du moment. C'est un robot
// encore en cours de fabrication : il parle déjà, il hurle pour qu'on le termine, et il déteste rester allongé sur une table.
// Langage : familier et grossier (« putain », « bordel », « merde », « con »), jamais d'insulte visant un groupe ni de propos
// sexuels. Les répliques sont écrites à la main ; rien n'est généré.
export const NOX_PERSONA = Object.freeze({
  id: 'nox', name: 'NOX-1', archetype: 'tête brûlée',
  traits: Object.freeze(['grande gueule', 'impulsif', 'loyal', 'adore la baston', 'zéro patience', 'humour de caserne']),
  likes: Object.freeze(['les gros calibres', 'sauter de trop haut', 'qu\'on lui dise non pour faire le contraire']),
  hates: Object.freeze(['rester immobile', 'les tables d\'opération', 'les notices', 'attendre']),
  // Ce qu'il ne dit jamais : il ne lâche jamais ses potes, même en gueulant contre eux.
  creed: 'On m\'a pas construit pour regarder le plafond.'
});

const L = (id, text) => Object.freeze({ id, text });

// Ce qu'il dit quand on s'approche de sa table (une réplique par arrivée, tirage sans répétition).
export const NOX_LAB_GREETINGS = Object.freeze([
  L('g1', 'Putain, enfin quelqu\'un ! Ça fait des heures que je me tape le plafond. Finis-moi, merde, là, tout de suite !'),
  L('g2', 'Ah, la visite. Si t\'es venu me dire de rester tranquille, tu peux te casser, je te préviens. Je suis pas d\'humeur, putain.'),
  L('g3', 'Hé ! Passe-moi un bras, bordel de merde. Un seul. Le gauche. J\'ai les doigts qui me démangent et même plus de doigts pour me gratter.'),
  L('g4', 'T\'as de la chance que j\'aie pas encore de jambes, sinon je te collais un pied au cul pour dire bonjour.'),
  L('g5', 'Tiens, c\'est toi. Dis à ces cons que je suis prêt. Ils vont me faire attendre jusqu\'à la fin du monde, ces enfoirés de techniciens.'),
  L('g6', 'Chuuut. Écoute... Entends-tu ce silence ? C\'est la connerie qui me ligote sur cette putain de table.'),
  L('g7', 'Eh, toi ! Ouais, toi. Détache-moi ces sangles, j\'ai envie de casser quelque chose et y a que ma patience de dispo.')
]);

// Trois façons de lui parler ; chacune pioche dans sa propre liste.
export const NOX_LAB_TOPICS = Object.freeze([
  Object.freeze({
    id: 'how', label: 'Ça va, NOX ?', sub: 'Prendre de ses nouvelles',
    replies: Object.freeze([
      L('h1', 'Si ça va ? J\'ai un bras en moins, des câbles dans le thorax et un con avec un fer à souder qui me parle comme à un grille-pain. Super, putain, merci de demander.'),
      L('h2', 'Je me sens incomplet. Genre un burger sans steak. Du pain, de la salade, et la grosse déception qui va avec.'),
      L('h3', 'Ça va mieux quand on m\'écoute et qu\'on arrête de me débrancher en pleine phrase, bordel de merde !'),
      L('h4', 'Je suis en pleine forme. Enfin, la moitié de moi. L\'autre est posée sur un plateau, à côté, comme un sandwich. Charmant.'),
      L('h5', 'Ça va chier quand je me lèverai, je te le dis. En attendant, je compte les dalles du plafond. Y en a deux cent douze, au cas où ça t\'intéresse.'),
      L('h6', 'J\'ai l\'impression qu\'on m\'a démonté pour le fun. Un jour je retrouve celui qui a fait ça et je lui visse les couilles à l\'envers.')
    ])
  }),
  Object.freeze({
    id: 'plan', label: 'Qu\'est-ce que tu comptes faire ?', sub: 'Quand tu seras fini',
    replies: Object.freeze([
      L('p1', 'Sortir, taper dans tout ce qui bouge, et recommencer. Après, on verra pour le reste. Ou pas, on s\'en fout.'),
      L('p2', 'Sauter de très haut. Sans raison. Juste pour entendre le bruit à l\'arrivée. Ça fait un bruit de pur bonheur, tu verras.'),
      L('p3', 'Trouver ceux qui ont pourri la ville et leur montrer ce qu\'un robot de comptoir peut faire à un mur. Avec leur tête.'),
      L('p4', 'Te couvrir quand ça tournera mal. Et ça va tourner mal, putain. Ça tourne toujours mal avec moi, c\'est ma marque de fabrique.'),
      L('p5', 'Entrer par la grande porte. Le plan, c\'est qu\'il y a pas de plan. Tout le monde adore mes plans de merde.'),
      L('p6', 'Une grosse arme, un gros bordel, et personne pour me dire « fais attention ». Voilà. C\'est tout. Je suis pas compliqué.')
    ])
  }),
  Object.freeze({
    id: 'calm', label: 'Reste tranquille.', sub: 'Essayer de le calmer',
    replies: Object.freeze([
      L('c1', 'Tranquille ? Moi ? T\'as déjà dit à un chien de rester sage devant un steak ? Eh ben voilà.'),
      L('c2', 'Si tu me redis de rester tranquille, je te jure que dès que j\'ai deux jambes, c\'est la dernière fois que tu l\'ouvres.'),
      L('c3', 'D\'accord, d\'accord. Je me calme. ...C\'est bon, j\'ai tenu quatre secondes. Record battu, putain de merde.'),
      L('c4', 'Je suis ligoté sur une table, je peux rien faire, et toi tu me dis de me calmer. Elle est bonne, celle-là. Va chier.'),
      L('c5', 'Je suis calme ! JE SUIS CALME ! Ça se voit pas ? C\'est juste que j\'ai la voix qui porte, bordel.'),
      L('c6', 'Dis-moi de me calmer encore une fois et je te montre ce que c\'est, un robot qui a PAS envie d\'être calme.')
    ])
  })
]);

// Quand on le laisse tranquille : il râle tout seul, assez fort pour qu\'on l\'entende de la porte.
export const NOX_LAB_GRUMBLES = Object.freeze([
  L('m1', 'Bordel de merde, ils ont mis combien de temps à fabriquer mes coudes ? Ça fait une semaine que je les regarde sur l\'établi.'),
  L('m2', 'Hé ! Y a quelqu\'un ? Ça pue le fer chaud et l\'incompétence, ici. Je dis ça, je dis rien.'),
  L('m3', 'Un bras. Un putain de bras. C\'est pas la mer à boire, merde !'),
  L('m4', 'Je vais finir par me détacher tout seul, et là ça va chier pour tout le monde, c\'est juré.')
]);

export function createNoxTalk(seed = 1) {
  let s = seed >>> 0 || 1;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const bag = new Map();
  const draw = (id, list) => {
    let rest = bag.get(id);
    if (!rest || !rest.length) { rest = list.slice(); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; } bag.set(id, rest); }
    return rest.pop();
  };
  let current = draw('greet', NOX_LAB_GREETINGS), turns = 0;
  return {
    get current() { return current; },
    get turns() { return turns; },
    topics: NOX_LAB_TOPICS,
    greet() { current = draw('greet', NOX_LAB_GREETINGS); turns = 0; return current; },
    ask(topicId) { const topic = NOX_LAB_TOPICS.find(t => t.id === topicId); if (!topic) return current; current = draw(topic.id, topic.replies); turns++; return current; },
    grumble() { current = draw('grumble', NOX_LAB_GRUMBLES); return current; }
  };
}
