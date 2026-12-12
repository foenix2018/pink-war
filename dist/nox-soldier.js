import * as T from './vendor/three.webgpu.min.js';
import { solveChain } from './hero-posing.js';
import { WEAPON_FRAME } from './weapons.js';
import { applyRobotVariant } from './nox-variant.js';

// NOX-1 as a playable soldier. It answers to the same contract as createRLHSoldier (root, setWeapon, setLevel, animate,
// jointPositions, gun, ...) so the scene, the HUD and every Pink Wars weapon work unchanged. The body is the NOX-1 GLB, whose
// 37 `nox_*` clips were retargeted from Mixamo / Quaternius captures (tools/bake_nox_mocap.py); both hands are solved onto the
// Pink Wars weapon by two-bone IK, so the robot holds the rifles at their real grip instead of playing a canned pose.
export const NOX_GLB = './assets/nox/nox-1.glb';
const TARGET_HEIGHT = 1.3;       // metres: a compact robot, a head shorter than the human heroes
const GUN_WORLD_SCALE = .62;     // the weapons are drawn for a 1.7 m hand; the robot's hand is smaller
const HOLD_ANCHOR = [.085, .66, -.2];   // chest-relative rest point of the weapon, in the unscaled body space
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const EXPRESSION = Object.freeze({ calm: 0, effort: 1, strain: 2, doubt: 3, grin: 4 });

let loading;
function loadNoxAsset() {
  loading ||= import('./vendor/s19-gltf-loader.js').then(({ GLTFLoader }) => new GLTFLoader().loadAsync(NOX_GLB));
  return loading;
}

