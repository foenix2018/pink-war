import test from 'node:test';
import assert from 'node:assert/strict';
import {createSoldierBrain, createSquad, SOLDIER_TUNING, BARKS, yawTo} from '../dist/human-combat-ai.js';
import {createCivilBrain, createCivilWorld, CIVIL_TUNING} from '../dist/human-civil-ai.js';

// Monde d'essai : boîtes pleines, vue = segment contre boîtes (les couverts bas laissent passer la vue d'un homme debout)
const box = (x, z, hx, hz, h = 2) => ({x, z, hx, hz, h});
function segHitsBox(ax, az, bx, bz, b) {
 let t0 = 0, t1 = 1; const dx = bx - ax, dz = bz - az;
 for (const [p, q, lo, hi] of [[dx, ax, b.x - b.hx, b.x + b.hx], [dz, az, b.z - b.hz, b.z + b.hz]]) {
  if (Math.abs(p) < 1e-9) { if (q < lo || q > hi) return false; } else { let a = (lo - q) / p, c = (hi - q) / p; if (a > c) [a, c] = [c, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, c); if (t0 > t1) return false; }
 }
 return true;
}
function makeWorld(boxes, player = {x: 0, z: 0, vx: 0, vz: 0, crouched: false}) {
 const w = {time: 0, player, boxes, noises: [],
  los: (ax, az, bx, bz, low) => !boxes.some(b => (low ? true : b.h >= 1.2) && segHitsBox(ax, az, bx, bz, b)),
  blocked: (x, z, r) => boxes.some(b => Math.abs(x - b.x) < b.hx + r && Math.abs(z - b.z) < b.hz + r),
  cover: boxes.map(b => ({x: b.x, z: b.z + b.hz + 0.8, low: b.h < 1.3, r: 0.5, box: b})).concat(boxes.map(b => ({x: b.x, z: b.z - b.hz - 0.8, low: b.h < 1.3, r: 0.5, box: b})))};
 return w;
}
function run(brain, w, seconds, dt = 1 / 30, hook) {
 const log = [];
 for (let i = 0; i < seconds / dt; i++) { w.time += dt; const o = brain.update(dt, w); log.push(o); hook?.(o, i, brain); w.noises = []; }
 return log;
}

test('un garde voit une cible devant lui après son temps de réaction, jamais derrière son dos', () => {
 const w = makeWorld([], {x: 0, z: -18, vx: 0, vz: 0, crouched: false});   // devant lui (il regarde −Z)
 const sq = createSquad(3), g = createSoldierBrain({id: 'a', squad: sq, x: 0, z: 0, yaw: 0, seed: 1});
 const log = run(g, w, 2);
 assert.equal(g.state, 'engage', 'doit passer en combat');
 assert.ok(log.findIndex(o => o.state === 'engage') > 5, 'pas instantané : temps de réaction');
 assert.ok(BARKS.contact.includes(log.map(o => o.bark).find(Boolean)), 'annonce le contact');
 const back = makeWorld([], {x: 0, z: 14, vx: 0, vz: 0}), g2 = createSoldierBrain({id: 'b', squad: createSquad(1), x: 0, z: 0, yaw: 0, seed: 2});
 run(g2, back, 3); assert.equal(g2.state, 'guard', 'une cible derrière lui n’est pas vue');
});

test('un mur entre eux coupe la vue ; un tir entendu met en alerte sans pour autant révéler la cible', () => {
 const w = makeWorld([box(0, -8, 4, 0.5, 2.5)], {x: 0, z: -18, vx: 0, vz: 0});
 const g = createSoldierBrain({id: 'a', squad: createSquad(1), x: 0, z: 0, yaw: 0, seed: 1});
 run(g, w, 3); assert.equal(g.state, 'guard');
 w.noises.push({x: 6, z: -15, loud: true, t: w.time}); run(g, w, 1);
 assert.equal(g.state, 'alert'); assert.ok(g.memory && g.memory.source === 'noise');
 const quiet = createSoldierBrain({id: 'q', squad: createSquad(1), x: 0, z: 0, yaw: 0, seed: 1}), w2 = makeWorld([]);
 w2.player = {x: 80, z: 80, vx: 0, vz: 0}; w2.noises.push({x: 30, z: 0, loud: false, t: 0}); run(quiet, w2, 1);
 assert.equal(quiet.state, 'guard', 'un bruit léger lointain ne dérange personne');
});

