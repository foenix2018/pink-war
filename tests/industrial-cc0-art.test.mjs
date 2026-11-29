import test from 'node:test';
import assert from 'node:assert/strict';
import {INDUSTRIAL_CATALOG,industrialPlacements} from '../dist/industrial-cc0-art.js';
import {areaAt as m03} from '../dist/m03-layout.js';
import {areaAt as m04} from '../dist/m04-layout.js';
for(const [chapter,area,workshop] of [[3,m03,'atelier'],[4,m04,'hangar']]){
 test('M0'+chapter+' industrial assets are in their assigned zones',()=>{
  const normal=industrialPlacements(chapter),compact=industrialPlacements(chapter,true);
  for(const [key,list] of Object.entries(normal)){
   assert.ok(list.length*INDUSTRIAL_CATALOG[key].triangles<30000);
   assert.ok(list.every(p=>[p.x,p.y,p.z,p.yaw].every(Number.isFinite)&&area(p.x,p.z)));
  }
  assert.equal(area(normal.stock[0].x,normal.stock[0].z),workshop);
  assert.equal(area(normal.parts[0].x,normal.parts[0].z),workshop);
  assert.ok(compact.grille.length<normal.grille.length);
 });
}
