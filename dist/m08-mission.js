import {m08Storage,readM08Checkpoint,saveM08Checkpoint,clearM08Checkpoint} from './m08-checkpoint.js?v=1';
import {HACK_SECONDS,HACK_RADIUS,IDENTITY_CONSOLE,hackEligible,hackProgress,identityNear} from './m08-pweis.js?v=1';
import {QUAY_WATCH_ACCESS} from './m08-quay-enclosure.js?v=4';
import {planPhysicalArrival,preferCampaignPatrol} from './campaign-physical-arrivals.js';
import {groupDefenceWaves} from './campaign-wave-rhythm.js';
import {assignAuthoredRound} from './authored-patrol.js';
// CHAPITRE 08 — déroulé de la mission, indépendant du rendu (même schéma que m06/m07, joué de bout en bout dans les
// tests). Entrée de service, badge au quai (portique), ateliers et sas, nœud d’interconnexion tenu 45 s, surveillance
// coupée, archives copiées en 30 s, chambre de supervision (note du 17/11/2189, autorisation de Kessler, gardien qui
// apprend la position du joueur), antenne d’AEGIS tenue 60 s, ascenseur de service appelé et tenu 30 s.
import { WEAPONS, weaponAllowedForCharacter } from './game-logic.js';
import { configureUnit } from './ligne9-mission.js';
import { keepPressure } from './ligne9-layout.js';
import * as L from './m08-layout.js?v=janus-defenders-2';

export const PORTAL_CHARGE = 3.2, PRESSURE_EVERY = 2, ADAPT_EVERY = 9, ADAPT_RADIUS = 7, ADAPTED = .3;
const S = L.STAGE_INDEX, noop = () => {};
const ACTIVE = Object.freeze({ quai: ['quai'], ateliers: ['ateliers', 'ateliers2'], centre: ['noeud1', 'noeud2', 'noeud3'], securite: ['securite'], archives: ['archives', 'extraction1', 'extraction2'], supervision: ['supervision', 'gardien'], antenne: ['toit1', 'toit2', 'toit3', 'toit4'], ascenseur: ['ascenseur', 'appel1', 'appel2'] });
const RESTORE = Object.freeze({ quai: ['quai'], ateliers: ['ateliers'], securite: ['securite'], archives: ['archives'], supervision: ['supervision'], ascenseur: ['ascenseur'] });
// Doors open at each stage, so a checkpoint restore keeps the way already opened.
const OPEN_AT = Object.freeze({ ateliers: ['portique'], centre: ['portique', 'sas'], securite: ['portique', 'sas', 'securite'], archives: ['portique', 'sas', 'securite', 'archives'], supervision: ['portique', 'sas', 'securite', 'archives', 'galerie'], antenne: ['portique', 'sas', 'securite', 'archives', 'galerie', 'toit'], ascenseur: ['portique', 'sas', 'securite', 'archives', 'galerie', 'toit'] });

