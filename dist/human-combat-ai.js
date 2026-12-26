// Intelligence de combat des soldats humains d'ORDRE. Module pur (aucun import) : il lit un monde minimal, rend une intention.
// Un soldat n'est pas un robot : il perçoit (vue en cône, bruit, mémoire du dernier contact), réagit avec un temps de réaction
// propre, cherche un couvert qui le cache vraiment, tire par rafales depuis ce couvert, recharge à l'abri, coordonne un
// appui et un débordement avec son escouade, se replie quand le moral tombe et fouille quand il perd le contact.
//
// Monde attendu (w) : {time, player:{x,z,vx,vz,crouched}, los(ax,az,bx,bz,low?)->bool, blocked(x,z,r)->bool,
//   cover:[{x,z,low,r}], noises:[{x,z,loud,t}] (depuis le dernier appel de ce soldat), night?:0..1}
// Intention rendue : {vx,vz,gait:'stop'|'walk'|'run', yaw, aiming, crouch, fire, spread, reload, bark, state, look}
export const SOLDIER_TUNING = Object.freeze({
 sightRange: 34, sightFov: Math.PI * 0.62, closeFov: Math.PI, closeRange: 6, hearRange: 38, quietHearRange: 9,
 walk: 1.35, run: 3.9, turnRate: 4.2, burst: [2, 5], fireGap: 0.085, mag: 30, reloadTime: 2.3,
 coverHold: [1.1, 2.6], peek: [0.9, 2.2], memory: 14, searchTime: 7, retreatMorale: 0.28
});

export function mulberry32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
// yaw du jeu : 0 regarde −Z, l'avant vaut (−sin yaw, −cos yaw)
export const yawTo = (fx, fz, tx, tz) => Math.atan2(-(tx - fx), -(tz - fz));
const forward = yaw => ({x: -Math.sin(yaw), z: -Math.cos(yaw)});

export const BARKS = Object.freeze({
 contact: ['Contact !', 'On a un visuel !', 'Il est là, ouvrez le feu !', 'Hostile en vue !'],
 flank: ['Je prends le flanc.', 'Je contourne par la droite !', 'Couvrez-moi, je déborde.'],
 suppress: ['Je tiens la position !', 'Feu de couverture !', 'Je l’épingle, allez-y !'],
 reload: ['Je recharge !', 'Rechargement, couvrez !'],
 hit: ['Touché !', 'Je suis touché !', 'Aah — position compromise !'],
 down: ['Homme à terre !', 'On a perdu un homme !'],
 retreat: ['Repli ! Repli !', 'On décroche, tous à couvert arrière.'],
 lost: ['Je l’ai perdu.', 'Plus de visuel, on fouille.'],
 heard: ['Bruit à l’est — restez prêts.', 'Qui va là ?', 'J’ai entendu quelque chose.'],
 order: ['Escouade, on se resserre !', 'Restez groupés, avancez par bonds.']
});

export function createSquad(seed = 1) {
 const rng = mulberry32(seed), members = [];
 const bb = {contact: null, roles: new Map(), lastBark: -9, alarm: 0, downs: 0, flankTarget: null};
 return {
  members, bb, rng,
  add(m) { members.push(m); return m; },
  alive() { return members.filter(m => m.hp > 0); },
  // un soldat qui voit le joueur partage la position : les autres l'apprennent après un délai radio
  share(from, w) { bb.contact = {x: w.player.x, z: w.player.z, t: w.time, by: from.id}; },
  assign(w) {
   const alive = this.alive().filter(m => m.state === 'engage' || m.state === 'flank');
   if (!bb.contact || alive.length === 0) return;
   // les rôles se donnent une fois par contact et se gardent au moins 8 s (sinon chacun change d'avis à chaque pas)
   const holders = [...bb.roles.keys()];
   if (holders.length && w.time - (bb.rolesT ?? -99) < 8 && alive.every(m => bb.roles.has(m.id)) && holders.every(id => members.find(m => m.id === id)?.hp > 0)) return;
   bb.rolesT = w.time;
   const px = bb.contact.x, pz = bb.contact.z;
   const troops = alive.filter(m => m.rank !== 'officer').sort((a, b) => dist(a.x, a.z, px, pz) - dist(b.x, b.z, px, pz));
   const set = (m, role) => { if (bb.roles.get(m.id) !== role) { bb.roles.set(m.id, role); m.onRole?.(role); } };
   for (const m of alive) if (m.rank === 'officer') set(m, 'command');
   troops.forEach((m, i) => {
    const far = dist(m.x, m.z, px, pz);
    const flanker = i === troops.length - 1 && i > 0 && far > (troops.length >= 3 ? 9 : 11);
    set(m, flanker ? 'flank' : 'suppress');
   });
   if (troops.length === 1) set(troops[0], 'suppress');
  }
 };
}

