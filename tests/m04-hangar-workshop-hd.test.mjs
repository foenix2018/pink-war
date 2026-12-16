import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url));
test('JANUS workshop concrete has aligned non-repeating maps and no new shader dependency',()=>{
 let bytes=0;
 for(const p of ['beton','relief','rugosite']){
  const b=source('assets/m04bis/hangar-atelier-'+p+'.webp');bytes+=b.length;
  assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length>15_000);
 }
 assert.ok(bytes<710*1024,bytes);
 const art=source('m04bis-art.js').toString();
 assert.match(art,/mat===hangarSlabs\)uv\.setXY\(i,\(X\+92\)\/52,1-Z\/56\)/);
 assert.match(art,/hangarSlabs=wearAtlas\('hangar-atelier'\)/);
 assert.match(art,/const shopFloor=hangarSlabs/);
 assert.match(art,/p\.id==='quai'\|\|p\.id==='sas'\|\|p\.id==='hangar'\)continue/);
 assert.match(source('niveau4.js').toString(),/m04bis-art\.js\?v=.*atelier-hangar-1/);
 assert.match(source('niveau4.html').toString(),/niveau4\.js\?v=.*atelier-hangar-1/);
});
test('new bench feet, jaws, test instrument and drawer pulls fit the authored bench footprints',()=>{
 for(const o of L.buildCollisions().filter(o=>o.kind==='drone-service-bench')){
  const w=o.hx*2,d=o.hz*2;
  for(const u of [w*.43+.185/2,w*.43+.029+.029+.061/2,w*.11+.458/2])assert.ok(u<=o.hx);
  for(const v of [d*.446+.220/2,d*.35+d*.256/2,d*.34+.171/2])assert.ok(v<=o.hz);
  assert.ok(1.72+.036<o.height);
 }
});
test('flush channels and the central path keep the original walking surface',()=>{
 const g=new ArenaGame(L.buildCollisions({open:L.DOORS.map(d=>d.id)}),()=>.43,L.createTraversal(),'ghju');
 for(const z of [25.25,26,27.35,28.10,29.55]){
  assert.equal(g.surfaceHeight(-47,z,0,1.7),0);
 }
 assert.equal(g.blocked({x:-43,y:1.55,z:27.35},{x:-87.5,y:1.55,z:27.35}),false);
});
