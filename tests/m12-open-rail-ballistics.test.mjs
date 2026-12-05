import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {EXPOSED_EDGES,ROAD_RAILS,buildCollisions} from '../dist/m12-layout.js';
import {m12OpenRailCollision,m12RailParts,drawM12OpenRail} from '../dist/m12-open-rails.js';
import {makeShotBeam,railCollision,traceShotCollider,shotContactNormal} from '../dist/world-collision.js';

const vector=p=>new T.Vector3(...p);
const bare=({shotParts,shotBounds,...r})=>r;
test('all N12 exposed edge and road rails use the shared rendered parts without changing walk collisions',()=>{
 const rails=buildCollisions().filter(o=>o.kind==='garde-corps'&&o.shotParts);
 assert.equal(rails.length,EXPOSED_EDGES.filter(o=>o.railed).length+ROAD_RAILS.length);
 const tests=[
  ...EXPOSED_EDGES.filter(o=>o.railed).map(({p,q})=>[p,q,{road:false}]),
  ...ROAD_RAILS.map(([p,q])=>[p,q,{road:true}])
 ];
 for(const [a,b,opt] of tests){
  const c=m12OpenRailCollision(a,b,opt);
  assert.deepEqual(bare(c),railCollision(a,b,1.19));
  const parts=m12RailParts(a,b,opt),drawn=[];
  drawM12OpenRail({box:(...v)=>drawn.push(v),beam:(...v)=>drawn.push(v)},a,b,opt);
  assert.equal(drawn.length,parts.length);
  for(const [i,p] of parts.entries()){
   assert.deepEqual(drawn[i],p.a?[p.a,p.b,p.w,p.material]:[...p.p,p.w,p.h,p.d,p.material]);
   const center=p.a?p.a.map((v,j)=>(v+p.b[j])*.5):p.p;
   const [x,y,z]=center;
   const ray=[{x:x-1,y,z:z-.85},{x:x+1,y,z:z+.85}];
   assert.ok(traceShotCollider(...ray,c),`visible part is within shot envelope: ${center}`);
  }
 }
});

test('square rails trace the same oriented box as Three.js including on slopes',()=>{
 for(const [a,b] of [[[2,1,-1],[4,2,2]],[[1,3,2],[9,1,7]],[[1,0,1],[1,1,1]],[[1,2,1],[1,0,1]]]){
  const length=vector(a).distanceTo(vector(b)),width=.15,part=makeShotBeam(a,b,width);
  const mid=vector(a).add(vector(b)).multiplyScalar(.5);
  const mesh=new T.Mesh(new T.BoxGeometry(width,length,width),new T.MeshBasicMaterial({side:T.DoubleSide}));
  mesh.position.copy(mid);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),vector(b).sub(vector(a)).normalize());
  mesh.updateMatrixWorld();
  const obstacle={x:mid.x,z:mid.z,y:mid.y-15,hx:15,hz:15,height:30,shotParts:[part]};
  for(const dx of [-.11,-.068,0,.068,.11])for(const dy of [-.3,0,.3]){
   const ray=[new T.Vector3(dx,dy,-2),new T.Vector3(dx,dy,2)].map(v=>mesh.localToWorld(v));
   const tracer=new T.Raycaster(ray[0],ray[1].clone().sub(ray[0]).normalize(),0,4);
   const expected=tracer.intersectObject(mesh)[0],actual=traceShotCollider(...ray,obstacle);
   assert.equal(!!actual,!!expected);
   if(expected){
    assert.ok(Math.abs(actual.t-expected.distance/4)<1e-8);
    const normal=shotContactNormal(expected.point,part),reference=expected.normal.clone().transformDirection(mesh.matrixWorld);
    assert.ok(reference.dot(new T.Vector3(normal.x,normal.y,normal.z))>.99999);
   }
  }
  mesh.geometry.dispose();mesh.material.dispose();
 }
});

test('traversing the opening hits a game enemy, but its crossbar stops shots and its movement envelope still holds',()=>{
 const [[a,b]]=ROAD_RAILS,c=m12OpenRailCollision(a,b,{road:true});
 const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),nx=dz/len,nz=-dx/len;
 const n=Math.max(1,Math.ceil(len/2.6)),t=.5/n,[x,y,z]=a.map((v,i)=>v+(b[i]-v)*t);
 const point=(side,h)=>({x:x+nx*side,y:y+h,z:z+nz*side});
 assert.equal(traceShotCollider(point(-1,.83),point(1,.83),c),null);
 assert.ok(traceShotCollider(point(-1,.58),point(1,.58),c));
 const unit={...point(-1.35,0),elevation:y,worldBounds:{min:-200,max:200}};
 moveInArena(unit,nx*2.7,nz*2.7,.55,[c]);assert.ok((unit.x-x)*nx+(unit.z-z)*nz<0);
 function simulate(h){
  const bounds={min:-200,max:200};
  const game=new ArenaGame([c],()=>.5,{routes:[],lifts:[],height:()=>y,surfaces:()=>[],bounds});
  game.nextWave=Infinity;game.wave=2;game.spawnEnemy();game.toSpawn=0;
  Object.assign(game.player,point(-1.45,0),{elevation:y,grounded:true});
  const enemy=game.enemies[0];Object.assign(enemy,point(1.45,0),{elevation:y,homeHeight:y,grounded:true,speed:0,stunnedUntil:1e6});
  const health=enemy.hp;
  game.bullets.push({...point(-1.45,h),id:900,vx:nx*135,vy:0,vz:nz*135,life:2,damage:20,splash:0,hostile:false,weapon:'vortex'});
  game.step(.032,{});
  return {hit:enemy.hp<health,impact:game.drainEvents().find(e=>e.type==='impact')};
 }
 const gap=simulate(.83),bar=simulate(.58);
 assert.ok(gap.hit&&gap.impact.enemy);
 assert.ok(!bar.hit&&bar.impact.surface==='metal');
});
