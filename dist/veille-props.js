// Mobilier du chapitre 2 pour les zones calmes : le poste de veille (local radio) et la table du carnet de cuisine
// (dispensaire). Matériaux seulement : aucune lumière dynamique, aucune ombre ajoutée. Les positions viennent de
// `m02bis-world.js` (mêmes valeurs que la collision et le point d'action).
import { VEILLE, CUISINE } from './m02bis-world.js?v=usages-1-sas-lateral-1-veille-1';

const RAL = { metal: 0x2b3340, metalLight: 0x4b5666, wood: 0x6f5a46, paper: 0xe8dfc9, ink: 0x2a2630, pink: 0xef91b4, blue: 0x7cc6ff, ceramic: 0xd9d4c8 };

function screenTexture(T, lines, on, title = 'POSTE DE VEILLE') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 160;
  const g = c.getContext('2d');
  g.fillStyle = on ? '#07131f' : '#05080d'; g.fillRect(0, 0, 256, 160);
  if (on) {
    g.fillStyle = '#7cc6ff'; g.font = '600 15px monospace'; g.fillText(title, 14, 26);
    g.fillStyle = '#ef91b4'; g.fillRect(14, 34, 228, 2);
    g.fillStyle = '#bfe6ff'; g.font = '13px monospace';
    lines.forEach((t, i) => g.fillText(t, 14, 58 + i * 20));
  }
  const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace ?? tex.colorSpace; return tex;
}


// Le poste lui-même (bureau, terminal, émetteur), réutilisable d'un chapitre à l'autre. Le bureau mesure 1,24 × 0,72 m :
// la collision du niveau doit réserver au moins 0,64 × 0,38 m de demi-côtés autour de sa position.
export function makePost(T, { title, name, ringColor = RAL.blue, ribbon = null }) {
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .6, metalness: .1, ...o });
  const box = (w, h, d, m, x, y, z, parent) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); parent.add(b); return b; };
  const post = new T.Group(); post.name = name;
  const metal = mat(RAL.metal, { roughness: .45, metalness: .55 }), light = mat(RAL.metalLight, { roughness: .4, metalness: .6 });
  box(1.24, .05, .72, light, 0, .78, 0, post);                                 // plateau
  box(.05, .75, .66, metal, -.58, .375, 0, post); box(.05, .75, .66, metal, .58, .375, 0, post); // flancs
  box(1.1, .46, .04, metal, 0, .48, -.30, post);                               // fond
  box(1.1, .05, .60, metal, 0, .12, 0, post);                                  // étagère basse
  box(.52, .09, .30, mat(RAL.ink, { roughness: .8 }), -.30, .85, .12, post);    // clavier
  for (let i = 0; i < 12; i++) box(.05, .012, .05, mat(0x8a95a3, { roughness: .5 }), -.46 + (i % 6) * .075, .899, .06 + Math.floor(i / 6) * .08, post);
  // Terminal : écran incliné vers le joueur, sur un pied articulé.
  box(.06, .34, .06, metal, .30, .98, -.20, post);
  const screenMat = new T.MeshBasicMaterial({ map: screenTexture(T, [], false, title) });
  const screen = new T.Mesh(new T.BoxGeometry(.58, .38, .035), [metal, metal, metal, metal, screenMat, metal]);
  screen.position.set(.30, 1.28, -.22); screen.rotation.x = -.18; post.add(screen);
  box(.6, .4, .02, metal, .30, 1.28, -.245, post).rotation.x = -.18;
  // Émetteur holographique : anneau, colonne de lumière douce (matériau additif, pas de lumière dynamique).
  const ring = new T.Mesh(new T.TorusGeometry(.17, .016, 10, 40), new T.MeshBasicMaterial({ color: ringColor }));
  ring.rotation.x = Math.PI / 2; ring.position.set(-.28, .83, -.06); post.add(ring);
  const emitter = new T.Mesh(new T.CylinderGeometry(.19, .19, .03, 28), mat(RAL.metal, { metalness: .7, roughness: .3 })); emitter.position.set(-.28, .81, -.06); post.add(emitter);
  const beam = new T.Mesh(new T.ConeGeometry(.2, .46, 28, 1, true), new T.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: .0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
  beam.position.set(-.28, 1.06, -.06); beam.rotation.x = Math.PI; post.add(beam);
  // Marque de la personne qui tenait le poste : un ruban de couleur sur le bord du plateau (rose pour Inès, aucun au chapitre 6).
  if (ribbon != null) box(.5, .008, .03, new T.MeshBasicMaterial({ color: ribbon }), .12, .806, .35, post);

  let lastKey = null;
  return {
    post,
    // on : poste alimenté ; t : secondes ; lines : lignes de l'écran (indices trouvés).
    update(on, t, lines = []) {
      const key = on + '|' + lines.join('|');
      if (key !== lastKey) {
        lastKey = key; screenMat.map?.dispose?.();
        screenMat.map = screenTexture(T, lines.length ? lines : ['Indices :', '  aucun pour le moment'], on, title); screenMat.needsUpdate = true;
      }
      ring.material.color.setHex(on ? ringColor : 0x25303c);
      beam.material.opacity = on ? .10 + .05 * Math.sin(t * 2.2) : 0; beam.rotation.y = t * .6;
    }
  };
}

