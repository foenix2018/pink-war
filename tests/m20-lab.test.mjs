import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m20-layout.js';
import {HALL,PIT_DROP,inHall,labEdges,labColliders,frameUnderside,frameX,pitClearance,RAIL} from '../dist/m20-lab-plan.js';
import {attachM20Lab,planM20Lab} from '../dist/m20-lab.js';

const LEVEL=12;
const hallDecks=()=>L.DECKS.filter(d=>inHall(d.x,d.z));
const gameplay=()=>[...L.INTERACTIONS,...L.DEVICES,...L.SUPPLIES,L.START,...Object.values(L.ENCOUNTERS).flat(),...Object.values(L.REINFORCEMENTS||{}).flat(),...L.GUIDES.flat()];
const inBox=(c,x,z,pad=0)=>Math.abs(x-c.x)<=c.hx+pad&&Math.abs(z-c.z)<=c.hz+pad;
function harness(compact=false){
 const root=new T.Group(),mats=Object.fromEntries(['concrete','steel','dark','white','copper','warm','pink','blue','red'].map(k=>[k,new T.MeshStandardMaterial()]));
 return {root,mats,api:{root,L,mats,compact}};
}

test('one closed hall covers sectors 0 to 7; the dawn terrace stays outdoors behind the south portal on link 7',()=>{
 for(const f of L.FLOORS){
  const corners=[[f.x1,f.z1],[f.x2,f.z2]].every(([x,z])=>inHall(x,z));
  assert.equal(corners,f.id!=='sector-8',f.id);
 }
 for(const b of L.BRIDGES.filter(b=>b.id!=='link-7'))assert.ok(inHall(b.x1,b.z1)&&inHall(b.x2,b.z2),b.id);
 const link=L.BRIDGES.find(b=>b.id==='link-7');
 assert.ok(link.x1>=HALL.portal.x0&&link.x2<=HALL.portal.x1,'link 7 passes through the portal opening');
 assert.ok(link.z1<HALL.z0&&link.z2>HALL.z0,'link 7 crosses the south wall');
 assert.ok(HALL.portal.top-LEVEL>=20,'portal clear height');
 // Chanfrein des portiques : naissance à l'égout, plafond plat au centre, symétrique.
 assert.equal(frameUnderside(HALL.z0),HALL.eave);assert.equal(frameUnderside(HALL.z1),HALL.eave);
 assert.equal(frameUnderside((HALL.z0+HALL.z1)/2),HALL.ceiling);
 assert.equal(frameX(0),HALL.x0);assert.equal(frameX(HALL.bays),HALL.x1);
});

test('every walkable deck, link and service lane stays flat at 12 m; the valley under the roof becomes a flat pit',()=>{
 for(const d of hallDecks())for(let x=d.x1;x<=d.x2;x+=1)for(let z=d.z1;z<=d.z2;z+=1){
  if(!inHall(x,z))continue;
  assert.ok(Math.abs(L.terrainHeight(x,z)-LEVEL)<1e-9,`${d.id} ${x},${z}`);
  assert.ok(Math.abs(L.groundSample(x,z)-LEVEL)<1e-6,`${d.id} sample ${x},${z}`);
 }
 for(const r of L.EXPLORATION)for(let i=1;i<r.points.length;i++){
  const a=r.points[i-1],b=r.points[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));
  for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(inHall(x,z))assert.ok(Math.abs(L.groundSample(x,z)-LEVEL)<1e-6,`${r.id} ${x},${z}`);}
 }
 for(const p of gameplay())if(inHall(p.x,p.z))assert.ok(Math.abs(L.groundSample(p.x,p.z)-LEVEL)<1e-6,`${p.id||'guide'} ${p.x},${p.z}`);
 // Fond de fosse plat, hors de toute emprise jouable ; passage plateau → fosse en une maille.
 let pit=0;for(let x=HALL.x0+1;x<HALL.x1;x+=7)for(let z=HALL.z0+1;z<HALL.z1;z+=7){const h=L.terrainHeight(x,z);if(h<=HALL.pit+1e-9)pit++;else assert.ok(h>=HALL.pit,`${x},${z}`);}
 assert.ok(pit>600,'pit cells '+pit);assert.equal(PIT_DROP,1);
});

test('each deck edge over the pit carries a guardrail collider; walls bound the decks that touch the hall',()=>{
 const edges=L.labPlan(),cols=labColliders(edges),all=L.buildCollisions();
 const rails=cols.filter(c=>c.kind==='garde-corps'),walls=cols.filter(c=>c.kind==='mur de halle');
 assert.equal(rails.length,edges.runs.filter(r=>r.kind==='edge').length);assert.ok(rails.length>=60,'rails '+rails.length);
 assert.equal(walls.length,edges.runs.filter(r=>r.kind==='wall').length);
 for(const c of cols)assert.ok(all.some(a=>a.id===c.id&&a.x===c.x&&a.z===c.z&&a.height===c.height),c.id);
 for(const c of rails){
  assert.equal(c.y,LEVEL);assert.equal(c.height,RAIL.height);
  // La lisse est posée sur la dalle (côté plateau), pas au-dessus du vide.
  assert.ok(Math.abs(L.groundSample(c.x,c.z)-LEVEL)<1e-6,c.id);
 }
 for(const c of walls){const onX=Math.abs(Math.abs(c.z-(c.z<0?HALL.z0:HALL.z1))-HALL.wall/2)<1e-9,onZ=Math.abs(Math.abs(c.x-(c.x<0?HALL.x0:HALL.x1))-HALL.wall/2)<1e-9;assert.ok(onX||onZ,c.id);}
 // Le portail reste ouvert : aucun mur ni garde-corps sur la liaison 7.
 const link=L.BRIDGES.find(b=>b.id==='link-7');
 for(const c of cols)assert.ok(!(inBox(c,link.x,HALL.z0)),c.id+' blocks the portal');
 // Aucun point de jeu ni guide n'est pris dans un garde-corps ou un mur.
 for(const p of gameplay())for(const c of cols)assert.ok(!inBox(c,p.x,p.z,.3),`${p.id||'guide'} inside ${c.id}`);
});

