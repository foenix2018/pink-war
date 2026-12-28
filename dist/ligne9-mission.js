import {VALVE_SECONDS,TROLLEY,drainFraction,valveAdvance,trolleyFraction,trolleyCollision,trolleyX} from './m05-pweis.js?v=1';
import {groupDefenceWaves} from './campaign-wave-rhythm.js';
import {CERBERE_ARENA,isCerbereArena} from './m05-cerbere-arena.js?v=m05-arena-2';
// LIGNE 9 — mission flow, independent from rendering so that the whole mission runs in tests. Stages follow
// Tome II M05: entrance → platform → pumps → control post (« pomper deux secteurs ; ouvrir écluse ; éviter
// coupure totale »), extended into a full mission: power restoration, market relays, pump A hold, service
// tunnel blackout, valves and pump start hold, lock opening hold, the JANUS-9 anchor, evidence, escape from the
// re-flooding line, transmission by the old Orme relay. The page supplies presentation hooks.
import {queueCampaignArrival} from './campaign-arrivals.js';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {enemyDurability} from './enemy-combat.js';
import {PROBE} from './aerial-probes.js';
import {CERBERE,attachCerbere,cerbereStage} from './m05-cerbere-rules.js?v=cerbere-arena-1';
import * as L from './ligne9-layout.js';

export const PORTAL_CHARGE = 3.2, PRESSURE_EVERY = 2;
export const HOLDS = Object.freeze({ pompeA: 60, pompes: 90, ecluse: 45 });
export const ESCAPE_SECONDS = 150;
// Waves released during each hold (seconds after the start of the hold).
export const HOLD_WAVES = Object.freeze({
  pompeA: [[4, 'rampants1'], [24, 'rampants2'], [40, 'rampants3']],
  pompes: [[2, 'defense1'], [45, 'defense2']],
  ecluse: [[3, 'ecluse']]
});
// Groups kept on the player by the encounter director, per stage.
export const ACTIVE_GROUPS = Object.freeze([[], ['hall'], ['correspondance'], ['halles'], ['halles', 'renfortHalles'], ['acces'], ['quai', 'rampants1', 'rampants2', 'rampants3'],
  ['tunnel', 'delestage'], ['pompes'], ['pompes', 'defense1', 'defense2'], ['ecluse'], [], ['chambre', 'surtension'], ['fuite'], [], []]);
// Encounter set again when the player restarts at the checkpoint of a stage.
const RESTORE = Object.freeze({ 1: ['hall'], 2: ['correspondance'], 3: ['halles'], 4: ['halles'], 5: ['acces'], 6: ['quai'], 7: ['tunnel'], 8: ['pompes'], 9: ['pompes'], 12: ['chambre'], 13: ['fuite'] });
const RELAYS = ['relais-ouest', 'relais-est'], VALVES = ['vanne-1', 'vanne-2', 'vanne-3'], PROOFS = ['preuve-1', 'preuve-2'];
const S = L.STAGE_INDEX;
const noop = () => {};

export function configureUnit(e, u, wave) {
  const form = u.form, elite = !!u.elite, probe = form === 'probe';
  Object.assign(e, { x: u.x, z: u.z, form, elite,
    ranged: probe || ['stalker','seer', 'synth', 'listener', 'bulwark','se04','sentinel'].includes(form) || (form === 'brute' && wave >= 5),
    aimHeight: form==='se04'?3.15:form==='sentinel'?3.0:probe ? PROBE.aimHeight : form === 'scuttler' ? .88 : ['seer', 'listener'].includes(form) ? 1.38 : ['brute', 'bulwark'].includes(form) ? 1.42 : 1.15,
    radius: form==='se04'?1.65:form==='sentinel'?1.4:probe ? PROBE.radius : elite ? 1.05 : form === 'scuttler' ? .86 : form === 'brute' ? .95 : .8,
    hitRadius: form==='se04'||form==='sentinel'?1.65:probe ? .44 : form === 'scuttler' ? .91 : form === 'brute' ? 1.18 : form === 'seer' ? .94 : 1.05,
    hp: enemyDurability(wave, form, elite, u.boss || 1), boss: u.boss ? u.name || 'ÉLITE' : undefined, tier: Math.max(1, Math.ceil(wave / 2)),
    speed: form==='se04'?1.35:form==='sentinel'?1.5:probe ? Math.min(5, 3.6 + wave * .07) : Math.min(4.3, 2.4 + (wave - 1) * .055) * (form === 'bulwark' ? .7 : form === 'scuttler' ? 1.12 : 1),
    elevation: probe ? PROBE.hover : 0, homeHeight: 0, grounded: !probe, verticalSpeed: 0,
    homeX: u.x, homeZ: u.z, lastKnownX: u.x, lastKnownZ: u.z, lastKnownHeight: 0 });
  if(form==='se04'){e.elite=false;e.coverCrouch=0;e.hp=1200;e.se04ShotIndex=0;e.se04Attack='cannon';}
  // SE-03 Sentinel (modèle Blender) : en complément du SE-04, même blindage, tir alterné canons / missiles.
  if(form==='sentinel'){e.elite=false;e.coverCrouch=0;e.hp=1200;}
  if(form==='stalker'&&!e.boss){e.attackTimer=.4;e.aimHeight=1.38;}
  e.maxHp=e.hp;
  return e;
}

