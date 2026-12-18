import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {LOCKED_BUILDINGS,INTERACTIONS,createTraversal,floorAt} from '../dist/m12-layout.js';
import {isFinalHall245,finalHallStatus245} from '../dist/m12-halle-finale-v245.js';
const asset=suffix=>{
 const gz=readFileSync(new URL('../dist/assets/m12/refit245/halle-finale-v245'+suffix+'.glb.gz',import.meta.url));
 const raw=gunzipSync(gz),n=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+n));
 const ps=j.meshes.flatMap(m=>m.primitives);
 return {j,ps,bytes:gz.length,tri:ps.reduce((a,p)=>a+j.accessors[p.indices].count/3,0),
 pos:p=>{const a=j.accessors[p.attributes.POSITION],v=j.bufferViews[a.bufferView],first=28+n+(v.byteOffset??0)+(a.byteOffset??0);
 return Array.from({length:a.count},(_,i)=>[0,4,8].map(x=>raw.readFloatLE(first+i*(v.byteStride??12)+x)));}};
};
import {m12ShuttleColliders} from '../dist/m12-evac-shuttle-plan.js';
test('The hall, boarding points and navette keep exactly their old layout',()=>{
 assert.deepEqual(LOCKED_BUILDINGS.filter(isFinalHall245),[[121,41,4,8,6,5]]);
 assert.ok(INTERACTIONS.some(o=>o.id==='evacuation'&&o.x===128&&o.z===49));
 const nav=m12ShuttleColliders();assert.ok(nav.every(c=>c.x+c.hx<117));
 for (let x=109;x<=128;x++)assert.equal(createTraversal().height(x,49,0,4.01),4);
 assert.equal(floorAt(117.06,41),4);
});
test('Both assets are seated and preserve the old footprint, with real glazing and a roof covering both bays',()=>{
 const full=asset(''),lite=asset('-compact');assert.deepEqual([full.tri,lite.tri],[1074,898]);assert.ok(lite.bytes<.83*full.bytes);
 for(const a of [full,lite]){
  assert.equal(a.ps.length,7);
  for(const p of a.ps)for(const [x,y,z] of a.pos(p))assert.ok(x>=116.9999&&x<=125.0001&&z>=37.9999&&z<=44.0001&&y>=3.98&&y<9,JSON.stringify([x,y,z]));
  const glass=a.ps.find(p=>a.j.materials[p.material].name==='Verre halte claire');
  assert.equal(a.j.accessors[glass.indices].count/3,14);
 }
});
test('The status display is driven by actual progression, with evacuation completion taking precedence',()=>{
 assert.equal(finalHallStatus245(false,false),'waiting');
 assert.equal(finalHallStatus245(true,false),'ready');
 assert.equal(finalHallStatus245(true,true),'closed');
 assert.equal(finalHallStatus245(false,true),'closed');
});
import * as T from '../dist/vendor/three.webgpu.min.js';
import {renderRefugeFacilityCrowns,refugeFacilityCrownPlan} from '../dist/m12-refuge-crowns.js';
import {isCivilQuay244} from '../dist/m12-quai-civil-v244.js';
test('The three superseded crowns only appear in their fallback groups, not above new roofs',()=>{
 const root=new T.Group(),hal=new T.Group(),quay=new T.Group();
 const a=p=>isFinalHall245([p.x,p.z]),b=p=>isCivilQuay244([p.x,p.z]);
 const mats=Object.fromEntries(['steel','dark','concrete','white'].map(k=>[k,new T.MeshBasicMaterial()]));
 const r=renderRefugeFacilityCrowns(T,root,mats,{include:p=>!a(p)&&!b(p)});
 const h=renderRefugeFacilityCrowns(T,hal,mats,{include:a}),q=renderRefugeFacilityCrowns(T,quay,mats,{include:b});
 assert.deepEqual([h.buildings,q.buildings],[1,2]);
 assert.equal(r.buildings+h.buildings+q.buildings,refugeFacilityCrownPlan().length);
 for(const g of [root,hal,quay])g.traverse(o=>o.geometry?.dispose());
 Object.values(mats).forEach(m=>m.dispose());
});
