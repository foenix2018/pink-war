import {m06Storage,normalizeM06Checkpoint,readM06Checkpoint,writeM06Checkpoint,clearM06Checkpoint} from './m06-checkpoint.js?v=1';
import {groupDefenceWaves} from './campaign-wave-rhythm.js';
import {assignAuthoredRound} from './authored-patrol.js';
// CHAPITRE 06 — mission flow, independent from rendering so that the whole mission runs in tests (same scheme as the
// chapters 03, 04 and 05). N-08 (type SY-05) learns: every ADAPT_EVERY seconds of fighting it records where the player shoots
// from, and while the player stays within ADAPT_RADIUS of that spot it only takes ADAPTED of the damage. Changing
// position (the tactic the bible asks for: « N-08 apprend de chaque combat ») restores it.
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
import {keepPressure} from './ligne9-layout.js';
import * as L from './m06-layout.js?v=foundry-sols-v5-veille-1-pweis1-braise-1';

export const PORTAL_CHARGE = 3.2, PRESSURE_EVERY = 2, ADAPT_EVERY = 9, ADAPT_RADIUS = 7, ADAPTED = .3;
const S = L.STAGE_INDEX, BREAKERS = ['disj-1', 'disj-2', 'disj-3'], noop = () => {};
const OPERATIONS=Object.freeze({'disj-1':['BRAS NORD · ALIMENTATION ISOLÉE','BRAS NORD · AU REPOS'],'disj-2':['CONVOYEUR · FREINAGE EN COURS','CONVOYEUR · IMMOBILISÉ'],'disj-3':['BRAS SUD · RETRAIT DE SÉCURITÉ','BRAS SUD · AU REPOS']});
const ACTIVE = Object.freeze({ ferraille: ['ferraille'], portail: ['voie', 'portail1', 'portail2'], coulee: ['coulee'], chaine: ['chaine', 'ligne1', 'ligne2', 'ligne3'], pont: ['pont'], coeur: ['escorte', 'renfort'], sortie: ['sortie1', 'sortie2'] });
const RESTORE = Object.freeze({ voie:['voie'], ferraille: ['ferraille'], coulee: ['coulee'], chaine: ['chaine'], pont: ['pont'], coeur: ['n08', 'escorte'] });