test('en combat il court à un couvert qui le cache vraiment, puis tire par rafales depuis cet abri', () => {
 const crates = [box(-3, -6, 1.2, 0.6, 1.0), box(5, -9, 1.5, 0.6, 2.2)];
 const w = makeWorld(crates, {x: 2, z: -30, vx: 0, vz: 0}), sq = createSquad(5);
 const g = createSoldierBrain({id: 'a', squad: sq, x: 0, z: 0, yaw: 0, seed: 4, skill: 0.8});
 const log = run(g, w, 18);
 assert.ok(g.cover, 'un couvert est choisi');
 assert.equal(w.los(g.cover.x, g.cover.z, w.player.x, w.player.z, g.cover.low), false, 'le couvert coupe la ligne vers la menace');
 assert.ok(log.some(o => o.gait === 'run'), 'il court vers l’abri');
 const shots = log.filter(o => o.fire);
 assert.ok(shots.length >= 4 && shots.length <= SOLDIER_TUNING.mag, 'tire sans dépasser le chargeur : ' + shots.length);
 // rafales : des séries de tirs séparées par des pauses (il se baisse entre deux)
 let bursts = 0, prev = false; for (const o of log) { if (o.fire && !prev) bursts++; prev = o.fire || (prev && !o.fire && false); }
 const idx = log.map((o, i) => o.fire ? i : -1).filter(i => i >= 0); const gaps = idx.slice(1).map((v, i) => v - idx[i]);
 assert.ok(gaps.some(gp => gp > 25), 'au moins une pause de plusieurs dixièmes de seconde entre deux rafales');
 assert.ok(log.some(o => o.crouch), 'il se baisse derrière le couvert bas');
});

test('l’arme vide se recharge à couvert, pas en terrain découvert, et prend du temps', () => {
 const w = makeWorld([box(-2, -5, 1.5, 0.6, 2.2)], {x: 1, z: -26, vx: 0, vz: 0});
 const g = createSoldierBrain({id: 'a', squad: createSquad(2), x: 0, z: 0, yaw: 0, seed: 9, skill: 0.9}); g.mag = 3;
 const log = run(g, w, 14);
 const r = log.findIndex(o => o.reload); assert.ok(r > 0, 'recharge demandée');
 assert.equal(g.mag > 3 || g.reloadLeft > 0, true);
 assert.ok(!log.slice(r, r + 20).some(o => o.fire), 'ne tire pas pendant le rechargement');
 assert.ok(log.slice(r + 1, r + 40).some(o => o.crouch), 'se baisse pour recharger');
});

test('en escouade : l’un tient en appui, un autre déborde par un flanc, l’officier commande', () => {
 const crates = [box(-4, -7, 1.5, .6, 1.1), box(0, -8, 1.2, .6, 1.1), box(6, -8, 1.5, .6, 1.1), box(12, -10, 1.5, .6, 2.2)];
 const w = makeWorld(crates, {x: 4, z: -27, vx: 0, vz: 0}), sq = createSquad(11);
 const a = createSoldierBrain({id: 'a', squad: sq, x: -2, z: 0, seed: 1}), b = createSoldierBrain({id: 'b', squad: sq, x: 2, z: 1, seed: 2}), c = createSoldierBrain({id: 'c', squad: sq, x: 6, z: 2, seed: 3}),
  o = createSoldierBrain({id: 'o', squad: sq, x: 0, z: 4, seed: 5, rank: 'officer'});
 const seen = new Set(), barks = [];
 for (let i = 0; i < 20 * 30; i++) { w.time += 1 / 30; for (const m of [a, b, c, o]) { const out = m.update(1 / 30, w); seen.add(m.id + ':' + out.state); if (out.bark) barks.push(out.bark); } }
 const roles = [...sq.bb.roles.values()];
 assert.ok(roles.includes('suppress'), 'un soldat en appui'); assert.ok(roles.includes('flank'), 'un soldat en débordement'); assert.ok(roles.includes('command'), 'l’officier commande');
 assert.ok([...seen].some(s => s.endsWith(':flank')), 'un soldat passe bien en état de débordement');
 assert.ok(barks.some(b => BARKS.flank.includes(b)), 'il annonce son mouvement');
 // la contact est partagée : tous savent où est le joueur
 for (const m of [a, b, c, o]) assert.ok(m.memory, m.id + ' connaît la position de la menace');
});

