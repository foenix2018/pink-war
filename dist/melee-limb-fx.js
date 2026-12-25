import {createGlove, GRIP} from './hands.js';
import {loft} from './geo.js';
import {heroMeleeSample} from './hero-melee-pose.js';
// Coups à la première personne : le poing libre (main gauche, l'arme reste dans la main droite) et la botte du coup de pied
// entrent dans le champ pendant le coup (couche partagée par tous les niveaux, comme le grappin et le canon à énergie).
// Le moteur (armor-combat.js) décide du coup (`game.meleeKind`, `game.meleeAt`) ; ici on ne fait que le montrer :
//  - poing : gant du jeu (mêmes matières que l'arme tenue), doigts fermés, trajectoire du poing mesurée sur le mouvement libre
//    (hero-melee-pose.js) ramenée au repère de la caméra ; l'avant-bras du gant l'accompagne ;
//  - pied : jambe et botte (formes lissées, matières de la tenue), tibia vu depuis les yeux, pointe vers l'avant.
// Aucune lumière, aucun objet créé en cours de partie, rien en casque (WebXR) ni quand le héros est visible en troisième personne.
const KICK_TOTAL = .5, KICK_IMPACT = .17;
const smooth = u => (u = Math.max(0, Math.min(1, u))) * u * (u * -2 + 3);
const lerp = (a, b, k) => a + (b - a) * k;
// Hauteur des yeux au-dessus du bassin du squelette des coups (m) ; sert à passer des positions « bassin » aux positions « caméra ».
const EYE_ABOVE_PELVIS = .72;

