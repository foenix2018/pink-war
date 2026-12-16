// Logique humaine du PNJ civil. Module pur : une routine de journée (attendre, bavarder, marcher, faire la queue), du savoir-vivre
// (distance personnelle, regard vers le joueur qui passe, vers l'interlocuteur) et des réflexes (coup de feu : on regarde, on se
// baisse, puis on fuit vers l'abri le plus proche en s'écartant de la source ; on ne revient que lorsque le calme est revenu).
// Monde : {time, player:{x,z}, shelters:[{x,z,r}], noises:[{x,z,loud,t}], blocked?(x,z,r)}
// Intention : {vx,vz,gait:'stop'|'walk'|'run', yaw, crouch, look:{x,y?,z}|null, activity, say}
export const CIVIL_TUNING = Object.freeze({walk: [1.0, 1.35], run: 3.6, personalSpace: 0.9, noticeRange: 7, panicRange: 55, calmAfter: 14, turnRate: 3});
export function mulberry32(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const wrap = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
const yawTo = (fx, fz, tx, tz) => Math.atan2(-(tx - fx), -(tz - fz));

export const CIVIL_LINES = Object.freeze({
 panic: ['Ils tirent ! Partez !', 'Baissez-vous !', 'Aux abris !', 'Pas par là, pas par là !'],
 calm: ['C’est fini ?', 'Restez cachés encore un peu.'],
 curious: ['Qu’est-ce qui se passe ?']
});

// Un « groupe » rassemble des civils qui se font face (bavardage) ; une « file » les range le long d'un axe.
export function createCivilWorld(seed = 1) {
 const rng = mulberry32(seed), people = [], groups = [];
 return {
  people, groups, rng,
  add(p) { people.push(p); return p; },
  group(ids, cx, cz, radius = 0.9) {
   const members = ids.map(id => people.find(p => p.id === id)).filter(Boolean);
   members.forEach((p, i) => { const a = (i / members.length) * Math.PI * 2; p.home = {x: cx + Math.cos(a) * radius, z: cz + Math.sin(a) * radius}; p.group = {cx, cz, members}; p.activity = 'chat'; });
   groups.push({cx, cz, members}); return groups[groups.length - 1];
  },
  queue(ids, x0, z0, dx, dz, gap = 0.75) {
   const members = ids.map(id => people.find(p => p.id === id)).filter(Boolean);
   members.forEach((p, i) => { p.home = {x: x0 + dx * gap * i, z: z0 + dz * gap * i}; p.queueFront = {x: x0 - dx, z: z0 - dz}; p.activity = 'queue'; p.group = null; });
  }
 };
}

export function createCivilBrain({id, x = 0, z = 0, yaw = 0, home = null, route = null, activity = 'idle', seed = 1, nerve = 0.5} = {}) {
 const rng = mulberry32(seed * 104729 + 7), TU = CIVIL_TUNING;
 const p = {id, x, z, yaw, vx: 0, vz: 0, home: home || {x, z}, route, routeIndex: 0, activity, mood: 'calm', nerve, group: null,
  danger: null, dangerT: -99, shelter: null, wait: rng() * 4, speed: TU.walk[0] + rng() * (TU.walk[1] - TU.walk[0]), lookT: 0, rng, crouch: false, lastSay: -99, say: null, queueFront: null};

 const turnTo = (target, dt, rate = TU.turnRate) => { p.yaw = wrap(p.yaw + clamp(wrap(target - p.yaw), -rate * dt, rate * dt)); };
 function go(tx, tz, gait, dt, w) {
  const d = dist(p.x, p.z, tx, tz);
  if (d < 0.2) { p.vx = p.vz = 0; return d; }
  const sp = gait === 'run' ? TU.run : p.speed;
  let dx = (tx - p.x) / d, dz = (tz - p.z) / d;
  // distance personnelle : on s'écarte de celui qu'on va frôler
  const hx = dx, hz = dz;
  for (const o of w.people || []) {
   if (o === p || o.hp <= 0) continue;
   const od = dist(p.x, p.z, o.x, o.z), reach = TU.personalSpace * 1.7;
   if (od < reach && od > 0.01) {
    const k = 1 - od / reach, ahead = ((o.x - p.x) * hx + (o.z - p.z) * hz) / od;
    dx += (p.x - o.x) / od * 0.8 * k; dz += (p.z - o.z) / od * 0.8 * k;
    if (ahead > 0.3) { dx += -hz * 1.1 * k; dz += hx * 1.1 * k; }   // on se croise par la droite
   }
  }
  const n = Math.hypot(dx, dz) || 1; dx /= n; dz /= n;
  if (w.blocked && w.blocked(p.x + dx * (sp * dt + 0.3), p.z + dz * (sp * dt + 0.3), 0.3)) {
   for (const a of [0.8, -0.8, 1.6, -1.6]) { const c = Math.cos(a), s = Math.sin(a), nx = dx * c - dz * s, nz = dx * s + dz * c; if (!w.blocked(p.x + nx * (sp * dt + 0.3), p.z + nz * (sp * dt + 0.3), 0.3)) { dx = nx; dz = nz; break; } }
  }
  p.vx = dx * sp; p.vz = dz * sp;
  return d;
 }

 function update(dt, w) {
  const t = w.time, out = {vx: 0, vz: 0, gait: 'stop', yaw: p.yaw, crouch: false, look: null, activity: p.activity, say: null, mood: p.mood};
  p.vx = p.vz = 0; p.say = null;
  // ---- réflexes : un coup de feu fait lever la tête, puis déclenche la fuite si la source est proche ou si on a les nerfs fragiles
  for (const n of w.noises || []) {
   if (!n.loud) continue;
   const d = dist(p.x, p.z, n.x, n.z);
   if (d < TU.panicRange && t - (n.t ?? t) < 1) {
    p.danger = {x: n.x, z: n.z}; p.dangerT = t;
    if (p.mood === 'calm') { p.mood = 'startled'; p.moodT = t; }
   }
  }
  if (p.mood === 'startled' && t - p.moodT > 0.5 + p.nerve * 0.7) {
   const d = p.danger ? dist(p.x, p.z, p.danger.x, p.danger.z) : 99;
   p.mood = d < 22 || p.nerve > 0.6 ? 'panic' : 'wary'; p.moodT = t;
   if (p.mood === 'panic') { p.say = CIVIL_LINES.panic[Math.floor(rng() * CIVIL_LINES.panic.length)]; chooseShelter(w); }
  }
  if (p.mood === 'panic') {
   if (p.shelter && dist(p.x, p.z, p.shelter.x, p.shelter.z) < Math.max(0.6, p.shelter.r || 0.6)) { p.mood = 'hiding'; p.moodT = t; }
   else if (p.shelter) { go(p.shelter.x, p.shelter.z, 'run', dt, w); turnTo(Math.atan2(-p.vx, -p.vz), dt, 7); out.gait = 'run'; }
   else { // pas d'abri : on s'éloigne de la source
    const a = p.danger ? yawTo(p.danger.x, p.danger.z, p.x, p.z) : p.yaw, f = {x: -Math.sin(a), z: -Math.cos(a)};
    go(p.x + f.x * 6, p.z + f.z * 6, 'run', dt, w); turnTo(Math.atan2(-p.vx, -p.vz), dt, 7); out.gait = 'run';
    if (t - p.moodT > 8) { p.mood = 'hiding'; p.moodT = t; }
   }
  } else if (p.mood === 'hiding') {
   out.crouch = true; p.crouch = true;
   if (p.danger) out.look = {x: p.danger.x, z: p.danger.z};
   if (t - p.dangerT > TU.calmAfter) { p.mood = 'wary'; p.moodT = t; p.say = CIVIL_LINES.calm[0]; p.crouch = false; }
  } else if (p.mood === 'wary') {
   if (p.danger) out.look = {x: p.danger.x, z: p.danger.z};
   if (t - p.moodT > 6) { p.mood = 'calm'; p.danger = null; p.shelter = null; }
   // on reste sur place, sans reprendre sa routine tout de suite
  } else if (p.mood === 'startled') {
   if (p.danger) { turnTo(yawTo(p.x, p.z, p.danger.x, p.danger.z), dt, 6); out.look = {x: p.danger.x, z: p.danger.z}; }
  } else {
   // ---- routine
   switch (p.activity) {
    case 'chat': {
     const g = p.group;
     if (g && dist(p.x, p.z, p.home.x, p.home.z) > 0.35) { go(p.home.x, p.home.z, 'walk', dt, w); turnTo(Math.atan2(-p.vx, -p.vz), dt); out.gait = 'walk'; }
     else if (g) {
      // chacun regarde celui qui parle ; le tour de parole tourne toutes les 3 à 6 s
      const idx = g.members.indexOf(p), speaker = g.members[Math.floor((t / 4.5 + g.cx * 0.13) % g.members.length)] || p;
      const target = speaker === p ? g.members[(idx + 1) % g.members.length] : speaker;
      turnTo(yawTo(p.x, p.z, target.x, target.z), dt, 2); out.look = {x: target.x, z: target.z};
      out.speaking = speaker === p;
     }
     break;
    }
    case 'queue': {
     if (dist(p.x, p.z, p.home.x, p.home.z) > 0.3) { go(p.home.x, p.home.z, 'walk', dt, w); turnTo(Math.atan2(-p.vx, -p.vz), dt); out.gait = 'walk'; }
     else if (p.queueFront) turnTo(yawTo(p.x, p.z, p.queueFront.x, p.queueFront.z), dt, 2);
     break;
    }
    case 'walk': {
     if (!route || route.length === 0) break;
     const wp = route[p.routeIndex % route.length];
     if (p.wait > 0) { p.wait -= dt; break; }
     const d = go(wp.x, wp.z, 'walk', dt, w);
     if (d < 0.5) { p.routeIndex++; p.wait = wp.wait ?? rng() * 2; }
     else { turnTo(Math.atan2(-p.vx, -p.vz), dt); out.gait = 'walk'; }
     break;
    }
    default: { // idle : on attend, on se tourne parfois, on regarde ce qui bouge
     p.wait -= dt;
     if (p.wait <= 0) { p.wait = 3 + rng() * 6; p.idleYaw = p.yaw + (rng() - 0.5) * 1.6; }
     if (p.idleYaw !== undefined) turnTo(p.idleYaw, dt, 1);
    }
   }
   // curiosité : le joueur qui passe à portée attire le regard (sans interrompre la routine)
   const pl = w.player;
   if (pl && dist(p.x, p.z, pl.x, pl.z) < TU.noticeRange) { out.look = {x: pl.x, z: pl.z}; }
  }
  p.x += p.vx * dt; p.z += p.vz * dt;
  out.vx = p.vx; out.vz = p.vz; out.yaw = p.yaw; out.say = p.say; out.mood = p.mood; out.activity = p.activity; out.crouch = out.crouch || false;
  return out;
 }

 function chooseShelter(w) {
  let best = null, sc = -1e9;
  for (const s of w.shelters || []) {
   const dm = dist(p.x, p.z, s.x, s.z), dd = p.danger ? dist(s.x, s.z, p.danger.x, p.danger.z) : 20;
   // un bon abri est proche de moi, loin de la source, et ne m'oblige pas à courir vers elle
   const towards = p.danger ? (dist(p.x, p.z, p.danger.x, p.danger.z) - dd) : 0;
   const s_ = dd * 0.8 - dm * 1.2 - Math.max(0, towards) * 2;
   if (dm < 45 && s_ > sc) { sc = s_; best = s; }
  }
  p.shelter = best;
 }
 p.update = update;
 return p;
}
