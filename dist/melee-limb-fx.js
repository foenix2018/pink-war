import {createGlove, GRIP} from './hands.js';
import {loft} from './geo.js';
import {comboArm, comboFrame} from './hero-combo-pose.js';
import {meleeBlow} from './armor-combat.js';
import {createPremiumStrikeFX} from './melee-flow-fx.js';
import {presentationMeleeBlow} from './melee-body-contact.js';
import {frameDelta} from './frame-timing.js';
// Coups à la première personne : le poing libre (main gauche, l'arme reste dans la main droite) et la botte du coup de pied
// entrent dans le champ pendant le coup (couche partagée par tous les niveaux, comme le grappin et le canon à énergie).
// Le moteur (armor-combat.js) décide du coup (`game.meleeKind`, `game.meleeAt`) ; ici on ne fait que le montrer :
//  - poing : gant du jeu (mêmes matières que l'arme tenue), doigts fermés ; il suit le bras du même combo que le héros vu de l'extérieur
//    (hero-combo-pose.js : direct, crochet, revers, marteau…), l'avant-bras du gant l'accompagne ;
//  - pied : jambe et botte (formes lissées, matières de la tenue), tibia vu depuis les yeux, pointe vers l'avant.
// Aucune lumière, aucun objet créé en cours de partie, rien en casque (WebXR) ni quand le héros est visible en troisième personne.
const KICK_TOTAL = .5, KICK_IMPACT = .17;
const smooth = u => (u = Math.max(0, Math.min(1, u))) * u * (u * -2 + 3);
const cadre = (v, a, b) => { const c = (a + b) / 2, h = (b - a) / 2; return c + h * Math.tanh((v - c) / h); };
const lerp = (a, b, k) => a + (b - a) * k;

// Short cosmetic ribbon: 12 reused samples, one draw call, existing animated extremity.
export function createStrikeTrail(T,parent){return createPremiumStrikeFX(T,parent,{low:globalThis.navigator?.maxTouchPoints>1});}
export function strikeColour(game,civil=false){return civil?0xffffff:game?.characterId==='lylu'?0x45a5ff:0xff53a6;}
function liveStrike(game){
 if(!game||game.state!=='playing'||(game.player?.hp??1)<=0||game.player?.mantle)return null;
 const b=meleeBlow(game)||presentationMeleeBlow(game);if(!b||!['butt','punch','kick'].includes(b.kind)||b.t>b.delay+.17)return null;
 return b;
}
export function createWorldStrikeFX(T,{scene,camera,getModel,getCivil=()=>false}){
 const ribbon=createStrikeTrail(T,scene),spot=new T.Vector3(),delta=new T.Vector3();
 const rootPos=new T.Vector3(),prevRootPos=new T.Vector3();
 let prevGame=null,prevRoot=null,prevTime=-Infinity;
 return {update(game,dt,enabled=true){
  const model=getModel?.(),b=liveStrike(game);
  if(prevGame!==game){ribbon.clear();prevGame=game;prevRoot=null;prevTime=-Infinity;}
  if(!enabled||game?.state!=='playing'||(game.player?.hp??1)<=0||game.player?.mantle||!model?.root?.visible||game.player?.grounded===false||!model.jointPositions||!camera){ribbon.clear();prevRoot=null;prevTime=-Infinity;return;}
  model.root.getWorldPosition(rootPos);
  const elapsed=game.time-prevTime,limit=1.25+5*frameDelta(elapsed);
  if(prevRoot!==model.root||elapsed<0||elapsed>.5||rootPos.distanceTo(prevRootPos)>limit)ribbon.clear();
  prevRoot=model.root;prevRootPos.copy(rootPos);prevTime=game.time;
  if(!b){ribbon.advance(game.time,camera);return;}
  const move=comboFrame(b.step,b.t,b.delay,b.chain).move,side=move.cote<0?'left':'right';
  const joints=model.jointPositions(),kick=b.kind==='kick';
  const end=joints[side+(kick?'Toe':'Wrist')]||joints[side+'Ankle'],base=joints[side+(kick?'Ankle':'Elbow')];
  if(!end||!base){ribbon.clear();return;}
  spot.copy(end);
  if(!kick){delta.subVectors(end,base);if(delta.lengthSq()>1e-6)spot.addScaledVector(delta.normalize(),.055);}
  scene.worldToLocal(spot);ribbon.sample(spot,game.time,b.id+':'+side+':'+b.kind,strikeColour(game,getCivil()),camera,kick?.086:b.kind==='butt'?.073:.066);
 },clear(){ribbon.clear();prevRoot=null;prevTime=-Infinity;},stats:ribbon.stats,dispose:ribbon.dispose};
}