test('the edge scan reads the real physics grid: same cells, same pit, rails inside the slab',()=>{
 const g=L.GROUND_GRID,e=labEdges(L.groundSamples(),g,{level:LEVEL});
 assert.deepEqual(e.runs,L.labPlan().runs);
 let tops=0;for(let i=0;i<e.top.length;i++)tops+=e.top[i];assert.ok(tops>3000,'deck cells '+tops);
 for(const r of e.runs){assert.ok(r.b>r.a);assert.ok(['x','z'].includes(r.axis)&&[1,-1].includes(r.side));}
});

test('core and computation columns stand in the pit, clear of decks, walls and each other',()=>{
 const plan=planM20Lab(L),clear=pitClearance(plan.edges);
 assert.equal(plan.columns.length,16);
 for(const c of plan.columns){
  assert.ok(clear.clear(c.x,c.z)>=8,c.id);assert.ok(L.terrainHeight(c.x,c.z)<=HALL.pit+1e-9,c.id);
  assert.ok(Math.hypot(c.x-plan.core.x,c.z-plan.core.z)>=plan.core.plinth+16,c.id);
  assert.ok(c.top<LEVEL+20&&c.top>=18,c.id);
  for(const q of plan.columns)if(q!==c)assert.ok(Math.hypot(q.x-c.x,q.z-c.z)>=27,c.id+' '+q.id);
 }
 // Le cœur traverse la fosse entre les plateaux sans toucher une dalle.
 const {core}=plan;
 for(let a=0;a<Math.PI*2;a+=Math.PI/16){const x=core.x+Math.cos(a)*core.plinth,z=core.z+Math.sin(a)*core.plinth;assert.ok(L.terrainHeight(x,z)<=HALL.pit+1e-9,`core ${a.toFixed(2)}`);}
 assert.equal(plan.cables.length,plan.columns.length);
 for(const c of plan.cables)assert.ok(c.to==='coeur'||plan.columns.some(q=>q.id===c.to),c.from);
});

test('renderer: merged shell, regional lots, no dynamic light, no cast shadow, finite matrices, lighter compact profile',()=>{
 const h=harness(),lab=attachM20Lab(T,h.api),parts=lab.group.children,m=new T.Matrix4();
 assert.equal(h.root.children.length,1);assert.equal(lab.group.name,'M20 / complexe CONVERGENCE');
 assert.ok(lab.stats.drawCalls<=45,'draw calls '+lab.stats.drawCalls);assert.equal(parts.length,lab.stats.drawCalls);
 assert.equal(lab.group.children.filter(o=>o.isLight).length,0);
 for(const o of parts){
  assert.ok(!o.castShadow&&o.userData.noWorldShadow&&o.matrixAutoUpdate===false,o.name);
  if(o.isInstancedMesh)for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);assert.ok(m.elements.every(Number.isFinite),o.name);}
  else assert.ok([...o.geometry.attributes.position.array].every(Number.isFinite),o.name);
 }
 const s=lab.stats;
 assert.equal(s.frames,HALL.bays+1);assert.equal(s.columns,16);assert.equal(s.cables,16);assert.equal(s.facades,lab.plan.edges.runs.filter(r=>r.kind==='edge').length);
 assert.ok(s.lamps>=100&&s.skylights>=60&&s.posts>=1000&&s.laneMarks>=1000,JSON.stringify(s));
 assert.ok(s.triangles<260000,'triangles '+s.triangles);
 const small=attachM20Lab(T,harness(true).api);
 assert.ok(small.stats.triangles<s.triangles*.75&&small.stats.instances<s.instances,'compact '+small.stats.triangles+' vs '+s.triangles);
 small.dispose();lab.dispose();assert.equal(h.root.children.length,0);
});

test('lane markings stay under the roof, on the slab, outside the lab modules',()=>{
 const h=harness(),lab=attachM20Lab(T,h.api),yellow=lab.group.children.find(o=>o.name==='M20 / laboratoire / yellow');
 const p=yellow.geometry.attributes.position;let lanes=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(Math.abs(y-12.045)>1e-6)continue;lanes++;
  assert.ok(inHall(x,z),`${x},${z}`);
  assert.ok(!L.ROOMS.some(r=>Math.abs(x-r.x)<r.w/2-1&&Math.abs(z-r.z)<r.d/2-1),`${x},${z} inside a room`);
 }
 assert.equal(lanes,lab.stats.laneMarks*6);
 lab.dispose();
});

test('the computation glows, pulses and goes dark when the channel closes',()=>{
 const h=harness(),lab=attachM20Lab(T,h.api),flow=lab.group.children.find(o=>o.name.includes('|flowPink|'));
 assert.ok(flow);const mat=flow.material;
 lab.update(.2);const a=mat.emissiveIntensity;lab.update(1.1);const b=mat.emissiveIntensity;assert.notEqual(a,b);
 lab.setQuiet(true);lab.update(1.1);assert.ok(mat.emissiveIntensity<b*.2,'quiet');
 lab.setQuiet(false);lab.update(1.1);assert.ok(Math.abs(mat.emissiveIntensity-b)<1e-9,'restored');
 lab.dispose();
});
