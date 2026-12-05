import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createOperationsArt,CLINIC_PARTITIONS,CLINIC_BEDS,PLAN_TABLE} from '../dist/aegis-operations-art.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {readFileSync} from 'node:fs';
test('the redesigned clinic has three fitted treatment stations and bounded furniture',()=>{
 const art=createOperationsArt(T,new Map(),{low:true}),m=art.snapshot();
 assert.equal(m.clinicalStations,3);assert.equal(m.privacyScreens,2);assert.equal(m.handwash,1);assert.ok(m.commandRelief);
 assert.ok(m.batches<=22&&m.triangles<=16200);
 const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));extendAegisLayout(l);
 for(const o of CLINIC_PARTITIONS){
  const c=l.colliders.find(x=>x.kind===o.id);
  assert.ok(c&&c.x===o.x&&c.z===o.z&&c.hx===o.w/2&&c.hz===o.d/2&&c.height===o.h);
  assert.ok(c.z+c.hz<-8.45,'clear front aisle');
 }
 const beds=l.colliders.filter(c=>c.kind==='AEGIS / lit médical');
 assert.equal(beds.length,3);
 for(const [i,b] of CLINIC_BEDS.entries()){
  assert.deepEqual([beds[i].x,beds[i].z,beds[i].hx,beds[i].hz,beds[i].height],[b.x,b.z,b.w/2,b.d/2,b.h]);
  assert.ok(b.z+b.d/2<-7.5,'no bed projects into the main arrival aisle');
 }
 const cli=new T.Box3().setFromObject(art.root.children.find(x=>x.name==='AEGIS / clinique'));
 assert.ok(cli.min.x>13.4&&cli.max.x<25.1&&cli.min.z>-11.5&&cli.max.z<-7.5&&cli.max.y<2.8);
 const model=new T.Box3().setFromObject(art.root.children.find(x=>x.name==='AEGIS / plan-relief'));
 assert.ok(model.min.y>.979&&model.min.y<.990,'map base rests on the actual tabletop');
 assert.ok(model.min.x>=PLAN_TABLE.x-PLAN_TABLE.w/2&&model.max.x<=PLAN_TABLE.x+PLAN_TABLE.w/2);
 assert.ok(model.min.z>=PLAN_TABLE.z-PLAN_TABLE.d/2&&model.max.z<=PLAN_TABLE.z+PLAN_TABLE.d/2);
 art.dispose();
});