// Poste de maintenance du chapitre 6 (cœur de la fonderie) : même bureau, lueur orange de fonderie.
export function buildMaintenancePost(T, { x, z }) {
  const group = new T.Group(); group.name = 'ZonesCalmesCh6';
  const p = makePost(T, { title: 'POSTE DE MAINTENANCE', name: 'PosteDeMaintenance', ringColor: 0xffa24a });
  p.post.position.set(x, 0, z); group.add(p.post);
  return { group, update: (on, t, lines) => p.update(on, t, lines) };
}

// Poste de recherche du chapitre 10 (laboratoire HELIX) : même bureau, lueur cyan, contre le mur est, plus le cahier de paillasse.
export function buildResearchPost(T, { x, y = 0, z, yaw = 0 }, notebook = null) {
  const group = new T.Group(); group.name = 'ZonesCalmesCh10';
  const p = makePost(T, { title: 'POSTE DE RECHERCHE', name: 'PosteDeRecherche', ringColor: 0x5fd4ff });
  p.post.position.set(x, y, z); p.post.rotation.y = yaw; group.add(p.post);
  if (notebook) {
    // Cahier ouvert sur la paillasse : deux pages, des lignes d'encre, un signet cyan qui dit « à lire ».
    const nb = new T.Group(); nb.name = 'CahierDePaillasse'; nb.position.set(notebook.x, notebook.y, notebook.z); nb.rotation.y = notebook.yaw || 0;
    const paper = new T.MeshStandardMaterial({ color: 0xe9e4d6, roughness: .9 }), ink = new T.MeshBasicMaterial({ color: 0x2b3a4d }), cover = new T.MeshStandardMaterial({ color: 0x2b3a4d, roughness: .7 });
    const bx = (w, h, d, m, px, py, pz, r = 0) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); b.rotation.y = r; nb.add(b); return b; };
    bx(.44, .012, .30, cover, 0, .006, 0); bx(.20, .012, .27, paper, -.105, .018, 0, .03); bx(.20, .012, .27, paper, .105, .019, 0, -.02);
    for (let i = 0; i < 6; i++) { bx(.15, .002, .006, ink, -.105, .0255, -.09 + i * .038, .03); bx(.15, .002, .006, ink, .105, .0265, -.09 + i * .038, -.02); }
    bx(.03, .004, .12, new T.MeshBasicMaterial({ color: 0x5fd4ff }), .205, .026, .12);
    group.add(nb);
  }
  return { group, update: (on, t, lines) => p.update(on, t, lines) };
}

// Poste du registre familial (chapitre 15) : même pupitre, anneau rose pâle, et un cadre photo posé à côté (quatre silhouettes).
export function buildFamilyPost(T, { x, y = 0, z, yaw = 0 }) {
  const group = new T.Group(); group.name = 'ZonesCalmesCh15';
  const p = makePost(T, { title: 'REGISTRE FAMILIAL', name: 'PosteDuRegistreFamilial', ringColor: 0xffa6d9 });
  p.post.position.set(x, y, z); p.post.rotation.y = yaw; group.add(p.post);
  // Cadre photo sur un petit support : quatre silhouettes (deux grandes, deux petites), liseré rose pâle.
  const frame = new T.Group(); frame.name = 'CadrePhotoFamille'; frame.position.set(0.47, 0.80, 0.2); frame.rotation.y = -0.4; p.post.add(frame);
  const wood = new T.MeshStandardMaterial({ color: 0x2a2024, roughness: .6, metalness: .2 }), glow = new T.MeshBasicMaterial({ color: 0xffa6d9, toneMapped: false }), dark = new T.MeshBasicMaterial({ color: 0x1a1218 }), tone = c => new T.MeshBasicMaterial({ color: c });
  const bx = (w, h, d, m, px, py, pz) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); frame.add(b); return b; };
  bx(.22, .16, .012, wood, 0, .085, 0); bx(.19, .13, .004, dark, 0, .085, .008);
  [[-.06, .13, '#ff67b6'], [-.02, .13, '#5fd4ff'], [.025, .095, '#ff9ccd'], [.065, .095, '#8fe0ff']].forEach(([fx, fh, c]) => { bx(.026, fh * .6, .003, tone(c), fx, .03 + fh * .3, .011); bx(.022, .022, .003, tone(0xe8c9ad), fx, .03 + fh * .6 + .014, .011); });
  bx(.2, .004, .004, glow, 0, .17, .008); bx(.06, .02, .05, wood, 0, .01, -.03);
  return { group, update: (on, t, lines) => p.update(on, t, lines) };
}

