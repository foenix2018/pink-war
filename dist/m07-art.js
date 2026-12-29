import {createSources} from './m07-sources.js';
import {prepareM07Architecture} from './m07-architecture.js?v=arch5';
import {prepareM07Residual} from './m07-residual-authored.js?v=1';
import {attachM07CliffCrown} from './m07-cliff-crown.js?v=1';
import {prepareM07Natural} from './m07-natural-authored.js?v=exact-matches-1';
import {prepareM07Static} from './m07-static-authored.js?v=exact-matches-1';
import {buildEntrySensors} from './m07-entry-sensors.js?v=1';
import {bankSurfaceSampler} from './m07-cascade-bank.js';
import {makeM07CavePropsPassive} from './m07-cave-perimeter.js?v=1';
import {createM07TurbinePush} from './m07-turbine-push.js?v=noir-3';
import {loadM07FordWinch,MILL_VALVE} from './m07-ford-winch.js?v=126';
import {syncM07Device} from './m07-render-cost.js?v=1';
import {attachM07FieldEquipment} from './m07-field-equipment.js?v=blender-field-v2';
import {attachCascadeRoomObjects} from './m07-room-objects.js?v=portail-2';
import {attachM07AqueductGallery} from './m07-aqueduct-gallery.js?v=indices-1';
import {createM07CentreJournal} from './m07-centre-journal.js';
import {createMedicalMemory} from './m07-medical-memory-art.js?v=veille-machines-1';
import {createM07ForestDepth} from './m07-forest-depth.js?v=m07-sous-bois-2-sources-7';
import {renderMidChapter} from './mid-chapter-spaces.js';
import {createObjectiveStation} from './physical-objectives.js';
import {createModernSwitch} from './modern-switch.js';
// CHAPITRE 07 — the forest of the Sources drawn for the combat engine: the world of foret.js (terrain, river and
// waterfall, ruins, medical centre, cave and relay, remnants, vegetation with levels of detail, hills, sky), plus what a
// combat page needs: interaction stations, ORDRE portals and an adaptation cue on existing fixtures. Same API as m06-art.js.
import { buildForestWorld, CENTRE, COURT, AQUEDUCTS, terrainHeight, waterAt, groundHeight, SUN_DIR } from './foret.js?v=m07-vegetation-cache-v89-sources-7';
import { createElectricPortal, PORTAL_CLOSE_SECONDS } from './electric-portal.js';
import { INTERACTIONS, OBJECTIVE_STATIONS, M07_CONTROL_MACHINES, midChapterSpaces } from './m07-layout.js?v=m07-seuil-aval-pweis1';

