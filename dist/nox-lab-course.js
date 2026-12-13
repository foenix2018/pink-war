// Laboratoire NOX-1 : le monde d'essai où il réapprend tout. Module pur (aucune dépendance au rendu) : le parcours, les
// mouvements verrouillés / rendus, les épreuves et la sauvegarde. NoxLabGame (nox-lab-game.js) l'applique à la simulation,
// nox-lab-art.js dessine la salle d'après les mêmes cotes.
//
// Repère du jeu : on avance vers les z décroissants, x = 0 au milieu de la salle. Les hauteurs des plateformes viennent de
// sauts mesurés dans la vraie simulation (saut x 1,08 de NOX : sommet 1,64 m, double saut 3,0 m, triple saut 4,3 m) :
// LAB_JUMPS en garde les valeurs, un test les revérifie.
export const LAB_JUMPS = Object.freeze({ single: 1.64, double: 2.99, triple: 4.26 });

export const LAB_HALL = Object.freeze({ x0: -9, x1: 9, zStart: 28, zEnd: -126, ceiling: 10 });
export const LAB_START = Object.freeze({ x: 0, z: 24, yaw: 0 });

// Chaque épreuve = un mouvement rendu à NOX. `grant` = le mouvement que la leçon met à disposition dans sa zone ;
// il devient définitif (`learned`) quand l'épreuve est réussie.
export const LAB_EXAMS = Object.freeze([
  Object.freeze({ id: 'walk', n: 1, title: 'MARCHE', learns: 'walk', goal: 'Rejoindre l’anneau vert.', hint: 'Avancer : ZQSD, flèches ou stick gauche.',
    ring: Object.freeze({ x: 0, z: 8, r: 1.5 }), zone: Object.freeze({ z0: 28, z1: 4 }) }),
  Object.freeze({ id: 'sprint', n: 2, title: 'COURSE', learns: 'sprint', goal: 'Franchir la ligne, puis atteindre l’anneau en 6 secondes.', hint: 'Courir : maintenir Maj (ou pousser le stick à fond).',
    start: Object.freeze({ z: 4 }), ring: Object.freeze({ x: 0, z: -16, r: 1.5 }), limit: 6, zone: Object.freeze({ z0: 4, z1: -18 }) }),
  Object.freeze({ id: 'jump', n: 3, title: 'SAUT', learns: 'jump', goal: 'Monter sur la plateforme de 1,2 m.', hint: 'Sauter : Espace ou bouton SAUT.',
    platform: Object.freeze({ x: 0, z: -26, hx: 3.2, hz: 2.2, top: 1.2 }), ring: Object.freeze({ x: 0, z: -26, r: 1.8, y: 1.2 }), zone: Object.freeze({ z0: -18, z1: -29 }) }),
  Object.freeze({ id: 'double', n: 4, title: 'DOUBLE SAUT', learns: 'double', goal: 'Monter sur la plateforme de 2,3 m.', hint: 'Sauter, puis sauter de nouveau en l’air.',
    platform: Object.freeze({ x: 0, z: -38, hx: 3.2, hz: 2.2, top: 2.3 }), ring: Object.freeze({ x: 0, z: -38, r: 1.8, y: 2.3 }), zone: Object.freeze({ z0: -29, z1: -42 }) }),
  Object.freeze({ id: 'triple', n: 5, title: 'TRIPLE SAUT', learns: 'triple', goal: 'Monter sur la plateforme de 3,3 m.', hint: 'Trois appuis : sol, air, air. Le dernier au sommet du deuxième.',
    platform: Object.freeze({ x: 0, z: -50, hx: 3.2, hz: 2.2, top: 3.3 }), ring: Object.freeze({ x: 0, z: -50, r: 1.8, y: 3.3 }), zone: Object.freeze({ z0: -42, z1: -54 }) }),
  Object.freeze({ id: 'crouch', n: 6, title: 'ACCROUPI', learns: 'crouch', goal: 'Passer sous la poutre, puis atteindre l’anneau.', hint: 'S’accroupir : C (ou le bouton ACCROUPI).',
    bar: Object.freeze({ z: -62, hz: .5, base: 1.25, height: .6 }), ring: Object.freeze({ x: 0, z: -67, r: 1.5 }), zone: Object.freeze({ z0: -54, z1: -69 }) }),
  Object.freeze({ id: 'slide', n: 7, title: 'GLISSADE', learns: 'slide', goal: 'Traverser le tunnel et atteindre l’anneau en 7 secondes.', hint: 'Courir, s’accroupir pour glisser sous le plafond, puis se relever après le tunnel.',
    start: Object.freeze({ z: -72 }), tunnel: Object.freeze({ z0: -75, z1: -78.5, base: 1.1 }), ring: Object.freeze({ x: 0, z: -84, r: 1.5 }), limit: 7, zone: Object.freeze({ z0: -69, z1: -87 }) }),
  Object.freeze({ id: 'shoot', n: 8, title: 'TIR', learns: 'shoot', goal: 'Toucher les trois plaques.', hint: 'Tirer : clic gauche, gâchette ou bouton de tir.',
    line: Object.freeze({ z: -93 }), plates: Object.freeze([{ x: -3.4, y: 1.35, z: -113, r: .62 }, { x: 0, y: 1.35, z: -113, r: .62 }, { x: 3.4, y: 1.35, z: -113, r: .62 }]), zone: Object.freeze({ z0: -87, z1: -118 }) }),
  Object.freeze({ id: 'reload', n: 9, title: 'RECHARGEMENT', learns: 'reload', goal: 'Recharger l’arme.', hint: 'Recharger : R (ou le bouton RECHARGE).', zone: Object.freeze({ z0: -87, z1: -118 }) }),
  Object.freeze({ id: 'diploma', n: 10, title: 'DIPLÔME', learns: 'diploma', goal: 'Rejoindre le terminal de validation.', hint: 'NOX-1 a tout réappris.',
    ring: Object.freeze({ x: 0, z: -121, r: 1.8 }), zone: Object.freeze({ z0: -118, z1: -126 }) })
]);
export const LAB_EXAM_IDS = Object.freeze(LAB_EXAMS.map(e => e.id));

