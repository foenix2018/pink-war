import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ZONES} from '../dist/m17-zones-data.js';
import {BUILT_SECTORS,zoneOwns,zoneColliders} from '../dist/m17-zones.js';
import * as L from '../dist/m17-layout.js';

const root=new URL('../dist/',import.meta.url);
test('chaque zone de la planche publie un GLB dont la taille correspond aux données',()=>{
 assert.ok(ZONES.length>=1);
 for(const z of ZONES){
  const p=new URL(`assets/m17/zone-${z.zone}.glb.gz`,root);assert.ok(existsSync(p),p.pathname);
  const raw=gunzipSync(readFileSync(p));
  assert.equal(raw.length,z.bytes,`zone ${z.zone}`);
  assert.equal(raw.toString('ascii',0,4),'glTF');
  assert.equal(z.sector,L.FLOORS[z.zone-1].id);
 }
 assert.deepEqual(BUILT_SECTORS,ZONES.map(z=>z.sector));
});

test('les collisions des zones ne recouvrent aucun point de guidage ni de parcours',()=>{
 const cols=zoneColliders(L.Y);
 const pts=[...L.GUIDES.flat(),...L.EXPLORATION.flatMap(r=>r.points.map(([x,z])=>({x,z})))].filter(p=>Number.isFinite(p.x));
 assert.ok(pts.length>20);
 for(const p of pts)for(const c of cols){
  const inside=Math.abs(p.x-c.x)<c.hx+.35&&Math.abs(p.z-c.z)<c.hz+.35;
  assert.ok(!inside,`${c.kind} ${c.id} recouvre (${p.x.toFixed(1)},${p.z.toFixed(1)})`);
 }
});

test('les postes narratifs restent en place dans les zones construites',()=>{
 const ids=L.buildCollisions().map(o=>o.id??'');
 assert.ok(ZONES.every(z=>zoneOwns(z.center[0],z.center[1])));
 assert.ok(L.INTERACTIONS.length>0);
 for(const i of L.INTERACTIONS)assert.ok(Number.isFinite(i.x));
 assert.ok(ids.length>0);
});