export function createM07Art(T, scene, { quality = 'normal', webgpu = false, iphone = false, characterId='ghju', onPortalClose = () => {} } = {}) {
  const low = quality === 'low', root = new T.Group(); root.name = 'M07 / forêt des Sources'; scene.add(root);
  const world = buildForestWorld(scene, { quality: low ? 'low' : 'balanced', webgpu, shadows: false, dusk:true, iphone });
  const aqueductGallery=attachM07AqueductGallery(T,root,AQUEDUCTS[0],terrainHeight,waterAt,{low,map:world.aqueductFinish.dressed.map,normalMap:world.aqueductFinish.dressed.normalMap});
  const memory=createMedicalMemory(T,root,{floor:CENTRE.y,low,characterId});
  const forestDepth=createM07ForestDepth(T,scene,root,world,{low,photo:false});
  const sources=createSources(T,scene,root,world,low||iphone);let installed;
  const sensors=buildEntrySensors(T,root,bankSurfaceSampler(world.terrain));
  const layoutRooms=midChapterSpaces();
  const serviceRooms=renderMidChapter(T,root,{...layoutRooms,furniture:[]},{low});
  const fieldOpts={floor:CENTRE.y,court:COURT.y,relay:world.grotte.relay.position,furniture:layoutRooms.furniture,ground:groundHeight};
  const objects=attachM07FieldEquipment(T,root,{...fieldOpts,low,fallback:attachCascadeRoomObjects(T,root,fieldOpts)});
  let architecture=null;const architectureReady=prepareM07Architecture(T,scene,{low}).then(kit=>{architecture=kit;});
  let staticKit=null;const staticReady=prepareM07Static(T,scene,{low}).then(kit=>{staticKit=kit;});
  let naturalKit=null;const naturalReady=prepareM07Natural(T,scene,{low}).then(kit=>{naturalKit=kit;});
  let residualKit=null,cliffCrown=null;const residualReady=prepareM07Residual(T,scene,{low}).then(kit=>{residualKit=kit;});const cliffReady=attachM07CliffCrown(T,scene,world.terrain,{low}).then(kit=>{cliffCrown=kit;});

  // ---------- Interaction markers (documents are always readable; actions light up when available) ----------
  const devices = new Map();
  let turbinePush=null,oldWinch=null,fordWinch=null,millValve=null,winchStats={loaded:false},millValveStats={loaded:false},disposed=false;
  for (const it of INTERACTIONS) {
    if(it.physical===false)continue;
    if(it.id==='doc-dossier'){
      const station=world.centre.dossierReader;
      devices.set(it.id,{it,g:station.root,station,done:false,available:false});
      continue;
    }
    const g = new T.Group(); g.position.set(it.x,it.id==='doc-dossier'||it.id==='doc-journal'?groundHeight(it.x,it.z):(it.y||0),it.z); root.add(g);
    const face=OBJECTIVE_STATIONS.find(s=>s.id===it.id);
    if(face){
      const fix=new T.Group();fix.name='Fixation / '+face.support;
      fix.position.set(face.x-it.x,face.y-(it.y||0),face.z-it.z);fix.rotation.y=face.yaw;g.add(fix);
      const steel=new T.MeshStandardMaterial({color:0x54666a,roughness:.7,metalness:.65});
      const paint=new T.MeshStandardMaterial({color:0x554d35,roughness:.85,metalness:.42});
      const part=(material,w,h,d,x,y,z)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);fix.add(mesh);return mesh;};
      if(it.id==='treuil'){
        const [m]=M07_CONTROL_MACHINES;
        const dy=m.y-face.y,d=m.hz*2,w=m.hx*2,z=-m.hz-.02;
        oldWinch=new T.Group();oldWinch.name='N07 / treuil de repli';fix.add(oldWinch);
        oldWinch.add(part(steel,w,.13,d,0,dy+.065,z));
        oldWinch.add(part(paint,w*.94,1.05,d*.94,0,dy+.62,z));
        for(const x of [-.53,.53])oldWinch.add(part(steel,.17,1.40,d*.98,x,dy+.70,z));
        const drum=new T.Mesh(new T.CylinderGeometry(.20,.20,.89,low?10:16),steel);
        drum.rotation.z=Math.PI/2;drum.position.set(0,dy+1.23,z);oldWinch.add(drum);
        for(const x of [-.39,.39]){const cheek=new T.Mesh(new T.CylinderGeometry(.28,.28,.065,low?10:16),steel);cheek.rotation.z=Math.PI/2;cheek.position.set(x,dy+1.23,z);oldWinch.add(cheek);}
      }
      const height=it.id==='treuil'?.76:it.id==='liaison'?1.03:1.27;
      if(it.id!=='turbine')part(steel,.39,.27,.078,0,height,.009);
      const control=it.id==='turbine'?(turbinePush=createM07TurbinePush(T,fix,{low})):
        createModernSwitch(T,fix,{y:height,z:.048,scale:.60,variant:it.id==='liaison'?'touch':'rotary',id:it.id,label:it.label,low});
      devices.set(it.id,{it,g,station:{setState:(done,available)=>control.setState(done,{available,dt:0}),tick:dt=>control.tick?.(dt)},done:false,available:false});
      continue;
    }
    const station=it.id==='doc-journal'?createM07CentreJournal(T,root,{ground:CENTRE.y,low,makeLabel:(width,height)=>{
      const canvas=document.createElement('canvas');canvas.width=384;canvas.height=170;
      const c=canvas.getContext('2d');c.fillStyle='#182627';c.fillRect(0,0,384,170);
      c.fillStyle='#b8d5d0';c.font='700 52px sans-serif';c.fillText('JOURNAL',22,66);
      c.font='600 25px monospace';c.fillText('CENTRE DE LA CASCADE',22,111,343);
      c.fillStyle='#709e9a';c.fillRect(22,137,156,4);
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      return new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,toneMapped:false}));
    }}):createObjectiveStation(T,g,it,{chapter:7,low,local:true});
    if(it.id==='doc-relais'){makeM07CavePropsPassive(T,g);}
    devices.set(it.id,{it,g,station,done:false,available:false});
  }
  for(const d of devices.values())syncM07Device(d);
  const winchReady=loadM07FordWinch(T,root,{low}).then(v=>{
    if(disposed){v.dispose();return;}
    fordWinch=v;winchStats=v.stats;if(oldWinch)oldWinch.visible=false;
  }).catch(e=>{console.warn('Treuil de repli :',e.message);});
  const valveReady=loadM07FordWinch(T,root,{low,spec:MILL_VALVE}).then(v=>{
    if(disposed){v.dispose();return;}
    millValve=v;millValveStats=v.stats;
  }).catch(e=>{console.warn('Vanne de repli :',e.message);});
  // ---------- Portals of ORDRE ----------
  const portals = [];
  function openPortal(x, y, z, { charge = 3.2, hold = 2.2 } = {}) {
    const effect = createElectricPortal(T, { height: 3.6, low, webgpu }), group = effect.group; group.position.set(x, y, z); root.add(group);
    const p = { effect, group, age: 0, charge, hold, closing: false }; portals.push(p); return p;
  }
  // The SY-05's warning is tied to existing VEILLE indicators and the
  // mission HUD, never to a floating or painted floor ring.
  const learnt={level:0},lights=world.centre.lights.map(m=>[m,m.scale.clone()]);
  let lastAdaptationScale=1,adaptationScaleWrites=0;

  const aspect = () => (globalThis.innerWidth || 16) / (globalThis.innerHeight || 9);
  return {
    root, sources, sun: world.sun, world, openPortal, get ready() { return installed??=Promise.all([world.blenderReady,memory.ready,winchReady,valveReady,objects.ready,staticReady,naturalReady,residualReady,cliffReady,architectureReady]).then(()=>{staticKit?.apply();naturalKit?.apply();residualKit?.apply();architecture?.apply();return sources.install();}); },
    build() {},
    update(t, dt, eye, player, {worldVisible=true}={}) {
      sensors.update(t);memory.update(t);for(const d of devices.values())d.station?.tick?.(dt);turbinePush?.update(dt);world.grotte?.controlBarrier?.update(dt);
      const cam = eye?.isCamera ? eye : null;
      if(worldVisible)architecture?.update(cam);
      if (cam && player) {
        const cave=world.update({time:t,dt,camera:cam,player,aspect:aspect(),worldVisible});
        if(worldVisible){forestDepth.update(cave);sources.update(cam,cave);}
      }
      for (let i = portals.length - 1; i >= 0; i--) {
        const p = portals[i]; p.age += dt; const end = p.charge + p.hold, closingAge = p.age >= end ? p.age - end : null;
        if (closingAge !== null && !p.closing) { p.closing = true; onPortalClose(p.group.position); }
        if (eye?.position) p.group.lookAt(eye.position.x, p.group.position.y, eye.position.z);
        if(worldVisible)p.effect.update(t, { age: p.age, closingAge });
        if (closingAge !== null && closingAge >= PORTAL_CLOSE_SECONDS) { p.effect.dispose(); portals.splice(i, 1); }
      }
      learnt.level=Math.max(0,learnt.level-dt*.24);
      const f=1+learnt.level*(.44+.26*Math.sin(t*8));
      if(f!==lastAdaptationScale){
        for(const [m,scale] of lights)m.scale.copy(scale).multiplyScalar(f);
        adaptationScaleWrites+=lights.length;lastAdaptationScale=f;
      }
    },
    setDoor() {}, setLine() {},setMillFlow:on=>world.setMillFlow(on),setEntrySensor(id){sensors.set(id);}, dispose(){sources.dispose();architecture?.dispose();cliffCrown?.dispose();residualKit?.dispose();naturalKit?.dispose();staticKit?.dispose();disposed=true;sensors.dispose();fordWinch?.dispose();millValve?.dispose();world.disposeGeology();world.disposeWaterfall();world.disposeHFMaterials();objects.dispose();},
    playMemory:(id,t)=>memory.play(id,t),restoreMemory:ids=>memory.restore(ids),
    adapt() { learnt.level=1; },
    playControl(id) { if(id==='turbine')turbinePush?.trigger(); },
    resetControls() { turbinePush?.reset(); },
    markDone(id, isDone = true) { const d = devices.get(id); if(d){d.done=isDone;syncM07Device(d);} },
    setAvailable(list) { const set = new Set(list); for(const [id,d] of devices){d.available=set.has(id);syncM07Device(d);} },
    stats() { return {architecture:architecture?.report||null,residualAuthored:residualKit?.report||null,cliffCrown:cliffCrown?.report||null,naturalAuthored:naturalKit?.report||null,staticAuthored:staticKit?.report||null,entrySensors:sensors.stats(),fordWinch:winchStats,millValve:millValveStats,weeds:world.weeds.stats(),forestFloor:world.floor.stats(),horizonTrees:world.horizonTrees?.stats()??null,roomObjects:{rooms:objects.rooms,input:objects.input,output:objects.output,blender:objects.report},eddies:world.fall.foam.stats(),aqueductGallery,serviceRooms,memory:memory.stats(), sources:sources.stats(),forestDepth:forestDepth.stats(), grounds:{...world.terrain.userData.groundMaterials}, caveFinish:{...world.grotte?.stats}, pweisMill:world.millState(),adaptationSignal:'indicateurs et HUD',adaptationScaleWrites, adaptationPulse:+learnt.level.toFixed(2), portals: portals.length, kinds: Object.fromEntries(world.kinds.map(k => [k.kind, k.visible])), sun: SUN_DIR.toArray() }; }
  };
}
