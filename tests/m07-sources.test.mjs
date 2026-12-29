import {m07ClinicDoorState} from '../dist/m07-clinic-finish.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m07-layout.js';
import {createM07Mission} from '../dist/m07-mission.js';
import {installM07SupportBudget} from '../dist/m07-support-budget.js';
import {sourcesGeometry} from '../dist/m07-sources.js';
import {posts,installWatch} from '../dist/m07-vigies.js';
import * as T from '../dist/vendor/three.webgpu.min.js';

test('Blender • toutes les salles, indices et pivots des défenses',()=>{
 const data=JSON.parse(gunzipSync(readFileSync(new URL('../dist/assets/m07/sources/sources.json.gz',import.meta.url))));
 for(const id of ['lisiere','bois00','gue','moulin','arches','cascade','grotte','veille','centre','cour','sortie','camera','turret']){
  assert.ok(data[id],id);
  for(const key of Object.keys(data[id])){
   const [v,ix]=data[id][key];
   assert.ok(v.length%4===0&&ix.length%3===0&&ix.length>0&&ix.every(i=>i>=0&&i<v.length/4),id);
  }
 }
});

function defenses(root){
 const models={};
 const data=JSON.parse(gunzipSync(readFileSync(new URL('../dist/assets/m07/sources/sources.json.gz',import.meta.url))));
 for(const id of ['turret','camera']){
  const model=models[id]=new T.Group();
  for(const [name,[v,ix]] of Object.entries(data[id])){
   const geometry=sourcesGeometry(T,v,ix);
   for(const a of Object.values(geometry.attributes))assert.equal(a.itemSize*a.array.BYTES_PER_ELEMENT%4,0);
   assert.equal(geometry.attributes.color.getW(0),1);
   const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}));
   mesh.name=name;model.add(mesh);
  }
 }
 return installWatch(T,root,models);
}

test('ORDRE • détection, esquive, coupure, tir et destruction',()=>{
 const root=new T.Group(),watch=defenses(root);
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'lylu');
 game.reset('lylu');let damage=0;game.damage=n=>damage+=n;
 const notice=()=>{};
 watch.bind(game,root,notice);
 for(const [i,s]of posts.entries()){
  watch.reset();damage=0;
  Object.assign(game.player,{x:s.x+5*s.dx,z:s.z+5*s.dz,elevation:L.walkHeight(s.x+5*s.dx,s.z+5*s.dz)});
  const update=(time,done=[])=>{game.time=time;watch.update(game,{done,reads:done},notice);};
  update(1);assert.ok(watch.snapshot()[i].locked,s.room);
  game.player.x+=s.dz;game.player.z-=s.dx;
  update(2.5);assert.equal(damage,0);
  update(6);update(7.5);assert.equal(damage,7);
  update(11,[s.end]);assert.equal(watch.snapshot()[i].locked,false);
  assert.equal(root.children[2*i+1].getObjectByName('feu').visible,false);
  const a={...game.player,y:game.player.elevation+1.55},b={x:s.x-s.dz*.75,y:s.y+.74,z:s.z+s.dx*.75};
  const hit=game.campaignPropTarget(a,b,1,{});
  assert.equal(hit?.device.type,'camera');
  game.onCampaignPropImpact(hit,{bullet:{damage:1000,weapon:'carbine'},at:b});
  update(12);assert.equal(watch.snapshot()[i].locked,false);
 }
});

