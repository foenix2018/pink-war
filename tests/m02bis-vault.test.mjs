import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {towerGround,VAULT_READER,VAULT_MODULE} from '../dist/m02bis-tower.js';
import {createMarketEncounter} from '../dist/m02bis-market-play.js';
test('the archive wall has only its real opening, and rack rows keep clear aisles',()=>{
 assert.ok(!towerGround(-14,-88,.27,true,false));assert.ok(towerGround(-14,-88,.27,true,true));
 assert.ok(!towerGround(-14,-85.91,.27,true,true));assert.ok(!towerGround(-26,-90,.27,true,true));
 assert.ok(towerGround(-28,-89,.27,true,true));
});
test('canon reader opens the archive, dispatches all three guards and unblocks the manifest after combat',()=>{
 let stage=17,door=false;
 const E=createMarketEncounter({T,hero:'lylu',scene:new T.Scene(),stage:()=>stage,hooks:{
  vaultDoor:v=>door=v,towerStage:id=>stage=({'x-coffre':17,'x-manifeste':18,'x-quai':19})[id]??stage
 }});
 E.towerStart(stage,{x:-12.25,z:-88.05,y:0,yaw:0});
 assert.equal(door,false);assert.ok(E.useTower({...VAULT_READER,yaw:0}));assert.equal(door,true);
 assert.equal(stage,18);assert.equal(E.game.enemies.length,3);assert.ok(E.game.enemies.every(x=>x.extension==='coffre'));
 assert.equal(E.useTower({...VAULT_MODULE,yaw:0}),false);
 E.game.enemies=[];const log=E.useTower({...VAULT_MODULE,yaw:0});
 assert.ok(log.entry.title.includes('AVIS DE RECHERCHE'));
 assert.equal(stage,19);assert.equal(E.game.enemies.length,0);
});
test('Blender floor is continuous at the vault threshold and supports all aisles and the module',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/coffre-de-donnees.glb',import.meta.url));
 assert.ok(b.length<900000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const [x,z] of [[-14.06,-88],[-18.6,-86.4],[-28,-89],[-36.5,-93]])assert.ok(ray([x,.32,z],[0,-1,0],.49).some(i=>Math.abs(i.point.y)<.06));
 assert.ok(ray([-18.74,1.30,-85.62],[0,-1,0],.31).some(i=>i.point.y>1.12));
});

test('le module est séparé du berceau et le terminal conserve un accès par l’allée',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/coffre-de-donnees.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 const cartridge=scene.children.filter(n=>n.name.startsWith('CoffreModule02_'));
 assert.ok(cartridge.length>=2);
 const display=ray([-18.51,1.48,-86.05],[0,0,1],.86);
 const pane=display.find(h=>h.object.material.name.includes('verre fumé du terminal'));
 assert.ok(pane?.object.material.transparent&&pane.object.material.opacity<.32);
 for(const x of [-32,-28])for(const y of [.23,1.27,1.66,2.4])
  assert.equal(ray([x,y,-85.36],[0,0,-1],9.19).length,0,[x,y]);
 const play=readFileSync(new URL('../dist/m02bis-play.js',import.meta.url),'utf8');
 assert.match(play,/for\(const module of vaultModuleMeshes\)module\.visible=stage<19/);
});
