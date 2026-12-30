import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import zlib from 'node:zlib';
import * as L from '../dist/m09-layout.js';import {BASSINS_SOLIDS} from '../dist/m09-bassins-solids.js';import {CULTURE_FALL,CULTURE_RECEIVER,CULTURE_HIT} from '../dist/m09-bassins-plan.js';import {SOURCES} from '../dist/m09-acoustics.js';import {footprintContains,bodyOverlapsHeight} from '../dist/world-collision.js';
for(const variant of ['compact','full'])test('authored hydraulic '+variant+': six true water surfaces, four channels, four sheets, normal and foam maps, bounded cost',()=>{
 const raw=fs.readFileSync(new URL('../dist/assets/m09/bassins/bassins-'+variant+'.glb.gz',import.meta.url)),b=zlib.gunzipSync(raw);assert.equal(b.toString('ascii',0,4),'glTF');const n=b.readUInt32LE(12);const gl=JSON.parse(b.toString('utf8',20,20+n));
 const nodes=gl.nodes.filter(v=>v.extras?.N09_role),coords=L.DATA.plan.pools.map((p,i)=>i===5?CULTURE_RECEIVER:p),falls=L.DATA.plan.waterfalls.map((p,i)=>i===3?CULTURE_FALL:p);
 const poolNodes=nodes.filter(v=>v.extras.N09_role==='water'&&v.extras.N09_basin<6),channelNodes=nodes.filter(v=>v.extras.N09_role==='water'&&v.extras.N09_basin>=6),cascades=nodes.filter(v=>v.extras.N09_role==='cascade');assert.equal(poolNodes.length,6);assert.equal(channelNodes.length,4);assert.equal(cascades.length,4);assert.equal(nodes.filter(v=>v.extras.N09_role==='foam').length,4);
 const box=node=>{const p=gl.meshes[node.mesh].primitives[0],x=gl.accessors[p.attributes.POSITION];assert.ok(p.attributes.NORMAL>=0&&p.attributes.TEXCOORD_0>=0);return x;};
 for(const v of poolNodes){const p=coords[v.extras.N09_basin],{min,max}=box(v);assert.ok(min[0]<p.x&&max[0]>p.x&&min[2]<p.z&&max[2]>p.z);assert.ok(Math.abs(min[1]-p.y)<.12&&Math.abs(max[1]-p.y)<.12);}
 for(const v of cascades){const f=falls[v.extras.N09_fall],{min,max}=box(v);assert.ok(Math.abs(min[1]-f.bottom)<.05&&Math.abs(max[1]-f.y)<.05);}
 assert.equal(gl.images.length,5);assert.ok(gl.materials.find(m=>m.name.includes('eau profonde')).normalTexture);assert.ok(!gl.extensionsUsed?.includes('KHR_materials_transmission'));assert.equal(gl.meshes.length,44);
 let tris=0;for(const m of gl.meshes)for(const p of m.primitives)tris+=gl.accessors[p.indices].count/3;assert.ok(tris<(variant==='compact'?16000:41000));assert.ok(raw.length<(variant==='compact'?520000:1100000));console.log(variant,tris,raw.length,'bytes, 6 pools, 4 spillways, 4 sheets');
});
test('new rim and channel collision recipe remains below/outside each original playable route and objective',()=>{
 assert.ok(BASSINS_SOLIDS.length>45&&BASSINS_SOLIDS.length<80);for(const b of BASSINS_SOLIDS){assert.ok(b.hx>0&&b.hz>0&&b.height>0);for(const t of L.INTERACTIONS){const p={x:t.x,z:t.z,elevation:t.y,bodyHeight:1.75};assert.equal(footprintContains(b,p.x,p.z,.4)&&bodyOverlapsHeight(p,b),false,'terminal '+t.id);}for(const l of L.DATA.links)for(let i=0;i<101;i++){const p=L.linkPoint(l,i/100);assert.equal(footprintContains(b,p.x,p.z,.44)&&bodyOverlapsHeight({...p,elevation:p.height,bodyHeight:1.85},b),false,'route '+l.id);}}
});
test('the last collector is no longer hidden inside the pavilion cylinder, spillway lands inside it, sound follows actual mouth',()=>{
 const tower=L.DATA.platforms.find(p=>p.id==='pavilion');assert.ok(Math.hypot(CULTURE_RECEIVER.x-tower.x,CULTURE_RECEIVER.z-tower.z)>tower.r+CULTURE_RECEIVER.rz*.75);
 assert.ok(((CULTURE_HIT.x-CULTURE_RECEIVER.x)/CULTURE_RECEIVER.rx)**2+((CULTURE_HIT.z-CULTURE_RECEIVER.z)/CULTURE_RECEIVER.rz)**2<1);assert.equal(CULTURE_FALL.bottom,CULTURE_RECEIVER.y);const crest=SOURCES.find(s=>s.id==='cascade-3-crest');assert.equal(crest.x,CULTURE_FALL.x);assert.equal(crest.z,CULTURE_FALL.z);
 const base=SOURCES.find(s=>s.id==='cascade-3-base');assert.ok(Math.abs(base.z-CULTURE_HIT.z)<.2);
});
