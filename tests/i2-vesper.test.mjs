import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {vesperLayout,heights} from '../dist/i2-vesper.js';
import {zones,topics,lowerWeapon,needsWeaponLowering} from '../dist/signature-story.js';

const glb=gunzipSync(readFileSync(new URL('../dist/assets/vesper-i2/vesper.glb.gz',import.meta.url)));
const gltf=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
const models=new Map(gltf.meshes.map(m=>[m.name,m.primitives[0]]));
const size=name=>gltf.accessors[models.get(name).attributes.POSITION];

test('Le kit est complet, éclairé dans Blender et tient sous 300 ko compressés',()=>{
 assert.equal(glb.length,1262536);
 assert.ok(readFileSync(new URL('../dist/assets/vesper-i2/vesper.glb.gz',import.meta.url)).length<300000);
 for(const [name,p] of models){
  assert.deepEqual(Object.keys(p.attributes).sort(),['COLOR_0','NORMAL','POSITION','TEXCOORD_0'],name);
  assert.ok(gltf.accessors[p.indices].count>36);
 }
 assert.ok(size('Retour').min[1]>=1.119);
 const terminal=size('Borne');
 for(const [i,d] of [.42,1.4,.38].entries())assert.ok(Math.max(Math.abs(terminal.min[i]),terminal.max[i])<=d+.001);
});

for(const [n,[name,,,grid]] of zones.entries())test(name+' • passage et volumes du décor',()=>{
 const {parts,lights}=vesperLayout(grid,n);
 assert.ok(lights.length>6);
 for(const m of parts){
  assert.ok(models.has(m.name),m.name);
  assert.ok([m.x,m.y,m.z,m.turn,m.h].every(Number.isFinite));
  if(['Fret','Express','Trieuse','Moteur','Relais','Archives','Consigne'].includes(m.name)){
   assert.equal(grid[m.z/3][m.x/3],'#');
   const {min,max}=size(m.name);
   for(const i of [0,2])assert.ok(Math.max(-min[i],max[i])<=1.505,m.name);
   assert.ok(max[1]<=heights[n]+.01,m.name);
  }
  if(m.name==='Retour')assert.equal(grid[m.z/3][m.x/3],'T');
 }
 assert.equal(parts.filter(p=>p.name==='Retour').length,grid.join('').split('T').length-1);
 if(n===0)assert.equal(parts.filter(p=>p.name==='Rail').length,grid.length-2);
 if(n===3)assert.ok(parts.some(p=>p.name==='Bureau'));
});

test('Vesper • les barrières imposent de passer sous les tapis et la visée exige une décision',()=>{
 const grid=zones[2][3].join(''),seen=new Set([grid.indexOf('S')]);
 for(const x of seen)for(const d of [1,-1,15,-15])if(grid[x+d]&&!'#T'.includes(grid[x+d]))seen.add(x+d);
 assert.ok(!seen.has(grid.indexOf('A')));
 const state={inTalk:true,weaponLowered:false};
 assert.ok(needsWeaponLowering(JSON.parse(JSON.stringify(state))));
 assert.ok(lowerWeapon(state));assert.ok(!lowerWeapon(state));
 assert.match(JSON.stringify(topics),/Je croyais qu’il les mettait à l’abri. Je n’en suis plus sûre./);
 assert.match(JSON.stringify(topics),/Restez ensemble, les filles/);
});
