import {installPWColorGrade} from './pw-color-grade.js';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {HUMAN_BODIES, HUMAN_ORDRE, HUMAN_CIVIL, loadHumanBody, loadHumanClips, createHumanActor} from './human-actor.js?v=melee-1';
import {makeJanusEquipment} from './m08-guard-equipment.js';

// Aperçu de développement des humains réalistes : galerie, mouvement isolé, escarmouche ORDRE, place civile.
const params = new URLSearchParams(location.search);
const canvas = document.getElementById('c'), info = document.getElementById('info'), bar = document.getElementById('bar');
const renderer = new WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true});
installPWColorGrade(renderer,{three:T});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new T.Scene(); scene.background = new T.Color(0x1b2128); scene.fog = new T.Fog(0x1b2128, 22, 70);
const camera = new T.PerspectiveCamera(42, 1, 0.1, 120);
scene.add(new T.HemisphereLight(0xdbe6f2, 0x4a5058, 2.1));
const fill = new T.DirectionalLight(0xdfe9ff, 1.6); fill.position.set(-3, 3, 9); scene.add(fill);
const sun = new T.DirectionalLight(0xfff0e0, 2.6); sun.position.set(6, 10, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, {left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 40}); scene.add(sun);
const ground = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshStandardMaterial({color: 0x3a4148, roughness: 0.92}));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const grid = new T.GridHelper(60, 60, 0x4a535c, 0x2b3239); grid.position.y = 0.002; scene.add(grid);

const equipment = makeJanusEquipment(T);
const actors = [];
const MOUNT = {p: [0.0, 0.0, 0.0], q: [0, 0, 0, 1]};
const view = {mode: params.get('mode') || 'roster', t: 0, orbit: 0, cam: {x: 0, y: 1.3, z: 5, tx: 0, ty: 1, tz: 0}, auto: params.get('orbit') !== '0'};

function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

let clips;
async function make(id, x, z, yaw = 0, {weapon = true, seed} = {}) {
 const body = await loadHumanBody(id);
 const a = createHumanActor(id, body, clips, {seed: seed ?? actors.length + 1});
 a.root.position.set(x, 0, z); a.root.rotation.y = yaw; scene.add(a.root);
 if (weapon && HUMAN_BODIES[id].role === 'ordre') { a.fitWeapon(equipment.carbine()); a.setIntent({armed: true}); }
 else a.setIntent({armed: false});
 actors.push(a);
 return a;
}
function clear() { for (const a of actors) { scene.remove(a.root); a.dispose(); } actors.length = 0; }

const label = text => { info.innerHTML = text; };
const btn = (text, fn, on) => { const b = document.createElement('button'); b.textContent = text; if (on) b.className = 'on'; b.onclick = fn; bar.appendChild(b); return b; };

const MOTIONS = ['rifle_idle', 'rifle_aim', 'rifle_walk', 'rifle_run', 'rifle_strafe_l', 'rifle_strafe_r', 'rifle_walk_back', 'crouch_idle', 'crouch_walk', 'hit', 'reload', 'death_a', 'death_b', 'death_c', 'idle', 'walk', 'run'];
function playMotion(a, name) {
 const st = a.state;
 st.dead = false; st.once = null; st.vx = st.vz = 0; st.crouch = false; st.aiming = false;
 for (const k of Object.keys(a.actions)) { a.actions[k].enabled = true; }
 const speeds = {rifle_walk: 1.3, rifle_run: 3.8, rifle_strafe_l: 1.1, rifle_strafe_r: 1.1, rifle_walk_back: 1.1, crouch_walk: 1, walk: 1.3, run: 3.8};
 const armed = name.startsWith('rifle') || name.startsWith('crouch') || name === 'reload' || name.startsWith('death') || name === 'hit';
 a.setIntent({armed: armed && HUMAN_BODIES[a.id].role === 'ordre'});
 if (name === 'rifle_aim') st.aiming = true;
 if (name.startsWith('crouch')) st.crouch = true;
 if (speeds[name]) {
  const v = speeds[name], yaw = a.root.rotation.y;
  const dirs = {rifle_walk: [0, -1], rifle_run: [0, -1], rifle_strafe_l: [-1, 0], rifle_strafe_r: [1, 0], rifle_walk_back: [0, 1], crouch_walk: [0, -1], walk: [0, -1], run: [0, -1]};
  const [dx, dz] = dirs[name]; st.vx = (dx * Math.cos(yaw) + dz * Math.sin(yaw)) * v; st.vz = (-dx * Math.sin(yaw) + dz * Math.cos(yaw)) * v;
 }
 if (name === 'hit') a.hit(true);
 if (name === 'reload') a.reload();
 if (name.startsWith('death')) a.die('abc'.indexOf(name.slice(-1)));
}

async function mountRoster() {
 clear();
 const ids = Object.keys(HUMAN_BODIES), n = ids.length;
 for (let i = 0; i < n; i++) {
  const col = i % 6, row = Math.floor(i / 6);
  await make(ids[i], (col - 2.5) * 1.5, -row * 2.2, Math.PI - 0.12 * (col - 2.5));
 }
 label('<b>GALERIE</b> · 12 corps Rocketbox (MIT) · ORDRE en gris foncé · mouvements Mixamo retargetés');
 Object.assign(view.cam, {x: 0, y: 1.6, z: 8.4, tx: 0, ty: 1.0, tz: -1.1});
}
async function mountSolo(id = params.get('body') || 'ordre_m1', motion = params.get('clip') || 'rifle_aim') {
 clear();
 const a = await make(id, 0, 0, Math.PI);
 playMotion(a, motion);
 label(`<b>${HUMAN_BODIES[id].label}</b> · ${motion}`);
 Object.assign(view.cam, {x: 1.9, y: 1.25, z: 3.1, tx: 0, ty: 0.95, tz: 0});
 view.solo = a;
}

const ready = (async () => {
 clips = await loadHumanClips();
 bar.innerHTML = '';
 btn('Galerie', () => { view.mode = 'roster'; mountRoster(); });
 const sel = document.createElement('select'); for (const id of Object.keys(HUMAN_BODIES)) { const o = document.createElement('option'); o.value = id; o.textContent = id; sel.appendChild(o); } bar.appendChild(sel);
 for (const m of MOTIONS) btn(m, () => { view.mode = 'solo'; mountSolo(sel.value, m); });
 if (view.mode === 'solo') await mountSolo(); else await mountRoster();
 window.__humans = {ready: true, THREE: T, actors, scene, camera, view, MOUNT, mountSolo, mountRoster, playMotion, equipment, make, clear, renderer, params};
})();
ready.catch(e => { label('Erreur : ' + e.message); window.__humans = {error: String(e && e.stack || e)}; });

let last = performance.now();
function frame(now) {
 const dt = Math.min(0.05, (now - last) / 1000); last = now; view.t += dt;
 for (const a of actors) a.update(dt);
 if (view.auto) view.orbit += dt * 0.25;
 const c = view.cam, r = Math.hypot(c.x - c.tx, c.z - c.tz), base = Math.atan2(c.x - c.tx, c.z - c.tz), ang = view.fixedAngle ?? base + view.orbit;
 camera.position.set(c.tx + Math.sin(ang) * r, c.y, c.tz + Math.cos(ang) * r); camera.lookAt(c.tx, c.ty, c.tz);
 renderer.render(scene, camera);
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