export function createSoldierBrain({id, squad, x = 0, z = 0, yaw = 0, rank = 'trooper', skill = 0.6, post = null, route = null, seed = 1} = {}) {
 const rng = mulberry32(seed * 7919 + 13), TU = SOLDIER_TUNING;
 const m = {
  id, squad, x, z, yaw, rank, skill, post, route, routeIndex: 0, hp: 1, morale: 1, state: 'guard', since: 0, vx: 0, vz: 0,
  mag: TU.mag, reloadLeft: 0, peek: null, burstLeft: 0, burstGap: 0, exposed: false, phaseT: 0, ducked: true,
  react: 0.28 + (1 - skill) * 0.55 + rng() * 0.2, alert: 0, memory: null, cover: null, coverT: 0, lastHit: -9, searchUntil: 0,
  aimErr: 0.18, onTarget: 0, scan: rng() * 6, bark: null, lastBark: -9, flankPoint: null, rng
 };
 squad?.add(m);

 const say = (kind, w, force = false) => {
  if (!force && w.time - m.lastBark < 3.2) return;
  const list = BARKS[kind]; m.bark = list[Math.floor(rng() * list.length)]; m.lastBark = w.time; m.barkKind = kind;
 };
 const toState = (s, w) => { if (m.state !== s) { m.state = s; m.since = w.time; m.phaseT = 0; if (s === 'engage' && !m.cover) m.cover = null; } };

 function sees(w) {
  const p = w.player, d = dist(m.x, m.z, p.x, p.z), f = forward(m.yaw);
  const range = TU.sightRange * (1 - 0.45 * (w.night || 0)) * (p.crouched ? 0.75 : 1);
  if (d > range) return {seen: false, d};
  const ang = Math.abs(wrap(yawTo(m.x, m.z, p.x, p.z) - m.yaw));
  const fov = d < TU.closeRange ? TU.closeFov : TU.sightFov;
  if (ang > fov * 0.5) return {seen: false, d};
  return {seen: w.los(m.x, m.z, p.x, p.z, p.crouched), d, ang};
 }

 // Un couvert est bon s'il coupe la ligne vers la menace, n'est ni trop près ni trop loin, et n'est pas déjà pris par un coéquipier.
 function chooseCover(w, threat, flank = false) {
  let best = null, score = -1e9;
  const taken = new Set(squad ? squad.members.filter(o => o !== m && o.cover).map(o => o.cover) : []);
  for (const c of w.cover || []) {
   if (taken.has(c)) continue;
   const dp = dist(c.x, c.z, threat.x, threat.z), dm = dist(m.x, m.z, c.x, c.z);
   if (dp < 5 || dp > TU.sightRange - 3 || dm > 24) continue;
   const hidden = !w.los(c.x, c.z, threat.x, threat.z, c.low);   // un couvert qui n'abrite pas n'en est pas un
   let s = (hidden ? 40 : -20) - dm * 1.1 - Math.abs(dp - 14) * 0.5 + (c.low ? 4 : 0);
   if (flank) { const ang = Math.abs(wrap(yawTo(threat.x, threat.z, c.x, c.z) - yawTo(threat.x, threat.z, m.x, m.z))); if (ang < 0.45 || dm < 5) continue; s += ang * 8; }
   if (squad) for (const o of squad.members) if (o !== m && o.hp > 0 && dist(o.x, o.z, c.x, c.z) < 2.2) s -= 10;
   if (s > score) { score = s; best = c; }
  }
  return best;
 }

 // Dispersion (rad) : l'adresse du tireur, la distance, la vitesse de la cible, le temps passé sur elle ; plus large en tirant sans appui.
 function spreadFor(v, p, unsteady) {
  const speedPenalty = Math.min(0.12, Math.hypot(p.vx || 0, p.vz || 0) * 0.02), distance = (v.d || 0) / TU.sightRange;
  return Math.max(0.012, (m.aimErr * (1.25 - m.skill) + distance * 0.06 + speedPenalty - clamp(m.onTarget, 0, 1.5) * 0.04) * unsteady);
 }

 function findPeek(w, c, tp) {
  const dx = tp.x - c.x, dz = tp.z - c.z, n = Math.hypot(dx, dz) || 1, px = -dz / n, pz = dx / n;
  for (const k of [1.0, 1.6, 2.2, 2.9, 3.6]) for (const side of (m.id.length % 2 ? [1, -1] : [-1, 1])) {
   const x = c.x + px * k * side, z = c.z + pz * k * side;
   const x2 = c.x + px * (k - 0.45) * side, z2 = c.z + pz * (k - 0.45) * side;   // marge : le point doit voir, et 45 cm avant aussi
   if (!(w.blocked && w.blocked(x, z, 0.35)) && w.los(x, z, tp.x, tp.z, false) && w.los(x2, z2, tp.x, tp.z, false)) return {x, z};
  }
  return null;
 }

 function move(tx, tz, gait, w, dt, face = null) {
  const d = dist(m.x, m.z, tx, tz);
  if (d < 0.25 || gait === 'stop') { m.vx = m.vz = 0; return d; }
  const sp = gait === 'run' ? TU.run : TU.walk;
  let dx = (tx - m.x) / d, dz = (tz - m.z) / d;
  // contournement : si le pas est bloqué on essaie ±40° puis ±80°
  const step = sp * dt + 0.35;
  if (w.blocked && w.blocked(m.x + dx * step, m.z + dz * step, 0.35)) {
   for (const a of [0.7, -0.7, 1.4, -1.4]) {
    const c = Math.cos(a), s = Math.sin(a), nx = dx * c - dz * s, nz = dx * s + dz * c;
    if (!w.blocked(m.x + nx * step, m.z + nz * step, 0.35)) { dx = nx; dz = nz; break; }
   }
  }
  m.vx = dx * sp; m.vz = dz * sp;
  return d;
 }

 function turnTo(target, dt, rate = TU.turnRate) { const e = wrap(target - m.yaw); m.yaw = wrap(m.yaw + clamp(e, -rate * dt, rate * dt)); return e; }

 function update(dt, w) {
  m.bark = null; m.vx = m.vz = 0;
  const out = {vx: 0, vz: 0, gait: 'stop', yaw: m.yaw, aiming: false, crouch: false, fire: false, spread: 0, reload: false, bark: null, state: m.state, look: null};
  if (m.hp <= 0) { m.state = 'dead'; out.state = 'dead'; return out; }
  const t = w.time, p = w.player;
  m.phaseT += dt;
  // ---- bruits : on tourne la tête vers eux, on prépare l'arme, on n'attaque pas à l'aveugle
  for (const n of w.noises || []) {
   const d = dist(m.x, m.z, n.x, n.z), range = n.loud ? TU.hearRange : TU.quietHearRange;
   if (d <= range && t - (n.t ?? t) < 1) {
    m.memory = {x: n.x, z: n.z, t, vx: 0, vz: 0, source: 'noise'};
    if (m.state === 'guard') { toState('alert', w); say('heard', w); }
    m.alert = Math.max(m.alert, 0.5);
   }
  }
  // ---- vue : l'attention monte tant que la cible est dans le cône ; elle retombe sinon
  const v = sees(w);
  if (v.seen) m.alert = Math.min(1.4, m.alert + dt * (0.9 + 2.2 * (1 - clamp(v.d / TU.sightRange, 0, 1))) * (p.crouched ? 0.6 : 1));
  else m.alert = Math.max(0, m.alert - dt * 0.35);
  const spotted = v.seen && m.alert >= m.react;
  if (spotted) {
   const fresh = !m.memory || m.memory.source === 'noise' || t - m.memory.t > 1.2;
   m.memory = {x: p.x, z: p.z, t, vx: p.vx || 0, vz: p.vz || 0, source: 'sight'};
   squad?.share(m, w);
   if (m.state !== 'engage' && m.state !== 'flank' && m.state !== 'retreat') { toState('engage', w); say('contact', w); }
   if (fresh && squad) for (const o of squad.members) if (o !== m && o.hp > 0 && !o.memory) o.memory = {x: p.x, z: p.z, t: t + 0.6, vx: 0, vz: 0, source: 'radio'};
  } else if (squad?.bb.contact && t - squad.bb.contact.t < 3 && (m.state === 'guard' || m.state === 'alert' || m.state === 'search')) {
   m.memory = {x: squad.bb.contact.x, z: squad.bb.contact.z, t, vx: 0, vz: 0, source: 'radio'};
   toState('alert', w);
  }
  if (squad) squad.assign(w);
  const role = squad?.bb.roles.get(id) || 'suppress';
  const recent = m.memory && t - m.memory.t < TU.memory;

  // ---- moral : touches, camarades tombés, isolement
  const downs = squad ? squad.members.filter(o => o.hp <= 0).length : 0, alive = squad ? squad.alive().length : 1;
  m.morale = clamp(m.hp * 0.7 + 0.3 - downs * 0.14 - (alive <= 1 && downs > 0 ? 0.15 : 0) + 0.12 * (rank === 'officer' ? 1 : 0), 0, 1);
  if ((m.state === 'engage' || m.state === 'flank') && m.morale < TU.retreatMorale && m.hp > 0) { toState('retreat', w); say('retreat', w, true); }
  if (m.state === 'retreat' && m.morale > TU.retreatMorale + 0.25 && t - m.since > 6) toState(recent ? 'engage' : 'search', w);

  switch (m.state) {
   case 'guard': {
    if (route && route.length) {
     const wp = route[m.routeIndex % route.length], d = move(wp.x, wp.z, 'walk', w, dt);
     if (d < 0.5) { m.routeIndex++; }
     if (m.vx || m.vz) turnTo(Math.atan2(-m.vx, -m.vz), dt, 2.4);
     out.gait = 'walk';
    } else if (post) {
     const d = dist(m.x, m.z, post.x, post.z);
     if (d > 0.4) { move(post.x, post.z, 'walk', w, dt); turnTo(Math.atan2(-m.vx, -m.vz), dt, 3); out.gait = 'walk'; }
     else { m.scan += dt; turnTo((post.yaw ?? m.yaw) + Math.sin(m.scan * 0.4) * 0.9, dt, 1.2); }
    } else { m.scan += dt; turnTo(m.yaw + Math.sin(m.scan * 0.5) * 0.02, dt, 1); }
    out.look = {yawOffset: Math.sin(m.scan * 0.7) * 0.5};
    break;
   }
   case 'alert': {
    // on avance prudemment vers l'origine du bruit, arme prête, et on se met à l'abri si on prend un tir
    const mem = m.memory;
    if (!mem || t - mem.t > 9) { toState('guard', w); break; }
    const d = move(mem.x, mem.z, 'walk', w, dt);
    turnTo(Math.atan2(-(mem.x - m.x), -(mem.z - m.z)), dt, 3);
    out.aiming = true; out.gait = d > 2 ? 'walk' : 'stop';
    if (d < 2.5 && t - mem.t > 4) toState('search', w);
    break;
   }
   case 'search': {
    const mem = m.memory;
    if (!mem) { toState('guard', w); break; }
    m.scan += dt;
    const ex = mem.x + (mem.vx || 0) * clamp(t - mem.t, 0, 2.5), ez = mem.z + (mem.vz || 0) * clamp(t - mem.t, 0, 2.5);
    const d = move(ex, ez, 'walk', w, dt);
    if (d <= 0.5 || t - m.since > TU.searchTime) { turnTo(m.yaw + Math.sin(m.scan * 1.3) * 0.8, dt, 2.2); out.gait = 'stop'; if (t - m.since > TU.searchTime + 4) { m.memory = null; toState('guard', w); say('lost', w); } }
    else { turnTo(Math.atan2(-m.vx, -m.vz), dt, 3); out.gait = 'walk'; }
    out.aiming = true;
    break;
   }
   case 'engage':
   case 'flank': {
    const mem = m.memory;
    if (!recent) { m.flankDone = false; toState('search', w); say('lost', w); break; }
    const tp = {x: mem.x, z: mem.z};
    if (role === 'flank' && m.state !== 'flank' && !m.flankDone && v.d > 9) { toState('flank', w); say('flank', w, true); m.flankPoint = null; }
    if (role !== 'flank' && m.state === 'flank') toState('engage', w);
    const face = yawTo(m.x, m.z, tp.x, tp.z);
    const hiddenNow = m.cover ? !w.los(m.cover.x, m.cover.z, tp.x, tp.z, m.cover.low) : false;
    const needCover = !m.cover || t - m.coverT > 9 || (!hiddenNow && t - m.coverT > 2.5);
    if (m.state === 'flank') {
     if (!m.flankPoint) {
      const c = chooseCover(w, tp, true), r = Math.max(8, dist(m.x, m.z, tp.x, tp.z)), a = yawTo(tp.x, tp.z, m.x, m.z) + (m.id.length % 2 ? 1 : -1) * 1.0;
      m.flankPoint = c || {x: tp.x - Math.sin(a) * r, z: tp.z - Math.cos(a) * r}; m.cover = c || null; m.coverT = t;
     }
     const d = move(m.flankPoint.x, m.flankPoint.z, 'run', w, dt);
     turnTo(Math.atan2(-m.vx, -m.vz), dt, 5); out.gait = 'run';
     if (d < 1) { m.flankDone = true; toState('engage', w); }
     break;
    }
    if (needCover) { m.cover = chooseCover(w, tp); m.coverT = t; m.ducked = true; m.phaseT = 0; }
    const c = m.cover;
    if (c) {
     const d = dist(m.x, m.z, c.x, c.z), peeking = !m.ducked && m.peek;
     if (d > 0.5 && !peeking) { m.peek = null; move(c.x, c.z, 'run', w, dt); turnTo(Math.atan2(-m.vx, -m.vz), dt, 6); out.gait = 'run'; out.aiming = false; break; }
     // à couvert : on se découvre pour tirer, on se baisse pour recharger et attendre
     m.cover = c;
     out.crouch = c.low ? m.ducked || m.reloadLeft > 0 : m.ducked;
     if (m.reloadLeft > 0) { m.reloadLeft -= dt; out.crouch = true; out.reload = false; turnTo(face, dt, 1.5); if (m.reloadLeft <= 0) m.mag = TU.mag; break; }
     if (m.mag <= 0) { m.reloadLeft = TU.reloadTime; out.reload = true; say('reload', w); m.ducked = true; break; }
     if (m.ducked) {
      m.peek = null;
      if (m.phaseT > TU.coverHold[0] + rng() * (TU.coverHold[1] - TU.coverHold[0]) * (1.3 - m.morale)) { m.ducked = false; m.phaseT = 0; m.burstLeft = Math.round(TU.burst[0] + rng() * (TU.burst[1] - TU.burst[0])); }
     } else {
      out.aiming = true; out.crouch = c.low;
      // couvert haut : on ne tire pas à travers, on se penche au bord là où la vue se dégage
      if (!v.seen && !c.low && !m.peek) m.peek = findPeek(w, c, tp);
      if (m.peek && !v.seen) { move(m.peek.x, m.peek.z, 'walk', w, dt); out.gait = 'walk'; }
      const e = turnTo(face, dt), tol = 0.12 + (1 - m.skill) * 0.1;
      m.onTarget = Math.abs(e) < tol && v.seen ? m.onTarget + dt : Math.max(0, m.onTarget - dt * 2);
      if (m.burstLeft > 0 && Math.abs(e) < tol && v.seen) {
       m.burstGap -= dt;
       if (m.burstGap <= 0) {
        m.burstGap = TU.fireGap; m.burstLeft--; m.mag--; out.fire = true;
        out.spread = spreadFor(v, p, 1);
       }
      } else if (m.burstLeft <= 0 || m.phaseT > TU.peek[1] + 1.5) { m.ducked = true; m.phaseT = 0; m.peek = null; }
      if (role === 'suppress' && squad && squad.members.some(o => o.state === 'flank' && o.hp > 0)) say('suppress', w);
     }
    } else {
     // pas de couvert : on recule en tirant plutôt que de rester planté en terrain découvert
     out.aiming = true; const e = turnTo(face, dt);
     const d = v.d || dist(m.x, m.z, tp.x, tp.z);
     const f = forward(face);
     if (d < 7) { move(m.x - f.x * 4, m.z - f.z * 4, 'walk', w, dt); out.gait = 'walk'; }
     else { const side = (Math.floor(t / 2.2 + m.scan) % 2 ? 1 : -1); move(m.x - f.z * side * 3, m.z + f.x * side * 3, 'walk', w, dt); out.gait = 'walk'; }
     m.burstGap -= dt;
     if (Math.abs(e) < 0.15 && m.burstGap <= 0 && m.mag > 0 && v.seen) { m.burstGap = 0.14; m.mag--; out.fire = true; out.spread = spreadFor(v, p, 1.6); }
     if (m.mag <= 0 && m.reloadLeft <= 0) { m.reloadLeft = TU.reloadTime; out.reload = true; }
     if (m.reloadLeft > 0) { m.reloadLeft -= dt; if (m.reloadLeft <= 0) m.mag = TU.mag; }
    }
    break;
   }
   case 'retreat': {
    // on décroche vers le couvert le plus éloigné de la menace, sans tourner le dos plus que nécessaire
    const mem = m.memory || {x: p.x, z: p.z};
    if (!m.cover || m.cover.retreat !== true) {
     let best = null, sc = -1e9;
     for (const c of w.cover || []) { const dm = dist(m.x, m.z, c.x, c.z), dp = dist(c.x, c.z, mem.x, mem.z); if (dm > 25) continue; const s = dp * 1.2 - dm * 0.4 + (w.los(c.x, c.z, mem.x, mem.z, c.low) ? -15 : 8); if (s > sc) { sc = s; best = c; } }
     m.cover = best ? Object.assign({}, best, {retreat: true}) : {x: m.x - forward(yawTo(m.x, m.z, mem.x, mem.z)).x * 12, z: m.z - forward(yawTo(m.x, m.z, mem.x, mem.z)).z * 12, retreat: true, low: false};
    }
    const d = move(m.cover.x, m.cover.z, 'run', w, dt); out.gait = d > 0.5 ? 'run' : 'stop';
    if (d > 0.5) turnTo(Math.atan2(-m.vx, -m.vz), dt, 6); else { out.crouch = true; out.aiming = v.seen; turnTo(yawTo(m.x, m.z, mem.x, mem.z), dt, 3); }
    break;
   }
   default: break;
  }
  m.x += m.vx * dt; m.z += m.vz * dt;
  out.vx = m.vx; out.vz = m.vz; out.yaw = m.yaw; out.state = m.state; out.bark = m.bark;
  out.look = out.look || (m.memory ? {x: m.memory.x, z: m.memory.z} : null);
  return out;
 }

 m.update = update;
 m.hit = (dmg, w) => {
  if (m.hp <= 0) return;
  m.hp = clamp(m.hp - dmg, 0, 1); m.lastHit = w.time;
  if (m.hp <= 0) { m.state = 'dead'; squad && squad.bb.downs++; for (const o of squad?.members || []) if (o !== m && o.hp > 0 && dist(o.x, o.z, m.x, m.z) < 25) o.bark = null; return {dead: true}; }
  m.alert = 1.4; m.memory = {x: w.player.x, z: w.player.z, t: w.time, vx: 0, vz: 0, source: 'hit'};
  if (m.state === 'guard' || m.state === 'alert' || m.state === 'search') { toState('engage', w); }
  m.ducked = true; m.phaseT = 0;
  say('hit', w, true);
  return {dead: false};
 };
 return m;
}

