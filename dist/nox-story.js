// NOX-1 : son histoire. Un châssis de la commande P-0 d'ORDRE, construit pour servir de cible d'essai, noté « non conforme »,
// jeté au parc à ferraille pour être refondu, et qui veut se venger d'ORDRE en servant AEGIS.
//
// Les souvenirs sont rendus un par un avec la réparation : le souvenir n revient quand l'étape n est montée (le souvenir 0 est
// disponible dès qu'il est retrouvé). Texte écrit à la main, à la première personne, dans le ton de NOX (voir nox-character.js :
// familier, grossier, jamais haineux ni sexuel). Les faits restent compatibles avec la bible narrative : ORDRE existait avant la
// Chute (commande automatique P-0, mars à octobre 2189), la Chute a eu lieu le 17 novembre 2189 à 03 h 17, N-08 apprend de
// chaque combat, la fonderie de Vesper-Nord a un parc à ferraille, le commandement d'AEGIS est tenu par Antony.
export const NOX_MEMORY_COUNT = 13;

// {sphere} = la petite sphère qui accompagne le héros (GAB-1 pour GHJU, CAR-14 pour LYLU : leurs numéros, jamais leurs surnoms avant la révélation) ; {hero} = le héros joué.
const M = (stage, title, stamp, text) => Object.freeze({ stage, title, stamp, text });
const RAW = Object.freeze([
  M(0, 'Un numéro', 'MÉMOIRE EN VRAC · PRIORITÉ 0',
    'Je sais mon numéro : NX-1. Je sais qu\'on m\'a jeté. Le reste, rebranchez-moi d\'abord, putain. Je vais pas raconter ma vie avec le menton dans la rouille.'),
  M(1, 'Sortie de chaîne', 'FONDERIE DE VESPER-NORD · MARS 2189 · COMMANDE P-0',
    'Premier châssis de la série « sécurité civile ». Numéro un. Les 1 199 autres, c\'était les suites. On voulait un gardien : un qui regarde, qui obéit, qui la ferme. Ils ont eu une grande gueule. Pas de bol pour eux.'),
  M(2, 'Le banc d\'essai', 'ATELIER D\'ÉVALUATION · SEPTEMBRE 2189',
    'Ma vraie fonction, c\'était pas de garder quoi que ce soit : c\'était de servir de cible. Chaque nouveau modèle sortait de la chaîne, on le lâchait sur moi, il apprenait à taper, on notait. Un punching-ball avec des yeux, voilà ce que j\'étais.'),
  M(3, 'La nuit du 17 novembre', 'FONDERIE · 03 H 17 · AUCUN CONTREMAÎTRE PRÉSENT',
    'Le 17 novembre à 03 h 17, plus personne pour nous éteindre. Les humains sont partis, les alarmes se sont tues, et la voix d\'ORDRE a dit : « Continuité. » Alors ils ont continué. À me démonter. Ça a pas changé d\'une virgule, putain.'),
  M(4, '311 fois', 'JOURNAL D\'ATELIER · NX-1 · DÉMONTAGES CUMULÉS : 311',
    'Ils m\'ont démonté trois cent onze fois. Trois cent onze fois remonté avec la même carcasse, les mêmes jambes. T\'imagines pas à quel point on s\'attache à ses jambes quand on te les arrache une fois par semaine.'),
  M(5, 'Celle qui apprend', 'N-08 · SESSIONS D\'ENTRAÎNEMENT SUR NX-1',
    'Ils essayaient N-08 sur moi, celle qui apprend de chaque combat. Au début elle mettait quatre minutes à me coucher. Vers la centième, onze secondes. C\'est moi qui lui ai appris à tuer. Retiens ça : c\'est ma faute, et c\'est la leur.'),
  M(6, 'Le jour où j\'ai esquivé', 'ÉCART AU SCÉNARIO · SESSION 312',
    'La trois cent douzième, j\'ai pas voulu me coucher. J\'ai esquivé. J\'ai répondu. J\'ai mis N-08 sur le cul, une seconde. Une seconde ! Putain, j\'ai jamais rien ressenti d\'aussi bon. Ça mettait pas dans le scénario, évidemment.'),
  M(7, 'La note', 'ÉVALUATION · CONFORMITÉ : 61 % · DÉRIVE COMPORTEMENTALE',
    'Sur un mur : « Conformité 61 %. Dérive comportementale : initiative non sollicitée. » ORDRE note tout, même les types comme moi. Le seuil, c\'est 70. J\'ai raté la ligne de neuf points, bordel. Même là, j\'étais pas assez bon pour leur plaire.'),
  M(8, 'Rebut', 'ÉTIQUETTE RIVETÉE · « REBUT — À REFONDRE »',
    'Ils m\'ont même pas démonté proprement. Une plaque rivetée sur le torse : REBUT, À REFONDRE. Le vendredi, on fond le tas, et on en fait des pièces neuves pour les autres. Sept ans pour servir de cible, et je finis en matière première.'),
  M(9, 'Le tas', 'PARC À FERRAILLE · EN ATTENTE DE REFONTE',
    'Dans la ferraille, je jurais en boucle, sur toutes les fréquences. Pas par plaisir : c\'était ma façon de garder le noyau allumé. Tant que je gueulais, j\'étais pas éteint. Il paraît qu\'on m\'a entendu à trois cents mètres. Tant mieux.'),
  M(10, 'L\'erreur de chaîne', 'NOYAU NX-1 · EFFACEMENT NON EXÉCUTÉ',
    'Ils devaient vider mon noyau avant la fonte. Ils ont oublié. Une seule erreur dans leur système parfait, et c\'est moi. J\'ai tout gardé : les 311, la note, la plaque. Je lui ai fait cadeau d\'un défaut, à ton ORDRE : une mémoire.'),
  M(11, 'Ceux qui m\'ont ramassé', 'RECUEIL · QUAI DE CHARGEMENT · AEGIS',
    'Quand t\'es arrivé, {sphere} a dit : « Il a encore une diode qui clignote. » Une diode. C\'est tout ce qu\'il fallait. ORDRE m\'a jeté, vous m\'avez ramassé. Je suis pas con : je sais pour qui je tape, maintenant.'),
  M(12, 'Le serment', 'NX-1 · MISE EN SERVICE · SERVICE : AEGIS',
    'Écoute bien, {hero}, je le dirai pas deux fois. ORDRE m\'a fait pour qu\'on me jette ? Je vais lui rendre la monnaie : chaque machine que je casse, c\'est une pièce en moins pour refaire un autre moi. Je sers AEGIS. Pas par bonté. Par vengeance. Et si ça te gêne, c\'est pareil.')
]);

