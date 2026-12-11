import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m20-layout.js';
import {groundTowerPlan,groundTowerColliders} from '../dist/m20-skyline-ground.js';
import {planM20Skyline,attachM20Skyline,roofHeightAt,ceilingAt,nearestFrame} from '../dist/m20-skyline.js';
import {HALL,inHall,frameX} from '../dist/m20-lab-plan.js';

const OPEN=['sector-0','sector-6','sector-8'],ART=readFileSync(new URL('../dist/m20-art.js',import.meta.url),'utf8');
const KNOWN=new Set([...ART.matchAll(/(?:mat|metric)\('([A-Za-z0-9]+)'/g)].map(m=>m[1]).concat(['pink','blue','red','warm','green','violet','beacon','tankGlass','tankLiquid']));
const gameplayPoints=()=>[
 ...L.INTERACTIONS,...L.DEVICES,...L.SUPPLIES,L.START,
 ...Object.values(L.ENCOUNTERS).flat(),...Object.values(L.REINFORCEMENTS||{}).flat(),...L.GUIDES.flat()
];
function harness(compact=false){
 const root=new T.Group(),geo={box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,8),chamfer:new T.BoxGeometry(1,1,1,4,4,4)};
 const mats=Object.fromEntries([...KNOWN].filter(k=>!['beacon','tankGlass','tankLiquid'].includes(k)).map(k=>[k,new T.MeshStandardMaterial()]));
 return {api:{T,root,rooms:L.ROOMS,floors:L.FLOORS,mats,geo,compact},root,mats,geo};
}
const lots=root=>root.children.filter(o=>o.isInstancedMesh);

