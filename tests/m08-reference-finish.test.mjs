import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildCollisions,DOORS} from '../dist/m08-layout.js';
import {JANUS_REFLECT_FIELDS,mirrorJanusLight,planJanusSpecular,attachJanusSpecular,renderJanusReferenceDetails,createJanusWetTexture} from '../dist/m08-reference-finish.js';

test('specular positions follow the mirror law instead of becoming painted floor stripes',()=>{
 const s={x:4,y:3,z:-2};
 const p=mirrorJanusLight(s,{x:0,y:1,z:0},0);
 assert.deepEqual(p,{x:1,z:-.5,a:.25});
 assert.equal(mirrorJanusLight(s,{x:0,y:0,z:0},0),null);
 assert.notEqual(mirrorJanusLight(s,{x:2,y:1,z:0},0).x,p.x);
});

test('each matching shot has a localized reflection field in the low-cost profile',()=>{
 for(const [zone,x,z] of [['quai',31,69],['centre',15,22],['archives',-63,-47],['couvert-est',87.9,-28]]){
  const eye={x,y:1.55,z},a=planJanusSpecular(zone,eye,true),f=JANUS_REFLECT_FIELDS[zone];
  assert(a.length>4&&a.length<=24,zone);
  assert(a.every(p=>p.x>f.x1&&p.x<f.x2&&p.z>f.z1&&p.z<f.z2));
  assert(new Set(a.map(p=>p.color)).size>1,zone);
 }
 assert.deepEqual(planJanusSpecular('securite',{x:-50,y:1.6,z:-14},false),[]);
});

test('wetness is patterned, translucent falloff goes to zero at the tile edges',()=>{
 const a=createJanusWetTexture(T,'surface'),b=createJanusWetTexture(T,'streak');
 assert(a.wrapS===T.RepeatWrapping&&b.wrapS!==T.RepeatWrapping);
 assert(new Set(a.image.data.filter((_,i)=>i%4===0)).size>80);
 assert(b.image.data[3]===0);
 const max=b.image.data.reduce((acc,x,i)=>i%4===3?Math.max(acc,x):acc,0);
 assert(max>120&&max<255);
 a.dispose();b.dispose();
});

test('reflection update stays within one instanced draw, does not retain previous zone',()=>{
 const root=new T.Group(),r=attachJanusSpecular(T,root,true);
 r.update('quai',{x:31,y:1.6,z:69});assert(root.children[0].count>0);
 r.update('securite',{x:-53,y:1.6,z:-10});assert.equal(root.children[0].count,0);
 assert.equal(root.children.length,1);r.dispose();assert.equal(root.children.length,0);
});

test('trim is anchored on the existing trucks, archives and fixtures without new collision entries',()=>{
 const obstacles=buildCollisions({open:DOORS.map(d=>d.id)}),n=obstacles.length;
 const M=new Proxy({},{get:(_,p)=>p}),parts=[],cyl=[],s=renderJanusReferenceDetails(T,M,obstacles,{box(){},piece:(...p)=>parts.push(p),cylinder:(...p)=>cyl.push(p),low:true});
 assert.equal(obstacles.length,n);
 assert.equal(s.trucks,2);assert.equal(s.racks,12);assert.equal(s.ceiling,4);assert.equal(s.archiveLamps,12);
 assert.equal(cyl.length,0); // wheel and trim geometry is now part of the authored Blender asset
 assert(s.sources.every(s=>s.aim[1]<s.y&&s.range<=28));
 assert(parts.some(p=>p[0]==='coolOpal'));assert(parts.some(p=>p[0]==='ledMagenta'));
});

test('the remodeled Blender truck retains the original vehicle footprint and real glazing',()=>{
 const bytes=readFileSync(new URL('../dist/assets/m08/models/semi_truck_reference.pwm',import.meta.url));
 assert.equal(bytes.toString('ascii',0,4),'PWM1');
 const model=JSON.parse(bytes.toString('utf8',8,8+bytes.readUInt32LE(4)));
 assert(model.min[0]>=-1.6&&model.max[0]<=1.6);
 assert(model.min[1]>=-.001&&model.max[1]<=4.2);
 assert(model.min[2]>-9&&model.max[2]<9.15);
 assert(model.primitives.some(p=>p.material==='glass'));
 assert(bytes.length<140000);
});
