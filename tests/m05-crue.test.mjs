import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/ligne9-layout.js';
import {createLigne9Mission,HOLDS} from '../dist/ligne9-mission.js';
import {VALVE_SECONDS,TROLLEY} from '../dist/m05-pweis.js';
import {tideGeometry} from '../dist/m05-tide.js';
import {posts,installWatch} from '../dist/m05-watch.js';
import * as T from '../dist/vendor/three.webgpu.min.js';

test('Blender • toutes les salles, indices et pivots des défenses',()=>{
 const data=JSON.parse(gunzipSync(readFileSync(new URL('../dist/assets/m05/crue/travees.json.gz',import.meta.url))));
 for(const id of [...L.ROOMS.map(r=>r.id),'camera','turret']){
  for(const key of ['fonte','feu']){
   const [v,ix]=data[id][key];
   assert.ok(v.length%4===0&&ix.length%3===0&&ix.length>0&&ix.every(i=>i>=0&&i<v.length/4),id);
  }
 }
});

function defenses(root){
 const models={};
 const data=JSON.parse(gunzipSync(readFileSync(new URL('../dist/assets/m05/crue/travees.json.gz',import.meta.url))));
 for(const id of ['turret','camera']){
  const model=models[id]=new T.Group();
  for(const [name,[v,ix]] of Object.entries(data[id])){
   const geometry=tideGeometry(T,v,ix);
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
  Object.assign(game.player,{x:s.x+5*s.dx,z:s.z+5*s.dz,elevation:0});
  const update=(time,done=[])=>{game.time=time;watch.update(game,{done},notice);};
  update(1);assert.ok(watch.snapshot()[i].locked,s.room);
  game.player.x+=s.dz;game.player.z-=s.dx;
  update(2.5);assert.equal(damage,0);
  update(6);update(7.5);assert.equal(damage,7);
  update(11,[s.end]);assert.equal(watch.snapshot()[i].locked,false);
  const a={...game.player,y:1.55},b={x:s.x-s.dz*.75,y:3.47,z:s.z+s.dx*.75};
  const hit=game.campaignPropTarget(a,b,1,{});
  assert.equal(hit?.device.type,'camera');
  game.onCampaignPropImpact(hit,{bullet:{damage:1000,weapon:'carbine'},at:b});
  update(12);assert.equal(watch.snapshot()[i].locked,false);
 }
});