export function createMeleeLimbFX(T, {camera, renderer, getGame = () => null, getModel = () => null, getWeapon = () => null, getCivil = () => false, canControl = () => true} = {}) {
  if (!camera) return null;
  const EPAULE = new T.Vector3(-.20, -.17, -.02);   // épaule gauche dans le repère de la caméra
  const root = new T.Group(); root.name = 'Coups FPS · poing et botte'; root.visible = false; camera.add(root);
  const ribbon=createStrikeTrail(T,camera),trailPoint=new T.Vector3();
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
  const bras = {main: new T.Vector3(), avant: new T.Vector3(), w: 0, move: null};
  const shinRest = new T.Vector3(.02, -1, .15).normalize(), shinHit = new T.Vector3(.38, -.74, .56).normalize();
  const toesRest = new T.Vector3(0, -.2, -1).normalize(), toesHit = new T.Vector3(-.30, .12, -1).normalize();

  function pose(game, dt) {
    const t = (game.time ?? 0) - (game.meleeAt ?? -99), kind = game.meleeKind;
    if (kind === 'punch') {
      const c = meleeBlow(game); if (!c || !comboArm(c.step, t, c.delay, c.chain, bras)) return false;
      // Le poing entre par le bas à gauche, suit la trajectoire réelle du coup autour de l'épaule, puis ressort par le bas.
      const r = smooth(t / Math.min(.09, c.delay * .7)) * (1 - smooth((t - c.delay - .16) / .22)) * bras.w; if (r < .03) return false;
      at.copy(bras.main).add(EPAULE); at.set(cadre(at.x, -.36, .04), cadre(at.y, -.27, .03), Math.min(at.z, -.36));   // toujours dans le champ, revers et marteau compris
      at.lerp(m.set(-.36, -.66, -.14), 1 - r);
      along.copy(bras.avant).lerp(m.set(.2, .3, -1).normalize(), 1 - r); along.y = cadre(along.y, -.25, .45); if (along.z > -.7) along.z = -.7; along.normalize();
      back.set(.22, 1, .10); if (Math.abs(back.dot(along)) > .92) back.set(-1, .1, .3);
      back.addScaledVector(along, -back.dot(along)).normalize();
      glove.visible = true; leg.visible = false; fist(along, back, at, dt); return true;
    }
    if (kind === 'kick') {
      if (!(t > 0) || t >= KICK_TOTAL) return false;
      // La jambe monte (accélère) jusqu'à l'impact, puis redescend en douceur.
      const a = t < KICK_IMPACT ? smooth(t / KICK_IMPACT) * .35 + Math.pow(t / KICK_IMPACT, 3) * .65 : 1 - smooth((t - KICK_IMPACT) / (KICK_TOTAL - KICK_IMPACT));
      if (a < .02) return false;
      const c = meleeBlow(game), sx = c && comboFrame(c.step, t, c.delay, c.chain).move.cote < 0 ? -1 : 1;   // jambe droite ou gauche, comme vu de l'extérieur
      leg.visible = true; glove.visible = false;
      leg.position.set(sx * lerp(.30, .27, a), lerp(-.98, -.14, a), lerp(-.20, -.66, a));
      dir.lerpVectors(shinRest, shinHit, a).normalize(); toes.lerpVectors(toesRest, toesHit, a).normalize(); dir.x *= sx; toes.x *= sx;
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
      if (lastGame !== game) { ribbon.clear();lastGame = game; root.visible = false; shown = false; }
      const xr = !!renderer?.xr?.isPresenting, model = getModel();
      const firstPerson = !xr && !model?.root?.visible, active = canControl() && firstPerson && (game.meleeKind === 'punch' || game.meleeKind === 'kick') && (game.meleeBare||game.weapon?.melee !== true) && game.state==='playing' && (game.player?.hp ?? 1) > 0;
      if (!active) { if(firstPerson&&canControl()&&game.state==='playing'&&(game.player?.hp??1)>0&&!game.player?.mantle)ribbon.advance(game.time,camera);else ribbon.clear();if (shown) { root.visible = false; if (glove) glove.visible = false; if (leg) leg.visible = false; shown = false; } return; }
      camera.updateWorldMatrix(true, false);
      if (!ensure()) return;
      const on = pose(game, frameDelta(dt ?? .016));
      if (on && glove.visible) getWeapon()?.userData.brasFPS?.suivre(glove);
      root.visible = on; if (!on) { glove.visible = false; leg.visible = false; }
      shown = on;
      const b=liveStrike(game);
      if(on&&b){
        if(glove.visible)trailPoint.copy(at).addScaledVector(along,.075);
        else {leg.updateMatrix();trailPoint.set(0,-.045,-.22).applyMatrix4(leg.matrix);}
        ribbon.sample(trailPoint,game.time,b.id+':'+b.kind,strikeColour(game,getCivil()),camera,b.kind==='kick'?.060:.045);
      }else ribbon.advance(game.time,camera);
    },
    clear(){ribbon.clear();root.visible=false;shown=false;if(glove)glove.visible=false;if(leg)leg.visible=false;},
    stats: () => ({visible: root.visible, kind: lastGame?.meleeKind || null, fist: !!glove?.visible, boot: !!leg?.visible,trail:ribbon.stats()}),
    dispose() { ribbon.dispose();disposed = true; root.removeFromParent(); glove?.userData.dispose?.(); for (const g of own.splice(0)) g.dispose(); for (const mat of Object.values(fallback)) mat.dispose(); },
  };
}