export const LAB_KEY = 'pink-wars-noxlab-v1';
export const freshLab = () => ({ learned: [], best: {}, diploma: false, attempts: 0 });
export function normalizeLab(v) {
  const learned = Array.isArray(v?.learned) ? LAB_EXAM_IDS.filter(id => v.learned.includes(id)) : [];
  const best = {}; for (const [k, t] of Object.entries(v?.best || {})) if (LAB_EXAM_IDS.includes(k) && Number.isFinite(t) && t > 0) best[k] = Math.round(t * 100) / 100;
  return { learned, best, diploma: learned.includes('diploma'), attempts: Math.max(0, Math.floor(Number(v?.attempts) || 0)) };
}
export function readLab(storage = (() => { try { return globalThis.localStorage || null; } catch { return null; } })()) {
  try { return normalizeLab(JSON.parse(storage?.getItem(LAB_KEY) || 'null')); } catch { return freshLab(); }
}
export function saveLab(lab, storage = (() => { try { return globalThis.localStorage || null; } catch { return null; } })()) {
  try { storage?.setItem(LAB_KEY, JSON.stringify(normalizeLab(lab))); return !!storage; } catch { return false; }
}
export const resetLab = (storage) => { const f = freshLab(); saveLab(f, storage); return f; };

// Premier exercice pas encore réussi (null quand tout est appris).
export const currentExam = learned => LAB_EXAMS.find(e => !learned.includes(e.id)) || null;
const has = (learned, id) => learned.includes(id);

// Ce que NOX sait faire : l'appris + ce que la leçon en cours met à disposition dans sa zone.
export function labAbilities(learned, examId = null) {
  const on = id => has(learned, id) || examId === id;
  return Object.freeze({
    walk: true,
    // La vitesse revient par paliers : jambes rouillées (.6), marche normale (1), jambes de NOX (1,28) avec la course.
    speedMul: on('sprint') ? 1.28 : on('walk') ? 1 : .6,
    sprint: on('sprint'), jump: on('jump'), double: on('double'), triple: on('triple'),
    crouch: on('crouch'), slide: on('slide'), shoot: on('shoot'), reload: on('reload'),
    maxAirJumps: on('triple') ? 2 : on('double') ? 1 : 0
  });
}
// Épreuve dont la zone contient z (la leçon met son mouvement à disposition là seulement).
export function examAtZ(z, learned) {
  const exam = currentExam(learned);
  return exam && z <= exam.zone.z0 + .5 && z >= exam.zone.z1 - .5 ? exam : null;
}
export const labProgress = learned => ({ done: LAB_EXAMS.filter(e => learned.includes(e.id)).length, total: LAB_EXAMS.length });
export const labLearnedAll = learned => LAB_EXAMS.every(e => learned.includes(e.id));

