import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {STREET_CLINIC,STREET_TERMINAL,STREET_PATROL,canOccupy,near,move,step} from '../dist/m02bis-world.js';
import {M02_STREET_OBJECTIVES,createM02Street} from '../dist/m02-street.js';
test('the street starts at the physical gate and matches canonical objectives and patrol',()=>{
 for(const [i,o] of [STREET_CLINIC,STREET_TERMINAL].entries())assert.deepEqual([o.x,o.z],[M02_STREET_OBJECTIVES[i].x,M02_STREET_OBJECTIVES[i].z]);
 assert.deepEqual(STREET_PATROL,[[-1,22],[1,7],[0,-3],[2,-25],[-1,-34]]);
 const p={x:0,z:79.18};move(p,0,-10,true,true,true,true,false);assert.ok(p.z>78.7);
 move(p,0,-10,true,true,true,true,true);assert.ok(p.z<69);assert.equal(step(9,p),10);
 const go=(x,z)=>{move(p,x-p.x,z-p.z,true,true,true,true,true);assert.ok(Math.hypot(p.x-x,p.z-z)<.03,JSON.stringify(p));};
 go(0,53);assert.ok(near(p,STREET_CLINIC));go(0,15);go(-8,14.48);assert.ok(near(p,STREET_TERMINAL));
 for(const [x,z] of [[15,14],[-4.48,44.5],[-10.8,55.54],[-8.43,13.54],[0,-47.6]])assert.ok(!canOccupy(x,z,true,.27,true,true,true,true),[x,z]);
});
test('the live street objective rules reject reading the terminal before patrol clearance',()=>{
 const game={state:'playing',player:{x:0,z:53,elevation:0},enemies:[],grantCharges(){}};
 const street=createM02Street(game,{deploy(){game.enemies=[{id:1}];}});
 street.start();assert.ok(street.interact());assert.equal(street.stage,1);
 Object.assign(game.player,{x:-8,z:14});assert.equal(street.interact(),false);
 game.enemies=[];street.update();assert.ok(street.snapshot.patrolCleared);
 assert.ok(street.interact());assert.equal(street.stage,2);
});
test('the Blender street has actual ground at the transition and both interaction positions',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/rue-et-poste-de-soins.glb',import.meta.url));
 assert.ok(b.length<2400000,b.length);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
 .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 for(const [x,z] of [[0,79.3],[0,78.39],[0,53],[-8,14],[-1,-34],[0,-41.50]])
  assert.ok(ray([x,.32,z],[0,-1,0],.49).some(i=>Math.abs(i.point.y)<.06),[x,z]);
 assert.ok(ray([-1.57,1.30,52.99],[0,-1,0],.5).some(i=>i.point.y>.88),'actual register on table');
 assert.ok(ray([-8.39,1.35,14.57],[0,0,-1],.8).length,'actual terminal screen');
});

test('le poste de soins conserve son accès et dispose de vitrages et fixations visibles',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/rue-et-poste-de-soins.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 const deck=ray([-4.50,.4,50],[0,-1,0],.48)[0];
 assert.ok(deck.object.material.name.includes('Résine minérale'));
 assert.ok(Math.abs(deck.point.y-.0545)<.004);
 const glass=ray([-11.60,1.48,49.34],[-1,0,0],.7).find(hit=>hit.object.material.name.includes('vitre fumée transparente'));
 assert.ok(glass?.object.material.transparent&&glass.object.material.opacity<.25);
 assert.ok(ray([-6.52,2.50,53.42],[0,1,0],.90).some(hit=>hit.object.material.name.startsWith('Soins · tôle pliée')));
 for(const y of [.12,.78,1.58])assert.equal(ray([.55,y,52.10],[-1,0,0],5.25).length,0);
 const plinth=ray([9.531,.24,53],[0,-1,0],.22);
 assert.ok(plinth.some(hit=>hit.object.material.name.includes('acier patiné des mâts')));
});

test('le terminal HELIX raccordé conserve son écran et ses commandes en retrait',async()=>{
 const b=readFileSync(new URL('../dist/assets/m02bis/rue-et-poste-de-soins.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far).intersectObject(scene,true);
 const face=ray([-8.39,1.35,14.61],[0,0,-1],.82);
 assert.ok(face[0]?.object.material.name.includes('verre optique'));
 assert.ok(face.some(hit=>hit.object.material.name.includes('façade sombre')));
 assert.ok(face[0]?.object.material.opacity<.35);
 assert.ok(ray([-8.45,1.22,13.89],[0,-1,0],.18).some(hit=>hit.object.material.name.includes('laque graphite')));
 const clamp=ray([-8.61,2.38,14.17],[0,0,-1],.73);
 assert.ok(clamp.some(hit=>hit.object.material.name.includes('acier satiné bleui')));
});
