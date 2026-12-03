import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {M07_TERRAIN_KINDS,m07TerrainKind,divideTerrainIndices} from '../dist/m07-ground-palette.js';

test('M07 terrain differentiates woodland, worn crossings, exposed stone and built ground',()=>{
 const p={slope:.16,river:20,path:11,built:false,cliff:false};
 assert.deepEqual([
  m07TerrainKind(p),m07TerrainKind({...p,path:.8}),m07TerrainKind({...p,river:4.1}),
  m07TerrainKind({...p,slope:.86}),m07TerrainKind({...p,cliff:true}),m07TerrainKind({...p,built:true,river:4,slope:1})
 ],[0,1,1,2,2,3]);
 assert.equal(M07_TERRAIN_KINDS.length,4);
});

test('M07 triangle regrouping changes neither boundaries nor winding and caps draw groups at four',()=>{
 const a=Uint16Array.from([0,1,2,3,4,5,6,7,8,9,10,11,0,3,6]);
 const t=Uint8Array.from([0,0,0,1,1,1,2,2,2,3,3,3]);
 const {order,groups}=divideTerrainIndices(a,t);
 assert.ok(order instanceof Uint16Array);
 assert.deepEqual(groups.map(g=>g.count),[6,3,3,3]);
 const tris=array=>Array.from({length:array.length/3},(_,n)=>Array.from(array.slice(n*3,n*3+3)).join(',')).sort();
 assert.deepEqual(tris(order),tris(a));
 assert.equal(groups.at(-1).start+groups.at(-1).count,a.length);
});

test('M07 landing pad uses paint corners and adaptive warnings stay off the ground',()=>{
 const txt=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');
 assert.doesNotMatch(txt('m07-art.js'),/RingGeometry/);
 assert.match(txt('m07-art.js'),/adaptationSignal:'indicateurs et HUD'/);
 assert.doesNotMatch(txt('foret.js'),/(?:RingGeometry\(6\.2|CircleGeometry\(2\.2)/);
});