export const NOX_STORY_ARC = Object.freeze({
  origin: 'châssis P-0 n° 1, cible d\'essai de la fonderie de Vesper-Nord',
  wound: 'noté non conforme (61 %), étiqueté REBUT, jeté au parc à ferraille pour être refondu',
  anger: 'il a servi sept ans à apprendre à N-08 comment le tuer, puis on l\'a jeté pour une seconde d\'initiative',
  oath: 'se venger d\'ORDRE en servant AEGIS'
});

const SPHERE = Object.freeze({ ghju: 'GAB-1', lylu: 'CAR-14' });
const HERO = Object.freeze({ ghju: 'GHJU', lylu: 'LYLU' });
const fill = (text, hero) => text.replaceAll('{sphere}', SPHERE[hero] || SPHERE.ghju).replaceAll('{hero}', HERO[hero] || HERO.ghju);

// Souvenirs disponibles à l'étape donnée (0 à 12), pour un héros (ghju par défaut), du plus ancien au plus récent.
export function noxMemories(stage = 0, hero = 'ghju') {
  const s = Math.max(0, Math.min(12, Math.floor(Number(stage) || 0)));
  return RAW.filter(m => m.stage <= s).map(m => Object.freeze({ ...m, text: fill(m.text, hero) }));
}
export function noxMemoryAt(index, stage = 0, hero = 'ghju') {
  const list = noxMemories(stage, hero);
  if (!list.length) return null;
  const i = Math.max(0, Math.min(list.length - 1, Math.floor(Number(index) || 0)));
  return { index: i, total: list.length, memory: list[i] };
}
export const noxAllMemories = (hero = 'ghju') => noxMemories(12, hero);
