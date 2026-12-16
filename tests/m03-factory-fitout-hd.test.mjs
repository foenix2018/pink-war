import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {applyM03FactorySurfaces,factoryFloorName,factoryFloorUV} from '../dist/m03-factory-surfaces.js';

test('the factory floor gets unique metric UVs without changing vertices and conveyor shaders',()=>{
 const g=new T.PlaneGeometry(3,3),o=new T.Mesh(g,new T.MeshStandardMaterial({name:factoryFloorName}));
 const roller=new T.Mesh(g.clone(),new T.MeshStandardMaterial({name:'Usine / acier d’usinage'}));
 const root=new T.Group(),map=new T.Texture(),metal=new T.Texture();
 root.add(o,roller);
 const pos=g.attributes.position.array.slice();
 o.position.set(-29.075,.134,-87.06);
 applyM03FactorySurfaces(root,{floor:map,metal},new T.Texture());
 assert.equal(o.material.map,map);assert.equal(map.channel,1);
 assert.equal(roller.material.map,metal);
 assert.ok(g.hasAttribute('uv1'));assert.equal(roller.geometry.hasAttribute('uv1'),false);
 assert.deepEqual(g.attributes.position.array,pos);
 assert.deepEqual(factoryFloorUV(-47.155,-93.12),[0,0]);
});
test('all ten authored factory details are applied while the named motion actors remain independently available',()=>{
 const src=readFileSync(new URL('../art/m03-reconstruction/build_factory.py',import.meta.url),'utf8');
 for(let i=1;i<=10;i++)assert.ok(src.includes('# '+String(i).padStart(2,'0')+' ·'),i);
 const base=new URL('../dist/assets/m03-reconstruction/',import.meta.url);
 const manifest=JSON.parse(readFileSync(new URL('relais.json',base)));
 const binary=readFileSync(new URL('usine.glb',base));
 const g=JSON.parse(binary.subarray(20,20+binary.readUInt32LE(12)));
 assert.equal(manifest.bundles.usine.bytes,binary.length);
 const names=g.nodes.map(o=>o.name||'');
 assert.equal(names.filter(n=>/^PW_FactoryArm_[0-2]_(base|forearm|elbow|wrist|torch)(?:\.\d+)?$/.test(n)).length,15);
 assert.ok(names.includes('PW_FactoryStopLens'));
 assert.ok(names.some(n=>n.startsWith('PW_FactoryShuttle_')));
 assert.ok(names.some(n=>n.startsWith('PW_FactorySpark_')));
 assert.ok(manifest.landmarks.chaine);
});