test('le moral s’effondre quand les camarades tombent : repli vers l’abri le plus éloigné de la menace', () => {
 const crates = [box(-5, -4, 1.5, .6, 2.2), box(5, 8, 1.5, .6, 2.2)];
 const w = makeWorld(crates, {x: 0, z: -22, vx: 0, vz: 0}), sq = createSquad(6);
 const a = createSoldierBrain({id: 'a', squad: sq, x: 0, z: 0, seed: 1}), b = createSoldierBrain({id: 'b', squad: sq, x: 2, z: 0, seed: 2}), c = createSoldierBrain({id: 'c', squad: sq, x: -2, z: 0, seed: 3});
 run(a, w, 3); run(b, w, 3);
 b.hit(1, w); c.hit(1, w);          // deux hommes à terre
 a.hit(0.5, w);
 const log = run(a, w, 8);
 assert.equal(a.state, 'retreat'); assert.ok(BARKS.retreat.includes(log.map(o => o.bark).find(Boolean)) || a.lastBark > 0);
 const d0 = Math.hypot(a.x - w.player.x, a.z - w.player.z); run(a, w, 4); assert.ok(Math.hypot(a.x - w.player.x, a.z - w.player.z) >= d0 - 0.5, 'il s’éloigne, il ne charge pas');
});

test('la cible disparaît derrière un mur : il fouille son dernier point connu, puis reprend sa garde', () => {
 const wall = box(0, -9, 8, 0.6, 3), w = makeWorld([wall], {x: 0, z: -20, vx: 0, vz: 0});
 const g = createSoldierBrain({id: 'a', squad: createSquad(2), x: 0, z: 0, seed: 1}), p = w.player;
 g.memory = {x: p.x, z: p.z, t: 0, vx: 0, vz: 0, source: 'sight'}; g.state = 'engage';
 const log = run(g, w, 4); assert.ok(['search', 'engage'].includes(g.state));
 w.player.z = -60; run(g, w, 24); assert.equal(g.state, 'guard', 'abandonne la fouille quand rien ne se passe');
});

test('touché : il réagit (état de combat, annonce) ; mort : plus aucune action', () => {
 const w = makeWorld([]); w.player = {x: 90, z: 90, vx: 0, vz: 0};
 const g = createSoldierBrain({id: 'a', squad: createSquad(1), x: 0, z: 0, seed: 1});
 const r = g.hit(0.2, w); assert.equal(r.dead, false); assert.equal(g.state, 'engage'); assert.ok(BARKS.hit.includes(g.bark));
 const d = g.hit(1, w); assert.equal(d.dead, true);
 const o = g.update(0.1, w); assert.equal(o.state, 'dead'); assert.equal(o.fire, false); assert.equal(o.vx, 0);
});

test('la précision dépend de la distance, de la vitesse de la cible et du temps passé sur elle', () => {
 const spreads = (z, vx) => { const w = makeWorld([box(-30, -3, .5, .5, 2.2)], {x: 0, z, vx, vz: 0}), g = createSoldierBrain({id: 's', squad: createSquad(1), x: 0, z: 0, seed: 7, skill: 0.6}); g.cover = null; const log = run(g, w, 12); const s = log.filter(o => o.fire).map(o => o.spread); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : NaN; };
 const near = spreads(-10, 0), far = spreads(-30, 0), moving = spreads(-30, 6);
 assert.ok(far > near, `plus loin = plus dispersé (${near.toFixed(3)} < ${far.toFixed(3)})`);
 assert.ok(moving > far, 'une cible qui court est plus dure à toucher');
});

test('déterminisme : même graine, même comportement', () => {
 const once = () => { const w = makeWorld([box(0, -6, 1.5, .6, 1)], {x: 3, z: -25, vx: 0, vz: 0}), g = createSoldierBrain({id: 'a', squad: createSquad(4), x: 0, z: 0, seed: 21}); return run(g, w, 8).map(o => `${o.state}${o.fire ? 'F' : ''}${o.gait[0]}`).join(''); };
 assert.equal(once(), once());
});

// ----------------------------------------------------------------------------------------------- civils
function civWorld(seed = 1) { const cw = createCivilWorld(seed); return {cw, w: {time: 0, player: {x: 99, z: 99}, shelters: [], noises: [], people: cw.people}}; }
function stepCiv(list, w, secs, dt = 1 / 30) { const outs = new Map(); for (let i = 0; i < secs / dt; i++) { w.time += dt; for (const p of list) outs.set(p.id, p.update(dt, w)); w.noises = []; } return outs; }

