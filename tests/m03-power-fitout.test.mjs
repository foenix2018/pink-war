import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import * as T from '../dist/vendor/three.module.min.js';
import {applyM03PowerSurfaces,powerFloorUV,powerFloorName} from '../dist/m03-power-surfaces.js';

test('power yard assigns a unique UV strip to the floor without affecting its height or water mesh',()=>{
 const g=new T.PlaneGeometry(3,3),o=new T.Mesh(g,new T.MeshStandardMaterial({name:powerFloorName}));
 const water=new T.Mesh(g.clone(),new T.MeshStandardMaterial({name:'Poste / eau au sol'}));
 const root=new T.Group(),map=new T.Texture();
 root.add(o,water);
 const positions=g.attributes.position.array.slice();
 o.position.set(-18.4,.134,-70.15);
 applyM03PowerSurfaces(root,{floor:map});
 assert.equal(o.material.map,map);
 assert.equal(map.channel,1);
 assert.equal(o.material.roughness,.81);
 assert.equal(water.material.map,null);
 assert.ok(g.hasAttribute('uv1'));
 assert.deepEqual(g.attributes.position.array,positions);
 assert.deepEqual(powerFloorUV(-25.95,-76.275),[0,0]);
});
test('ten details are authored in the existing power yard and the reset loop still owns the indicator',()=>{
 const src=readFileSync(new URL('../art/m03-reconstruction/build_power.py',import.meta.url),'utf8');
 for(let i=1;i<=10;i++)assert.ok(src.includes('# '+String(i).padStart(2,'0')+' ·'));
 const runtime=readFileSync(new URL('../dist/m03-reconstruction-art.js',import.meta.url),'utf8');
 assert.match(runtime,/if\(zone==='viaduc'\).*?paintPostSignal\(on\)/);
 assert.ok(src.includes("S['poste_duree_defense']=28"));
 const base=new URL('../dist/assets/m03-reconstruction/',import.meta.url);
 const manifest=JSON.parse(readFileSync(new URL('relais.json',base)));
 const binary=readFileSync(new URL('poste.glb',base));
 const g=JSON.parse(binary.subarray(20,20+binary.readUInt32LE(12)));
 assert.equal(manifest.bundles.poste.bytes,binary.length);
 assert.ok(g.materials.some(m=>m.name==='Poste / témoin d’attente'));
 assert.ok(g.materials.some(m=>m.name===powerFloorName));
 assert.ok(manifest.bundles.poste.colliders.every(c=>c.kind.startsWith('Transformateur · cuve')));
});
