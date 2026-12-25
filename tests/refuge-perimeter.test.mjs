import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {REFUGE_DECKS,REFUGE_STRUCTURE,createRefugeTraversal,refugePerimeterCanWalk} from '../dist/aegis-refuge-layout.js';
import {UPPER_GALLERY_CONNECTIONS,UPPER_GALLERY_FLIGHTS,upperStairHeight} from '../dist/aegis-upper-gallery-layout.js';
import {FORUM_BRIDGE_ROUTE} from '../dist/aegis-forum-bridge.js';
const t=createRefugeTraversal();
const support=(x,z,y)=>t.height(x,z,0,y+1.25)>-24;
const cases=[
 {name:'passerelle ouest',x:-26.85,z:14,y:0,dx:-1,dz:0},
 {name:'passerelle est',x:26.85,z:14,y:0,dx:1,dz:0},
 {name:'bord inférieur',x:0,z:41.5,y:-9.2,dx:0,dz:1},
 {name:'palier bas côté ouest',x:19.875,z:48,y:-9.2,dx:-1,dz:0},
 {name:'palier bas devant',x:23.3,z:50.7,y:-9.2,dx:0,dz:1},
 {name:'dalle arrière',x:0,z:-11.4,y:0,dx:0,dz:-1},
 {name:'dalle ouest',x:-26.85,z:0,y:0,dx:-1,dz:0},
 {name:'dalle est',x:26.85,z:0,y:0,dx:1,dz:0},
];
for(const c of cases){
 test(`${c.name}: walking, sprint and airborne crossing cannot enter the void`,()=>{
  const {x,z,y,dx,dz}=c, inside={x:x-dx*.8,z:z-dz*.8,elevation:y};
  assert.ok(support(inside.x,inside.z,y),c.name);
  assert.equal(support(x+dx*.6,z+dz*.6,y),false,c.name);
  for(const height of [0,.9,2.4,6.0]){
   // At the highest artificial test altitude a legitimate upper deck may
   // exist beyond a lower edge; that is not a fall into the void there.
   const p={...inside,elevation:y+height,worldCanWalk:t.canWalk,worldBounds:t.bounds};
   if(support(x+dx*.6,z+dz*.6,p.elevation))continue;
   for(let i=0;i<40;i++)moveInArena(p,dx*.14,dz*.14,.55,[]);
   assert.ok(support(p.x,p.z,p.elevation),JSON.stringify({c,p}));
   assert.ok((x-p.x)*dx+(z-p.z)*dz>=.50,JSON.stringify({c,p}));
  }
  for(const hero of ['ghju','lylu']){
   // Actual authored railing bodies and ordinary motion, including low-FPS
   // substeps, sprint and repeated jump edges (double jump allowed).
   const rail=REFUGE_STRUCTURE.filter(b=>b.kind==='rail').map(b=>({id:b.id,kind:b.kind,x:b.x,z:b.z,y:b.y,hx:b.w/2,hz:b.d/2,height:b.h}));
   const g=new ArenaGame(rail,()=>.5,createRefugeTraversal(),hero);g.inHideout=true;g.nextWave=Infinity;g.toSpawn=0;g.invulnerable=Infinity;
   Object.assign(g.player,inside,{grounded:true,verticalSpeed:0,doubleJumpEnabled:true,jetpackEnabled:false});
   const yaw=-Math.atan2(dx,-dz);for(let n=0;n<100;n++){
    const jump=n===0||n===8||n===24||n===48||n===72;
    g.step(1/20,{x:0,z:-1,yaw,moveYaw:yaw,sprint:true,jump,jumpPressed:jump});
    assert.ok(support(g.player.x,g.player.z,g.player.elevation),JSON.stringify({c,hero,frame:n,position:g.player}));
   }
   assert.ok(g.player.elevation>=y-.03,JSON.stringify({c,hero,feet:g.player.elevation}));
  }
 });
}
test('courtyard and interior rail drops retain their original crossing behaviour',()=>{
 for(const c of [{x:9.2,z:17,y:0,dx:0,dz:1},{x:-9,z:22,y:0,dx:1,dz:0},{x:19.875,z:40,y:-4.6,dx:1,dz:0},{x:5.8,z:8.52,y:4.95,dx:0,dz:1}]){
  const p={x:c.x-c.dx*.7,z:c.z-c.dz*.7,elevation:c.y+2,worldBounds:t.bounds};
  const a={...p},b={...p,worldCanWalk:t.canWalk};
  for(let n=0;n<20;n++){moveInArena(a,c.dx*.14,c.dz*.14,.55,[]);moveInArena(b,c.dx*.14,c.dz*.14,.55,[])}
  assert.deepEqual([b.x,b.z],[a.x,a.z],JSON.stringify(c));
 }
});
test('the four upper stair flights, connections and forum bridge route stay open',()=>{
 for(const f of UPPER_GALLERY_FLIGHTS)for(let n=0;n<f.steps;n++){
  const x=f.x0+(n+.5)*(f.x1-f.x0)/f.steps,y=upperStairHeight(f,x);
  assert.ok(refugePerimeterCanWalk(x,f.z,.55,{x,z:f.z,elevation:y}),f.id);
 }
 for(const p of [...UPPER_GALLERY_CONNECTIONS.flat(),...FORUM_BRIDGE_ROUTE])assert.ok(t.canWalk(p.x,p.z,.55,p),JSON.stringify(p));
});
test('a player already touching a real edge can retreat, but cannot move farther out',()=>{
 const p={x:26.7,z:14,elevation:0};assert.ok(t.canWalk(26.55,14,.55,p));assert.equal(t.canWalk(27,14,.55,p),false);
});