export function createMeleeLimbFX(T, {camera, renderer, getGame = () => null, getModel = () => null, getWeapon = () => null} = {}) {
  if (!camera) return null;
  const root = new T.Group(); root.name = 'Coups FPS · poing et botte'; root.visible = false; camera.add(root);
  const fallback = {
    fabric: new T.MeshStandardMaterial({color: 0x111922, roughness: .9}),
    plate: new T.MeshStandardMaterial({color: 0x2c3138, roughness: .42, metalness: .6}),
    // Botte des tenues d'AEGIS : tissu noir, coques gris clair, comme les jambes vues de l'extérieur.
    shin: new T.MeshStandardMaterial({color: 0x9a9ea6, roughness: .72, metalness: .08}),
    trim: new T.MeshStandardMaterial({color: 0x6c7680, roughness: .3, metalness: .7}),
    metal: new T.MeshStandardMaterial({color: 0x6a7580, metalness: .75, roughness: .35}),
    glow: new T.MeshBasicMaterial({color: 0xff2a9a, toneMapped: false}), accent: new T.MeshBasicMaterial({color: 0xff2a9a, toneMapped: false})};
  const own = [];
  const S = new T.Vector3(-1, 1, 1), grip = new T.Vector3(...GRIP.wrist), mirrorX = new T.Matrix4().makeScale(-1, 1, 1);
  const v = new T.Vector3(), e = new T.Vector3(), m = new T.Vector3(), offset = new T.Vector3(), basis = new T.Matrix4(), mat = new T.Matrix4();
  const qa = new T.Quaternion(), qb = new T.Quaternion(), base = [0, 0, 0];
  let glove = null, gloveSource = null, leg = null, legSource = null, disposed = false, shown = false, lastGame = null;

  // Jambe : tibia (axe +Y, du cou-de-pied au genou) et pied (pointe vers −Z). Formes lissées, section variable, pas de boîte.
  function buildLeg(mats) {
    const g = new T.Group(); g.name = 'Botte FPS';
    const shin = new T.Mesh(loft([[-.02, .050, .058], [.05, .056, .064], [.20, .062, .070], [.36, .072, .078], [.46, .076, .080]], 20), mats.fabric);
    const guard = new T.Mesh(loft([[.05, .062, .071], [.14, .068, .077], [.30, .078, .084], [.40, .084, .088], [.45, .082, .086]], 20), mats.plate);
    guard.scale.set(1.04, 1, 1.0); guard.position.z = -.004;
    const foot = new T.Mesh(loft([[0, .040, .046, 0], [.08, .056, .056, 0], [.19, .062, .050, 0], [.27, .048, .030, 0], [.31, .022, .016, 0]], 20), mats.plate);
    foot.rotation.x = -Math.PI / 2; foot.position.set(0, -.045, -.005);
    foot.scale.set(1.06, 1, 1);
    const sole = new T.Mesh(loft([[0, .050, .050, 0], [.10, .066, .020, 0], [.22, .066, .020, 0], [.30, .034, .014, 0]], 16), mats.trim);
    sole.rotation.x = -Math.PI / 2; sole.position.set(0, -.086, -.005);
    const lace = new T.Mesh(loft([[0, .020, .012, 0], [.10, .024, .014, 0], [.20, .018, .010, 0]], 12), mats.trim);
    lace.rotation.x = -Math.PI / 2; lace.position.set(0, -.012, -.044); lace.scale.set(1, 1, 1);
    const cuff = new T.Mesh(loft([[.02, .064, .074], [.08, .066, .076], [.12, .062, .072]], 20), mats.trim);
    g.add(shin, guard, foot, sole, lace, cuff);
    g.traverse(o => { if (o.isMesh) { o.renderOrder = 2; o.frustumCulled = false; o.castShadow = false; own.push(o.geometry); } });
    g.scale.setScalar(.88); g.visible = false; g.userData.parts = [shin, guard, foot, sole, lace, cuff];
    return g;
  }
  function ensure() {
    const source = getWeapon()?.userData.gloves || fallback;
    if (glove && leg && gloveSource === source) return true;
    if (glove) { glove.removeFromParent(); glove.userData.dispose?.(); }
    if (leg) { leg.removeFromParent(); for (const g of own.splice(0)) g.dispose(); }
    gloveSource = source;
    glove = createGlove(source, {mirror: true, sleeve: true, arm: true}); glove.name = 'Poing FPS (main gauche)'; glove.visible = false; root.add(glove);
    leg = buildLeg({fabric: fallback.fabric, plate: fallback.shin, trim: fallback.trim}); root.add(leg); return true;
  }

  // Main fermée, doigts vers `along`, dos de la main vers `back` (repère de la caméra) ; même résolution que le canon à énergie.
  function fist(along, back, at, dt) {
    glove.userData.setLevel?.(getModel()?.equipmentLevel || 6);
    glove.userData.animate({wrap: true, prise: [.95, .95, .95, .93, .8, .9]}, dt * 3);
    const Y = v.copy(along).multiply(S).normalize(), Z = e.copy(back).negate().multiply(S).normalize(), X = m.crossVectors(Y, Z).normalize(); Z.crossVectors(X, Y).normalize();
    const native = glove.userData.rlh; if (native) native.scale.x = Math.abs(native.scale.x);
    qa.setFromRotationMatrix(basis.makeBasis(X, Y, Z)); if (native) qa.multiply(qb.copy(native.quaternion).invert());
    mat.makeRotationFromQuaternion(qa).premultiply(mirrorX); mat.decompose(offset, glove.quaternion, glove.scale);
    offset.copy(grip).multiply(glove.scale).applyQuaternion(glove.quaternion);
    glove.userData.setBasePosition?.(offset.subVectors(at, offset).toArray(base));
  }
  const along = new T.Vector3(), back = new T.Vector3(), at = new T.Vector3(), dir = new T.Vector3(), toes = new T.Vector3(), zl = new T.Vector3(), xl = new T.Vector3();
  const shinRest = new T.Vector3(.02, -1, .15).normalize(), shinHit = new T.Vector3(.38, -.74, .56).normalize();
  const toesRest = new T.Vector3(0, -.2, -1).normalize(), toesHit = new T.Vector3(-.30, .12, -1).normalize();

  function pose(game, dt) {
    const t = (game.time ?? 0) - (game.meleeAt ?? -99), kind = game.meleeKind;
    if (kind === 'punch') {
      const s = heroMeleeSample('punch', t, game.meleeCount || 0); if (!s || !s.pos) return false;
      const live = smooth(s.w * 1.15); if (live < .02) return false;
      // Portée du poing sur la trajectoire mesurée (0 = garde, 1 = bras tendu) ; le poing part de la garde (bas, à gauche, près du
      // corps) et file vers l'avant, au centre de la vue, légèrement à gauche du viseur.
      const r = smooth(Math.max(0, Math.min(1, (-s.pos[2] - .08) / .56))); if (r < .03) return false;
      at.set(lerp(-.36, -.19, r), lerp(-.62, -.15, r), lerp(-.14, -.54, r));
      along.set(.24, lerp(.30, .12, r), -1); back.set(.22, 1, .10);
      back.addScaledVector(along.normalize(), -back.dot(along)).normalize();
      glove.visible = true; leg.visible = false; fist(along, back, at, dt); return true;
    }
    if (kind === 'kick') {
      if (!(t > 0) || t >= KICK_TOTAL) return false;
      // La jambe monte (accélère) jusqu'à l'impact, puis redescend en douceur.
      const a = t < KICK_IMPACT ? smooth(t / KICK_IMPACT) * .35 + Math.pow(t / KICK_IMPACT, 3) * .65 : 1 - smooth((t - KICK_IMPACT) / (KICK_TOTAL - KICK_IMPACT));
      if (a < .02) return false;
      leg.visible = true; glove.visible = false;
      leg.position.set(lerp(.30, .27, a), lerp(-.98, -.14, a), lerp(-.20, -.66, a));
      dir.lerpVectors(shinRest, shinHit, a).normalize(); toes.lerpVectors(toesRest, toesHit, a).normalize();
      // Repère de la jambe : +Y = tibia (du pied vers le genou), −Z = pointe du pied, pointe vers l'avant.
      zl.copy(toes).negate().addScaledVector(dir, toes.dot(dir)).normalize(); xl.crossVectors(dir, zl).normalize(); zl.crossVectors(xl, dir).normalize();
      leg.quaternion.setFromRotationMatrix(basis.makeBasis(xl, dir, zl));
      return true;
    }
    return false;
  }

  return {
    update(game, dt) {
      if (disposed || !game) return;
      if (lastGame !== game) { lastGame = game; root.visible = false; shown = false; }
      const xr = !!renderer?.xr?.isPresenting, model = getModel();
      const firstPerson = !xr && !model?.root?.visible, active = firstPerson && (game.meleeKind === 'punch' || game.meleeKind === 'kick') && game.weapon?.melee !== true && (game.player?.hp ?? 1) > 0;
      if (!active) { if (shown) { root.visible = false; if (glove) glove.visible = false; if (leg) leg.visible = false; shown = false; } return; }
      camera.updateWorldMatrix(true, false);
      if (!ensure()) return;
      const on = pose(game, Math.min(dt || .016, .05));
      if (on && glove.visible) getWeapon()?.userData.brasFPS?.suivre(glove);
      root.visible = on; if (!on) { glove.visible = false; leg.visible = false; }
      shown = on;
    },
    stats: () => ({visible: root.visible, kind: lastGame?.meleeKind || null, fist: !!glove?.visible, boot: !!leg?.visible}),
    dispose() { disposed = true; root.removeFromParent(); glove?.userData.dispose?.(); for (const g of own.splice(0)) g.dispose(); for (const mat of Object.values(fallback)) mat.dispose(); },
  };
}
