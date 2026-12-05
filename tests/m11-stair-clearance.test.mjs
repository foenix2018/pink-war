import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {m11BearingDeck} from '../dist/m11-gorge-structure.js';
import {BUILDINGS,ROUTE,BRIDGE_RAILS,M11_STAIR_ANNEX,buildCollisions,createTraversal,walkSurfaces} from '../dist/m11-layout.js';
const [a,b]=ROUTE.slice(7,9),dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
const sample=(t,side)=>[a[0]+t*dx+side*dz/len,a[1]+t*(b[1]-a[1]),a[2]+t*dz-side*dx/len];

test('the visible edge and its stringer clear the service annex, including projections',()=>{
 const [x,z,y,w,d,h]=M11_STAIR_ANNEX;
 const west=x-w/2,east=x+w/2;
 assert.equal(west,-48.5);
 assert.equal(east,-41);
 assert.ok(BUILDINGS.includes(M11_STAIR_ANNEX));
 assert.ok(BRIDGE_RAILS.some(([p,q])=>q[0]>p[0]&&q[1]===18&&p[1]<12.55));
 let oldClips=0,newClearance=Infinity;
 // Original route was aimed at (-35,-25) beside the older wall edge.
 const old=(t,s)=>[-39+4*t-8/Math.sqrt(80)*s,12+6*t,-17-8*t-4/Math.sqrt(80)*s];
 for(let j=0;j<=300;j++)for(let r=-2.90;r<=2.901;r+=.145){
  const [px,py,pz]=sample(j/300,r);
  if(pz<z-d/2-.14||pz>z+d/2+.14||py<y-.27||py>y+h+.28)continue;
  newClearance=Math.min(newClearance,px-east);
 }
 for(let j=0;j<=300;j++)for(let r=-2.9;r<2.901;r+=.145){const [px,py,pz]=old(j/300,r);if(pz>=z-d/2-.14&&pz<=z+d/2+.14&&py>=y-.27&&py<=y+h+.28&&px>-48.5&&px< -39.5)oldClips++;}
 assert.ok(oldClips>0,'original wall demonstrably interpenetrated the stair');
 assert.ok(newClearance>.9,'the outer edge must clear the façade even with its ledges');
 const c=buildCollisions().find(o=>o.kind==='building'&&o.x===x&&o.z===z);
 assert.ok(c);assert.equal(c.x+c.hx,east);assert.equal(c.x-c.hx,west);
});

test('a standard player can ascend beside the wall without clipping it',()=>{
 const traversal=createTraversal(),game=new ArenaGame(buildCollisions(),()=>.5,traversal);
 game.nextWave=-1;
 const [x,_,z]=sample(.08,1.93);
 Object.assign(game.player,{x,z,elevation:traversal.height(x,z),grounded:true,verticalSpeed:0});
 for(const t of [.22,.42,.64,.82,.95]){
  const [tx,ty,tz]=sample(t,1.93);
  let arrived=false;
  for(let f=0;f<500;f++){
   const vx=tx-game.player.x,vz=tz-game.player.z,d=Math.hypot(vx,vz);
   if(d<.15&&Math.abs(game.player.elevation-ty)<.19){arrived=true;break;}
   const yaw=Math.atan2(-vx,-vz);
   game.step(1/60,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw});
  }
  assert.ok(arrived,JSON.stringify({t,x:game.player.x,z:game.player.z,y:game.player.elevation}));
 }
});

test('the bearing beam is parallel to each flight and nowhere breaks through its surface',()=>{
 const supports=[[-87,36,1],[-76,37,1],[-68,29,2],[-57,1.5,5],[-45,-14,6],
  [-38,-22,7],[-37,-29,8],[109,-46,16],[108,-52,17]];
 for(const [x,z,i] of supports){
  const [a,b,c]=m11BearingDeck(ROUTE,i,x,z).corners;
  assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0);
  for(const [px,py,pz] of m11BearingDeck(ROUTE,i,x,z).corners){
   const f=walkSurfaces(px,pz).find(o=>o.id==='route-'+i);
   assert.ok(f,JSON.stringify({x,z,i,px,pz}));
   assert.ok(Math.abs(f.height-py-.29)<1e-6);
  }
 }
});
