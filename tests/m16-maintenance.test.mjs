import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m16-layout.js';
import {MAINTENANCE_LINK, SERVICE_BANKS, SERVICE_GRATES, MAINTENANCE_VIEWS, maintenanceColliders} from '../dist/m16-maintenance-plan.js';
import {ArenaGame} from '../dist/game-logic.js';

test('la galerie et la liaison reposent sur le sol et ne condamnent pas les quatre ouvertures existantes',()=>{
 const geometry=maintenanceColliders(),all=L.buildCollisions({gateOpen:true});
 for(const p of geometry){
   assert.deepEqual(all.find(c=>c.id===p.id),p);
   const overhead=p.id.endsWith('-roof');
   assert.equal(L.groundSample(p.x,p.z),12);
   assert.ok(p.y>=12&&(!overhead||p.y-12>4.4));
 }
 assert.equal(SERVICE_BANKS.length,4);assert.equal(MAINTENANCE_VIEWS.length,5);
 for(const axis of [[-25,0,45,0],[30,16,30,-21]]){
  const [a,b,c,d]=axis;
  for(let i=0;i<101;i++){
   const x=a+(c-a)*i/100,z=b+(d-b)*i/100;
   for(const p of geometry.filter(p=>p.y===12))assert.ok(Math.abs(x-p.x)>p.hx+1.25||Math.abs(z-p.z)>p.hz+1.25,p.id);
  }
 }
 assert.ok(MAINTENANCE_LINK[0].z-MAINTENANCE_LINK[0].d*.5>4.1);
});

test('la route Mémoires → commande → sortie nord reste praticable dans le vrai contrôleur',()=>{
 const g=new ArenaGame(L.buildCollisions({gateOpen:true}),()=>.3,L.createTraversal());
 g.nextWave=-1;g.mode='campaign';
 Object.assign(g.player,{x:-22.8,z:.28,elevation:12,grounded:true,verticalSpeed:0});
 for(const [x,z] of [[-.25,.28],[29.21,.28],[29.02,-4.8],[29.61,-15],[30,-25],[29.61,-15],[29.02,-4.8],[29.21,.28],[.1,.28],[-22.8,.28]]){
  let arrived=false;
  for(let f=0;f<2500;f++){
   const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
   if(dist<.27){arrived=true;break;}
   const yaw=Math.atan2(-dx,-dz);
   g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
  }
  assert.ok(arrived,JSON.stringify({x,z,actual:[g.player.x,g.player.z]}));
 }
 const station=L.objectiveStations().find(o=>o.id==='maintenance');
 assert.deepEqual([station.x,station.z,station.y],[30,1.55,12]);
 assert.equal(L.HOLDS.maintenance,15);
});
test('les pas sonnent sur les vraies grilles et le béton ne devient pas du métal partout',()=>{
 for(const g of SERVICE_GRATES){
  assert.equal(L.walkSurfaces(g.x,g.z)[0].surface,'metal');
  assert.equal(L.walkSurfaces(g.x-3,g.z)[0].surface,'concrete');
  assert.equal(L.groundSample(g.x,g.z),12);
 }
 assert.equal(L.walkSurfaces(-7.5,0)[0].surface,'concrete');
});

test('escaliers et passerelle montent et descendent réellement sans commande de saut',async()=>{
 const {SERVICE_UPPER,SERVICE_STAIRS}=await import('../dist/m16-maintenance-vertical.js');
 const g=new ArenaGame(L.buildCollisions({gateOpen:true}),()=>.3,L.createTraversal());
 g.nextWave=-1;g.mode='campaign';
 Object.assign(g.player,{x:SERVICE_UPPER.x,z:7.68,elevation:12,grounded:true,verticalSpeed:0});
 function reach(z,elev,limit=900){
  for(let f=0;f<limit;f++){
   const dz=z-g.player.z;
   if(Math.abs(dz)<.27&&Math.abs(g.player.elevation-elev)<.15)return;
   g.step(1/60,{x:0,z:-Math.min(1,Math.abs(dz)*2.6),yaw:dz>0?Math.PI:0});
  }
  assert.fail('Cible '+z+'/'+elev+' réelle '+[g.player.x,g.player.z,g.player.elevation]);
 }
 reach(-9.1,SERVICE_UPPER.y);
 reach(7.7,12);
 assert.equal(SERVICE_STAIRS.length,16);
});
test('l’échelle du niveau 16 monte et descend via les déplacements normaux',async()=>{
 const {SERVICE_UPPER}=await import('../dist/m16-maintenance-vertical.js');
 const g=new ArenaGame(L.buildCollisions({gateOpen:true}),()=>.3,L.createTraversal());
 g.nextWave=-1;g.mode='campaign';
 const l=SERVICE_UPPER.ladder;
 Object.assign(g.player,{x:l.x,z:l.z-.68,elevation:l.low,grounded:true,verticalSpeed:0});
 for(const [yaw,target] of [[Math.PI,l.high],[0,l.low]]){
  let active=false,done=false;
  for(let f=0;f<440;f++){
   g.step(1/60,{x:0,z:-1,yaw});
   active||=g.player.maintenanceClimb===true;
   if(active&&!g.player.maintenanceClimb&&g.player.grounded&&Math.abs(g.player.elevation-target)<.05){done=true;break;}
  }
  assert.ok(active&&done,JSON.stringify({target,player:[g.player.x,g.player.elevation,g.player.z],active}));
 }
});
