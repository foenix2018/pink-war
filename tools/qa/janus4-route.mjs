/**
 * Mission 04 deterministic movement, hits, HUD and objective regression.
 *
 * node tools/qa/janus4-route.mjs ghju node
 * npm start
 * node tools/qa/janus4-route.mjs lylu phone http://127.0.0.1:4173 /tmp/lylu.json
 *
 * Browser modes (chromium and phone) require Playwright. Set PLAYWRIGHT_MODULE
 * or CHROMIUM_PATH for a non-default installation. A phone here is a desktop
 * Chromium touch context. The simulation runs at fixed steps after the first
 * WebGL draw, with arrival prewarm and third-person asset loading skipped.
 * It exercises the real mission and movement, not frame rate or real gestures.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
const [hero = 'ghju', mode = 'node', base = 'http://127.0.0.1:4173', report] = process.argv.slice(2);
assert.ok(['ghju', 'lylu'].includes(hero), 'expected ghju or lylu');
assert.ok(['node', 'chromium', 'phone'].includes(mode), 'expected node, chromium or phone');
function save(out) {
  const result = { hero, mode, ...out };
  if (report) fs.writeFileSync(report, JSON.stringify(result, null, 2) + '\n');
  const { progress, ...summary } = result;
  console.log(JSON.stringify(summary));
}
const seedRandom = () => {
  let seed = 42;
  Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
};
function run({
  game: g,
  mission: m,
  L,
  robotTargetSpheres,
  pre = () => {},
  action = () => m.interact(),
  stat = () => undefined,
  onEvent = () => {},
}) {
  const dt = 1 / 30,
    p = g.player;
  let shots = 0,
    hits = 0,
    steps = 0,
    dist = 0,
    largest = 0,
    low = 100,
    path = [],
    progress = [],
    docs = [],
    stages = new Set(),
    areas = new Set(),
    shields = new Set(),
    spawn = new Set();
  const round = (n) => +n.toFixed(2),
    pos = () => [p.x, p.elevation, p.z].map(round);
  const snapshot = () => ({
    t: round(g.time),
    steps,
    dist: round(dist),
    maxStep: round(largest),
    at: pos(),
    stage: m.stageId,
    shots,
    hits,
    kills: g.kills,
    guardian: m.guardian?.hp,
    done: m.done,
    reads: m.reads,
    hp: round(p.hp),
    minHp: round(low),
    shields: [...shields],
    stages: [...stages],
    areas: [...areas],
    completed: m.completed,
    security: stat(),
  });
  const log = (msg) =>
    console.log('Route', msg, pos().join(','), m.stageId, round(g.time) + 's', g.kills + ' KO', round(p.hp) + ' HP');
  const fail = (msg) => {
    throw Error(
      msg +
        ' ' +
        JSON.stringify({
          ...snapshot(),
          remaining: g.enemies.map((e) => [
            e.mission,
            e.form,
            e.arrivalPending,
            round(e.x),
            round(e.elevation),
            round(e.z),
            round(e.hp),
          ]),
        }),
    );
  };
  const expect = (cond, msg) => {
    if (!cond) fail(msg);
  };
  g.selectWeapon(1);
  log(g.weapon.id);
  function tick(tx = 0, tz = 0) {
    const ox = p.x,
      oz = p.z;
    if (g.state !== 'playing' || p.hp <= 0) fail('game stopped');
    const area = L.areaAt(p.x, p.z);
    if (area) areas.add(area);
    if (!stages.has(m.stageId)) {
      log('stage');
      stages.add(m.stageId);
    }
    if (m.guardian) shields.add(m.guardian.shield);
    pre(dt, steps++);
    g.nextWave = Infinity;
    g.toSpawn = 0;
    let aim = null,
      distT = 100;
    const eye = { x: p.x, y: p.elevation + 1.57, z: p.z };
    for (const e of g.enemies) {
      if (e.arrivalPending || e.hp <= 0) continue;
      spawn.add(e.id);
      if (e.guardian && m.stageId !== 'gardien') continue;
      const d = Math.hypot(e.x - p.x, e.z - p.z);
      if (d > distT || d > 48) continue;
      const spheres = robotTargetSpheres(e);
      for (const hit of spheres.slice(0, 4)) {
        if (g.blocked(eye, hit)) continue;
        const dx = hit.x - p.x,
          dz = hit.z - p.z,
          dy = hit.y - eye.y,
          scale = Math.hypot(dx, dy, dz);
        aim = { x: dx / scale, y: dy / scale, z: dz / scale };
        distT = d;
        break;
      }
    }
    const moveYaw = Math.atan2(-tx, -tz),
      yaw = aim ? Math.atan2(-aim.x, -aim.z) : moveYaw;
    g.step(dt, { x: 0, z: -Math.min(1, Math.hypot(tx, tz) * 1.3), yaw, moveYaw, sprint: false });
    if (aim) g.trigger(true, dt, { x: p.x, y: p.elevation + 1.57, z: p.z }, aim);
    else {
      g.triggerHeld = false;
      if (g.ammo[g.weaponIndex] < 10) g.reload();
    }
    for (const e of g.drainEvents()) {
      onEvent(e);
      if (e.type === 'shot') shots++;
      if (e.type === 'hit') hits++;
    }
    m.update(dt);
    const delta = Math.hypot(p.x - ox, p.z - oz);
    largest = Math.max(largest, delta);
    dist += delta;
    low = Math.min(low, p.hp);
  }
  const wait = (t) => {
    for (let k = 0; k < Math.round(t / dt); k++) tick();
  };
  function go(x, z) {
    const start = g.time,
      delta = Math.hypot(x - p.x, z - p.z);
    let best = 1e6,
      stale = 0;
    while (Math.hypot(x - p.x, z - p.z) > 0.19) {
      const d = Math.hypot(x - p.x, z - p.z);
      if (d < best - 0.03) {
        best = d;
        stale = 0;
      } else if (++stale > 60) fail('blocked going to ' + x + ',' + z);
      tick(x - p.x, z - p.z);
      if (g.time - start > 15 + delta / 2) fail('timeout ' + x + ',' + z);
    }
    path.push([x, z]);
    wait(0.16);
  }
  function use(id) {
    const item = m.nearInteraction();
    if (item?.id !== id) fail('expected ' + id + ' found ' + item?.id);
    const relay = id === 'relais-ouest' || id === 'relais-est';
    if (relay) expect(item.label.includes('réparation nano'), id + ' repair prompt missing');
    action(id, item.label);
    if (relay) {
      expect(m.hold?.name === id && !m.available(id), id + ' did not enter the repair hold');
      expect(!m.done.includes(id), id + ' armed before repair');
    }
    log(id);
    if (item.log) {
      docs.push(id);
      expect(m.reads.includes(item.log), id + ' unread');
    }
    if (m.completed) return;
    wait(0.5);
    const deadline = g.time + 60;
    while (m.hold || m.pending.length) {
      if (g.time > deadline) fail('unresolved defence ' + id);
      tick();
    }
    if (relay) {
      const rearm = m.nearInteraction();
      expect(!m.done.includes(id) && m.stageId === 'relais', id + ' armed without confirmation');
      expect(!m.opened.includes('maintenance'), 'premature access to maintenance');
      expect(rearm?.id === id && rearm.label.includes('réarmer'), id + ' rearm prompt missing');
      progress.push({ id, phase: 'repaired', label: item.label, t: round(g.time), at: pos(), stage: m.stageId });
      action(id, rearm.label);
      log(id + ' rearmed');
      expect(!m.hold && !m.available(id), id + ' did not latch');
      const both = ['relais-ouest', 'relais-est'].every((key) => m.done.includes(key));
      expect(m.opened.includes('maintenance') === both, 'maintenance door out of sync');
    }
    if (!item.log) expect(m.done.includes(id), id + ' not activated');
    progress.push({ id, t: round(g.time), at: pos(), stage: m.stageId, hp: round(p.hp), kills: g.kills });
  }
  function walk(...items) {
    for (const i of items)
      if (Array.isArray(i)) go(...i);
      else if (typeof i === 'number') wait(i);
      else use(i);
  }
  walk(
    [18, 86],
    [15.65, 83],
    [12, 83],
    [12, 76.4],
    [18, 76.4],
    'poste',
    [12, 76.4],
    [0, 76.4],
    [-8.3, 76.5],
    [-8.3, 80],
    'doc-billet',
    [-18, 80],
    [-22, 80],
    'doc-avis',
    [-4, 80],
    [0, 77],
    [0, 70.2],
    'scanner',
    1.8,
    [0, 58],
    [0, 50],
    [-12.6, 49],
    [-12.6, 37.7],
    [-24, 37.7],
    [-36, 39],
    'doc-plan',
    [-31, 39],
    [-31, 27.35],
  );
  if (m.stageId === 'cour') walk([-13, 27.35], [-13, 39], [-5, 49], [11, 48], [11, 36], [6, 27.35], [-13, 27.35]);
  expect(m.stageId === 'relais', 'cour uncleared');
  walk(
    [-43, 27.35],
    [-66, 27.35],
    [-66, 7],
    'doc-drones',
    [-66, 27.35],
    [-89.25, 27.35],
    2,
    'relais-ouest',
    [-66, 27.35],
    [-13, 27.35],
    [-9, 25],
    [9, 25],
    [13, 27.35],
    [52, 27.35],
    [52, 6],
    [59.4, 6.95],
    'doc-serveur',
    [52, 6.95],
    [52, 28],
    [60, 28],
    [60, 52],
    [74, 52],
    4,
    [60, 52],
    [60, 28],
    [69, 28],
    [89.4, 28],
    3,
    'relais-est',
    [52, 28],
    [10, 28],
    [10, 8],
    [10, -15],
    [0, -16],
    [0, -28],
    [0, -37.4],
    'doc-maintenance',
    [0, -47],
    [-17, -47],
    [-30, -47],
    [-30, -57.45],
    'stab-1',
    [-36, -56],
    [-46, -60],
    'doc-badge',
    [-36, -56],
    [-30, -47],
    [0, -47],
    [30, -47],
    [30, -57.45],
    'stab-2',
    [34, -57],
    [34, -92.35],
    [19, -92.35],
    [2.26, -92.35],
    [2.26, -90.35],
    'stab-3',
  );
  walk([19, -92.35], [34, -92.35], [34, -83], [8, -83], [7.65, -75], [1, -74.7]);
  if (m.stageId === 'gardien') walk([7.65, -75], [7.65, -84], 4, [1, -84], 4, [7.65, -84], [7.65, -75], [1, -74.7]);
  expect(m.stageId === 'journal', 'guardian alive');
  use('console');
  stages.add(m.stageId);
  expect(m.completed && m.stageId === 'fin', 'ending missing');
  expect(progress.length + 1 === 17, 'expected 17 interactions including both rearm confirmations');
  expect(docs.length === 8 && shields.size === 4, 'missing documents or shield transitions');
  expect(areas.size === L.AREAS.length, 'unvisited sector');
  expect(stages.size === L.STAGES.length, 'skipped stage');
  expect(shots > 0 && hits > 0 && g.kills > 0 && largest < 0.25, 'combat or movement failed');
  return {
    ...snapshot(),
    actions: progress.length + 1,
    shooting: g.weapon.id,
    waypoints: path.length,
    activeSpawns: spawn.size,
    progress,
  };
}
if (mode === 'node') {
  seedRandom();
  const root = new URL('../../dist/', import.meta.url).href;
  const L = await import(root + 'm04bis-layout.js');
  const { ArenaGame } = await import(root + 'game-logic.js'),
    { createM04Mission } = await import(root + 'm04bis-mission.js'),
    { robotTargetSpheres } = await import(root + 'enemy-combat.js');
  const game = new ArenaGame(L.buildCollisions(), Math.random, L.createTraversal(), hero);
  game.configureWeaponAccess({ mode: 'campaign', level: 4 });
  game.campaignArrivalPolicy = true;
  game.enableArmorShield();
  game.enableProjectedShields();
  const mission = createM04Mission({ game, characterId: hero });
  mission.start();
  const out = run({ game, mission, L, robotTargetSpheres });
  save(out);
}
if (mode === 'chromium' || mode === 'phone') {
  const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      '--disable-webgpu',
    ],
  });
  const page = await browser.newPage({
    viewport: { width: 864, height: 396 },
    ...(mode === 'phone'
      ? {
          userAgent:
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
          isMobile: true,
          hasTouch: true,
          deviceScaleFactor: 1,
        }
      : {}),
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().includes('/assets/m04bis/')) errors.push(r.status() + ' ' + r.url());
  });
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type()) || m.text().startsWith('Route')) console.log(m.text().slice(0, 600));
  });
  await page.addInitScript(seedRandom);
  await page.route('**/niveau4.js*', async (req) => {
    const src = await (await req.fetch()).text();
    // Only the intercepted test response sees the fixed-step controller.
    const patched = src
      .replace(
        'await arrivalPresentation.prepare(renderer,camera);',
        'renderer.setPixelRatio(1);renderer.setSize(480,240,false);',
      )
      .replace('started=true;requestAnimationFrame(animation);', 'started=true;')
      .replace(
        'begin();pauseMenu.setVisible(true);void loadAuthenticSoldier();',
        'begin();pauseMenu.setVisible(true);window.readyRoute=true;',
      );
    await req.fulfill({
      contentType: 'text/javascript',
      body:
        patched +
        `
    import {robotTargetSpheres as qaRobot} from './enemy-combat.js';
    window.botRoute=()=>{
      let prompts=0,vigie=false,detected=false,rec=false,sawBoss=false;
      const runBot=${run.toString()};
      const out=runBot({game,mission,L,robotTargetSpheres:qaRobot,
       pre(dt,i){
        clock+=dt;missionTime+=dt;yaw=game.player.yaw;
        janusSecurity.update(game,mission.stageId,mission.done);
        if(i%4===0){
          snapCamera();art.update(clock,4*dt,camera,game.player);syncDoorCollisions();
          const devices=janusSecurity.snapshot();
          if(devices.vigie?.visible)vigie=true;if(devices.vigie?.detected)detected=true;if(devices.rec04?.powered)rec=true;
        }
        if(i%30===0){updateHUD();if(!$('van').hidden)sawBoss=true;}
       },
       onEvent(e){if(e.type==="shot")shotsFired++;if(e.type==="hit")hits++;},
       action(id,label){
        updateHUD();
        if($('prompt').style.display!=='block'||!$('prompt').textContent.includes(label))throw Error('Missing prompt '+id+' / '+label);
        prompts++;interact();if(reading)closeDocument();
       },
       stat:()=>({vigie,detected,rec,prompts,sawBoss,devices:janusSecurity.snapshot()})});
      return {...out,backend:rendererBackend(renderer),summary:$('panel-small').textContent};
    };`,
    });
  });
  try {
    await page.goto(new URL('/niveau4.html?debug=1&resume=0&renderer=webgl&character=' + hero, base).href, {
      waitUntil: 'domcontentloaded',
      timeout: 120000,
    });
    await page.waitForFunction(() => window.readyRoute, null, { timeout: 360000 });
    const out = await page.evaluate(() => window.botRoute());
    const { prompts, vigie, detected, sawBoss, rec, devices } = out.security;
    assert.deepEqual(errors, []);
    assert.equal(prompts, out.actions, 'an interaction did not show a HUD prompt');
    assert.ok(sawBoss && rec && vigie && detected, 'missing BS01 HUD, active REC-04 or Vigie detection');
    assert.ok(!devices.vigie.network && devices.rec04.landed, 'security devices not disabled');
    save(out);
  } finally {
    await browser.close();
  }
}
