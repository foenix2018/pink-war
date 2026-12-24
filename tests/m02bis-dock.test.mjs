import {campaignPortalSites} from '../dist/campaign-arrivals.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {towerGround} from '../dist/m02bis-tower.js';
import {DOCK_CONTROL} from '../dist/m02bis-dock.js';
import {createMarketEncounter} from '../dist/m02bis-market-play.js';
test('the dock can only be entered by the actual east threshold',()=>{
 assert.ok(!towerGround(14,-88,.27,true,true,false));
 assert.ok(towerGround(14,-88,.27,true,true,true));
 assert.ok(!towerGround(14,-84.8,.27,true,true,true));
 assert.ok(towerGround(43,-84.6,.27,true,true,true));
 assert.ok(!towerGround(35,-85.35,.27,true,true,true));
 assert.ok(!towerGround(46.4,-90,.27,true,true,true));
});
test('canon initial reinforcements, 50 seconds and all waves, then the final choice',()=>{
 let stage=19,opened=false,final=0;
 const scene=new T.Scene(),E=createMarketEncounter({T,hero:'ghju',scene,stage:()=>stage,hooks:{
  convoyDoor:v=>opened=v,finale(){stage=21;final++;},towerStage(id){stage=({'x-quai':19,'x-fin':20})[id]??stage;}
 }});
 const p={x:DOCK_CONTROL.x,z:DOCK_CONTROL.z,y:0,yaw:0};
 E.enableDock(p);assert.equal(E.game.enemies.length,3);assert.ok(E.game.enemies.every(x=>x.extension==='renfort'));
 assert.equal(E.useDock(p),false); E.game.enemies=[];
 assert.ok(E.useDock(p));const base=E.game.time;assert.equal(E.hold.total,50);
 const step=n=>{E.game.time=base+n;E.update({x:12,z:-81,y:0,yaw:0},.016,false,()=>({origin:{x:12,y:1.6,z:-81},direction:{x:1,y:0,z:0}}));};
 // Chaque renfort franchit son propre portail (deux ouverts à la fois) ou marche depuis un poste hors de vue.
 const avance=(a,b)=>{let portails=0;for(let t=a;t<=b;t+=.2){step(t);portails=Math.max(portails,campaignPortalSites(E.game).length);}return portails;};
 const portails=avance(3.01,6.45);assert.ok(portails<=2);
 assert.ok(portails>0||E.game.enemies.every(e=>!e.arrivalPending));
 for(const i of [1,2])assert.equal(E.game.enemies.filter(e=>e.extension==='quai'+i).length,3);
 avance(6.6,19.4);assert.equal(campaignPortalSites(E.game).length,0);assert.ok(E.game.enemies.every(e=>!e.arrivalPending));
 E.game.enemies=[];step(20.1);assert.equal(E.game.enemies.length,0,'aucun mini-renfort au milieu du premier front');
 avance(34.01,37.45);
 assert.equal(E.game.enemies.filter(e=>e.extension==='quai3').length,3);
 step(50.01);assert.ok(opened);assert.equal(final,0);assert.equal(stage,20);
 E.game.enemies=[];step(51);assert.equal(final,1);
});
test('dock compression budget, physical floor and separated loading gate',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/quai-du-directoire.glb',import.meta.url));
 assert.ok(b.length<700000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const [x,z] of [[14.04,-88],[26,-89],[43,-84.6]])assert.ok(ray([x,.32,z],[0,-1,0],.49).some(i=>Math.abs(i.point.y)<.06));
 assert.ok(ray([44,2.1,-90],[1,0,0],3).some(i=>i.object.parent.name.startsWith('PorteConvoi02')));
});

test('migration rehearsal copies only matching heroes to safe positions without inventing a choice',async()=>{
 const {planM02bisCheckpoint}=await import('../dist/m02bis-checkpoint-migration.js');
 const original=Object.freeze({version:2,characterId:'ghju',stage:'x-rue',streetStage:3,patrolCleared:true});
 const bridge=planM02bisCheckpoint(original,'ghju');
 assert.equal(bridge.data.y,12);assert.equal(bridge.data.stage,13);
 assert.equal(bridge.data.choice,null);assert.equal(planM02bisCheckpoint(original,'lylu'),null);
 for(const stage of ['x-arrivee','x-dispensaire','x-radio','x-eclaireurs','x-grille','x-tour','x-badge','x-coffre','x-manifeste','x-quai','x-fin']){
  const plan=planM02bisCheckpoint({...original,stage},'ghju');
  assert.ok(plan?.copyOnly,stage);
 }
});

test('sol jointoyé et pupitre latéral laissent passer le joueur vers le convoi',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/quai-du-directoire.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 const seam=ray([24,.3,-90.42],[0,-1,0],.49)[0];
 assert.ok(seam?.object.material.name.includes('joint graphite'));
 assert.ok(seam.point.y>.001&&seam.point.y<.006);
 const pane=ray([42.99,1.34,-84.58],[1,0,0],.85).find(h=>h.object.material.name.includes('verre optique'));
 assert.ok(pane?.object.material.transparent&&pane.object.material.opacity<.32);
 const shutter=scene.children.filter(n=>n.name.startsWith('PorteConvoi02'));
 assert.ok(shutter.length);for(const n of shutter)n.position.y+=5.9;
 scene.updateMatrixWorld(true);
 for(const z of [-90.9,-90,-88.8])for(const y of [.23,1.36,2.1])
  assert.equal(ray([17.1,y,z],[1,0,0],29.4).length,0,[y,z]);
});
