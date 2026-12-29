import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m06-layout.js';
import {createM06Mission} from '../dist/m06-mission.js';
import {shotIntersection} from '../dist/world-collision.js';
import {foundryGeometry} from '../dist/m06-braise.js';
import {posts,installWatch} from '../dist/m06-sentinelles.js';
import * as T from '../dist/vendor/three.webgpu.min.js';

test('Blender • toutes les salles, indices et pivots des défenses',()=>{
 const data=JSON.parse(gunzipSync(readFileSync(new URL('../dist/assets/m06/braise/travees.json.gz',import.meta.url))));
 for(const id of [...L.AREAS.map(r=>r.id),'pont','camera','turret']){
  for(const key of ['fonte','feu']){
   const [v,ix]=data[id][key];
   assert.ok(v.length%4===0&&ix.length%3===0&&ix.length>0&&ix.every(i=>i>=0&&i<v.length/4),id);
  }
 }
});

function defenses(root){
 const models={};
 const data=JSON.parse(gunzipSync(readFileSync(new URL('../dist/assets/m06/braise/travees.json.gz',import.meta.url))));
 for(const id of ['turret','camera']){
  const model=models[id]=new T.Group();
  for(const [name,[v,ix]] of Object.entries(data[id])){
   const geometry=foundryGeometry(T,v,ix);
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

for(const hero of ['ghju','lylu'])test('Parcours continu de Vesper-Nord à l’évacuation • '+hero,()=>{
 const baseCollisions=L.buildCollisions();
 const g=new ArenaGame(baseCollisions,()=>.5,L.createTraversal(),hero);
 const stages=[],rooms=new Set();
 let adapted=false;
 const m=createM06Mission({game:g,characterId:hero,baseCollisions,hooks:{stage:i=>stages.push(i),adapt:()=>{adapted=true;}}});
 g.configureWeaponAccess({mode:'campaign',level:6});
 g.campaignArrivalPolicy=true;
 m.start();
 const scene=new T.Group(),watch=defenses(scene),notice=()=>{};
 watch.bind(g,scene,notice);
 const shotSensors=new Set();
 // Bot de validation de la progression. Impacts simulés à vue, pas de test de visée ou de DPS.
 const tick=(input={},dt=.05)=>{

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
   const at={x:e.x,y:e.elevation+e.aimHeight,z:e.z};
   if(g.blockedByShot({x:p.x,y:p.elevation+1.55,z:p.z},at))continue;
   if(e.n08&&(!adapted||e.damageScale<1))continue;
   g.damageEnemy(e,e.n08?125:180,at,'torso',1);
  }
 };
 const wait=t=>{for(let i=0;i<Math.round(t/.05);i++)tick();};
 const walk=(x,z)=>{
  const p=g.player;
  for(let k=0;k<650;k++){
   const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
   if(d<.31)return;
   tick({x:0,z:-1,sprint:d>1,yaw:Math.atan2(-dx,-dz),moveYaw:Math.atan2(-dx,-dz)});
   rooms.add(L.areaAt(p.x,p.z));
  }
  assert.fail('bloqué vers '+[x,z]+' à '+[p.x,p.z,p.elevation]+' étape '+m.stage+' '+[g.state,g.time,p.hp,p.stamina]);
 };
 const use=id=>{
  assert.equal(m.interact()?.id,id,id+' à '+JSON.stringify([m.stageId,g.player.x,g.player.z,g.player.elevation,g.enemies.map(e=>[e.x,e.z,e.elevation,e.awareness])]));
  if(L.HOLDS[id])wait(L.HOLDS[id]+.15);
 };
 const route=(...points)=>{for(const pt of points)walk(...pt);};
 route([0,88],[-12,90],[-23,90],[-27,84],[-35,84],[-47,80],[-50,70],[-51,57],[-56,58]);use('cle');
 route([-51,57],[-51,74],[-43,79],[-34,84],[-24,84],[-21,78],[-11,78],[-11,70],[-3,69],[4.5,68.6]);use('commande');
 route([0,69],[0,62],[0,53],[6,42],[19,41],[27,28],[16,21],[4,21],[-5,30],[-15,33],[-6,41],[-6,52],[-6,48],[-12,48],[-22,48]);use('varenne');
 route([-12,48],[-6,48],[-6,40],[2,34],[15,34],[16,29],[30,29],[39,30],[44,30],[44,23],[52,22],[54,9],[54,22],[44,23],[43,54],[47,59]);use('disj-1');
 route([47,63],[53,63],[55,56],[67,54],[80,55],[90,52],[93,46]);use('disj-2');
 route([88,46],[86,27],[86,-5],[83,-10],[56,-10],[48,-10],[48,-14]);use('disj-3');
 route([48,-10],[82,-10],[86,-8],[86,7],[91,7],[91,-15],[84,-15]);use('doc-requisition');
 route([61,-15]);use('kim');
 route([91,-15],[91,5],[86,5],[86,-10],[48,-10],[43,-6],[43,10],[52,10],[54,25],[44,25],[44,30],[36,30],[32,26],[14,26],[7,20],[7,8],[10,4],[10,-7],[12,-12],[10,-16],[10,-26],[0,-31],[0,-33]);
 for(let i=0;i<400&&!adapted;i++)tick();
 assert.ok(adapted);
 route([-8,-33],[-10,-41],[4,-50],[0,-55],[0,-61]);use('noyau');
 route([-10,-61],[-33,-63],[-53,-66],[-64,-68],[-67,-65],[-74,-64]);
 use('nox');route([-79,-65]);wait(L.HOLDS.evac+.2);
 assert.ok(m.completed);assert.deepEqual([...new Set(stages)],L.STAGES.map((_,i)=>i));
 assert.deepEqual(m.opened,['portail','coeur','quai']);
 assert.ok(g.kills>0&&g.player.hp>0);
 assert.ok(shotSensors.size>0);
 assert.deepEqual(L.AREAS.filter(r=>!rooms.has(r.id)),[]);
});

test('Le fourgon protège les techniciens mais laisse passer les tirs entre les essieux',()=>{
 const truck=L.buildCollisions().find(o=>o.kind==='evac');
 const through=(x,y)=>shotIntersection({x,y,z:-68},{x,y,z:-62},truck);
 assert.equal(through(-85.25,.25),null);
 for(const x of [-88.07,-84,-82.48])assert.notEqual(through(x,.25),null);
 assert.notEqual(through(-85.25,2.1),null);
 assert.equal(through(-89,2.65),null);
});

test('Le socle rond, les bras en hauteur et le repli sans obstacles invisibles',()=>{
 const world=L.buildCollisions();
 const core=world.find(o=>o.kind==='core');
 const across=(x,y)=>shotIntersection({x,y,z:-80},{x,y,z:-60},core);
 assert.notEqual(across(4.6,.6),null);
 assert.equal(across(4.6,4),null);
 assert.notEqual(across(2,4),null);
 const gantry=world.filter(o=>o.kind==='foundry-support');
 const cross=y=>gantry.some(o=>shotIntersection({x:63,y,z:26},{x:63,y,z:30},o)!==null);
 assert.equal(cross(1.6),false);
 assert.equal(cross(8),true);
 assert.deepEqual(L.buildCollisions({ember:false}),world.filter(o=>!o.ember));
});

test('Les deux récits distinguent N-08, les SY-05 et le signal de NOX-1',async()=>{
 const {linesFor,logFor}=await import('../dist/m06-story.js');
 for(const id of ['ghju','lylu']){
  assert.ok(linesFor('n08',id).some(l=>l.speaker.name.includes('N-08')));
  const radio=linesFor('nox',id).find(l=>l.who==='nox');
  assert.match(radio.speaker.name,/NOX-1/);
  assert.match(radio.text,/sept ans.*cible.*N-08.*esquiv.*ORDRE/i);
  const archive=logFor('journal-n08',id);
  assert.match(archive.title,/N-08/);
  assert.match(archive.lines.join(' '),/transmis à toutes les unités SY-05/);
 }
});

test('Le capteur le plus proche reçoit le tir, y compris la Vigie-12 existante',()=>{
 const scene=new T.Scene(),net=defenses(scene);
 const game=new ArenaGame([],()=>.5);
 let t=.1,oldHits=0;
 game.campaignPropTarget=()=>({id:'foundry-vigie',t});
 game.onCampaignPropImpact=()=>oldHits++;
 net.bind(game,scene,()=>{});
 const a={x:-8.75,y:3.47,z:75},b={x:-8.75,y:3.47,z:66};
 const shoot=()=>{
  const hit=game.campaignPropTarget(a,b,1,{});
  game.onCampaignPropImpact(hit,{bullet:{damage:1000,weapon:'carbine'},at:b});
 };
 shoot();
 assert.equal(oldHits,1);
 assert.equal(net.snapshot()[0].hp[0],55);
 t=.96;
 shoot();
 assert.equal(oldHits,1);
 assert.ok(net.snapshot()[0].hp[0]<=0);
});