test('Parcours continu, sans téléportation • arrivée, trois annexes, P9, chariot, CERBÈRE, retour au monte-charge',()=>{
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'lylu');
 const stages=[],rooms=new Set();
 const m=createLigne9Mission({game:g,characterId:'lylu',hooks:{hasTrolley:()=>true,stage:i=>stages.push(i)}});
 g.campaignArrivalPolicy=true;
 m.start();
 const scene=new T.Group(),watch=defenses(scene),notice=()=>{};
 watch.bind(g,scene,notice);
 const shotSensors=new Set();
 // Bot de validation de la progression. Impacts simulés à vue, pas de test de visée ou de DPS.
 const tick=(input={},dt=.05)=>{
  g.nextWave=Infinity;g.toSpawn=0;
  g.step(dt,input);m.update();watch.update(g,m,notice);g.drainEvents();
  const p=g.player;
  assert.equal(g.state,'playing','mort / étape '+m.stage+' à '+[p.x,p.z,g.time,g.kills]);
  for(const [i,n] of watch.snapshot().entries()){
   if(!n.locked)continue;
   const s=posts[i],at={x:s.x-.75*s.dz,y:3.47,z:s.z+.75*s.dx};
   const hit=g.campaignPropTarget({x:p.x,y:p.elevation+1.55,z:p.z},at,1,{});
   if(!hit)continue;
   g.onCampaignPropImpact(hit,{bullet:{damage:60,weapon:'carbine'},at});
   shotSensors.add(s.room);
  }
  for(const e of [...g.enemies]){
   if(e.arrivalPending||Math.hypot(e.x-p.x,e.z-p.z)>32)continue;
   const at={x:e.x,y:e.elevation+(e.cerbere ? .55 : e.aimHeight),z:e.z};
   if(g.blockedByShot({x:p.x,y:p.elevation+1.55,z:p.z},at))continue;
   let zone='torso';
   if(e.cerbere){
    if(m.boss.phase===1)zone=e.cerbereLeg[0]<1800?'limb-left':'limb-right';
    else if(e.cerbereOpenUntil>g.time)zone=m.boss.phase===2?'belly':'core';
    else continue;
   }
   g.damageEnemy(e,180,at,zone,1);
  }
 };
 const wait=t=>{for(let i=0;i<Math.round(t/.05);i++)tick();};
 const walk=(x,z)=>{
  const p=g.player;
  for(let k=0;k<650;k++){
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<.31)return;
   tick({x:0,z:-1,sprint:d>1,yaw:Math.atan2(-dx,-dz),moveYaw:Math.atan2(-dx,-dz)});
   rooms.add(L.roomAt(p.x,p.z));
  }
  assert.fail('bloqué vers '+[x,z]+' à '+[p.x,p.z,p.elevation]+' étape '+m.stage+' '+[g.state,g.time,p.hp,p.stamina]);
 };
 const use=id=>{assert.equal(m.interact()?.id,id,id);};
 const route=(...points)=>{for(const pt of points)walk(...pt);};
 route([0,-70],[0,-64.35],[11,-64.35],[14,-62],[19,-62],[23.3,-60]);use('tableau');
 route([18,-62],[13,-62],[12,-58],[12,-54],[8,-50],[0,-50],[0,-36],[8,-36],[0,-36],[0,-20],[43,-20],[43,-44]);wait(10);use('relais-ouest');
 route([43,-34],[49,-34],[49,-10],[72,-10],[74,-7],[77,-7],[77,-11],[85,-11],[89,-3]);use('relais-est');
 route([84,-2],[84,14],[92,14],[84,14],[84,30],[92,33]);use('pompe-a');wait(HOLDS.pompeA+.1);
 route([86,36],[-18,36],[-18,40],[-18,36],[-64,36],[-63,24]);use('vanne-1');wait(VALVE_SECONDS+.1);
 route([-65,30],[-91,30]);use('vanne-2');wait(VALVE_SECONDS+.1);
 route([-65,30],[-63,48]);use('vanne-3');wait(VALVE_SECONDS+.1);
 route([-63,33],[-72,33.8]);use('pupitre-p9');wait(HOLDS.pompes+.1);
 route([-79,33],[-79,49],[-76,50],[-76,66],[-77,71],[-87,71]);use('ecluse');wait(HOLDS.ecluse+.1);
 route([-74,74.5],[-55.65,74.5]);use('wagon-p9');wait(TROLLEY.duration/2);
 const wagon=g.obstacles.find(o=>o.id==='pweis-wagon');
 assert.equal(wagon.hx,TROLLEY.hx);assert.ok(Math.abs(wagon.x-(TROLLEY.from+TROLLEY.to)/2)<.01);
 wait(TROLLEY.duration/2+.1);
 route([-38,74.5],[-36,93]);use('preuve-1');
 route([-30,93],[-30,63],[14,63]);use('preuve-2');
 route([10,65],[10,88],[24,88],[26,78],[54,78]);
 const boss=g.enemies.find(e=>e.cerbere);assert.ok(boss);
 for(let i=0;i<900&&!m.done.includes('cerbere-omega');i++)tick();
 assert.ok(m.done.includes('cerbere-omega'),JSON.stringify([m.boss,boss.x,boss.z,g.time]));
 route([26,78],[22,92]);use('relais-orme');route([26,86],[47,86]);
 assert.equal(m.completed,true);assert.deepEqual([...new Set(stages)],L.STAGES.map((_,i)=>i));
 assert.deepEqual(shotSensors,new Set(posts.map(s=>s.room)));
 assert.ok(g.kills>0&&g.player.hp>0);
 assert.deepEqual(L.ROOMS.filter(r=>!rooms.has(r.id)),[]);
});

test('Baies de la rame, ouvertures des couchettes et repli sans obstacles fantômes',async()=>{
 const {shotIntersection}=await import('../dist/world-collision.js');
 const world=L.buildCollisions(),train=world.find(o=>o.kind==='rame'),bed=world.find(o=>o.kind==='bunk');
 const through=(o,x,y)=>shotIntersection({x,y,z:o.z-3},{x,y,z:o.z+3},o);
 assert.equal(through(train,62,1.35),null);
 for(const x of [57.54,63,73.75])assert.notEqual(through(train,x,1.35),null);
 assert.notEqual(through(train,62,.45),null);
 assert.equal(through(bed,bed.x,.79),null);
 assert.notEqual(through(bed,bed.x,1.37),null);
 const stove=world.find(o=>o.kind==='stove');
 assert.notEqual(through(stove,stove.x+.24,.4),null);
 assert.equal(through(stove,stove.x+.24,1.3),null);
 assert.notEqual(through(stove,stove.x,1.3),null);
 assert.equal(L.buildCollisions({tide:false}).filter(o=>['rame','bunk','barrow','stove','flue'].includes(o.kind)).length,0);
});