export function createM06Mission({ game, characterId = 'ghju', hooks = {}, baseCollisions = L.buildCollisions(), storage=m06Storage(),campaign=true }) {
  const h = { setObstacles: noop, setDoor: noop, openPortal: noop, cue: noop, notice: noop, say: noop, stage: noop, finish: noop, clear: noop, setLine: noop, adapt: noop, read: noop, ...hooks };
  const groups = new Map(), pending = [], done = new Set(), said = new Set(), reads = new Set(), opened = new Set();
  let stage = 0, hold = null, completed = false, serial = 0, pressureAt = 0, adapt = null, nextAdapt = Infinity, reinforced = false, adaptations = 0;
  let collisions=baseCollisions,saveEnabled=true;
  const save=()=>saveEnabled&&(completed?clearM06Checkpoint(characterId,storage,campaign):writeM06Checkpoint(characterId,api.exportGpuCheckpoint(),storage,campaign));

  const id = () => L.STAGES[stage].id;
  const alive = name => (groups.get(name) || []).filter(e => game.enemies.some(x => x.id === e)).length;
  const say = (key, { again = false } = {}) => { if (!again && said.has(key)) return; said.add(key); h.say(key); };
  const setStage = next => {
    stage = typeof next === 'string' ? S[next] : next;
    if((stage===S.varenne||stage===S.chaine)&&!groups.has('rondesAssemblage'))deploy('rondesAssemblage');
    if(stage>=S.pont&&groups.has('rondesAssemblage')){
      const ids=new Set(groups.get('rondesAssemblage'));game.enemies=game.enemies.filter(e=>!ids.has(e.id));groups.delete('rondesAssemblage');
    } game.checkpointPosition={...L.STAGES[stage].checkpoint,id:L.STAGES[stage].id,label:L.STAGES[stage].label}; h.stage(stage, L.STAGES[stage]); save(); };
  const areaOfPlayer = () => L.areaAt(game.player.x, game.player.z);
  function rebuild(){
    collisions=opened.size?baseCollisions.filter(b=>!b.door||!opened.has(b.door)):baseCollisions;
    game.replaceObstacles(collisions);h.setObstacles(collisions);
  }
  function openDoor(name) { if (opened.has(name)) return; opened.add(name); rebuild(); h.setDoor(name, true); h.cue('door'); }
  const breakersDone = () => BREAKERS.filter(b => done.has(b)).length;
  const n08 = () => game.enemies.find(e => e.n08);

  // ---------- Encounters ----------
  function deploy(name, { alert = false } = {}) {
    const enc = L.ENCOUNTERS[name], ids = []; game.wave = enc.wave;
    if (!Number.isFinite(game.spawned)) game.spawned = 0;
    for (const u of enc.units) {
      game.toSpawn = 1; game.activePortals = [{ id: 900 + (serial++), x: u.x, z: u.z, yaw: 0, openedAt: game.time }];
      game.spawnEnemy(); const e = game.enemies.at(-1); if (!e) continue;
      configureUnit(e, u, enc.wave); e.mission = name; ids.push(e.id);
      if (u.n08) Object.assign(e, { n08: true, maxHp: e.hp, damageScale: 1, radius: 1.1, homeX: u.x, homeZ: u.z });
      if(u.patrolRoute)assignAuthoredRound(e,u.patrolRoute);
      else if (alert) Object.assign(e, { awareness: 'search', alertedUntil: game.time + 8, lastKnownX: game.player.x, lastKnownZ: game.player.z, lastKnownHeight: game.player.elevation });
    }
    game.activePortals = []; game.toSpawn = 0; game.spawnTimer = Infinity; game.nextWave = Infinity;
    groups.set(name, ids); return ids;
  }
  function release(name) {
    const enc = L.ENCOUNTERS[name];
    if (enc.portal) { h.openPortal(enc.portal.x, 0, enc.portal.z, { charge: PORTAL_CHARGE }); h.cue('portal'); h.notice('ORDRE · RENFORTS EN APPROCHE'); pending.push({ name, at: game.time + PORTAL_CHARGE }); groups.set(name, []); }
    else deploy(name, { alert: true });
  }
  function startHold(name) { hold = { name, start: game.time, until: game.time + L.HOLDS[name], waves: groupDefenceWaves(L.HOLD_WAVES[name] || [],L.ENCOUNTERS) }; h.cue('hold'); }
  function supplies() { for (const s of L.SUPPLIES) game.addPickup({ id: game.nextId++, kind: s.kind, x: s.x, y: s.y || 0, z: s.z, until: Infinity }); }
  function armWeapons() {
    game.ownedWeapons = new Set([game.weaponIndex, 0, 1, 2, 3, 4, 10].filter(i => weaponAllowedForCharacter(i, characterId) && !WEAPONS[i].melee));
    game.ammo = WEAPONS.map(w => w.capacity);
  }
  function place(cp) { Object.assign(game.player, { x: cp.x, z: cp.z, elevation: game.surfaceHeight(cp.x, cp.z), grounded: true, verticalSpeed: 0, yaw: cp.yaw || 0 }); }
  function freshGame(cp) {
    game.reset(characterId); armWeapons(); rebuild(); place(cp);
    game.nextWave = Infinity; game.toSpawn = 0; game.spawnTimer = Infinity; game.spawned = 0;
    pending.length = 0; groups.clear(); hold = null; pressureAt = 0; adapt = null; nextAdapt = Infinity; reinforced = false; h.clear(); supplies();
  }
  function setWorld() { for (const d of L.DOORS) h.setDoor(d.id, !!d.open || opened.has(d.id)); h.setLine(breakersDone() < 3); h.setCircuit?.(BREAKERS.filter(b=>done.has(b))); h.setCraneParked?.(done.has('varenne')); }
  // N-08 takes ADAPTED of the damage while the player stays near the spot it learnt.
  function adaptation() {
    const n = n08(); if (!n) return;
    const p = game.player, learnt = adapt && Math.hypot(p.x - adapt.x, p.z - adapt.z) < ADAPT_RADIUS;
    n.damageScale = learnt ? ADAPTED : 1;
    if (game.time >= nextAdapt) {
      nextAdapt = game.time + ADAPT_EVERY; adapt = { x: p.x, z: p.z }; adaptations++;
      h.adapt(adapt); h.cue('alarm'); h.notice('N-08 · COMPORTEMENT ENREGISTRÉ · CHANGE DE POSITION'); say('n08Adapt');
    }
    if (!reinforced && n.hp < (n.maxHp || n.hp) * .5) { reinforced = true; release('renfort'); say('n08Mi'); }
  }

  const api = {
    get stage() { return stage; }, get stageId() { return id(); }, get collisions() { return collisions; }, get completed() { return completed; },
    get doneCount() { return done.size; }, get readCount() { return reads.size; },
    get opened() { return [...opened]; }, get done() { return [...done]; }, get reads() { return [...reads]; }, get pending() { return pending.map(p => p.name); },
    get hold() { return hold && { name: hold.name, remaining: Math.max(0, hold.until - game.time), total: L.HOLDS[hold.name] }; },
    get n08() { const n = n08(); return n ? { hp: n.hp, maxHp: n.maxHp || n.hp, shield: n.damageScale ?? 1, name: n.boss, learnt: adapt && { ...adapt }, adaptations } : null; },
    groups() { return Object.fromEntries([...groups].map(([k, v]) => [k, { deployed: v.length, alive: alive(k) }])); },
    alive,
    start({resume=false,deferSave=false}={}) {
      saveEnabled=!deferSave;
      if(resume){const snapshot=readM06Checkpoint(characterId,storage,campaign);if(snapshot&&api.restoreGpuCheckpoint(snapshot,{deferSave}))return;}
      opened.clear(); done.clear(); said.clear(); reads.clear(); completed = false; adaptations = 0;
      freshGame(L.START); setStage(S.voie); setWorld(); deploy('voie'); say('intro'); save();
    },
    activateCheckpoint(){saveEnabled=true;save();},
    exportGpuCheckpoint() {
      return {version:1,characterId,stage,done:[...done],opened:[...opened],said:[...said],reads:[...reads],adaptations};
    },
    restoreGpuCheckpoint(snapshot,{deferSave=false}={}) {
      const valid=normalizeM06Checkpoint(snapshot,characterId);if(!valid)return false;
      saveEnabled=!deferSave;stage=valid.stage;completed=false;adaptations=valid.adaptations;
      for(const [set,key] of [[done,'done'],[opened,'opened'],[said,'said'],[reads,'reads']]){set.clear();for(const id of valid[key])set.add(id);}
      // An interrupted session keeps completed individual operations. A partial hold is never saved.
      api.restoreCheckpoint({keepCompletedOperations:true});return true;
    },
    restoreCheckpoint({keepCompletedOperations=false}={}) {
      const at = Math.min(stage, S.sortie), sid = L.STAGES[at].id;
      // Partial progress of the current stage starts over; what earlier stages achieved stays.
      if (sid === 'chaine'&&!keepCompletedOperations) for (const b of BREAKERS) done.delete(b);
      if(sid==='chaine'&&!keepCompletedOperations)for(let i=1;i<=3;i++)said.delete('disj'+i);
      freshGame(L.STAGES[at].checkpoint); setStage(at);
      for (const name of RESTORE[sid] || []) deploy(name);
      if (sid === 'coeur') nextAdapt = game.time + ADAPT_EVERY;
      setWorld(); game.state = 'playing';
      h.notice('POINT DE CONTRÔLE · ' + L.STAGES[at].label); save();
    },
    nearInteraction() {
      const p = game.player;
      for (const it of L.INTERACTIONS) {
        if (Math.abs((p.elevation || 0) - (it.y || 0)) > 1.6 || Math.hypot(p.x - it.x, p.z - it.z) > it.radius) continue;
        if (it.log && it.id !== 'noyau') return it;
        if (api.available(it.id)) return it;
      }
      // Zone calme : le poste de maintenance n'est pas une étape de l'histoire, il n'est jamais dans L.INTERACTIONS.
      const v = L.VEILLE_POST;
      if (api.available('veille') && Math.abs(p.elevation || 0) <= 1.6 && Math.hypot(p.x - v.x, p.z - (v.z + 1)) <= v.radius) return { id: 'veille', x: v.x, z: v.z, y: 0, radius: v.radius, label: v.label };
      return null;
    },
    available(key) {
      if (hold) return false;
      const s = id();
      if (key === 'cle') return s === 'ferraille' && alive('ferraille') <= 1;
      if (key === 'commande') return s === 'portail';
      if (key === 'varenne') return s === 'varenne';
      if (BREAKERS.includes(key)) return s === 'chaine' && !done.has(key) && alive('chaine') <= 2;
      if (key === 'kim') return s === 'pont' && alive('pont') <= 1;
      if (key === 'noyau') return s === 'noyau';
      if (key === 'nox') return s === 'sortie' && !done.has('nox');
      // Poste de maintenance : calme seulement (N-08 et son escorte abattues), jamais pendant une tenue de position.
      if (key === 'veille') return (s === 'noyau' || s === 'sortie') && alive('n08') === 0 && alive('escorte') === 0 && alive('renfort') === 0;
      return false;
    },
    interact() {
      if (game.state !== 'playing') return null;
      const it = api.nearInteraction(); if (!it) return null;
      if (it.log) {
        reads.add(it.log); h.cue('read'); h.read(it.log);
        if (it.id === 'noyau') { done.add('noyau'); say('noyau'); openDoor('quai'); setStage(S.sortie); }
        if (it.log === 'requisition') say('requisition');
        save();return it;
      }
      const key = it.id;
      if (key === 'veille') { h.cue('console'); return it; }
      if (key === 'cle') { done.add(key); say('cle'); setStage(S.portail); h.cue('console'); h.notice('CLÉ DE CHANTIER · COMMANDE DE LA GRILLE'); }
      else if (key === 'commande') { say('portail'); startHold(key); h.notice('GRILLE · OUVERTURE FORCÉE EN COURS'); }
      else if (key === 'varenne') { done.add(key); say('varenne'); h.setCraneParked?.(true); setStage(S.chaine); h.cue('stage'); game.grantCharges(1); h.notice('PONT DE COULÉE · CHARIOT EN POSITION DE SERVICE'); }
      else if (BREAKERS.includes(key)) { startHold(key); h.setCircuit?.(BREAKERS.filter(b=>done.has(b)||b===key)); h.notice(OPERATIONS[key][0]); }
      else if (key === 'nox') { done.add(key); say('nox'); h.cue('console'); h.notice('NOX-1 · PIÈCES RECUEILLIES · RETOUR À L’ATELIER APRÈS L’ÉVACUATION'); }
      else if (key === 'kim') { done.add(key); say('kim'); openDoor('coeur'); setStage(S.coeur); h.cue('stage'); game.grantCharges(1); }
      else return null;
      save();return it;
    },
    update(dt = 1 / 60) {
      if (completed || game.state !== 'playing') return;
      const room = areaOfPlayer(), s = id();
      for (let i = pending.length - 1; i >= 0; i--) if (game.time >= pending[i].at) { const { name } = pending.splice(i, 1)[0]; deploy(name, { alert: true }); }
      if (game.time >= pressureAt) { pressureAt = game.time + PRESSURE_EVERY; const ids = (ACTIVE[s] || []).flatMap(name => groups.get(name) || []); if (ids.length) keepPressure(game, ids); }
      if (hold) {
        while (hold.waves.length && game.time >= hold.start + hold.waves[0][0]) release(hold.waves.shift()[1]);
        if (game.time >= hold.until) {
          const name = hold.name; hold = null; done.add(name); h.cue('stage');
          if (name === 'commande') { openDoor('portail'); say('portailOk'); setStage(S.coulee); }
          if (BREAKERS.includes(name)) {
            const n = breakersDone(); h.setCircuit?.(BREAKERS.filter(b=>done.has(b))); say('disj' + (BREAKERS.indexOf(name) + 1)); h.notice(OPERATIONS[name][1]+' · '+n+' / 3'); game.grantCharges(1);
            if (n === 3) { h.setLine(false); say('chaineOk'); setStage(S.pont); deploy('pont', { alert: true }); say('pont'); }
          }
          if (name === 'evac') { completed = true; say('fin'); setStage(S.fin); h.finish(); return; }
          save();
        }
      }
      // Places and events.
      if (s === 'voie' && room === 'ferraille') { setStage(S.ferraille); deploy('ferraille', { alert: true }); say('ferraille'); }
      if (s === 'coulee' && room === 'coulee' && !groups.has('coulee')) { deploy('coulee', { alert: true }); say('coulee'); h.cue('alarm'); }
      if (s === 'coulee' && groups.has('coulee') && alive('coulee') === 0) { setStage(S.varenne); say('couleeOk'); }
      if (s === 'chaine' && room === 'chaine' && !groups.has('chaine')) { deploy('chaine', { alert: true }); say('chaine'); }
      if (s === 'coeur' && room === 'coeur' && !groups.has('n08')) { deploy('n08', { alert: true }); deploy('escorte', { alert: true }); nextAdapt = game.time + ADAPT_EVERY; say('coeur'); say('n08'); h.cue('alarm'); }
      if (s === 'coeur' && groups.has('n08')) { adaptation(); if (alive('n08') === 0) { say('n08Ok'); setStage(S.noyau); } }
      if (s === 'sortie' && room === 'quai' && done.has('nox') && !hold && !done.has('evac')) { say('sortie'); startHold('evac'); h.notice('ÉVACUATION · LE CAMION CHARGE LES TECHNICIENS'); }
    }
  };
  return api;
}