test('twelve tall ground fittings stand in the corners of the three open plateaus and nowhere else',()=>{
 assert.equal(L.SKYLINE_TOWERS.length,12);
 for(const sector of OPEN){
  const floor=L.FLOORS.find(f=>f.id===sector),mine=L.SKYLINE_TOWERS.filter(t=>t.sector===sector);
  assert.equal(mine.length,4,sector);
  for(const t of mine){
   assert.ok(Math.abs(t.x-floor.x)===20&&Math.abs(t.z-floor.z)===20,t.id);
   assert.equal(t.y,floor.height);assert.ok(t.h>=10&&t.h<=25,t.id);
  }
 }
 assert.deepEqual(groundTowerPlan(L.FLOORS),L.SKYLINE_TOWERS);
 assert.deepEqual([...new Set(L.SKYLINE_TOWERS.map(t=>t.sector))].sort(),OPEN);
 // Dans la halle : réservoirs cryogéniques au refuge, colonnes de procédé à la dernière ligne ; dehors : tours de l'aube.
 const kind=s=>[...new Set(L.SKYLINE_TOWERS.filter(t=>t.sector===s).map(t=>t.kind))];
 assert.deepEqual(kind('sector-0'),['cryo']);assert.deepEqual(kind('sector-6'),['colonne']);assert.deepEqual(kind('sector-8'),['aube']);
 for(const t of L.SKYLINE_TOWERS)assert.equal(inHall(t.x,t.z),t.kind!=='aube',t.id);
});
test('tower footprints are real colliders that touch no route, objective, supply, spawn or other solid',()=>{
 const plan=L.SKYLINE_TOWERS,colliders=groundTowerColliders(plan),all=L.buildCollisions();
 for(const c of colliders)assert.ok(all.some(a=>a.id===c.id&&a.x===c.x&&a.z===c.z&&a.height===c.height),c.id);
 // Test ownership, not the historical total (furnishing and service work can change it).
 const physicalTowers=all.filter(a=>a.id?.startsWith('skyline-'));
 assert.equal(physicalTowers.length,colliders.length);
 assert.deepEqual(physicalTowers.map(a=>a.id).sort(),colliders.map(a=>a.id).sort());
 assert.ok(all.some(a=>a.id?.startsWith('lab-')),'actual hall still has collision volumes');
 assert.equal(all.filter(a=>a.kind==='tree').length,0,'no invisible trunks: the level renders none');
 const others=all.filter(a=>!a.id?.startsWith('skyline-')&&a.kind!=='toiture'&&a.hx!=null);
 for(const t of plan){
  for(const p of gameplayPoints())assert.ok(Math.hypot(t.x-p.x,t.z-p.z)>=14,`${t.id} near ${p.id||'guide'}`);
  for(const o of others)assert.ok(!(Math.abs(t.x-o.x)<o.hx+t.w0/2+.4&&Math.abs(t.z-o.z)<o.hz+t.w0/2+.4&&o.y<t.y+t.h&&o.y+o.height>t.y),`${t.id} overlaps ${o.kind}`);
  for(const r of L.EXPLORATION)for(let i=1;i<r.points.length;i++){
   const a=r.points[i-1],b=r.points[i],dx=b[0]-a[0],dz=b[1]-a[1],u=Math.max(0,Math.min(1,((t.x-a[0])*dx+(t.z-a[1])*dz)/(dx*dx+dz*dz)));
   assert.ok(Math.hypot(t.x-a[0]-u*dx,t.z-a[1]-u*dz)-r.width/2>=10,`${t.id} on ${r.id}`);
  }
 }
});
test('every lab module gets a cornice, four corner shafts and a distinct technical landmark linked to the hall',()=>{
 const plan=planM20Skyline(L.ROOMS,L.FLOORS);
 assert.equal(plan.roofs.length,6);
 const landmarks=new Set();
 for(const p of plan.roofs){
  const r=L.ROOMS.find(q=>q.id===p.room),top=r.height+r.h+.5;
  assert.equal(p.turrets.length,4);assert.ok(p.canopy.y>r.height+r.h-.3&&p.canopy.y<r.height+r.h);
  assert.ok(p.canopy.hw>r.w/2&&p.canopy.reach>=1);
  const peak=Math.max(...p.items.map(o=>o.y+(o.h??0)));
  assert.ok(peak-top>=12,`${p.room} peak ${peak-top}`);
  landmarks.add(p.items.map(o=>o.type).sort().join('+'));
  for(const o of p.items){
   const reach=(o.r??(o.w0?o.w0/2:Math.max(o.w||0,o.d||0)/2))||.8;
   assert.ok(Math.abs(o.x-r.x)+reach<=r.w/2&&Math.abs(o.z-r.z)+reach<=r.d/2,`${o.id} inside the roof footprint`);
   const ridge=Math.max(...Array.from({length:81},(_,i)=>roofHeightAt(r,r.x+(i/40-1)*r.w/2)));
   assert.ok(o.y>=roofHeightAt(r,o.x)-1e-9&&o.y<=ridge+1e-9,`${o.id} sits on the existing envelope`);
  }
  for(const o of p.items.filter(o=>o.ceiling)){
   // Gaines, conduites, colonne de câbles et conduit PINK montent jusque sous la membrure du portique voisin.
   assert.ok(Math.abs(o.y+o.h-ceilingAt(o.z))<1e-9&&o.y+o.h<HALL.ceiling&&o.y+o.h>HALL.eave,o.id);
   assert.equal(o.frame,nearestFrame(o.x));assert.ok(Math.abs(o.frame-o.x)<=(frameX(1)-frameX(0))/2+1e-9,o.id);
  }
  for(const t of p.turrets)assert.ok(Math.abs(t.x-r.x)+(t.w+.6)/2<=r.w/2+1e-9&&Math.abs(t.z-r.z)+(t.w+.6)/2<=r.d/2+1e-9,t.id+' cornice stays inside the walls');
 }
 assert.equal(landmarks.size,6,'six distinct silhouettes');
 const types=new Set(plan.roofs.flatMap(p=>p.items.map(o=>o.type)));
 for(const gone of ['lattice','spire','pylon','watch','stack'])assert.ok(!types.has(gone),'no outdoor mast left on a lab roof: '+gone);
 for(const want of ['exhaust','chiller','riser','vent','conduit','memory','cab','plant','portal'])assert.ok(types.has(want),want);
 assert.ok(plan.roofs.every(p=>p.turrets.every(t=>!('beacon' in t))),'corner shafts carry a steady status lamp, not an aviation beacon');
});
test('roof volumes add no collider and leave the collision list as before',()=>{
 const before=JSON.stringify(L.buildCollisions().filter(c=>!c.id?.startsWith('skyline-')));
 const h=harness();attachM20Skyline(T,h.api);
 assert.equal(JSON.stringify(L.buildCollisions().filter(c=>!c.id?.startsWith('skyline-'))),before);
});
test('renderer batches into few regional lots, uses only level materials, no dynamic light and finite matrices',()=>{
 const full=harness(false),sky=attachM20Skyline(T,full.api),meshes=lots(full.root),m=new T.Matrix4();
 assert.ok(meshes.length>=20&&meshes.length<=60,'instanced lots '+meshes.length);
 assert.equal(sky.stats.lots,meshes.length);assert.ok(sky.stats.drawCalls<=80,'draw calls '+sky.stats.drawCalls);
 let total=0;
 for(const o of meshes){
  const [,mat,region]=o.name.replace('M20 / silhouettes / ','').split('|');
  assert.ok(KNOWN.has(mat),'unknown material '+mat);assert.ok(['0','1','2','all'].includes(region));
  assert.ok(!o.castShadow&&o.receiveShadow&&o.matrixAutoUpdate===false);
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);assert.ok(m.elements.every(Number.isFinite));total++;}
 }
 assert.equal(total,sky.stats.instances);
 assert.equal(full.root.children.filter(o=>o.isLight).length,0);
 assert.ok(full.geo.taper&&full.geo.cone&&full.geo.gem&&full.geo.dome&&full.geo.shell);assert.ok(full.mats.beacon.isMaterial&&full.mats.tankGlass.transparent&&!full.mats.tankGlass.depthWrite);
 assert.ok(total>1200&&total<4500,'instances '+total);
 assert.deepEqual([sky.stats.roofs,sky.stats.turrets,sky.stats.towers,sky.stats.ceilingLinks],[6,24,12,7]);
 const small=attachM20Skyline(T,harness(true).api);
 assert.ok(small.stats.instances<total*.85,'compact profile is lighter '+small.stats.instances+' vs '+total);
 sky.dispose();assert.equal(lots(full.root).length,0);assert.ok(!full.mats.tankGlass);
});
test('dawn beacons blink, memory tanks dim and the separation filaments go out with the channel',()=>{
 const h=harness(),sky=attachM20Skyline(T,h.api);
 sky.update(0);const a=h.mats.beacon.emissiveIntensity;sky.update(.5);const b=h.mats.beacon.emissiveIntensity;
 assert.notEqual(a,b);
 assert.ok(!h.root.children.some(o=>o.name==='M20 / radar de veille'),'no rotating radar inside the hall');
 const beacons=lots(h.root).filter(o=>o.name.split('|')[1]==='beacon').reduce((n,o)=>n+o.count,0);assert.equal(beacons,4,'beacons only on the four dawn towers outside');
 sky.update(1);const lit=h.mats.tankLiquid.emissiveIntensity;
 const lines=h.root.children.filter(o=>o.name==='M20 / ligne de séparation');assert.equal(lines.length,2);
 sky.setQuiet(true);assert.ok(lines.every(o=>!o.visible));sky.update(1);assert.ok(h.mats.tankLiquid.emissiveIntensity<lit*.3);sky.setQuiet(false);assert.ok(lines.every(o=>o.visible));
 sky.dispose();assert.equal(h.root.children.length,0);
});