// Guichet des départs (chapitre 17) : même pupitre, anneau gris chaud, une pile de badges gris rendus sur le plateau et un carton accroché devant.
export function buildDepartPost(T, { x, y = 0, z, yaw = 0 }) {
  const group = new T.Group(); group.name = 'ZonesCalmesCh17';
  const p = makePost(T, { title: 'GUICHET DES DÉPARTS', name: 'GuichetDesDeparts', ringColor: 0xe0c9a6 });
  p.post.position.set(x, y, z); p.post.rotation.y = yaw; group.add(p.post);
  // Pile de badges : petits disques gris, légèrement décalés, une lanière sombre sur le dessus.
  const pile = new T.Group(); pile.name = 'BadgesRendus'; pile.position.set(0.40, 0.805, 0.22); p.post.add(pile);
  const grey = new T.MeshStandardMaterial({ color: 0x6f7378, roughness: .7, metalness: .3 }), strap = new T.MeshStandardMaterial({ color: 0x1c1f24, roughness: .8 });
  for (let i = 0; i < 9; i++) { const d = new T.Mesh(new T.CylinderGeometry(.045, .045, .006, 14), grey); d.position.set(((i * 37) % 7 - 3) * .006, .004 + i * .0065, ((i * 53) % 7 - 3) * .006); d.rotation.y = i * .7; pile.add(d); }
  const s = new T.Mesh(new T.BoxGeometry(.012, .004, .09), strap); s.position.set(0, .075, 0); s.rotation.y = .5; pile.add(s);
  // Carton écrit à la main, accroché au flanc du pupitre.
  try {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#d9cfba'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#2b2a28'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center';
    g.fillText('ON REND,', 128, 52); g.fillText('ON PART.', 128, 88);
    const tex = new T.CanvasTexture(c); if (T.SRGBColorSpace) tex.colorSpace = T.SRGBColorSpace;
    const card = new T.Mesh(new T.PlaneGeometry(.34, .17), new T.MeshBasicMaterial({ map: tex })); card.name = 'CartonOnRend'; card.position.set(0, .42, .385); p.post.add(card);
  } catch { /* hors navigateur : pas de carton */ }
  return { group, update: (on, t, lines) => p.update(on, t, lines) };
}

