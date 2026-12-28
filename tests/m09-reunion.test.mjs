import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m09-layout.js';
import {ArenaGame,segmentBox} from '../dist/game-logic.js';
import {createM09Mission} from '../dist/m09-mission.js';
import {createReunionSet} from '../dist/m09-reunion-set.js';
import {GARDEN_REUNION as G,REUNION_IMPACT,REUNION_DURATION,SPHERE_EXCHANGE_DURATION,SPHERE_ECHO_AT,SPHERE_DIALOGUE,REUNION_RETURN,reunionAt,reunionCamera} from '../dist/m09-reunion-rules.js';

const key=id=>'pink-wars-m09-checkpoint-v1-'+id;
function fixture(id,{store,ready=()=>true}={}){
 const values=new Map();
 store??={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),id), events=[];
 const m=createM09Mission({game:g,characterId:id,storage:store,hooks:{reunion:x=>events.push(x),canReunite:ready}});
 m.start({resume:true});
 return {g,m,store,events};
}
const put=(g,p)=>Object.assign(g.player,{x:p.x,z:p.z,elevation:g.surfaceHeight(p.x,p.z),grounded:true,verticalSpeed:0});
function completeObjective(g,m,target){
 const stage=m.stage;
 put(g,target);m.update(.01); // entering the area starts its encounter
 g.enemies=[];m.update(.01); // automatic goals can advance on clearing
 if(m.stage===stage&&!m.hold)assert.equal(m.interact()?.id,target.id);
 if(m.hold){g.time+=m.hold.remaining+.01;m.update(.01);}
 assert.equal(m.stage,stage+1);
}
function approach(g,m){
 for(const target of L.INTERACTIONS.slice(0,4))completeObjective(g,m,target);
 put(g,L.INTERACTIONS[4]);
}
test('real east bay stops a body/ray until the impact; neighboring bays remain intact',()=>{
 for(const z of [G.impact.z,-17.5]){
  const a={x:7,y:35.5,z},b={x:9.3,y:35.5,z};
  const collisions=options=>L.buildCollisions(options).filter(o=>o.id?.startsWith('m09-verriere-vitre-'));
  assert.ok(collisions({}).some(o=>segmentBox(a,b,o)!=null));
  assert.equal(collisions({reunionBroken:true}).some(o=>segmentBox(a,b,o)!=null),z!==G.impact.z);
 }
});
test('authored conservatory stays in small batches in both profiles and the open pane swaps only at impact',()=>{
 for(const low of [true,false]){
  const world=new T.Group(),set=createReunionSet(T,world,{low}),stats=set.stats();
  assert.equal(stats.panes,96);assert.ok(stats.batches<=19);assert.ok(stats.triangles<(low?12500:14000));
  assert.equal(stats.broken,false);assert.equal(stats.shards,false);
  set.update({broken:true,age:.14});assert.equal(set.stats().shards,true);assert.equal(set.stats().broken,true);
  set.update({broken:true});assert.equal(set.stats().shards,false);
  set.dispose();assert.equal(world.children.length,0);
 }
});
test('cinematic cues and camera have deterministic time stamps, reduced-motion shots hold still',()=>{
 assert.equal(reunionAt(REUNION_IMPACT-.01).glass,false);assert.equal(reunionAt(REUNION_IMPACT+.01).glass,true);
 assert.equal(reunionAt(22.39).glass,true);assert.equal(reunionAt(22.4).active,false);
 assert.equal(reunionAt(14).line.who,'GHJU');assert.deepEqual(reunionCamera(2,true),reunionCamera(17,true));
 assert.notDeepEqual(reunionCamera(2),reunionCamera(17));
 assert.match(reunionAt(10).line.text,/gardes de moins/i); // latest approved operational jonction, not a reunion after seven years
 assert.match(reunionAt(14).line.text,/sort les gens/);
 assert.deepEqual(SPHERE_DIALOGUE.map(l=>l.who),['CAR-14','GAB-1','CAR-14','GAB-1']);
 for(const {text,who,until} of SPHERE_DIALOGUE.slice(0,2)){assert.ok(text.includes(who));assert.ok(until<SPHERE_ECHO_AT);}
 assert.ok(SPHERE_DIALOGUE[2].at>SPHERE_ECHO_AT&&SPHERE_DIALOGUE.at(-1).until<SPHERE_EXCHANGE_DURATION);
 assert.deepEqual(SPHERE_DIALOGUE.slice(2).map(l=>l.text),['Tu m’as encore retrouvée.','Comme toujours.']);
 assert.doesNotMatch(SPHERE_DIALOGUE.map(l=>l.text).join(' '),/Gabrielle|Carla/i);
});
for(const id of ['ghju','lylu']){
 test(id+' sees the impact, fights the real Brute, hears the exchange and exits with nine ordered objectives',()=>{
  let ready=false;
  const {g,m,events,store}=fixture(id,{ready:()=>ready});approach(g,m);
  assert.equal(m.interact(),null);ready=true;
  g.campaignArrivalPolicy=true;g.time=1;
  const ammo=g.ammo[g.weaponIndex],equipment=g.weaponIndex;
  assert.equal(m.interact()?.id,'meeting');assert.equal(m.reunion.phase,'film');assert.equal(g.enemies.length,0);
  m.update(REUNION_IMPACT-.04);assert.equal(m.reunionBroken,false);
  m.update(.06);assert.equal(m.reunionBroken,true);assert.equal(g.enemies.length,0);
  m.update(REUNION_DURATION);assert.equal(m.reunion.phase,'combat');
  assert.equal(g.enemies.filter(e=>e.m09Group==='meeting'&&e.form==='brute'&&e.hp>0&&!e.arrivalPending).length,1);assert.equal(g.player.x,REUNION_RETURN.x);assert.equal(g.player.elevation,34);
  assert.equal(g.ammo[g.weaponIndex],ammo);assert.equal(g.weaponIndex,equipment);assert.equal(m.available('core'),false);
  assert.equal(JSON.parse(store.getItem(key(id))).breached,true);
  const resumed=fixture(id,{store});assert.equal(resumed.m.reunion.phase,'combat');
  assert.equal(resumed.m.reunionBroken,true);assert.equal(resumed.m.groups().meeting.deployed,1);
  m.update(.1);assert.equal(m.reunion.phase,'combat');
  g.enemies=[];m.update(.01);assert.equal(m.reunion.phase,'sphere');assert.equal(m.stageId,'meeting');
  m.update(SPHERE_EXCHANGE_DURATION);assert.equal(m.stageId,'core');
  assert.deepEqual(events,['film','impact','combat','sphere','end']);
  for(const p of L.INTERACTIONS.slice(5))completeObjective(g,m,p);
  assert.equal(m.completed,true);assert.equal(m.done.length,9);
 });
}
test('older v1 saves after the meeting honor progression and reflect the broken bay',()=>{
 const {store}=fixture('ghju');
 store.setItem(key('ghju'),JSON.stringify({version:1,stage:5,done:L.INTERACTIONS.slice(0,5).map(x=>x.id)}));
 const {m}=fixture('ghju',{store});
 assert.equal(m.stageId,'core');assert.equal(m.reunion,null);assert.equal(m.reunionBroken,true);
});