// --- Discipline de tir du soldat de l'arène -------------------------------------------------------------------------
// Le déplacement, les couverts et les ordres d'escouade de l'arène restent ceux du moteur (`enemy-tactics`, `enemy-squads`).
// Ce volet ajoute ce qui rend le tir humain : délai de réaction, dispersion selon la distance et la vitesse de la cible,
// rafales de 2 à 5 coups, chargeur de 30 et rechargement qui laisse le joueur respirer.
export function trooperInit(e, rng = Math.random) { e.skill = 0.45 + rng() * 0.45; e.mag = SOLDIER_TUNING.mag; e.reactAt = null; e.reloadUntil = 0; e.reloadAt = -99; return e; }
export function trooperReady(e, now, seen) {
 if (!seen) { e.reactAt = null; return false; }
 e.reactAt ??= now + 0.28 + (1 - (e.skill ?? 0.6)) * 0.55;
 return now >= e.reactAt && now >= (e.reloadUntil || 0);
}
export function trooperSpread(e, distance, targetSpeed) {
 const skill = e.skill ?? 0.6;
 return Math.max(0.012, 0.18 * (1.25 - skill) * 0.35 + (distance / SOLDIER_TUNING.sightRange) * 0.06 + Math.min(0.12, targetSpeed * 0.02));
}
export function trooperAim(e, muzzle, target, targetSpeed, rng = Math.random) {
 const d = Math.hypot(target.x - muzzle.x, target.y - muzzle.y, target.z - muzzle.z), s = trooperSpread(e, d, targetSpeed) * d;
 return {x: target.x + (rng() - 0.5) * 2 * s, y: target.y + (rng() - 0.5) * 2 * s * 0.6, z: target.z + (rng() - 0.5) * 2 * s};
}
// Appelé après chaque coup : prépare le suivant. Renvoie {burst, wait, reload}.
export function trooperAfterShot(e, now, rng = Math.random) {
 e.mag = (e.mag ?? SOLDIER_TUNING.mag) - 1;
 if (e.mag <= 0) { e.mag = SOLDIER_TUNING.mag; e.reloadUntil = now + SOLDIER_TUNING.reloadTime; e.reloadAt = now; return {burst: 0, wait: SOLDIER_TUNING.reloadTime, reload: true}; }
 if (!(e.burstRemaining > 0)) {
  const [lo, hi] = SOLDIER_TUNING.burst, size = lo + Math.floor(rng() * (hi - lo + 1)) - 1;
  return {burst: Math.max(0, size), wait: 0.70 + rng() * 0.88, reload: false};
 }
 return {burst: e.burstRemaining - 1, wait: SOLDIER_TUNING.fireGap, reload: false};
}