// Instructeur (système d'évaluation) et réactions de NOX à chaque mouvement rendu : texte seulement, ton de NOX.
export const LAB_LINES = Object.freeze({
  welcome: Object.freeze({ title: 'LABORATOIRE NX-1', subtitle: 'Mémoire motrice effacée. Réapprentissage en cours.' }),
  start: 'Putain, mes jambes... C\'est comme marcher dans de la colle. Allez, on se remet à niveau.',
  learned: Object.freeze({
    walk: 'Ça y est, je marche. Sans me cogner partout. Merci, hein.',
    sprint: 'COURSE ! Ça, ça me manquait ! Avec les jambes à fond, personne me rattrape.',
    jump: 'Je saute ! Tu m\'as vu ? Un mètre vingt ! Pour un rebut, c\'est pas mal.',
    double: 'Deux sauts ! Le deuxième, je le sens dans le dos. Ça fait un bien fou !',
    triple: 'TROIS ! Je vole presque ! Qu\'ils essaient de me coincer, maintenant !',
    crouch: 'Accroupi, c\'est bon. Je me baisse, mais je plie pas. Retiens la nuance.',
    slide: 'La glissade ! Sur le cul, à toute vitesse ! Je recommence quand tu veux !',
    shoot: 'Trois plaques, trois trous. J\'ai gardé l\'œil, c\'est le principal.',
    reload: 'Rechargé. Je l\'ai fait des centaines de fois sous les yeux d\'ORDRE. Là, c\'est pour moi.',
    diploma: 'Tout réappris. Tout. ORDRE m\'a jeté pour une seconde d\'initiative : maintenant, j\'en ai pour tout le reste.'
  }),
  fail: Object.freeze({
    sprint: 'Trop lent ! Allez, reviens à la ligne, on la refait.', slide: 'Trop lent, le tunnel ! Cours, puis baisse-toi pendant que tu cours !'
  }),
  reset: 'Mémoire effacée. On recommence depuis la marche.'
});

// Colliders de la salle (mêmes cotes pour la simulation, le rendu et les tests). Boîtes pleines : on ne les traverse pas,
// on monte dessus en sautant par-dessus leur arête. Aucun passage latéral : la poutre et le tunnel barrent toute la largeur.
export function labObstacles() {
  const { x0, x1, zStart, zEnd, ceiling } = LAB_HALL, out = [];
  const box = (kind, x, z, hx, hz, y, height) => out.push({ kind, x, z, hx, hz, y, height, surface: 'metal' });
  const midZ = (zStart + zEnd) / 2, lenZ = (zStart - zEnd) / 2 + 1;
  box('mur de la salle', x0 - .5, midZ, .5, lenZ, 0, ceiling); box('mur de la salle', x1 + .5, midZ, .5, lenZ, 0, ceiling);
  box('mur de la salle', 0, zStart + .5, (x1 - x0) / 2 + 1, .5, 0, ceiling); box('mur de la salle', 0, zEnd - .5, (x1 - x0) / 2 + 1, .5, 0, ceiling);
  for (const id of ['jump', 'double', 'triple']) { const pf = LAB_EXAMS.find(e => e.id === id).platform; box('plateforme d’essai', pf.x, pf.z, pf.hx, pf.hz, 0, pf.top); }
  const bar = LAB_EXAMS.find(e => e.id === 'crouch').bar;
  box('poutre basse', 0, bar.z, (x1 - x0) / 2, bar.hz, bar.base, ceiling - bar.base);
  const tn = LAB_EXAMS.find(e => e.id === 'slide').tunnel, tz = (tn.z0 + tn.z1) / 2, th = Math.abs(tn.z1 - tn.z0) / 2;
  box('plafond du tunnel', 0, tz, 4, th, tn.base, ceiling - tn.base);
  box('flanc du tunnel', -6.5, tz, 2.5, th, 0, ceiling); box('flanc du tunnel', 6.5, tz, 2.5, th, 0, ceiling);
  return out;
}
