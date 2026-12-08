import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {extraObstacles,INTERACTIONS} from '../dist/m03-layout.js';
import {FACTORY_CONSOLE,FACTORY_CONTROL_FACE,createM03FactoryEquipment} from '../dist/m03-factory-equipment.js';

const buffer=readFileSync(new URL('../dist/assets/m03-usine-pupitre.glb.gz',import.meta.url));
test('the physical switch uses the same player stance and mounts to the console',()=>{
 const use=INTERACTIONS.find(i=>i.id==='chaine'),o=extraObstacles().find(p=>p.look==='factory-pulpit');
 assert.equal(use.x,-26.6);assert.equal(use.z,-72.8);
 assert.equal(FACTORY_CONTROL_FACE.x,FACTORY_CONSOLE.x);
 assert.ok(Math.hypot(use.x-FACTORY_CONTROL_FACE.x,use.z-FACTORY_CONTROL_FACE.z)<use.radius);
 assert.ok(use.z>o.z+o.hz+.5);
 const src=readFileSync(new URL('../dist/m03-art.js',import.meta.url),'utf8');
 assert.match(src,/it\.id==='chaine'\?FACTORY_CONTROL_FACE:OBJECTIVE_STATIONS/);
 assert.match(src,/const station=!it\.log&&!control\?createObjectiveStation/);
});
test('factory console stays in its old collider and arrives in one small deferred payload',async()=>{
 const root=new T.Group(),M=Object.fromEntries(['steel','trafo','dark'].map(x=>[x,new T.MeshStandardMaterial()]));
 const raw=Uint8Array.from(gunzipSync(buffer)).buffer;let loads=0;
 const ctrl=createM03FactoryEquipment(T,root,M,{low:true,load:async()=>{loads++;return (await new GLTFLoader().parseAsync(raw,'')).scene;}});
 assert.ok(buffer.length<19000);
 ctrl.update({x:-6,z:43});assert.equal(loads,0);
 ctrl.update({x:-38,z:-63});for(let i=0;i<30&&ctrl.stats().state==='loading';i++)await new Promise(r=>setImmediate(r));
 assert.equal(loads,1);
 assert.deepEqual(ctrl.stats(),{state:'ready',triangles:1004,meshes:3,sites:1});
 const o=extraObstacles().find(p=>p.look==='factory-pulpit'),b=new T.Box3().setFromObject(root.getObjectByName('Usine / pupitre Blender'));
 assert.ok(b.min.x>=o.x-o.hx&&b.max.x<=o.x+o.hx&&b.min.z>=o.z-o.hz&&b.max.z<=o.z+o.hz&&b.max.y<=o.height,JSON.stringify(b));
});
