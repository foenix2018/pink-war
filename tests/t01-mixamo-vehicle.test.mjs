import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createT01AccessMotions,T01_ACCESS_KEYS} from '../dist/t01-personnage.js';
const pack=JSON.parse(gunzipSync(fs.readFileSync(new URL('../dist/assets/motion/t01-mixamo-vehicle.json.gz',import.meta.url))));
const keys=[...T01_ACCESS_KEYS,'pilote-conduite',...T01_ACCESS_KEYS.map(k=>k+'-miroir')];
function fixture(t){
 const b=[...new Set(Object.values(t.clips).flatMap(c=>c.tracks.map(x=>x.name.split('.')[0])))].map(n=>{const b=new T.Bone();b.name=n;return b;});
 const m=createT01AccessMotions({bones:b});
 for(const key of keys){
  const c=t.clips[key],source=pack.sourceTakes[c.source.replace('.fbx','')];
  assert(source.sha256.length===64);assert(c.times.length>=30);assert(c.duration>1.5);
  const ts=c.tracks.map(x=>new T.QuaternionKeyframeTrack(x.name,c.times,x.values));
  m.register(key,new T.AnimationClip(key,c.duration,ts),{provider:'Adobe Mixamo',source:c.source+' '+source.sha256,retargeted:true});
  for(const x of c.tracks){assert.equal(x.values.length,c.times.length*4);
   for(let j=0;j<x.values.length;j+=4)assert(Math.abs(Math.hypot(...x.values.slice(j,j+4))-1)<.00001);
  }
 }
 return {m,b};
}
test('cinq sources Adobe originales, trois squelettes natifs, neuf variantes de jeu chacun',()=>{
 assert.equal(pack.author,'Adobe Mixamo');assert.equal(Object.keys(pack.sourceTakes).length,5);
 assert.deepEqual(Object.keys(pack.targets),['armor','ghju-civil','lylu-civil']);
 for(const [name,target] of Object.entries(pack.targets)){
  const {m,b}=fixture(target);assert.equal(m.ready.length,9, name);
  assert(m.sampleDriving(0));const a=b.map(b=>b.quaternion.toArray());assert(m.sampleDriving(1.7));const d=b.map(b=>b.quaternion.toArray());assert.notDeepEqual(a,d);
  for(const poste of ['pilote','tireur'])for(const entre of [true,false]){
   assert(m.accessDuration(poste,entre)>=1.7);assert(m.sample({poste,entre,progress:.4,edge:'left'}));
   const left=b.map(b=>b.quaternion.toArray());assert(m.sample({poste,entre,progress:.4,edge:'right'}));
   const right=b.map(b=>b.quaternion.toArray());assert.notDeepEqual(left,right);
   assert(m.sample({poste,entre,progress:1,edge:'rear'}));
   assert(b.every(b=>b.position.length()===0&&Math.abs(b.quaternion.length()-1)<.00001));
  }
 }
});