export function createNoxSoldier(kit, createGun, profile) {
  const root = new T.Group(); root.name = 'NOX-1';
  const body = new T.Group(); body.name = 'NOX body'; body.rotation.y = Math.PI; root.add(body);   // the GLB faces +Z, the game -Z
  const mount = new T.Group(); mount.visible = false; root.add(mount);
  const gun = createGun({ sleeve: false }); mount.add(gun);
  const stubArmor = { count: 0, parts: [], name: 'NOX-1', setLevel() {}, dispose() {} };
  const stubFx = { setStage() {}, update() {}, dispose() {} };
  const freeHand = new T.Group(); freeHand.visible = false; freeHand.userData = { setLevel() {}, animate() {}, dispose() {}, setBasePosition() {} };
  root.add(freeHand);

  let model = null, mixer = null, bones = {}, actions = {}, extras = {}, face = null;
  let level = 1, weapon = 0, carry = 0, heightScale = TARGET_HEIGHT / 1.05;
  const anchor = new T.Vector3(...HOLD_ANCHOR), chestRest = new T.Vector3(), tmp = new T.Vector3(), tmp2 = new T.Vector3();
  const gripOffset = [new T.Vector3(), new T.Vector3()];   // wrist -> palm, in world space, measured each frame
  const arms = ['Left', 'Right'].map(side => ({ side }));

  // ---- Motion state ---------------------------------------------------------------------------------------------
  const m = { clip: null, action: null, oneShot: null, oneShotT: 0, wasAir: false, lastVy: 0, lastJumps: 0, wasSlide: false, hurt: 0, expr: 0, exprHold: 0 };
  function dur(name) { return actions[name]?.getClip().duration || 1; }
  function fadeTo(name, { fade = .16, scale = 1, once = false, from = 0 } = {}) {
    const next = actions[name]; if (!next) return;
    if (m.action === next && !once) { next.timeScale = scale; return; }
    next.reset(); next.enabled = true; next.timeScale = scale; next.setEffectiveWeight(1);
    next.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity); next.clampWhenFinished = once; next.time = from;
    if (m.action && m.action !== next) next.crossFadeFrom(m.action, fade, false);
    next.play(); m.action = next; m.clip = name;
  }
  function oneShot(name, { fade = .1, scale = 1, hold = .92 } = {}) {
    if (!actions[name]) return; fadeTo(name, { fade, scale, once: true }); m.oneShot = name; m.oneShotT = dur(name) * hold / Math.max(.2, scale);
  }
  function express(index, hold = .5) { if (index >= m.expr || m.exprHold <= 0) { m.expr = index; m.exprHold = hold; } }

  function locomotion(flight, dt) {
    const yaw = root.rotation.y, v = flight.velocity || { x: 0, z: 0 };
    // World -> body frame, then to "forward / left of the robot" (the body looks down -Z, its left is -X).
    const lx = v.x * Math.cos(yaw) - v.z * Math.sin(yaw), lz = v.x * Math.sin(yaw) + v.z * Math.cos(yaw);
    const forward = -lz, left = -lx, speed = Math.hypot(v.x, v.z);
    const air = !!flight.airborne, vy = flight.verticalSpeed || 0, jumps = flight.airJumps || 0;
    const crouched = !!flight.crouched, slide = !!flight.slide;
    const unit = heightScale;   // clip speeds are stored at the 1 m body scale
    const rate = name => clamp(speed / Math.max(.2, (extras[name]?.speed || 2) * unit), .55, 1.7);

    // One-time events first (they interrupt whatever plays).
    if (air && !m.wasAir && vy > .5) { oneShot('nox_jump', { fade: .06, scale: 1.1, hold: 1.5 }); express(EXPRESSION.effort, .7); }
    if (air && jumps > m.lastJumps) {
      if (jumps === 1) oneShot('nox_doubleJump', { fade: .05, scale: 1.25, hold: 1.2 }); else oneShot('nox_flipStart', { fade: .05, scale: 1.1, hold: 1.2 });
      express(EXPRESSION.strain, .9);
    }
    if (!air && m.wasAir) {
      const hard = m.lastVy < -9.5;
      if (hard && speed > 2.6 && actions.nox_roll) { oneShot('nox_roll', { fade: .05, scale: 1.25, hold: .96 }); express(EXPRESSION.strain, .8); }
      else oneShot(hard ? 'nox_landHard' : 'nox_land', { fade: .05, scale: hard ? .9 : 1.15, hold: .9 });
    }
    if (slide && !m.wasSlide) oneShot('nox_slideStart', { fade: .06, scale: 1.4, hold: .98 });
    if (!slide && m.wasSlide && !air) oneShot('nox_slideExit', { fade: .08, scale: 1.3, hold: .9 });
    m.wasAir = air; m.lastVy = air ? vy : m.lastVy; m.lastJumps = air ? jumps : 0; m.wasSlide = slide;

    if (m.oneShot) {
      m.oneShotT -= dt;
      if (m.oneShotT > 0 && !(air && /land|roll/.test(m.oneShot))) return;
      m.oneShot = null;
    }
    if (slide) { fadeTo('nox_slideLoop', { fade: .1 }); return; }
    if (air) {
      if (jumps >= 2 && vy > -2) fadeTo('nox_flipLoop', { fade: .12 });
      else if (vy < -1.2) fadeTo('nox_fall', { fade: .18 });
      else if (!m.action || !/jump|Jump|flip/.test(m.clip)) fadeTo('nox_fall', { fade: .14 });
      return;
    }
    const moving = speed > .35;
    const heading = Math.atan2(left, forward);   // 0 forward, +90° to the robot's left
    const back = Math.abs(heading) > 2.2, side = !back && Math.abs(heading) > .9;
    if (crouched) {
      if (!moving) { fadeTo('nox_crouchIdle', { fade: .2 }); return; }
      const clip = back ? 'nox_crouchBack' : side ? (heading > 0 ? 'nox_crouchLeft' : 'nox_crouchRight') : 'nox_crouchWalk';
      fadeTo(clip, { fade: .15, scale: rate(clip) }); return;
    }
    if (!moving) {
      fadeTo(flight.aim || flight.firing ? 'nox_rifleIdle' : 'nox_idle', { fade: .22 }); return;
    }
    const fast = speed > 4.4, jog = speed > 3.0;
    let clip;
    if (back) clip = jog ? 'nox_runBack' : 'nox_walkBack';
    else if (side) clip = heading > 0 ? (jog ? 'nox_runLeft' : 'nox_walkLeft') : (jog ? 'nox_runRight' : 'nox_walkRight');
    else clip = fast ? (speed > 5.6 ? 'nox_ninjaRun' : 'nox_sprint') : jog ? 'nox_run' : 'nox_walk';
    if (!actions[clip]) clip = 'nox_run';
    if (fast || jog) express(EXPRESSION.effort, .35);
    fadeTo(clip, { fade: .16, scale: rate(clip) });
  }

  function setFace(index) {
    if (!face?.emissiveMap) return;
    face.emissiveMap.offset.x = index * .2; face.emissiveMap.needsUpdate = true;
  }

  // ---- Arms: both hands on the weapon ---------------------------------------------------------------------------
  function palmWorld(i) {
    const glove = i === 0 ? gun.userData.support : gun.userData.hand;
    return glove ? glove.getWorldPosition(new T.Vector3()) : null;
  }
  function solveArm(i, dt, supported) {
    const side = i === 0 ? 'Left' : 'Right', upper = bones[side + 'Arm'], fore = bones[side + 'ForeArm'], hand = bones[side + 'Hand'], grip = bones['Grip' + side[0]];
    if (!upper || !fore || !hand || (i === 0 && !supported)) return;
    const palm = palmWorld(i); if (!palm) return;
    for (let pass = 0; pass < 2; pass++) {
      hand.getWorldPosition(tmp); (grip || hand).getWorldPosition(tmp2); gripOffset[i].copy(tmp2).sub(tmp);   // wrist -> palm
      const target = palm.clone().sub(gripOffset[i]);
      const pole = root.localToWorld(new T.Vector3(i === 0 ? -.34 : .34, .46, -.04));
      solveChain(upper, fore, hand, target, pole);
    }
  }
  const supported = () => !!WEAPON_FRAME[weapon]?.support || !!WEAPON_FRAME[weapon]?.dual;

  // ---- Public contract --------------------------------------------------------------------------------------------
  const api = {
    root, hips: root, spine: root, body: root, rig: root, head: new T.Group(), hair: new T.Group(), legs: [], knees: [], feet: [], gun, freeHand, arms,
    pennants: [], actor: { skeleton: { update() {} }, dispose() {}, data: { source: 'nox-1.glb', clips: [] }, bones: [] }, armor: stubArmor, jetpackFX: stubFx, nativeSkeleton: null, targetHeight: TARGET_HEIGHT,
    get heightScale() { return heightScale; }, measuredUnscaledHeight: 1.05, weapon: 0, ready: null, isRobot: true, freeze: null,
    get clips() { return Object.keys(actions); }, get state() { return { clip: m.clip, oneShot: m.oneShot, expression: m.expr }; },
    setFootSoles() {},
    jointPositions() {
      root.updateWorldMatrix(true, true); const at = o => (o ? o.getWorldPosition(new T.Vector3()) : root.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .6 * heightScale, 0)));
      const out = { pelvis: at(bones.Hips), chest: at(bones.Spine2), head: at(bones.Head) };
      for (const side of ['Left', 'Right']) {
        const k = side.toLowerCase(); out[k + 'Hip'] = at(bones[side + 'UpLeg']); out[k + 'Knee'] = at(bones[side + 'Leg']); out[k + 'Ankle'] = at(bones[side + 'Foot']);
        out[k + 'Shoulder'] = at(bones[side + 'Arm']); out[k + 'Elbow'] = at(bones[side + 'ForeArm']); out[k + 'Wrist'] = at(bones[side + 'Hand']);
      }
      return out;
    },
    setWeapon(index) {
      weapon = index; this.weapon = index; gun.userData.setVariant(index);
      mount.position.copy(anchor); gun.rotation.set(0, 0, 0);
    },
    setLevel(n) { level = clamp(Math.floor(Number(n) || 1), 1, 10); gun.userData.setLevel(level); },
    get equipmentLevel() { return level; }, get visibleParts() { return model ? 1 : 0; }, get batchCount() { return 1; },
    hit(strength = 1) { m.hurt = .45; express(EXPRESSION.doubt, .6); if (actions.nox_hit && !m.oneShot) oneShot('nox_hit', { fade: .05, scale: 1.2 }); return strength; },
    animate(time, moving, recoil = 0, reload = 0, trigger = 0, dt = .016, flight = {}) {
      dt = clamp(dt, 0, .08);
      if (!model) return;
      if (dt === 0) { model.updateMatrixWorld(true); return; }
      if (api.freeze) { fadeTo(api.freeze.clip, { fade: 0, scale: 0 }); if (m.action) m.action.time = api.freeze.time || 0; }   // inspection hook (tests, captures)
      else if (flight.preview) { fadeTo('nox_idle', { fade: .3 }); }
      else locomotion(flight, dt);
      mixer.update(api.freeze ? 0 : dt);
      if (m.exprHold > 0) { m.exprHold -= dt; if (m.exprHold <= 0) m.expr = trigger > .1 ? EXPRESSION.grin : EXPRESSION.calm; }
      setFace(trigger > .1 && m.expr === EXPRESSION.calm ? EXPRESSION.grin : m.expr);
      body.updateMatrixWorld(true);
      // Weapon: follows the chest, drops into a low carry when nothing is being aimed or reloaded.
      root.updateMatrixWorld(true);
      const chest = root.worldToLocal((bones.Spine2 || model).getWorldPosition(new T.Vector3())), delta = chest.clone().sub(chestRest);
      const aiming = trigger > .1 || !!flight.firing || !!flight.aim;
      const meleeWeapon = !!WEAPON_FRAME[weapon]?.melee;
      const lower = !aiming && !reload && !meleeWeapon && !flight.airborne && !flight.crouched && !flight.slide;
      carry += (Number(lower) - carry) * (1 - Math.exp(-dt * 7));
      mount.position.copy(anchor).add(delta); mount.position.z += recoil * .06;
      // Low carry: the weapon hangs at the right hip, so the right hand follows it and the left arm keeps the animation. Pulling
      // both hands to a weapon in front of the chest folded the arms across it.
      const dual = !!WEAPON_FRAME[weapon]?.dual;
      if (carry > .001 && !dual) mount.position.x += carry * .1, mount.position.y -= carry * .2, mount.position.z += carry * .08;
      gun.rotation.x = clamp(reload, 0, 1) * Math.PI / 2 + recoil * .17 + (flight.aimPitch || 0) - carry * (moving ? .5 : .85);
      if (meleeWeapon) { const slash = flight.saberSwing || {}; gun.rotation.set((slash.x || 0) - .12, slash.y || 0, slash.z || 0); } else gun.rotation.y = gun.rotation.z = 0;
      if (flight.arcArm && !meleeWeapon) mount.position.y -= .05;
      mount.visible = !flight.unarmed;
      gun.userData.animateHands?.(trigger, .18, reload, dt);
      for (const glove of [gun.userData.hand, gun.userData.support]) if (glove) glove.visible = false;   // the robot's own hands hold the weapon
      mount.updateMatrixWorld(true);
      if (!flight.unarmed) { solveArm(1, dt, true); solveArm(0, dt, supported() && !flight.arcArm && (carry < .35 || dual)); }
      model.updateMatrixWorld(true);
    },
    dispose() { mixer?.stopAllAction(); model?.traverse(o => { o.geometry?.dispose?.(); }); gun.userData.disposeDynamic?.(); }
  };

  gun.scale.setScalar(GUN_WORLD_SCALE / heightScale);
  api.setWeapon(0); api.setLevel(1);
  api.ready = loadNoxAsset().then(gltf => {
    model = gltf.scene; body.add(model);
    const names = new Set(); model.traverse(o => { if (o.isBone) { bones[o.name.replace(/^mixamorig:?/, '')] = o; bones[o.name] = o; } if (o.isMesh) o.frustumCulled = false; });
    bones.GripL = model.getObjectByName('CARG1_Grip_L'); bones.GripR = model.getObjectByName('CARG1_Grip_R');
    applyRobotVariant({}, root, model);
    model.traverse(o => { if (o.isMesh) for (const mat of [].concat(o.material)) if (mat?.name === 'Visiere') face = mat; });
    mixer = new T.AnimationMixer(model);
    const defs = gltf.parser.json.animations || [];
    for (const clip of gltf.animations) {
      if (!clip.name.startsWith('nox_')) continue;
      actions[clip.name] = mixer.clipAction(clip); extras[clip.name] = defs.find(d => d.name === clip.name)?.extras || {};
    }
    // Stand, measure, size.
    fadeTo('nox_idle', { fade: 0 }); mixer.update(0); root.scale.setScalar(1); root.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(model, true); const measured = Math.max(.5, box.max.y - Math.min(0, box.min.y));
    api.measuredUnscaledHeight = measured; heightScale = TARGET_HEIGHT / measured; gun.scale.setScalar(GUN_WORLD_SCALE / heightScale);
    chestRest.copy(root.worldToLocal((bones.Spine2 || model).getWorldPosition(new T.Vector3())));
    api.nativeSkeleton = model.getObjectByProperty('isSkinnedMesh', true)?.skeleton || null;
    api.head = bones.Head || api.head; api.hips = bones.Hips || root; api.legs = ['Left', 'Right'].map(s => bones[s + 'UpLeg']);
    api.knees = ['Left', 'Right'].map(s => bones[s + 'Leg']); api.feet = ['Left', 'Right'].map(s => bones[s + 'Foot']);
    arms[0].upper = bones.LeftArm; arms[1].upper = bones.RightArm;
    mount.position.copy(anchor); mount.visible = true;
    return api;
  });
  return api;
}