for(const hero of ['ghju','lylu'])test('Parcours continu de la lisière à la rivière • '+hero,()=>{
 const baseCollisions=L.buildCollisions();
 const g=new ArenaGame(baseCollisions,()=>.5,L.createTraversal(),hero);
 const stages=[],rooms=new Set();
 let adapted=false,powered=false;
 const door=m07ClinicDoorState(3.8);
 const m=createM07Mission({game:g,characterId:hero,baseCollisions,extraObstacles:door.boxes,hooks:{veillePowered:()=>powered,stage:i=>stages.push(i),adapt:()=>{adapted=true;}}});
 g.configureWeaponAccess({mode:'campaign',level:7});
 g.campaignArrivalPolicy=true;
 m.start();installM07SupportBudget(g,{dynamic:door.boxes});
 const scene=new T.Group(),watch=defenses(scene),notice=()=>{};
 watch.bind(g,scene,notice);
 const shotSensors=new Set();
 // Bot de validation de la progression. Impacts simulés à vue, pas de test de visée ou de DPS.
 const tick=(input={},dt=.05)=>{

  door.update(dt,g.player,g.enemies);
  g.step(dt,input);m.update(dt);watch.update(g,m,notice);g.drainEvents();
  const p=g.player;
  assert.equal(g.state,'playing','mort / étape '+m.stage+' à '+[p.x,p.z,g.time,g.kills]);
  for(const [i,n] of watch.snapshot().entries()){
   if(!n.locked)continue;
   const s=posts[i],at={x:s.x-.75*s.dz,y:s.y+.74,z:s.z+.75*s.dx};
   const hit=g.campaignPropTarget({x:p.x,y:p.elevation+1.55,z:p.z},at,1,{});
   if(!hit)continue;
   g.onCampaignPropImpact(hit,{bullet:{damage:60,weapon:'carbine'},at});
   shotSensors.add(s.room);
  }
  for(const e of [...g.enemies]){
   if(e.arrivalPending||Math.hypot(e.x-p.x,e.z-p.z)>45)continue;
   const at={x:e.x,y:e.elevation+e.aimHeight,z:e.z};
   if(g.blockedByShot({x:p.x,y:p.elevation+1.55,z:p.z},at))continue;
   if(e.n08&&(!adapted||e.damageScale<1))continue;
   g.damageEnemy(e,e.n08?125:180,at,'torso',1);
  }
 };
 const wait=t=>{for(let i=0;i<Math.round(t/.05);i++)tick();};
 const walk=(x,z)=>{
  const p=g.player;
  for(let k=0;k<160;k++){
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<.31)return;
   tick({x:0,z:-1,sprint:d>1,yaw:Math.atan2(-dx,-dz),moveYaw:Math.atan2(-dx,-dz)});
   rooms.add(L.areaAt(p.x,p.z));
  }
  assert.fail('bloqué vers '+[x,z]+' à '+[p.x,p.z,p.elevation]+' étape '+m.stage+' '+[g.state,g.time,p.hp,p.stamina]);
 };
 const use=id=>{
  assert.equal(m.interact()?.id,id,id+' à '+JSON.stringify([m.stageId,g.player.x,g.player.z,g.player.elevation,g.enemies.map(e=>[e.x,e.z,e.elevation,e.mission,e.arrivalPending])]));
  if(L.HOLDS[id])wait(L.HOLDS[id]+.15);
 };
 const route=(...points)=>{for(const pt of points)walk(...pt);};
 route([-84,82],[-86,76],[-80,54],[-72,34],[-62,18],[-48,8],[-34,5],[-23,5.9],[-14,9]);
 wait(3);use('treuil');
 route([-6,-4],[0,-18],[-6,-28],[-6,-39]);wait(21);route([-13,-39],[-5,-38],[5,-34],[20,-34],[21,-21]);wait(10);route([12.9,-21],[13,-24.83],[8.65,-24.8]);wait(12);use('vanne');
 route([13,-25],[19.4,-25],[20,-37],[16,-46],[16,-51],[24,-52],[27,-61]);
 const cave=[[25.5,-69.8],[27,-73.5],[30.5,-80],[35.5,-85],[43.5,-88],[51.5,-90],[55.5,-91]];
 route(...cave,[59.17,-91.91]);wait(4);use('turbine');
 // Parcours latéral, avec énergie de la sphère simulée une fois au socle.
 if(hero==='ghju'){
  route([59,-88.92],[63,-88.92],[78.91,-88.92]);
  assert.ok(m.breachVeille('kick'));
  route([82,-88.92],[82,-91.78],[87.79,-91.78]);powered=true;
  route([88,-89],[87.49,-86.1]);use('doc-lettre-veille');
  route([82,-86.1],[82,-88.92],[60,-88.92]);
 }
 route(...cave.reverse(),[27,-61],[32,-50],[30,-18],[43,-18],[50,-18.5]);use('doc-journal');
 route([65,-17],[66,-6.8],[75,-6.65],[75,-9.6],[76.88,-9.19]);use('doc-dossier');assert.equal(door.slide,1);
 route([75,-6.6],[60,-6.6],[57,6],[57,23],[58,30.15]);use('liaison');
 wait(10);route([50,28],[48,18],[58,17]);wait(6);assert.ok(adapted);assert.equal(m.stageId,'sortie');
 route([70,20],[71,33],[74,39],[81,45],[93,54]);assert.ok(m.completed);
 assert.deepEqual(stages,L.STAGES.map((_,i)=>i));
 assert.deepEqual(rooms,new Set(L.AREAS.map(a=>a.id)));
 assert.ok(shotSensors.has('moulin')&&m.entrySensor);
 assert.ok(m.reads.includes('journal')&&m.reads.includes('dossier'));
 assert.ok(door.slide===0&&g.kills>0);
});

test('Le fourgon reprend les dimensions et l’orientation du modèle Blender',async()=>{
 const {lisiereTruckParts}=await import('../dist/m07-lisiere-truck-meshes.js');
 const {lisiereTruckPose:pose}=await import('../dist/m07-lisiere-truck.js');
 const truck=L.buildCollisions().find(b=>b.kind==='truck');
 assert.equal(truck.collisionYaw,pose.yaw);
 const vertices=Object.values(lisiereTruckParts).flatMap(parts=>parts.flatMap(([p])=>p));
 for(const [index,extent] of [[0,truck.hx],[1,truck.height],[2,truck.hz]]){
  assert.ok(Math.abs(Math.max(...vertices.map(p=>Math.abs(p[index])))-extent)<.04);
 }
});

test('Les troncs ont un pied dessiné, une section circulaire et ne recouvrent aucun départ de patrouille',async()=>{
 const {shotIntersection}=await import('../dist/world-collision.js');
 const data=JSON.parse(gunzipSync(readFileSync(new URL('../dist/assets/m07/sources/sources.json.gz',import.meta.url))));
 const starts=[...Object.values(L.ENCOUNTERS).flatMap(e=>e.units),...L.INTERACTIONS,...L.SUPPLIES,...L.STAGES.map(s=>s.checkpoint)];
 for(const [i,t] of L.sourcesWoodland().entries()){
  const {x,z,y,hx}=t;
  assert.ok(starts.every(p=>Math.hypot(p.x-x,p.z-z)>hx+.54),[x,z]);
  const [v]=data['bois'+String(Math.floor(i/5)).padStart(2,'0')].bois;
  let width=0;
  for(let j=0;j<v.length;j+=4){
   if(Math.abs(v[j+1]/1000-y-1.33)>.051)continue;
   const d=Math.hypot(v[j]/1000-x,v[j+2]/1000-z);
   if(d<1.17*hx)width=Math.max(d,width);
  }
  assert.ok(width>hx*.86&&width<hx*1.17,[x,z,width,hx]);
  const ray=k=>shotIntersection({x:x-1,z:z+k*hx,y:y+1.33},{x:x+1,z:z+k*hx,y:y+1.33},t);
  assert.notEqual(ray(0),null);assert.equal(ray(1.05),null);
 }
});
