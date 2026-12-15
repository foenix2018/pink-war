import test from 'node:test';
import assert from 'node:assert/strict';
import {moveProbe,PROBE} from '../dist/aerial-probes.js';
import {segmentBox} from '../dist/world-collision.js';
import {FIELD_SECTORS,archiveGround} from '../dist/m01bis-world.js';
import {fieldRoster} from '../dist/m01bis-field-data.js';
import {m01bisShotCollider} from '../dist/m01bis-ballistics.js';
import {traceEnemyHit} from '../dist/game-logic.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} vs ${b}`);
test('the real Archives pilot stays in its outlying sector and remains targetable',()=>{
 const sector=FIELD_SECTORS[18],site=fieldRoster(18).find(e=>e.form==='probe');
 assert.ok(site.x>99);
 const e={...site,elevation:archiveGround(site.z)+PROBE.hover,worldBounds:sector.bounds};
 const rails=sector.walls.map(([x,z,hx,hz])=>m01bisShotCollider({x,z,hx,hz,y:0,height:8,kind:'wall'},18));
 const g={obstacles:rails,player:{worldBounds:{min:-99,max:99}}};
 moveProbe(g,e,.016,0,.020,segmentBox);
 near(e.x,site.x+.016);near(e.z,site.z+.02);
 const target={x:e.x,y:e.elevation+PROBE.aimHeight,z:e.z},start={x:target.x,y:target.y-.8,z:target.z+3};
 assert.ok(traceEnemyHit(start,target,e));
 moveProbe({...g,obstacles:[]},e,10,0,10,segmentBox);
 near(e.x,sector.bounds.maxX-PROBE.radius);near(e.z,sector.bounds.maxZ-PROBE.radius);
});

test('the Archives drone can be eliminated from the playable ramp with ordinary campaign shots',async()=>{
 const {ArenaGame}=await import('../dist/game-logic.js');
 const {CampaignLevel1}=await import('../dist/campaign-level1.js');
 const sector=FIELD_SECTORS[18],site=fieldRoster(18).find(e=>e.form==='probe');
 const rails=sector.walls.map(([x,z,hx,hz])=>m01bisShotCollider({x,z,hx,hz,y:0,height:8,kind:'wall'},18));
 const g=new CampaignLevel1(rails,()=>.5,'ghju');
 g.traversal={height:(x,z)=>archiveGround(z),surfaces:()=>[],routeForSurface:()=>null,bounds:sector.bounds,routes:[],lifts:[]};
 g.replaceObstacles(rails);g.player.worldBounds=sector.bounds;
 g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,{x:118.61,z:-82.02,elevation:archiveGround(-82.02),grounded:true});
 const e=g.makeEnemy('probe',{...site,id:0,yaw:0});
 e.worldBounds=sector.bounds;g.enemies.push(e);g.ownedWeapons.add(0);g.selectWeapon(0);g.cooldown=0;
 let hits=0,kill=false;
 for(let i=0;i<180&&!kill;i++){
  if(g.cooldown<=0){
   const o={x:g.player.x,y:g.player.elevation+1.26,z:g.player.z};
   g.shoot(o,{x:e.x-o.x,y:e.elevation+PROBE.aimHeight-o.y,z:e.z-o.z});
  }
  ArenaGame.prototype.step.call(g,1/60,{});
  for(const event of g.drainEvents()){if(event.type==='hit')hits++;if(event.type==='kill'&&event.id===e.id)kill=true;}
 }
 assert.ok(hits>0);assert.equal(kill,true);
});
