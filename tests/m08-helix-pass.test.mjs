import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,INTERACTIONS,buildCollisions} from '../dist/m08-layout.js';
import {partitionJanusDeck,overlapsJanus} from '../dist/m08-junctions.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {moveInArena} from '../dist/game-logic.js';
import {HELIX_LANES,HELIX_BANKS,HELIX_LAMPS,janusHelixLights,planHelixLane,renderJanusHelix} from '../dist/m08-helix-pass.js';

test('the HELIX link has continuous floor with recessed offset joints, no doubled surface',()=>{
 const original=partitionJanusDeck(AREAS,DOORS);
 const p=planHelixLane(original.spine);
 const area=arr=>arr.reduce((s,r)=>s+(r.x2-r.x1)*(r.z2-r.z1),0);
 assert(p.panels.length>=24);
 assert(area(p.panels)<area(p.bed)&&area(p.panels)>area(p.bed)*.984);
 for(const [i,t] of p.panels.entries()){
  assert(!p.spine.some(r=>overlapsJanus(r,t)));
  assert(!p.panels.slice(i+1).some(r=>overlapsJanus(r,t)));
  assert(p.bed.some(r=>t.x1>=r.x1&&t.x2<=r.x2&&t.z1>=r.z1&&t.z2<=r.z2));
 }
 for(const [x,z] of [[-70,-43],[-70,-52],[-69,-48],[-55,-48],[-40,-48],[-34,-48]])
  assert(p.bed.some(r=>x>r.x1&&x<r.x2&&z>r.z1&&z<r.z2),x+' '+z);
});
const path=(a,b,colliders)=>{
 const player={x:a[0],z:a[1],elevation:0,grounded:true},length=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(length/.10);
 for(let i=0;i<n;i++)moveInArena(player,(b[0]-a[0])/n,(b[1]-a[1])/n,.53,colliders);
 return Math.hypot(player.x-b[0],player.z-b[1]);
};
test('both doors admit traffic in both directions without changing their locks',()=>{
 const open=buildCollisions({open:['securite','archives','galerie']}),locked=buildCollisions({open:['securite']});
 for(const offset of [-1.6,0,1.6]){
  const A=[-70+offset,-35.55],B=[-70+offset,-46.05],C=[-42,-48+offset],D=[-30,-48+offset];
  assert(path(A,B,open)<.035);assert(path(B,A,open)<.035);
  assert(path(C,D,open)<.035);assert(path(D,C,open)<.035);
  assert(path(A,B,locked)>2);assert(path(C,D,locked)>2);
 }
 const {x,z}=INTERACTIONS.find(i=>i.id==='extraction');
 assert.deepEqual([x,z],[-60,-60]);
 assert(path([-60,-47],[-60,-60],open)<.035);
});
test('both supports and descents go into real ceiling bands or rack footprints',()=>{
 const obstacles=buildCollisions({open:['archives','galerie']});
 const floor=[],pieces=[],M=new Proxy({},{get:(_,p)=>p});
 const r=renderJanusHelix({M,obstacles,low:false,piece:(...v)=>pieces.push(v),floorRect:(...v)=>floor.push(v)});
 assert.deepEqual(r,{banks:2,racks:12,fixtures:8});
 for(const l of [...HELIX_LAMPS,...HELIX_BANKS.map(q=>({...q,area:'archives'}))]){
  assert(janusRoofBands(AREAS.find(a=>a.id===l.area)).some(s=>s.from<l.z-.45&&s.to>l.z+.45));
 }
 const drops=pieces.filter(p=>p[0]==='graphite'&&p[2]===3.25);
 assert.equal(drops.length,12);
 for(const [,x,,z,dx,,dz] of drops) assert(obstacles.some(o=>o.kind==='rack'&&Math.abs(x-o.x)+dx/2<o.hx&&Math.abs(z-o.z)+dz/2<o.hz));
 assert(floor.every(([m,a,b,c,d,y])=>a<b&&c<d&&y<=.020));
 assert(janusHelixLights().every(l=>l.range<=17&&l.aim[1]<l.y&&l.color===0xdae9f3));
 assert.equal(HELIX_LANES.length,2);
});
