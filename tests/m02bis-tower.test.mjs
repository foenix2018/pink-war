import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {move} from '../dist/m02bis-world.js';
import {TOWER_BADGE,towerGround} from '../dist/m02bis-tower.js';
import {createMarketEncounter} from '../dist/m02bis-market-play.js';
const go=(p,x,z,ready=true,gate=true)=>{move(p,x-p.x,z-p.z,true,true,true,true,true,true,true,ready,gate);return p;};
test('physical link from the auxiliary vestibule to canonical tower positions, with hard closures',()=>{
 const p={x:-5,z:-65,y:0};
 assert.ok(go(p,-5,-80,false).z>-69);
 assert.ok(go(p,-5,-77).z<-76.99);
 go(p,0,-79);
 assert.ok(go(p,0,-87,true,false).z>-82);
 assert.ok(go(p,0,-89.4).z<-89.39);
 assert.ok(!towerGround(0,-91));
 assert.deepEqual([TOWER_BADGE.x,TOWER_BADGE.z],[0,-89.4]);
 for(const x of [-14.5,14.5])assert.ok(!towerGround(x,-88,.27,true));
});
test('tower encounter redispatches only the canonical four units and authorizes the badge only after clearance',()=>{
 let stage=14,opened=false;
 // No scene rendering is needed for startup; the adapter owns canonical encounter data.
 const encounter=createMarketEncounter({T,hero:'ghju',scene:new T.Scene(),stage:()=>stage,hooks:{
  towerDoor:v=>opened=v,towerStage:id=>stage=({'x-tour':15,'x-badge':16,'x-coffre':17})[id]??stage
 }});
 const p={x:0,z:-77,y:0,yaw:0};encounter.towerStart(stage,p);
 assert.ok(opened);assert.equal(stage,15);assert.equal(encounter.game.enemies.length,4);
 assert.ok(encounter.game.enemies.every(x=>x.extension==='tour'));
 assert.equal(encounter.useTower({x:0,z:-89.4,y:0}),false);
 encounter.game.enemies=[];
 encounter.update(p,.016,false,()=>({origin:{x:0,y:1.6,z:-77},direction:{x:0,y:0,z:-1}}));
 assert.equal(stage,16);
 assert.ok(encounter.useTower({x:0,z:-89.4,y:0,yaw:0}));assert.equal(stage,17);
});
test('visible floor, badge and motorized door exported as independent nodes from Blender',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/tour-du-transit.glb',import.meta.url));
 assert.ok(b.length<500000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const [x,z] of [[-5,-68.5],[-5,-69.43],[0,-77],[0,-82],[0,-89.4],[-12.38,-86.6]])
  assert.ok(ray([x,.32,z],[0,-1,0],.49).some(i=>Math.abs(i.point.y)<.06),[x,z]);
 assert.ok(ray([1,2.1,-80],[0,0,-1],3).some(i=>i.object.parent.name.startsWith('TourPorte02')));
 assert.ok(ray([0,1.30,-90.49],[0,-1,0],.7).some(i=>i.object.parent.name.startsWith('TourBadge02')));
});

test('le parvis et le hall gardent leurs axes libres avec des joints au ras du sol',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/tour-du-transit.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const [x,z] of [[.33,-77.08],[.92,-86.38]]){
  const first=ray([x,.32,z],[0,-1,0],.49)[0];
  assert.ok(first.object.material.name.includes('joint graphite'));
  assert.ok(first.point.y>.001&&first.point.y<.006);
 }
 for(const x of [-1.85,1.85]){
  const face=ray([x,1.42,-90.39],[0,0,-1],.75);
  const lens=face.find(h=>h.object.material.name.includes('dalle optique transparente'));
  assert.ok(lens?.object.material.transparent&&lens.object.material.opacity<.32);
 }
 const entrance=scene.children.filter(n=>n.name.startsWith('TourPorte02'));
 assert.ok(entrance.length);
 for(const node of entrance)node.position.y+=4.4;
 scene.updateMatrixWorld(true);
 for(const x of [-2.4,0,2.4])for(const y of [.24,.83,1.62,2.38])
  assert.equal(ray([x,y,-79.75],[0,0,-1],5.03).length,0,[x,y]);
 assert.ok(ray([0,1.22,-90.49],[0,-1,0],.27).some(h=>h.object.parent.name.startsWith('TourBadge02')));
});