// Poste ultime (chapitre 20) : même pupitre, anneau or pâle, une veilleuse en forme de lune (émissive, sans lumière) et un carnet à quatre colonnes sur le plateau.
export function buildFinalPost(T, { x, y = 0, z, yaw = 0 }) {
  const group = new T.Group(); group.name = 'ZonesCalmesCh20';
  const p = makePost(T, { title: 'POSTE DE LA DERNIÈRE VEILLE', name: 'PosteDeLaDerniereVeille', ringColor: 0xf0dca0 });
  p.post.position.set(x, y, z); p.post.rotation.y = yaw; group.add(p.post);
  // Veilleuse : disque clair + disque sombre décalé = un croissant, posé sur un petit socle (matériaux sans lumière).
  const moon = new T.Group(); moon.name = 'VeilleuseLune'; moon.position.set(-0.45, 0.805, 0.18); p.post.add(moon);
  const base = new T.Mesh(new T.CylinderGeometry(.045, .055, .02, 16), new T.MeshStandardMaterial({ color: 0x2a2430, roughness: .6 })); base.position.y = .01; moon.add(base);
  const disc = new T.Mesh(new T.CylinderGeometry(.06, .06, .012, 24), new T.MeshBasicMaterial({ color: 0xffe2a0, toneMapped: false })); disc.rotation.x = Math.PI / 2; disc.position.set(0, .085, 0); moon.add(disc);
  const cut = new T.Mesh(new T.CylinderGeometry(.052, .052, .014, 24), new T.MeshBasicMaterial({ color: 0x1b1724 })); cut.rotation.x = Math.PI / 2; cut.position.set(.03, .095, .002); moon.add(cut);
  // Carnet à quatre colonnes : couverture sombre, quatre bandes (rose, bleue, rose clair, bleu clair), la dernière case laissée vide.
  const nb = new T.Group(); nb.name = 'CarnetDesVeilles'; nb.position.set(0.40, 0.805, 0.2); nb.rotation.y = -0.25; p.post.add(nb);
  const bx = (w, h, d, m, px, py, pz) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); nb.add(b); return b; };
  bx(.26, .014, .19, new T.MeshStandardMaterial({ color: 0x2b2a28, roughness: .7 }), 0, .007, 0); bx(.24, .008, .17, new T.MeshStandardMaterial({ color: 0xd9d2c2, roughness: .9 }), 0, .018, 0);
  [0xff67b6, 0x5fd4ff, 0xff9ccd, 0x8fe0ff].forEach((c, i) => bx(.045, .002, .15, new T.MeshBasicMaterial({ color: c }), -.09 + i * .06, .0235, 0));
  return { group, update: (on, t, lines) => p.update(on, t, lines) };
}

export function buildVeilleProps(T) {
  const group = new T.Group(); group.name = 'ZonesCalmesCh2';
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .6, metalness: .1, ...o });
  const box = (w, h, d, m, x, y, z, parent) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); parent.add(b); return b; };

  // ---- Poste de veille : bureau métallique, terminal incliné, émetteur holographique ----
  const veille = makePost(T, { title: 'POSTE DE VEILLE', name: 'PosteDeVeille', ringColor: RAL.blue, ribbon: RAL.pink });
  veille.post.position.set(VEILLE.x, 0, VEILLE.z); group.add(veille.post);

  // ---- Table du carnet de cuisine (dispensaire) ----
  const kitchen = new T.Group(); kitchen.name = 'TableCarnetCuisine'; kitchen.position.set(CUISINE.x, 0, CUISINE.z); group.add(kitchen);
  const wood = mat(RAL.wood, { roughness: .85, metalness: 0 });
  box(.74, .04, .46, wood, 0, .72, 0, kitchen);
  for (const [lx, lz] of [[-.32, -.19], [.32, -.19], [-.32, .19], [.32, .19]]) box(.04, .70, .04, wood, lx, .35, lz, kitchen);
  const paper = mat(RAL.paper, { roughness: .95, metalness: 0 });
  const left = box(.20, .012, .27, paper, -.11, .746, .02, kitchen); left.rotation.y = .06;
  const right = box(.20, .012, .27, paper, .11, .748, .02, kitchen); right.rotation.y = .02;
  for (let i = 0; i < 6; i++) box(.15, .002, .006, mat(RAL.ink), -.11, .7535, -.08 + i * .042, kitchen).rotation.y = .06;
  for (let i = 0; i < 6; i++) box(.15, .002, .006, mat(RAL.ink), .11, .7545, -.08 + i * .042, kitchen).rotation.y = .02;
  // Pile de bols et gobelet.
  const bowl = new T.CylinderGeometry(.075, .045, .05, 20);
  for (let i = 0; i < 3; i++) { const b = new T.Mesh(bowl, mat(RAL.ceramic, { roughness: .35, metalness: 0 })); b.position.set(.27, .765 + i * .045, -.1); kitchen.add(b); }
  const mug = new T.Mesh(new T.CylinderGeometry(.035, .03, .08, 16), mat(0x8e5a64, { roughness: .4, metalness: 0 })); mug.position.set(-.29, .78, -.12); kitchen.add(mug);
  // Marque : un petit trait rose sur le carnet (repère visuel du texte lisible).
  box(.05, .003, .01, new T.MeshBasicMaterial({ color: RAL.pink }), -.11, .756, .13, kitchen).rotation.y = .06;

  return {
    group,
    // stage : numéro d'étape de la page ; t : temps en secondes. Le poste s'allume avec le banc de batteries (étape 5).
    update(stage, t, clueLines = []) { veille.update(stage >= 5, t, clueLines); }
  };
}