export function createLigne9Mission({ game, characterId = 'lylu', tide=true, hooks = {} }) {
  const h = { setObstacles: noop, openPortal: noop, setDoor: noop, setWater: noop, setPower: noop, reveal: noop, flood: noop, cue: noop, notice: noop, say: noop,
    stage: noop, finish: noop, clear: noop, emerge: noop, setValve:noop, setTrolley:noop, hasTrolley:()=>false, ...hooks };
  const groups = new Map(), pending = [], done = new Set(), said = new Set(), reads = new Set();
  const opened = new Set(), drained = new Set();
  let stage = 0, hold = null, escapeUntil = null, pressureAt = 0, completed = false, serial = 0, reinforced = false;
  const baseCollisions=L.buildCollisions({tide}),drainable=new Set(L.WATER.filter(w=>w.drainable).map(w=>w.id));
  let collisions=baseCollisions;
  const valveProgress=new Map(VALVES.map(id=>[id,0]));let valveJob=null;
  let trolleyEnabled=false,trolleyState='idle',trolleyAt=0,trolleyProgress=0;
  function resetValves(){valveJob=null;for(const id of VALVES){valveProgress.set(id,done.has(id)?1:0);h.setValve(id,valveProgress.get(id));}}
  const syncTrolley=()=>h.setTrolley(trolleyEnabled,trolleyState,trolleyProgress);

  let cerbere=null,cerberePhase=1,cerbereDrones=[],cerbereCleared=false,cerbereStarted=false;

  const alive = name => (groups.get(name) || []).filter(id => game.enemies.some(e => e.id === id)).length;
  const say = (id, { again = false } = {}) => { if (!again && said.has(id)) return; said.add(id); h.say(id); };
  const setStage = next => {
    if(next>S.courant&&groups.has('rondesGuichets')){
      // Preserve actual player contacts when the objective changes. Unalerted
      // lobby sentries retire as before, and the checkpoint layout is unchanged.
      const sentries=new Set(groups.get('rondesGuichets'));
      game.enemies=game.enemies.filter(e=>!sentries.has(e.id)||e.awareness==='engaged'||
        (e.awareness==='search'&&(e.alertedUntil||0)>game.time&&Math.max(e.lastSeenAt??-Infinity,e.lastHeardAt??-Infinity)>=0));
      groups.delete('rondesGuichets');
    }
    stage = next; game.checkpointPosition={...L.STAGES[stage].checkpoint,id:L.STAGES[stage].id,label:L.STAGES[stage].label}; h.stage(stage, L.STAGES[stage]); };
  const roomOfPlayer = () => L.roomAt(game.player.x, game.player.z);
  function rebuild(){
    collisions=baseCollisions.filter(b=>!(b.door&&opened.has(b.door))&&!(b.water&&drainable.has(b.water)&&drained.has(b.water)));
    if(trolleyEnabled&&drained.has('voie'))collisions.push(trolleyCollision(trolleyState,trolleyProgress));
    game.replaceObstacles(collisions);h.setObstacles(collisions);
  }
  function finishSluice(){
    const opens=!opened.has('ecluse'),drains=!drained.has('voie');
    if(!opens&&!drains)return;
    opened.add('ecluse');drained.add('voie');trolleyEnabled=!!h.hasTrolley();trolleyState='idle';trolleyProgress=0;syncTrolley();rebuild();
    if(opens){h.setDoor('ecluse',true);h.cue('door');}
    if(drains)h.setWater('voie','drained');
  }
  function openDoor(id) { if (opened.has(id)) return; opened.add(id); rebuild(); h.setDoor(id, true); h.cue('door'); }
  function drain(id) { if (drained.has(id)) return; drained.add(id); rebuild(); h.setWater(id, 'drained'); }
  function armWeapons() {
    game.ownedWeapons = new Set([game.weaponIndex, 0, 1, 2, 3, 4, 10].filter(i => weaponAllowedForCharacter(i, characterId) && !WEAPONS[i].melee));
    game.ammo = WEAPONS.map(w => w.capacity);
  }
  function place(cp) { Object.assign(game.player, { x: cp.x, z: cp.z, elevation: game.surfaceHeight(cp.x, cp.z), grounded: true, verticalSpeed: 0, yaw: cp.yaw || 0 }); }
  function freshGame(cp) {
    game.reset(characterId); armWeapons(); place(cp);
    game.nextWave = Infinity; game.toSpawn = 0; game.spawnTimer = Infinity; game.spawned = 0;
    pending.length = 0; groups.clear(); pressureAt = 0; hold = null; h.clear(); game.replaceObstacles(collisions);
  }
  function deploy(name, { alert = false } = {}) {
    const enc = L.ENCOUNTERS[name], ids = []; game.wave = enc.wave;
    if (!Number.isFinite(game.spawned)) game.spawned = 0;
    for (const u of enc.units) {
      game.toSpawn = 1; game.activePortals = [{ id: 900 + (serial++), x: u.x, z: u.z, yaw: 0, openedAt: game.time }];
      game.spawnEnemy(); const e = game.enemies.at(-1); if (!e) continue;
      configureUnit(e, u, enc.wave); ids.push(e.id);
      if(u.patrolRoute){
        const [[x,z],[nx,nz]]=u.patrolRoute.points,heading=Math.atan2(nx-x,nz-z);
        Object.assign(e,{patrolRoute:u.patrolRoute,patrolIndex:1,patrolAngle:heading,yaw:heading+Math.PI});
      }
      if (alert || enc.emerge || u.emerge) Object.assign(e, { awareness: 'search', alertedUntil: game.time + 8, lastKnownX: game.player.x, lastKnownZ: game.player.z, lastKnownHeight: game.player.elevation });
      if (enc.emerge || u.emerge) h.emerge(u.x, u.z);
    }
    game.activePortals = []; game.toSpawn = 0; game.spawnTimer = Infinity; game.nextWave = Infinity;
    groups.set(name, ids); return ids;
  }
  function launchCerbere(){
    if(cerbere||cerbereCleared)return;
    const ids=new Set(groups.get('fuite')||[]);
    game.enemies=game.enemies.filter(e=>!ids.has(e.id));
    cerbereDrones=[];cerbereStarted=true;
    shutCerbereGate();
    if(cerberePhase===1){
      for(const point of CERBERE.spawn){
        const drone=configureUnit({id:game.nextId++,phase:0,attackTimer:2,stunnedUntil:0,limpUntil:0,shield:0}, {form:'probe',...point},7);
        Object.assign(drone,{hp:415,maxHp:415,awareness:'search',alertedUntil:game.time+8,lastKnownX:game.player.x,lastKnownZ:game.player.z});
        game.enemies.push(drone);cerbereDrones.push(drone.id);queueCampaignArrival(game,drone);
      }
    }
    const dronesAlive=()=>cerbereDrones.filter(id=>game.enemies.some(e=>e.id===id&&e.hp>0)).length;
    cerbere=attachCerbere({id:game.nextId++,yaw:Math.PI*.52,stunnedUntil:0,limpUntil:0,phase:0},{
      game,dronesAlive,phase:cerberePhase,
      onPhase:p=>{cerberePhase=p;h.cue('cerbere-phase');},
      notify:txt=>{h.notice(txt);if(txt.includes('IMMINENTE'))h.cue('cerbere-warning');}
    });
    game.enemies.push(cerbere);h.cue('cerbere-enter');
    for(const [x,z] of [[54.58,72.2],[77.4,91.85]])game.pickups.push({id:game.nextId++,kind:'cell',x,y:0,z,until:Infinity});
    h.notice(cerberePhase===1?'CERBÈRE-Ω · NEUTRALISE LES DEUX DRONES, PUIS LES PATTES AVANT':'CERBÈRE-Ω · REPRISE DE LA PHASE '+cerberePhase);
  }
  function shutCerbereGate(){
    const id=CERBERE_ARENA.gate;if(!opened.delete(id))return;
    rebuild();h.setDoor(id,false);h.cue('door');
  }
  function updateCerbere(){
    if(!cerbere||cerbereCleared)return;
    if(cerbere.hp<=0){
      cerbereCleared=true;done.add('cerbere-omega');openDoor(CERBERE_ARENA.gate);game.grantCharges(1);
      h.cue('cerbere-defeated');h.notice('CERBÈRE-Ω HORS SERVICE · RELAIS ORME LIBÉRÉ');
    }else if(!game.enemies.includes(cerbere)){
      // Only a confirmed defeat opens Orme. An external reset cannot bypass it.
      cerbere=null;launchCerbere();
    }
  }
  function release(name) {
    const enc = L.ENCOUNTERS[name];
    if (enc.portal) { h.openPortal(enc.portal.x, 0, enc.portal.z, { charge: PORTAL_CHARGE }); h.cue('portal'); h.notice('PORTAIL ORDRE · RENFORTS EN APPROCHE'); pending.push({ name, at: game.time + PORTAL_CHARGE }); groups.set(name, []); }
    else { deploy(name, { alert: true }); if (enc.emerge) { h.cue('emerge'); h.notice('MOUVEMENT SOUS LE QUAI'); } }
  }
  function startHold(name) { hold = { name, start: game.time, until: game.time + HOLDS[name], waves: groupDefenceWaves(HOLD_WAVES[name] || [],L.ENCOUNTERS) }; h.cue('hold'); }
  function supplies() {
    // The Épars left medkits and cells in their shelter, and a few caches along the route.
    for (const [kind, x, z] of [['heal', 92, 12.5], ['heal', 94, 17.5], ['cell', 90, 18], ['cell', 24, -58], ['heal', -66, 30], ['cell', -88, 68], ['heal', 30, 92]])
      game.pickups.push({ id: game.nextId++, kind, x, y: 0, z, until: Infinity });
  }

  // Stage-specific world state for a checkpoint: what has been achieved stays achieved.
  function setWorld() {
    h.setPower('station', stage >= S.correspondance ? 'secours' : 'off');
    h.setPower('tunnel', stage >= S.tunnel && done.has('delestage') ? 'off' : 'secours');
    for (const d of L.DOORS) h.setDoor(d.id, !!d.open || opened.has(d.id));
    for (const w of L.WATER) if (w.drainable) h.setWater(w.id, drained.has(w.id) ? 'drained' : 'flooded');
    h.setWater('voies', done.has('pompes') ? 'low' : 'flooded');
    h.reveal(drained.has('voie'));resetValves();syncTrolley();
    h.flood(stage === S.fuite);
  }

  const api = {
    get stage() { return stage; }, get collisions() { return collisions; }, get completed() { return completed; },
    get boss(){return cerbere&&!cerbereCleared?{name:CERBERE.name,hp:cerbere.hp,maxHp:cerbere.maxHp,phase:cerbereStage(cerbere),mode:cerbere.cerbereMode,drones:cerbereDrones.filter(id=>game.enemies.some(e=>e.id===id&&e.hp>0)).length}:null;},
    get mechanic(){return valveJob?{type:'valve',id:valveJob.id,progress:valveProgress.get(valveJob.id)}:trolleyState==='rolling'?{type:'trolley',progress:trolleyProgress}:null;},
    get trolley(){return {enabled:trolleyEnabled,state:trolleyState,progress:trolleyProgress};},
    get opened() { return [...opened]; }, get drained() { return [...drained]; }, get done() { return [...done]; }, get reads() { return [...reads]; },
    get pending() { return pending.map(p => p.name); }, get hold() { return hold && { name: hold.name, remaining: Math.max(0, hold.until - game.time), total: HOLDS[hold.name] }; },
    get escape() { return escapeUntil === null ? null : Math.max(0, escapeUntil - game.time); },
    groups() { return Object.fromEntries([...groups].map(([k, v]) => [k, { deployed: v.length, alive: alive(k) }])); },
    alive,
    start() {
      cerbere=null;cerberePhase=1;cerbereDrones=[];cerbereCleared=false;cerbereStarted=false;
      opened.clear(); drained.clear(); done.clear(); said.clear(); reads.clear(); completed = false;
      trolleyEnabled=false;trolleyState='idle';trolleyProgress=0;resetValves();syncTrolley(); reinforced = false; escapeUntil = null;
      collisions=baseCollisions;freshGame(L.START);h.setObstacles(collisions);supplies();
      setStage(S.descente); deploy('rondesGuichets'); setWorld(); say('intro');
    },
    restoreCheckpoint() {
      const at = Math.min(stage, S.transmettre);
      // Partial progress of the current stage starts over; what earlier stages achieved stays.
      if (at === S.relais) { for (const id of RELAYS) done.delete(id); reinforced = false; }
      if (at === S.vannes) for (const id of VALVES) done.delete(id);
      resetValves();if(trolleyState==='rolling'){trolleyState='idle';trolleyProgress=0;rebuild();syncTrolley();}
      if (at === S.preuves) for (const id of PROOFS) done.delete(id);
      escapeUntil = null;
      const returnToFight=at===S.transmettre&&cerbereStarted&&!cerbereCleared;
      freshGame(returnToFight?CERBERE_ARENA.checkpoint:L.STAGES[at].checkpoint); setStage(at);
      if(returnToFight)game.checkpointPosition={...CERBERE_ARENA.checkpoint,id:'cerbere-omega',label:'CELLULE ORME'};
      if(at<=S.courant)deploy('rondesGuichets');
      for (const name of RESTORE[at] || []) deploy(name);
      cerbere=null;cerbereDrones=[];if(returnToFight)launchCerbere();
      if (at === S.fuite) escapeUntil = game.time + ESCAPE_SECONDS;
      setWorld(); game.state = 'playing';
      h.notice('POINT DE CONTRÔLE · ' + L.STAGES[at].label);
    },
    nearInteraction() {
      const p = game.player;
      for (const it of L.INTERACTIONS) {
        if (Math.abs(p.elevation - it.y) > 1.6 || Math.hypot(p.x - it.x, p.z - it.z) > it.radius) continue;
        if (it.log) return it;
        if (api.available(it.id)) return it;
      }
      const w=TROLLEY.interaction;if(api.available(w.id)&&Math.abs(p.elevation-w.y)<1.6&&Math.hypot(p.x-w.x,p.z-w.z)<=w.radius)return w;
      return null;
    },
    available(id) {
      if (hold) return false;
      if (id === 'tableau') return stage === S.courant || stage === S.descente;
      if (RELAYS.includes(id)) return (stage === S.halles || stage === S.relais) && !done.has(id);
      if (id === 'pompe-a') return stage === S.pompeA;
      if (VALVES.includes(id)) return stage === S.vannes && !valveJob && !done.has(id);
      if(id===TROLLEY.interaction.id)return trolleyEnabled&&stage===S.voie&&trolleyState==='idle';
      if (id === 'pupitre-p9') return stage === S.pompes;
      if (id === 'ecluse') return stage === S.ecluse && roomOfPlayer() === 'sas';
      if (PROOFS.includes(id)) return stage === S.preuves && !done.has(id);
      if (id === 'relais-orme') return stage === S.transmettre && cerbereCleared;
      return false;
    },
    // Returns the interaction performed (its log id when a document or a proof is read), or null.
    interact() {
      if (game.state !== 'playing') return null;
      const it = api.nearInteraction(); if (!it) return null;
      if (it.log) { reads.add(it.log); h.cue('read'); return it; }
      const id = it.id;
      if (id === 'tableau') {
        done.add(id); openDoor('service'); h.setPower('station', 'secours'); h.cue('console'); say('courant');
        setStage(S.correspondance); deploy('correspondance'); game.grantCharges(1);
        h.notice('COURANT DE SECOURS RÉTABLI · PORTE DE SERVICE OUVERTE');
      } else if (RELAYS.includes(id)) {
        done.add(id); h.cue('console'); if (stage === S.halles) setStage(S.relais);
        const count = RELAYS.filter(r => done.has(r)).length;
        h.notice('RELAIS RACCORDÉ · ' + count + ' / 2');
        if (count === 1) { say('relais1'); if (!reinforced) { reinforced = true; release('renfortHalles'); } }
        if (count === 2) { openDoor('rideau'); say('relais2'); setStage(S.acces); deploy('acces'); game.grantCharges(1); }
      } else if (id === 'pompe-a') {
        say('pompeA'); startHold('pompeA'); h.notice('POMPE A · AMORÇAGE');
      } else if (VALVES.includes(id)) {
        valveJob={id,last:game.time};h.cue('valve');h.notice('MAINTIENS-TOI PRÈS DE LA VANNE POUR LA TOURNER');
      } else if(id===TROLLEY.interaction.id){
        trolleyState='rolling';trolleyAt=game.time;trolleyProgress=0;rebuild();syncTrolley();h.cue('door');h.notice('CHARIOT EN MOUVEMENT · RESTE SUR LA PASSERELLE LATÉRALE');
      } else if (id === 'pupitre-p9') {
        say('demarrage'); startHold('pompes'); h.notice('POMPES P9 · DÉMARRAGE');
      } else if (id === 'ecluse') {
        say('ecluse'); startHold('ecluse'); h.setDoor('ecluse', 'opening'); h.notice('ÉCLUSE · OUVERTURE EN COURS');
      } else if (PROOFS.includes(id)) {
        done.add(id); reads.add(id); h.cue('console'); const count = PROOFS.filter(p => done.has(p)).length;
        h.notice('PREUVE COPIÉE · ' + count + ' / 2');
        if (count === 1) { say('preuve'); release('surtension'); }
        if (count === 2) {
          say('preuves'); openDoor('orme'); setStage(S.fuite); escapeUntil = game.time + ESCAPE_SECONDS; deploy('fuite'); h.flood(true); h.cue('alarm');
        }
        return it;
      } else if (id === 'relais-orme') {
        done.add(id); reads.add('relais-orme'); openDoor('cabine'); say('transmis'); h.cue('console'); h.notice('PREUVES TRANSMISES · MONTE-CHARGE OUVERT');
        return { ...it, log: 'relais-orme' };
      }
      return it;
    },
    update() {
      if (completed) return;
      const p = game.player, room = roomOfPlayer();
      for (let i = pending.length - 1; i >= 0; i--) if (game.time >= pending[i].at) { const { name } = pending.splice(i, 1)[0]; deploy(name, { alert: true }); }
      if (game.time >= pressureAt) { pressureAt = game.time + PRESSURE_EVERY; const ids = (ACTIVE_GROUPS[stage] || []).flatMap(name => groups.get(name) || []); if (ids.length) L.keepPressure(game, ids); }
      if(valveJob){
        const {id,last}=valveJob,it=L.INTERACTIONS.find(i=>i.id===id);
        const near=it&&Math.hypot(p.x-it.x,p.z-it.z)<=it.radius+.12&&Math.abs(p.elevation-it.y)<1.6;
        if(!near){valveJob=null;h.notice('VANNE ARRÊTÉE · REPRENDS LA MANŒUVRE À PROXIMITÉ');}
        else {const v=valveAdvance(valveProgress.get(id),game.time-last,true);valveProgress.set(id,v);valveJob.last=game.time;h.setValve(id,v);
          if(v>=1){valveJob=null;done.add(id);const count=VALVES.filter(v=>done.has(v)).length;h.notice('VANNE OUVERTE · '+count+' / 3');if(count===3){say('vannes');setStage(S.pompes);}}}
      }
      if(trolleyState==='rolling'){
        trolleyProgress=trolleyFraction(game.time-trolleyAt);syncTrolley();
        // La grille de tir détecte les changements de position. Aucun mur sur la voie libre.
        const wagon=collisions.find(b=>b.id==='pweis-wagon');
        if(wagon)wagon.x=trolleyX(trolleyProgress);
        if(trolleyProgress>=1){trolleyState='parked';rebuild();syncTrolley();h.notice('CHARIOT AU BUTOIR · VOIE DÉGAGÉE');}
      }
      // Holds: waves along the countdown, then the effect of the machine.
      if (hold) {
        const d=drainFraction(hold.until-game.time);
        if(d>0&&d<1&&hold.name==='pompeA')h.setWater('tunnel','progress',d);
        if(d>0&&d<1&&hold.name==='ecluse')h.setWater('voie','progress',d);
        while (hold.waves.length && game.time >= hold.start + hold.waves[0][0]) { const [, name] = hold.waves.shift(); release(name); if (name === 'rampants1') say('rampants'); }
        if (game.time >= hold.until) {
          const name = hold.name; hold = null; done.add(name); h.cue('stage');
          if (name === 'pompeA') { drain('tunnel'); say('vidange'); setStage(S.tunnel); deploy('tunnel'); h.notice('TUNNEL TECHNIQUE VIDANGÉ'); }
          if (name === 'pompes') { openDoor('galerie'); h.setWater('voies', 'low'); say('pompesOk'); setStage(S.ecluse); game.grantCharges(1); h.notice('POMPES P9 EN SERVICE · GALERIE DE L’ÉCLUSE OUVERTE'); }
          if (name === 'ecluse') { finishSluice(); h.reveal(true); say('revelation'); setStage(S.voie); h.notice('ÉCLUSE OUVERTE · LA VOIE BASSE SE VIDE'); }
        }
      }
      // Places and events.
      if (stage === S.descente && room === 'hall') { setStage(S.courant); deploy('hall'); say('hall'); }
      if (stage === S.courant && !said.has('alerte') && groups.has('hall') && game.enemies.some(e => (groups.get('hall') || []).includes(e.id) && e.awareness === 'engaged')) say('alerte');
      if (room === 'secours') say('secours');
      if (stage === S.correspondance && room === 'halles') { setStage(S.halles); deploy('halles'); say('halles'); say('emergence'); }
      if (stage === S.halles && groups.has('halles') && alive('halles') <= 5) setStage(S.relais);
      if (room === 'abri') say('abri');
      if (stage === S.acces && room === 'quai') { setStage(S.pompeA); deploy('quai'); say('quai'); }
      if (stage === S.tunnel && room === 'tunnel') say('tunnel');
      if (stage === S.tunnel && room === 'tunnel' && p.x < -30 && !done.has('delestage')) { done.add('delestage'); h.setPower('tunnel', 'off'); h.cue('blackout'); say('delestage'); deploy('delestage'); }
      if (room === 'ventilation') say('ventilation');
      if (stage === S.tunnel && room === 'pompes') { setStage(S.vannes); deploy('pompes'); say('pompes'); }
      if (stage === S.voie && room === 'chambre') { setStage(S.preuves); deploy('chambre'); say('chambre'); }
      if (stage === S.fuite && room === 'orme') { escapeUntil = null; h.flood(false); setStage(S.transmettre); openDoor(CERBERE_ARENA.gate); say('orme'); }
      if (stage === S.fuite && escapeUntil !== null && game.time >= escapeUntil) { escapeUntil = null; game.invulnerable = 0; game.damage(9999); h.notice('LA VOIE EST RÉIMMERGÉE'); }
      if(stage===S.transmettre&&room===CERBERE_ARENA.room&&isCerbereArena(p.x,p.z)&&!cerbereCleared&&!cerbere){
        launchCerbere();game.checkpointPosition={...CERBERE_ARENA.checkpoint,id:'cerbere-omega',label:'CELLULE ORME'};
      }
      if(stage===S.transmettre)updateCerbere();
      if (stage === S.transmettre && done.has('relais-orme') && room === 'cabine') { completed = true; setStage(S.fin); h.finish(); }
    }
  };
  return api;
}
