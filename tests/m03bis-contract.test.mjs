import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as base from '../dist/m03-layout.js';
import * as bis from '../dist/m03bis-layout.js';
import {createM03Mission} from '../dist/m03-mission.js';
import {ArenaGame} from '../dist/game-logic.js';
import {sectorObstacles,sectorTraversal} from '../dist/m03bis-sector.js';
import {createM03bisFactoryMotion} from '../dist/m03bis-factory-motion.js';
import {createM03bisFreight} from '../dist/m03bis-freight.js';
import {m03bisWaypoints,M03BIS_VIEWS} from '../dist/m03bis-camera-plan.js';
import {isM03bis,m03bisGraphicsProfile} from '../dist/m03bis-profile.js';

const read=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
test('3bis retains both campaign paths with identical objectives, encounters, path and timings',()=>{
 for(const key of ['AREAS','STAGES','INTERACTIONS','HOLDS','HOLD_WAVES','VAN','VAN_PATH','ENCOUNTERS','STAGE_INDEX'])
  assert.deepEqual(bis[key],base[key],key);
 assert.equal(bis.STAGES.filter(s=>s.id!=='fin').length,20);
 assert.deepEqual(Object.values(bis.HOLDS),[22,28,30,30,45]);
 const meta=JSON.parse(read('assets/m03/vesper-sector.json'));
 for(const hero of ['ghju','lylu']){
  const t=sectorTraversal(meta),hulls=sectorObstacles(meta),g=new ArenaGame(hulls,()=>.5,t,hero);
  const mission=createM03Mission({game:g,characterId:hero,layout:bis,base:hulls});
  mission.start();assert.equal(mission.stageId,'arrivee');
  assert.equal(g.characterId,hero);
  assert.deepEqual([g.player.x,g.player.z],[bis.START.x,bis.START.z]);
  const station=bis.INTERACTIONS.find(n=>n.id==='ines');
  Object.assign(g.player,{x:station.x,z:station.z,elevation:0});
  assert.equal(mission.interact()?.id,'ines');assert.equal(mission.stageId,'alimentation');
  mission.restoreCheckpoint();assert.equal(mission.stageId,'alimentation');
 }
});
test('alternate entry is in the story map; original chapter route remains named and uses default art',()=>{
 assert.ok(isM03bis('/niveau3bis.html'));assert.equal(isM03bis('/niveau3.html'),false);
 assert.match(read('story-map.js'),/JOUER LE 3 BIS/);
 assert.match(read('niveau3bis.html'),/niveau3\.js\?v=m03-shared-variant-1/);
 assert.match(read('niveau3.js'),/layout:L/);
 assert.match(read('hideout-state.js'),/3:'niveau3\.html'/);
 assert.match(read('niveau3.js'),/level:3,characterId,game/);
 assert.deepEqual(M03BIS_VIEWS.map(v=>v[0]).sort(),bis.AREAS.map(a=>a.id).sort());
 assert.equal(m03bisWaypoints().length,25);
 const profile={phone:true,maxPixels:750000,pixelRatioCap:2};
 assert.deepEqual(m03bisGraphicsProfile(profile,'high'),{...profile,adaptive:true,preserveFrameEffects:true,
  frameMinimumScale:.70,frameTargetMs:28,maxPixels:560000,pixelRatioCap:1.15});
 assert.equal(m03bisGraphicsProfile(profile,'auto'),profile);
});
test('portico fit-out leaves the rail, platform and moving hoist unblocked, with low display cost',()=>{
 const scene=new T.Scene(),fit=createM03bisFreight(T,scene,{low:true});
 const [rail,wall,gantry]=fit.root.children.map(m=>new T.Box3().setFromObject(m));
 assert.ok(rail.max.z<-97.6);assert.ok(wall.min.x>96.2);assert.ok(gantry.min.y>11);
 assert.ok(fit.stats().triangles<2200&&fit.stats().draws<=12);
 fit.dispose();assert.equal(scene.children.length,0);
});
test('factory arms follow the electrical supply and stay inactive after the chain shutdown',()=>{
 const scene=new T.Scene(),m=createM03bisFactoryMotion(T,scene,{low:true}),near={x:-43,z:-74};
 m.update(0,near);assert.equal(m.stats().working,false);
 m.update(1,near,{powered:true});assert.equal(m.stats().working,true);
 const getAngles=()=>m.root.children.map(n=>n.children.find(m=>m.isGroup).rotation.x);
 const a=getAngles();m.update(2,near,{powered:true});assert.notDeepEqual(getAngles(),a);
 m.update(2,near,{powered:true,stopped:true});assert.equal(m.stats().working,false);
 const b=getAngles();m.update(9,near,{powered:true,stopped:true});assert.deepEqual(getAngles(),b);
 m.update(9,{x:0,z:0},{powered:true});assert.equal(m.root.visible,false);
 m.dispose();assert.equal(scene.children.length,0);
});

test('Blender annex fascia stays above the walkway and its pooled lamps track power',async()=>{
 const {gunzipSync}=await import('node:zlib');
 const {ANNEX_FRONTON,createM03bisAnnexFacade}=await import('../dist/m03bis-annex-facade.js');
 const buf=gunzipSync(readFileSync(new URL('../dist/assets/m03bis/annexe-fronton.glb.gz',import.meta.url)));
 assert.equal(buf.toString('ascii',0,4),'glTF');assert.equal(buf.readUInt32LE(8),buf.length);
 const binary=JSON.parse(buf.toString('utf8',20,20+buf.readUInt32LE(12)));
 assert.equal(binary.materials.length,5);
 const prim=binary.meshes.flatMap(m=>m.primitives);
 assert.equal(prim.reduce((a,p)=>a+binary.accessors[p.indices].count/3,0),2312);
 const scene=new T.Scene(),front=createM03bisAnnexFacade(T,scene,{
  load:async()=>{const group=new T.Group();for(const name of ['Secours magenta','Diffusion ambre']){
   const m=new T.MeshStandardMaterial({name});group.add(new T.Mesh(new T.BoxGeometry(),m));
  }return group;},
 });
 const eye={x:0,z:ANNEX_FRONTON.z};
 front.update(eye,false);await new Promise(r=>setImmediate(r));assert.equal(front.stats().state,'ready');
 const box=new T.Box3().setFromObject(scene.children[0].children[0]);
 assert.ok(box.min.y>3.7);assert.ok(front.points.every(p=>!p.enabled));
 front.update(eye,true);assert.ok(front.points.every(p=>p.enabled));
 front.update({x:100,z:100},true);assert.ok(front.points.every(p=>!p.enabled));
 front.dispose();assert.equal(scene.children.length,0);
});