test('civils : un groupe bavarde en cercle, tous tournés vers l’interlocuteur', () => {
 const {cw, w} = civWorld(); const ps = [0, 1, 2].map(i => cw.add(createCivilBrain({id: 'c' + i, x: i * 3, z: 0, seed: i + 1})));
 cw.group(['c0', 'c1', 'c2'], 10, 10, 1);
 const outs = stepCiv(ps, w, 30);
 for (const p of ps) { assert.ok(Math.hypot(p.x - 10, p.z - 10) < 1.4, p.id + ' a rejoint le groupe'); const o = outs.get(p.id); assert.equal(o.activity, 'chat'); assert.ok(o.look, 'regarde quelqu’un'); }
 const speakers = new Set(); for (let i = 0; i < 40; i++) { stepCiv(ps, w, 1); for (const p of ps) if (stepCiv([p], w, 0.034).get(p.id).speaking) speakers.add(p.id); }
 assert.ok(speakers.size >= 2, 'le tour de parole change');
});

test('civils : en marche ils suivent leur parcours à vitesse humaine et s’écartent les uns des autres', () => {
 const {cw, w} = civWorld(); const a = cw.add(createCivilBrain({id: 'a', x: 0, z: 0, activity: 'walk', route: [{x: 20, z: 0, wait: 0}, {x: 0, z: 0, wait: 0}], seed: 3}));
 const b = cw.add(createCivilBrain({id: 'b', x: 20, z: 0.2, activity: 'walk', route: [{x: 0, z: 0, wait: 0}, {x: 20, z: 0.2, wait: 0}], seed: 4}));
 let minD = 99, vmax = 0; for (let i = 0; i < 25 * 30; i++) { w.time += 1 / 30; const oa = a.update(1 / 30, w), ob = b.update(1 / 30, w); minD = Math.min(minD, Math.hypot(a.x - b.x, a.z - b.z)); vmax = Math.max(vmax, Math.hypot(oa.vx, oa.vz)); }
 assert.ok(minD > 0.35, 'ne se traversent pas (' + minD.toFixed(2) + ' m)'); assert.ok(vmax <= CIVIL_TUNING.walk[1] + 0.01, 'vitesse de marche humaine');
});

test('civils : un coup de feu proche fait lever la tête, puis fuir vers l’abri éloigné de la source, se baisser, et revenir au calme', () => {
 const {cw, w} = civWorld(); w.shelters = [{x: -12, z: 0, r: 1}, {x: 14, z: 0, r: 1}];
 const p = cw.add(createCivilBrain({id: 'p', x: 0, z: 0, seed: 5, nerve: 0.9}));
 stepCiv([p], w, 1); assert.equal(p.mood, 'calm');
 w.noises.push({x: 10, z: 0, loud: true, t: w.time}); // la source est à l'est
 const first = stepCiv([p], w, 0.2).get('p'); assert.equal(p.mood, 'startled'); assert.ok(first.look, 'regarde la source');
 stepCiv([p], w, 1.5); assert.equal(p.mood, 'panic'); assert.ok(p.shelter.x < 0, 'fuit à l’opposé de la source (abri ouest)');
 const x0 = p.x; stepCiv([p], w, 3); assert.ok(p.x < x0, 'court vers l’ouest');
 stepCiv([p], w, 6); assert.equal(p.mood, 'hiding'); assert.equal(stepCiv([p], w, 0.1).get('p').crouch, true);
 stepCiv([p], w, CIVIL_TUNING.calmAfter + 8); assert.equal(p.mood, 'calm', 'le calme revient');
});

test('civils : le joueur qui passe attire le regard, les nerfs solides ne paniquent pas loin du tir', () => {
 const {cw, w} = civWorld(); const p = cw.add(createCivilBrain({id: 'p', x: 0, z: 0, seed: 2, nerve: 0.2}));
 w.player = {x: 3, z: 0}; assert.ok(stepCiv([p], w, 0.2).get('p').look);
 w.player = {x: 99, z: 99}; w.noises.push({x: 50, z: 0, loud: true, t: w.time}); stepCiv([p], w, 2.5);
 assert.notEqual(p.mood, 'panic', 'tir à 50 m : on s’inquiète sans courir');
});

test('civils : la file d’attente s’aligne face au guichet', () => {
 const {cw, w} = civWorld(); const ps = [0, 1, 2, 3].map(i => cw.add(createCivilBrain({id: 'q' + i, x: 5 + i, z: 8, seed: i + 10})));
 cw.queue(['q0', 'q1', 'q2', 'q3'], 0, 0, 0, 1, 0.8); stepCiv(ps, w, 14);
 ps.forEach((p, i) => assert.ok(Math.hypot(p.x - 0, p.z - 0.8 * i) < 0.6, `${p.id} à sa place`));
 const o = stepCiv([ps[0]], w, 0.5).get('q0'); assert.ok(Math.abs(o.yaw - yawTo(0, 0, 0, -1)) < 0.2, 'tourné vers l’avant de la file');
});
