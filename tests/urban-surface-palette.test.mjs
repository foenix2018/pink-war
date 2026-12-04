import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FLOORS,walkSurfaces,createTraversal} from '../dist/m11-layout.js';
import {urbanFloorPanels,m11FloorSurfaceAt,FLOOR_SURFACES} from '../dist/m11-floor-spec.js';
import {URBAN_ALBEDO} from '../dist/urban-surface-palette.js';
import {buildM11Roads} from '../dist/m11-structures.js';

test('local urban grades are distinct compact diffuse maps; original relief and roughness stay paired',()=>{
 const seen=new Set();
 for(const path of Object.values(URBAN_ALBEDO)){
  const bytes=readFileSync(new URL('../dist/assets/'+path,import.meta.url));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.ok(bytes.length<65536);
  seen.add(bytes.length);
 }
 assert.equal(seen.size,3);
 assert.deepEqual(FLOOR_SURFACES.yardAsphalt.files.slice(1),['cc0/asphalt_03_normal_512.jpg','cc0/asphalt_03_rough_512.jpg']);
 assert.deepEqual(FLOOR_SURFACES.yardConcrete.files.slice(1),['cc0/concrete_floor_normal_512.jpg','cc0/concrete_floor_rough_512.jpg']);
 assert.equal(FLOOR_SURFACES.sidewalk.files[1],'cc0-m17/pavement_05_nor_512.jpg');
});
test('N11 street panels cover the actual flat slab precisely and footsteps change with the material',()=>{
 for(const id of ['helix','civils']){
  const area=FLOORS.find(f=>f.id===id),panels=urbanFloorPanels(area);
  assert.deepEqual(panels.map(p=>p.material),['sidewalk','yardConcrete','yardAsphalt','yardConcrete','sidewalk']);
  assert.equal(panels[0].x1,area.x1);assert.equal(panels.at(-1).x2,area.x2);
  assert.ok(panels.every((p,i)=>p.x2>p.x1&&(i===0||panels[i-1].x2===p.x1)));
  for(const band of panels){
   const x=(band.x1+band.x2)/2,z=area.z;
   assert.equal(m11FloorSurfaceAt(area,x),band.material);
   assert.equal(walkSurfaces(x,z).find(p=>p.id===id)?.surface,FLOOR_SURFACES[band.material].sound);
   assert.equal(createTraversal().height(x,z,0,area.height+.03),area.height);
  }
 }
 const quads=[];
 buildM11Roads({sector(){},box(){},rod(){},quad(a,b,c,d,mat){quads.push({points:[a,b,c,d],mat});}});
 assert.equal(quads.filter(({mat})=>mat==='sidewalk').length,4);
 assert.ok(quads.filter(({mat})=>mat==='yardAsphalt').every(({points})=>points.every(v=>v[1]===points[0][1])));
});
