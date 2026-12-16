import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {seatM02TowerApproach} from '../dist/m02bis-surface-stability.js';
import {seatM03SurfaceLayers} from '../dist/m03-reconstruction-sector.js';
import {reserveM04WetPatch} from '../dist/m04bis-surface-stability.js';

async function asset(path) {
 const b=readFileSync(new URL('../dist/assets/'+path,import.meta.url));
 const length=b.readUInt32LE(12),json=JSON.parse(b.subarray(20,20+length));
 // Node cannot decode the embedded images; preserve exact meshopt geometry and transforms.
 for(const m of json.materials)
  for(const o of [m,m.pbrMetallicRoughness||{},...Object.values(m.extensions||{})])
   for(const k of Object.keys(o))if(k.endsWith('Texture'))delete o[k];
 const body=Buffer.from(JSON.stringify(json)),padding=Buffer.alloc((4-body.length%4)%4,32),suffix=b.subarray(20+length);
 const header=Buffer.from(b.subarray(0,20));header.writeUInt32LE(20+body.length+padding.length+suffix.length,8);header.writeUInt32LE(body.length+padding.length,12);
 const glb=Buffer.concat([header,body,padding,suffix]);
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'');
 scene.updateWorldMatrix(true,true);return scene;
}
const bounds=(root,name)=>new T.Box3().setFromObject(root.getObjectByName(name),true);
const floorY=(root,name,x,z)=>new T.Raycaster(new T.Vector3(x,1,z),new T.Vector3(0,-1,0)).intersectObject(root.getObjectByName(name),true)[0]?.point.y;
const overlap=(a,b)=>Math.min(a.max.x,b.max.x)>Math.max(a.min.x,b.min.x)&&Math.min(a.max.z,b.max.z)>Math.max(a.min.z,b.min.z);
test('Ch2 separates the tower approach from the end of the transit road',async()=>{
 const [tower,road]=await Promise.all([asset('m02bis/tour-du-transit.glb'),asset('m02bis/passerelles-et-transit.glb')]);
 const name='ApprocheTour02_Directoire_·_béton_gris_du_parvis',transit='RouteTransit02_Asphalte_humide_·_Bas-Niveaux';
 const a=bounds(tower,name),b=bounds(road,transit);
 const h=floorY(tower,name,0,-69),existing=floorY(road,transit,0,-69);
 assert.ok(overlap(a,b));assert.ok(Number.isFinite(h)&&Math.abs(h-existing)<.003,JSON.stringify({h,existing}));
 assert.ok(seatM02TowerApproach(tower));assert.equal(seatM02TowerApproach(tower),false);
 tower.updateWorldMatrix(true,true);
 const after=bounds(tower,name);
 assert.ok(existing-floorY(tower,name,0,-69)>.019);
 assert.equal(a.min.x,after.min.x);assert.equal(a.max.z,after.max.z);
});
test('Ch3 keeps the actual layered avenue, exchange and freight approaches separated',async()=>{
 const [avenue,echangeur,gare]=await Promise.all([asset('m03-reconstruction/avenue.glb'),asset('m03-reconstruction/echangeur.glb'),asset('m03-reconstruction/gare.glb')]);
 const t=bounds(echangeur,'PW_InterTerrainHorizon'),g=bounds(gare,'PW_GareDalleFret'),w=bounds(avenue,'Tuilage_avenue052');
 assert.ok(overlap(g,bounds(gare,'PW_GareVoieAcces')));
 const exchangeBefore=floorY(echangeur,'PW_InterTerrainHorizon',15,-161),exchangePrimary=floorY(echangeur,'PW_InterTerrainVallon',15,-161);
 const trainBefore=floorY(gare,'PW_GareDalleFret',0,-162),trainPrimary=floorY(gare,'PW_GareVoieAcces',0,-162);
 assert.ok(Math.abs(exchangeBefore-exchangePrimary)<.003,JSON.stringify({exchangeBefore,exchangePrimary}));
 assert.ok(Math.abs(trainBefore-trainPrimary)<.003,JSON.stringify({trainBefore,trainPrimary}));
 assert.equal(seatM03SurfaceLayers({avenue,echangeur,gare}),3);
 assert.equal(seatM03SurfaceLayers({avenue,echangeur,gare}),0);
 assert.ok(t.max.y-bounds(echangeur,'PW_InterTerrainHorizon').max.y>.044);
 assert.ok(g.max.y-bounds(gare,'PW_GareDalleFret').max.y>.027);
 assert.ok(exchangePrimary-floorY(echangeur,'PW_InterTerrainHorizon',15,-161)>.04);
 assert.ok(trainPrimary-floorY(gare,'PW_GareDalleFret',0,-162)>.024);
 assert.ok(bounds(avenue,'Tuilage_avenue052').max.y-w.max.y>.009);
});
test('Ch4 prohibits intersecting wet patches while retaining adjacent patches',()=>{
 const p=[];
 assert.equal(reserveM04WetPatch(p,0,0,2,1),true);
 assert.equal(reserveM04WetPatch(p,2,1,1,1),false);
 assert.equal(reserveM04WetPatch(p,0,2,1,1),true);
 assert.equal(reserveM04WetPatch(p,5,0,1,1),true);
 assert.equal(p.length,3);
});
