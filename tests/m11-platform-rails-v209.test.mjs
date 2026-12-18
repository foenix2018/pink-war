import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {buildCollisions,createTraversal,FLOORS,ROUTE} from '../dist/m11-layout.js';
import {M11_PLATFORM_RAILS,buildM11PlatformRails} from '../dist/m11-platform-rails-v209.js';
import {traceShotCollider} from '../dist/world-collision.js';
test('21 garde-corps réellement portés par cinq plateformes et raccordés au jeu',()=>{
 const cols=buildCollisions().filter(o=>o.guardPlatform209);
 assert.equal(cols.length,21);
 assert.equal(new Set(cols.map(o=>o.guardPlatform209)).size,5);
 for(const [i,{area,a,b}] of M11_PLATFORM_RAILS.entries()){
  const f=FLOORS.find(f=>f.id===area),o=cols[i];
  for(const [x,y,z] of [a,b])assert.ok(y===f.height&&x>f.x1&&x<f.x2&&z>f.z1&&z<f.z2);
  const mid=a.map((v,j)=>(v+b[j])/2);
  const xside=a[0]===b[0],n=xside?(mid[0]<f.x?-1:1):(mid[2]<f.z?-1:1);
  const start={x:mid[0]-(xside?1.1*n:0),z:mid[2]-(xside?0:1.1*n),elevation:mid[1]};
  moveInArena(start,xside?2.45*n:0,xside?0:2.45*n,.55,[o]);
  assert.ok(xside?(mid[0]-start.x)*n>.39:(mid[2]-start.z)*n>.39,area);
  const p={x:mid[0]-(xside?1:0),y:mid[1]+1.08,z:mid[2]-(xside?0:1)};
  const q={x:mid[0]+(xside?1:0),y:mid[1]+1.08,z:mid[2]+(xside?0:1)};
  assert.ok(traceShotCollider(p,q,o),'tube visible cohérent');
 }
 let drawn=0,stamped=0;
 const n=buildM11PlatformRails({sector(){},rod(){drawn++},box(){stamped++}});
 assert.equal(n,21);
 assert.equal(drawn+stamped,cols.reduce((a,b)=>a+b.shotParts.length,0));
});
test('L’accès de l’escalier AEGIS et le départ de la montée ouest conservent leur largeur',()=>{
 const rs=M11_PLATFORM_RAILS.filter(r=>r.area==='barrage');
 assert.ok(Math.max(...rs[0].a.filter((_,i)=>i===2),rs[0].b[2])<-43.4);
 assert.ok(Math.min(rs[1].a[2],rs[1].b[2])>-37.6);
 const route=ROUTE.slice(17,22),g=new ArenaGame(buildCollisions(),()=>.5,createTraversal());
 Object.assign(g.player,{x:route[0][0],z:route[0][2],elevation:route[0][1],grounded:true,verticalSpeed:0});
 g.nextWave=-1;
 for(const [x,y,z] of route.slice(1)){
  let ok=false;
  for(let f=0;f<880;f++){
   const p=g.player,dx=x-p.x,dz=z-p.z,n=Math.hypot(dx,dz);
   if(n<.22&&Math.abs(p.elevation-y)<.24){ok=true;break;}
   const yaw=Math.atan2(-dx,-dz);g.step(1/60,{x:0,z:-Math.min(1,n*3),yaw,moveYaw:yaw});
  }
  assert.ok(ok,JSON.stringify({want:[x,y,z],actual:g.player}));
 }
});
