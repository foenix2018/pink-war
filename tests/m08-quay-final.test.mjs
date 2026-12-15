import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,ENCOUNTERS,buildCollisions} from '../dist/m08-layout.js';
import {overlapsJanus,partitionJanusDeck} from '../dist/m08-junctions.js';
import {planJanusLogistics} from '../dist/m08-logistics-pass.js';
import {QUAY_CHANNELS,QUAY_RECESSES,planQuayGrates,poolTouchesChannel,QUAY_POOL_MARKS,renderQuayApron} from '../dist/m08-quay-apron.js';
import {QUAY_WALLS,QUAY_WATCH,quayEnclosureColliders,renderQuayEnclosure,quayWatchLights} from '../dist/m08-quay-enclosure.js';
import {moveInArena} from '../dist/game-logic.js';
import {colliderBaseAt,footprintContains,segmentBox} from '../dist/world-collision.js';
const opened=buildCollisions({open:DOORS.map(d=>d.id)}),M=new Proxy({},{get:(_,p)=>p});

test('the two continuous drainage runs are genuine recesses, with no overlapping concrete or water jumping the grates',()=>{
 const part=partitionJanusDeck(AREAS,DOORS);
 const panels=planJanusLogistics(AREAS.find(a=>a.id==='quai'),part.rooms.quai,opened);
 assert(QUAY_RECESSES.every(p=>!panels.some(r=>overlapsJanus(p,r))&&!part.spine.some(r=>overlapsJanus(p,r))));
 assert(QUAY_POOL_MARKS.every(p=>!poolTouchesChannel(p)));
 assert(poolTouchesChannel({x:40,z:90.7,a:.09,r:1.28,d:.31}));
 for(const low of [false,true]){
  const grates=planQuayGrates(low);
  const F=[],Q=[];const s=renderQuayApron(M,{low,floorRect:(...a)=>F.push(a),quad:(...a)=>Q.push(a)});
  assert.equal(s.drains,2);assert.equal(s.modules,grates.length);
  assert(F.every(([,a,b,c,d,y])=>a<b&&c<d&&y<=.02));
  assert(Q.length===4&&F.some(([,a,b,c,d,y])=>y<0));
  for(const p of QUAY_CHANNELS){
   const spans=grates.filter(q=>q.id===p.id);
   assert(Math.abs(spans[0].a-p.x1-.013)<1e-6&&Math.abs(p.x2-spans.at(-1).b-.013)<1e-6);
   for(const [i,s] of spans.entries())if(i)assert(Math.abs(s.a-spans[i-1].b-.026)<1e-6);
  }
 }
 assert(planQuayGrates(true).reduce((a,p)=>a+p.n,0)<planQuayGrates().reduce((a,p)=>a+p.n,0));
});

test('concrete screens both exposed sides, has real collisions and keeps access from the guérites',()=>{
 const walls=opened.filter(o=>o.kind==='quay-concrete-wall'),tower=opened.filter(o=>o.kind==='quay-watch-base');
 assert.equal(walls.length,2);assert.equal(tower.length,2);
 for(const w of QUAY_WALLS){
  const c=walls.find(o=>o.id.endsWith(w.id));
  const A={x:c.x-(w.axis==='z'?2:0),z:c.z-(w.axis==='x'?2:0),y:1.65};
  const B={x:2*c.x-A.x,z:2*c.z-A.z,y:1.65};
  assert(segmentBox(A,B,c)!==null);
 }
 const p={x:-9,z:83,grounded:true,elevation:0};
 for(let i=0;i<230;i++)moveInArena(p,.1,0,.49,opened);
 assert(Math.abs(p.x-14)<.065);
 for(let i=0;i<230;i++)moveInArena(p,-.1,0,.49,opened);
 assert(Math.abs(p.x+9)<.065);
 for(const p of tower)assert(!opened.some(t=>t.kind==='truck'&&Math.abs(p.x-t.x)<p.hx+t.hx&&Math.abs(p.z-t.z)<p.hz+t.hz));
 const pieces=[];const stats=renderQuayEnclosure(M,{low:true,piece:(...v)=>pieces.push(v),box(){}});
 assert(stats.panels>35);assert.equal(stats.towers,2);
 assert(quayWatchLights().every(l=>pieces.some(p=>p[0]==='warmOpal'&&p[1]===l.x&&Math.abs(p[2]-l.y)<.05&&p[3]===l.z)));
});

test('two existing quai guards patrol beside the towers without altering the wave size',()=>{
 const {units}=ENCOUNTERS.quai;
 assert.equal(units.length,6);
 for(const t of QUAY_WATCH){
  const u=units.find(g=>g.x===t.guard[0][0]&&g.z===t.guard[0][1]&&g.patrolRoute);
  assert(u&&Math.hypot(u.x-t.x,u.z-t.z)<9);
  for(const [x,z] of t.guard)assert(!quayEnclosureColliders().some(o=>colliderBaseAt(o,x,z)<1.6&&footprintContains(o,x,z,.56)));
 }
});
