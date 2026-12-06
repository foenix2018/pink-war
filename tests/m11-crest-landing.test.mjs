import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {ROUTE,walkSurfaces,buildCollisions,createTraversal} from '../dist/m11-layout.js';
import {WEST_BEARINGS,WEST_LANDING_SUPPORT,crestLandingOutline,buildM11CrestLanding} from '../dist/m11-crest-landing.js';

test('the upper rim joins the existing terrace, and its bearings are below the walk',()=>{
 const {front,y,faces}=crestLandingOutline();
 assert.equal(front,-29);assert.equal(y,25);assert.ok(faces.length>=7);
 assert.ok(faces.some(([,a,b])=>(a[2]-front)*(b[2]-front)<=0));
 assert.ok(faces.every(([centre])=>centre.every((value,i)=>value===ROUTE[10][i])));
 for(const b of WEST_BEARINGS)assert.ok(walkSurfaces(b.x,b.z).some(o=>o.height===25));
 const p=WEST_LANDING_SUPPORT;
 assert.ok(p.foot<-20.21&&p.head<24);
 for(const d of [-1,0,1])for(const e of [-1,0,1]){
  const h=walkSurfaces(p.x+p.headRx*d,p.z+p.headRz*e);
  assert.ok(h.every(f=>f.height<14),JSON.stringify({d,e,h}));
 }
 const lowerGeometry=[];
 const k={box(p,s){lowerGeometry.push(p[1]+s[1]/2)},rod(a,b,r){lowerGeometry.push(Math.max(a[1],b[1])+r)},quad(a,b,c,d){lowerGeometry.push(Math.max(a[1],b[1],c[1],d[1]));},sector(){}};
 const art=buildM11CrestLanding(k,{low:true});
 assert.equal(art.westPier,1);assert.equal(art.bearings,2);assert.ok(lowerGeometry.every(y=>y<25.035));
});

test('the player reaches the upper landing and continues into the existing terrace',()=>{
 const t=createTraversal(),g=new ArenaGame(buildCollisions(),()=>.5,t);
 const sample=f=>ROUTE[9].map((s,i)=>s+(ROUTE[10][i]-s)*f);
 const [x,y,z]=sample(.48);
 Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
 g.nextWave=-1;
 for(const [tx,ty,tz] of [sample(.75),ROUTE[10],[-37.55,25,-30.9]]){
  let ok=false;
  for(let f=0;f<1200;f++){
   const dx=tx-g.player.x,dz=tz-g.player.z,d=Math.hypot(dx,dz);
   if(d<.20&&Math.abs(g.player.elevation-ty)<.24){ok=true;break;}
   const yaw=Math.atan2(-dx,-dz);
   g.step(1/60,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw});
  }
  assert.ok(ok,JSON.stringify({target:[tx,ty,tz],actual:[g.player.x,g.player.elevation,g.player.z]}));
 }
});