const watchDoorIds=new Set(QUAY_WATCH_ACCESS.map(a=>a.door.id));
// The watch tower leaves are moved in place by watchControls. Snapshot only
// those mutable boxes; do not let their moving coordinates dirty the base.
export function janusCollisionSnapshot(base,opened=new Set(),serviceOpen=new Set()){
 return base.filter(b=>!b.door||!opened.has(b.door)&&!serviceOpen.has(b.door))
  .map(b=>watchDoorIds.has(b.id)?{...b}:b);
}
export function createM08Mission({ game, characterId = 'ghju', hooks = {}, baseCollisions = L.buildCollisions(), storage=m08Storage(), campaign=true }) {
  const h = { setObstacles: noop, setDoor: noop, openPortal: noop, cue: noop, notice: noop, say: noop, stage: noop, finish: noop, extractionRadioReady:()=>true, clear: noop, adapt: noop, hasIdentityAsset:()=>false, setIdentity:noop, ...hooks };
  const groups = new Map(), pending = [], done = new Set(), said = new Set(), reads = new Set(), opened = new Set();
  let stage = 0, hold = null, completed = false, serial = 0, pressureAt = 0, adapt = null, nextAdapt = Infinity, adaptations = 0, liftOpen = false, waitingRadio = false;
  const serviceOpen=new Set(), serviceOpening=new Map();
  let collisions=janusCollisionSnapshot(baseCollisions);
  let identityEnabled=false,identityState='off',identityRobot=null,identityJob=null,identityPoint=null;
  const save=()=>saveM08Checkpoint({hero:characterId,stage,done,reads,storage,campaign});
  const robot=()=>identityRobot===null?null:game.enemies.find(e=>e.id===identityRobot&&e.hp>0);
  const positionOf=e=>({x:e.x,z:e.z,y:e.elevation||0});
  function resetIdentity(){identityEnabled=false;identityState='off';identityRobot=null;identityJob=null;identityPoint=null;syncIdentity();}
  function syncIdentity(){h.setIdentity({enabled:identityEnabled,state:identityState,point:identityPoint});}
  function guideIdentity(){
    if(!identityEnabled||id()!=='securite'||identityState==='carried'||identityState==='inserted')return null;
    if(identityState==='token')return {id:'janus-identity',...identityPoint,radius:HACK_RADIUS,label:'RÉCUPÉRER LE MODULE D’IDENTITÉ'};
    const e=robot();
    if(identityState==='backup'||!e)return {id:'janus-identity',...IDENTITY_CONSOLE,label:'RÉCUPÉRER L’IDENTITÉ DE SECOURS AU PUPITRE'};
    return {id:'janus-hack',...positionOf(e),radius:HACK_RADIUS,label:hackEligible(e,game.time)?'DÉTOURNER LE ROBOT JANUS':'AFFAIBLIR OU NEUTRALISER LE ROBOT JANUS'};
  }
  function nearIdentity(){
    if(identityJob)return null;const t=guideIdentity(),p=game.player;
    if(!t||!identityNear(p,t,t.radius))return null;
    if(t.id==='janus-hack'&&!hackEligible(robot(),game.time))return null;
    if((t.id==='janus-hack'||identityState==='token')&&game.blocked?.({x:p.x,y:(p.elevation||0)+1.2,z:p.z},{x:t.x,y:(t.y||0)+1.2,z:t.z}))return null;
    return t;
  }


  const id = () => L.STAGES[stage].id;
  const alive = name => (groups.get(name) || []).filter(e => game.enemies.some(x => x.id === e && !x.janusDiverted)).length;
  const say = (key, { again = false } = {}) => { if (!again && said.has(key)) return; said.add(key); h.say(key); };
  const setStage = next => {
    stage = typeof next === 'string' ? S[next] : next;
    if(stage===S.securite&&identityState==='off'){identityEnabled=!!h.hasIdentityAsset();identityState=identityEnabled?'required':'off';syncIdentity();}

    if((stage===S.entree||stage===S.quai)&&!groups.has('rondesQuai'))deploy('rondesQuai');
    if(stage===S.quai&&!groups.has('rondesTours'))deploy('rondesTours',{patrol:true});
    if(stage>=S.ateliers)for(const name of ['rondesQuai','rondesTours']){
      if(!groups.has(name))continue;
      const ids=new Set(groups.get(name));game.enemies=game.enemies.filter(e=>!ids.has(e.id));groups.delete(name);
    } game.checkpointPosition = { ...L.STAGES[stage].checkpoint, id: L.STAGES[stage].id, label: L.STAGES[stage].label }; h.stage(stage, L.STAGES[stage]); save(); };
  const areaOfPlayer = () => L.areaAt(game.player.x, game.player.z);
  const boss = () => game.enemies.find(e => e.n08);
  function rebuild() { collisions=janusCollisionSnapshot(baseCollisions,opened,serviceOpen); game.replaceObstacles(collisions); h.setObstacles(collisions); }
  function openDoor(name) { if (opened.has(name)) return; opened.add(name); rebuild(); h.setDoor(name, true); h.cue('door'); }

  function deploy(name, { alert = false, patrol = false, ingress = null } = {}) {
    const enc = L.ENCOUNTERS[name], ids = []; game.wave = enc.wave;
    if (!Number.isFinite(game.spawned)) game.spawned = 0;
    for (const u of enc.units) {
      game.toSpawn = 1; game.activePortals = [{ id: 900 + (serial++), x: u.x, z: u.z, yaw: 0, openedAt: game.time }];
      game.spawnEnemy(); const e = game.enemies.at(-1); if (!e) continue;
      configureUnit(e, u, enc.wave);
      if(ingress)e.campaignIngress=ingress;
      if(name==='quai'&&!ids.length&&game.campaignArrivalPolicy&&planPhysicalArrival(game,{homeHeight:0,radius:.8},L.JANUS_DOCK_TRUCK_INGRESS))
        e.campaignIngress=L.JANUS_DOCK_TRUCK_INGRESS;
      if(patrol&&preferCampaignPatrol(game,e))e.janusGuard=true;
      e.mission = name; ids.push(e.id);
      if(name==='securite'&&e.form==='stalker'&&identityEnabled&&identityState==='required'&&identityRobot===null)identityRobot=e.id;

      if (u.n08) Object.assign(e, { n08: true, maxHp: e.hp, damageScale: 1, radius: 1.1, homeX: u.x, homeZ: u.z });
      if(u.patrolRoute){
        assignAuthoredRound(e,u.patrolRoute);preferCampaignPatrol(game,e);
        e.elevation=e.homeHeight=e.lastKnownHeight=game.surfaceHeight(e.x,e.z);
      }
      else if (alert) Object.assign(e, { awareness: 'search', alertedUntil: game.time + 8, lastKnownX: game.player.x, lastKnownZ: game.player.z, lastKnownHeight: game.player.elevation });
    }
    game.activePortals = []; game.toSpawn = 0; game.spawnTimer = Infinity; game.nextWave = Infinity;
    groups.set(name, ids); return ids;
  }
  function release(name) {
    const enc = L.ENCOUNTERS[name],route=L.JANUS_REINFORCEMENT_INGRESS[name];
    const ingress=game.campaignArrivalPolicy&&route&&opened.has(route.door)&&
      planPhysicalArrival(game,{homeHeight:0,radius:.95},route);
    if(ingress){h.cue('alarm');h.notice('ORDRE · RENFORTS EN APPROCHE');deploy(name,{alert:true,ingress:route});}
    else if (enc.portal) { h.openPortal(enc.portal.x, 0, enc.portal.z, { charge: PORTAL_CHARGE }); h.cue('portal'); h.notice('ORDRE · RENFORTS EN APPROCHE'); pending.push({ name, at: game.time + PORTAL_CHARGE }); groups.set(name, []); }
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
    pending.length = 0; groups.clear(); hold = null; waitingRadio = false; pressureAt = 0; adapt = null; nextAdapt = Infinity; h.clear(); supplies();
  }
  function setWorld() {
    for (const d of L.DOORS) h.setDoor(d.id, opened.has(d.id));
    for (const d of L.janusServiceDoors()) h.setDoor(d.id, serviceOpen.has(d.id));
  }
  function resetServiceDoors(){serviceOpen.clear();serviceOpening.clear();}
  function serviceAccess(d){
    const rank={ateliers:S.ateliers,securite:S.securite,archives:S.archives};
    return stage>=rank[d.room];
  }
  // The supervision guardian takes ADAPTED of the damage while the player stays near the spot it learnt.
  function adaptation() {
    const n = boss(); if (!n) return;
    const p = game.player, learnt = adapt && Math.hypot(p.x - adapt.x, p.z - adapt.z) < ADAPT_RADIUS;
    n.damageScale = learnt ? ADAPTED : 1;
    if (game.time >= nextAdapt) { nextAdapt = game.time + ADAPT_EVERY; adapt = { x: p.x, z: p.z }; adaptations++; h.adapt(adapt); h.cue('alarm'); h.notice('GARDIEN · COMPORTEMENT ENREGISTRÉ · CHANGE DE POSITION'); }
  }

  const api = {
    get stage() { return stage; }, get stageId() { return id(); }, get collisions() { return collisions; }, get completed() { return completed; },
    get identity(){const t=guideIdentity();return {enabled:identityEnabled,state:identityState,robot:identityRobot,progress:identityJob?hackProgress(game.time-identityJob.start):null,guide:t};},
    get identityGuide(){return guideIdentity();},
    get opened() { return [...opened]; }, get done() { return [...done]; }, get reads() { return [...reads]; }, get pending() { return pending.map(p => p.name); },
    get waitingRadio() { return waitingRadio; },
    get hold() { return hold && { name: hold.name, remaining: Math.max(0, hold.until - game.time), total: L.HOLDS[hold.name] }; },
    get n08() { const n = boss(); return n ? { hp: n.hp, maxHp: n.maxHp || n.hp, shield: n.damageScale ?? 1, name: n.boss, learnt: adapt && { ...adapt }, adaptations } : null; },
    groups() { return Object.fromEntries([...groups].map(([k, v]) => [k, { deployed: v.length, alive: alive(k) }])); },
    alive,
    start({resume=false}={}) {
      const saved=resume?readM08Checkpoint(characterId,storage,campaign):null;
      resetServiceDoors();opened.clear(); done.clear(); said.clear(); reads.clear(); resetIdentity(); completed = false; adaptations = 0; liftOpen = false;
      if(saved){
        stage=saved.stage;for(const key of saved.done)done.add(key);for(const key of saved.reads)reads.add(key);
        if(saved.identityRecovered)done.add('identite-janus');
        if(stage>=S.securite&&h.hasIdentityAsset()){identityEnabled=stage===S.securite||saved.identityRecovered;identityState=identityEnabled?(saved.identityRecovered?(stage===S.securite?'carried':'inserted'):'required'):'off';}
        api.restoreCheckpoint();return;
      }
      clearM08Checkpoint(characterId,storage,campaign);
      freshGame(L.START); setStage(S.entree); setWorld(); say('entree');
    },
    restoreCheckpoint() {
      const at = Math.min(stage, S.ascenseur), sid = L.STAGES[at].id;
      identityJob=null;identityRobot=null;
      if(sid==='securite'&&identityEnabled&&identityState!=='carried'){identityState='required';identityPoint=null;}
      syncIdentity();
      resetServiceDoors();opened.clear(); for (const d of OPEN_AT[sid] || []) opened.add(d);
      if (sid === 'ascenseur') { liftOpen = false; done.delete('appel'); said.delete('ascenseur'); said.delete('fin'); }
      if (sid === 'supervision') { done.delete('gardien'); reads.delete('maj-17-11'); reads.delete('autorisation-kessler'); }
      freshGame(L.STAGES[at].checkpoint); setStage(at);
      for (const name of RESTORE[sid] || []) deploy(name);
      setWorld(); game.state = 'playing'; h.notice('POINT DE CONTRÔLE · ' + L.STAGES[at].label);
    },
    nearInteraction() {
      const p = game.player,identityIt=nearIdentity();if(identityIt)return identityIt;
      for (const it of L.INTERACTIONS) {
        if (Math.abs((p.elevation || 0) - (it.y || 0)) > 1.6 || Math.hypot(p.x - it.x, p.z - it.z) > it.radius) continue;
        if (it.log) return it;
        if (api.available(it.id)) return it.id==='surveillance'&&identityEnabled?{...it,label:'INSÉRER L’IDENTITÉ ET COUPER LA SURVEILLANCE'}:it;
      }
      const door=L.janusServiceDoors().filter(d=>serviceAccess(d)&&!serviceOpen.has(d.id)&&!serviceOpening.has(d.id)&&
       Math.abs((p.elevation||0)-d.y)<1.35&&Math.hypot(p.x-d.x,p.z-d.z)<=2.15)
       .sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];
      return door?{...door,optionalDoor:true,label:'Ouvrir · '+door.title}:null;
    },
    available(key) {
      if (hold) return false;
      const s = id();
      if (key === 'badge') return s === 'quai' && alive('quai') <= 1;
      if (key === 'atelier') return s === 'ateliers' && alive('ateliers') + alive('ateliers2') <= 2;
      if (key === 'noeud') return s === 'centre';
      if(key==='janus-hack'||key==='janus-identity')return !!guideIdentity()&&guideIdentity().id===key;
      if (key === 'surveillance') return s === 'securite' && alive('securite') <= 2 && (!identityEnabled||identityState==='carried');
      if (key === 'extraction') return s === 'archives' && alive('archives') <= 1;
      if (key === 'transmission') return s === 'antenne';
      if (key === 'appel') return s === 'ascenseur' && alive('ascenseur') <= 1;
      return false;
    },
    interact() {
      if (game.state !== 'playing') return null;
      const it = api.nearInteraction(); if (!it) return null;
      if (it.optionalDoor) {
        serviceOpening.set(it.id,game.time+L.JANUS_DOOR_TRAVEL);h.setDoor(it.id,true);h.cue('door');
        return it;
      }
      if (it.log) {
        reads.add(it.log); save(); h.cue('read');
        if (id() === 'supervision' && reads.has('maj-17-11') && reads.has('autorisation-kessler') && !groups.has('gardien')) { say('kessler'); deploy('gardien', { alert: true }); nextAdapt = game.time + ADAPT_EVERY; say('gardien'); h.cue('alarm'); }
        return it;
      }
      const key = it.id;
      if(key==='janus-hack'){
        const e=robot();if(!hackEligible(e,game.time))return null;
        identityJob={start:game.time,id:e.id};e.stunnedUntil=Math.max(e.stunnedUntil||0,game.time+HACK_SECONDS+.3);e.chargeProgress=0;e.burstRemaining=0;e.shotIntent=null;
        h.notice('SPHÈRE · DÉTOURNEMENT LOCAL EN COURS · RESTE PRÈS DU ROBOT');h.cue('console');return it;
      }
      if(key==='janus-identity'){
        identityJob=null;identityState='carried';identityPoint=null;done.add('identite-janus');syncIdentity();save();
        h.notice('IDENTITÉ JANUS RÉCUPÉRÉE · INSÈRE-LA AU PUPITRE');h.cue('console');return it;
      }
      if (key === 'badge') { done.add(key); say('badge'); openDoor('portique'); setStage(S.ateliers); if(game.campaignArrivalPolicy&&!groups.has('ateliers'))deploy('ateliers',{patrol:true}); h.cue('console'); }
      else if (key === 'atelier') { done.add(key); say('atelier'); openDoor('sas'); setStage(S.centre); h.cue('console'); say('centre'); }
      else if (key === 'noeud') { say('noeud'); startHold(key); h.notice('NŒUD JANUS · CONNEXION EN COURS'); }
      else if (key === 'surveillance') { if(identityEnabled){identityState='inserted';syncIdentity();}done.add(key); say('surveillance'); openDoor('archives'); setStage(S.archives); deploy('archives', { alert: true }); say('archives'); game.grantCharges(1); }
      else if (key === 'extraction') { say('extraction'); startHold(key); h.notice('ARCHIVES HELIX · COPIE EN COURS'); }
      else if (key === 'transmission') { say('transmission'); startHold(key); h.notice('ANTENNE AEGIS · ÉMISSION EN COURS'); }
      else if (key === 'appel') { say('ascenseur'); say('fin'); startHold(key); h.notice('ASCENSEUR · CABINE EN APPROCHE'); }
      else return null;
      return it;
    },
    update(dt = 1 / 60) {
      if (completed || game.state !== 'playing') return;
      let changed=false;
      for(const [key,at] of serviceOpening)if(game.time>=at){
       serviceOpening.delete(key);serviceOpen.add(key);changed=true;
      }
      if(changed)rebuild();
      const room = areaOfPlayer(), s = id(), p = game.player;
      if(identityEnabled&&s==='securite'){
        const e=robot();
        if(identityState==='required'&&identityRobot!==null&&!e){identityJob=null;identityState='backup';h.notice('ROBOT HORS SERVICE · COPIE D’IDENTITÉ CONSERVÉE AU PUPITRE');syncIdentity();}
        if(identityState==='required'&&identityRobot===null&&groups.has('securite')&&!e){identityState='backup';syncIdentity();}
        if(identityJob){
          const q=e&&positionOf(e),visible=q&&!game.blocked?.({x:p.x,y:(p.elevation||0)+1.2,z:p.z},{x:q.x,y:(q.y||0)+1.2,z:q.z});
          if(!q||!visible||!identityNear(p,q,HACK_RADIUS+.15)){identityJob=null;h.notice('CONNEXION INTERROMPUE · REVIENS PRÈS DU ROBOT');}
          else if(hackProgress(game.time-identityJob.start)>=1){
            identityJob=null;e.janusDiverted=true;e.stunnedUntil=game.time+3600;e.chargeProgress=0;e.burstRemaining=0;e.shotIntent=null;e.awareness='idle';e.motionX=e.motionZ=0;
            const dx=p.x-e.x,dz=p.z-e.z,dist=Math.max(.01,Math.hypot(dx,dz));identityState='token';identityPoint={x:e.x+.55*dx/dist,z:e.z+.55*dz/dist,y:e.elevation||0};syncIdentity();
            h.notice('ROBOT DÉTOURNÉ · MODULE D’IDENTITÉ LIBÉRÉ');h.cue('console');
          }
        }
      }
      for (let i = pending.length - 1; i >= 0; i--) if (game.time >= pending[i].at) { const { name } = pending.splice(i, 1)[0]; deploy(name, { alert: true }); }
      if (game.time >= pressureAt) { pressureAt = game.time + PRESSURE_EVERY; const ids = (ACTIVE[s] || []).flatMap(name => groups.get(name) || []); if (ids.length) keepPressure(game, ids.filter(id=>!game.enemies.some(e=>e.id===id&&(e.janusDiverted||e.janusGuard&&e.awareness==='patrol')))); }
      if (hold) {
        while (hold.waves.length && game.time >= hold.start + hold.waves[0][0]) release(hold.waves.shift()[1]);
        if (game.time >= hold.until) {
          const name = hold.name; hold = null; done.add(name); h.cue('stage');
          if (name === 'noeud') { say('noeudOk'); openDoor('securite'); setStage(S.securite); if(game.campaignArrivalPolicy&&!groups.has('securite'))deploy('securite',{patrol:true}); game.grantCharges(1); }
          if (name === 'extraction') { say('extractionOk'); openDoor('galerie'); setStage(S.supervision); deploy('supervision'); game.grantCharges(1); }
          if (name === 'transmission') { say('transmissionOk'); setStage(S.ascenseur); deploy('ascenseur', { alert: true }); game.grantCharges(1); }
          if (name === 'appel') { liftOpen = true; openDoor('ascenseur'); h.notice('ASCENSEUR · PORTES OUVERTES · MONTER À BORD'); }
        }
      }
      // Places and events.
      if (s === 'entree' && room === 'quai') { setStage(S.quai); deploy('quai', { alert: true }); say('quai'); }
      if (s === 'ateliers' && room === 'ateliers') { if(!groups.has('ateliers'))deploy('ateliers', { alert: true }); say('ateliers'); }
      if (s === 'ateliers' && room === 'ateliers' && groups.has('ateliers') && !done.has('ateliers-wave') && alive('ateliers') <= 4) { done.add('ateliers-wave'); release('ateliers2'); }
      if(s==='securite'&&(room==='securite'||room==='couloir')){if(!groups.has('securite'))deploy('securite',{alert:true});say('securite');}
      if (s === 'supervision' && room === 'supervision') say('supervision');
      if (s === 'supervision' && groups.has('gardien')) { adaptation(); if (alive('gardien') === 0) { done.add('gardien'); say('gardienOk'); openDoor('toit'); setStage(S.antenne); say('antenne'); game.grantCharges(1); } }
      const inLift = s === 'ascenseur' && liftOpen && Math.abs(p.x - L.LIFT.x) < L.LIFT.hx - .5 && Math.abs(p.z - L.LIFT.z) < L.LIFT.hz - .5;
      // The physical lift still opens after its authored 30 s. Boarding does
      // not cut the verified radio exchange (including variable NOX lines).
      // The actual host's subtitle clock completes it even with audio muted.
      if (inLift && !h.extractionRadioReady()) {
        if (!waitingRadio) h.notice('CABINE · LIAISON AEGIS EN COURS · ATTENDS LA FIN DE L’ÉCHANGE');
        waitingRadio = true;
      } else {
        waitingRadio = false;
        if (inLift) { completed = true; setStage(S.fin); h.finish(); }
      }
    }
  };
  return api;
}
