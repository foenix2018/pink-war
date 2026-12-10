import test from 'node:test';
import assert from 'node:assert/strict';
import {MAX_AUTHORED_WAVE,groupDefenceWaves,mergeCampaignSquads,fieldAttackSize,packCombatReserves} from '../dist/campaign-wave-rhythm.js';
import {ArenaGame} from '../dist/game-logic.js';

test('authored front aggregation retains order, all combatants, and protected boss timings',()=>{
 const units=n=>Array.from({length:n},()=>({form:'stalker'}));
 const examples={a:{wave:5,units:units(4)},b:{wave:5,units:units(4)},c:{wave:5,units:units(1)},boss:{wave:5,units:[{boss:true}]}};
 const rows=[[4,'a'],[24,'b'],[40,'c'],[56,'boss']];
 assert.deepEqual(groupDefenceWaves(rows,examples),[[4,'a'],[40,'b'],[40,'c'],[56,'boss']]);
 assert.equal(rows[1][0],24);
 assert.deepEqual(groupDefenceWaves([[4,'boss'],[5,'c']],examples),[[4,'boss'],[5,'c']]);
 assert.equal(fieldAttackSize(11),6);assert.equal(fieldAttackSize(5),5);
 const partial={a:units(4),b:units(3),c:units(2)};
 assert.equal(mergeCampaignSquads(partial,[['a','b','c']]).a.length,4,'active wave cap');
 const boss=packCombatReserves(partial,{a:[{boss:true}]},['a']);
 assert.equal(boss.reinforcements.a.length,1);assert.equal(boss.encounters.a.length,4);
});
for(const [chapter,id] of [[2,'m02-extension-layout'],[3,'m03-layout'],[4,'m04bis-layout'],[5,'ligne9-layout'],[6,'m06-layout'],[7,'m07-layout'],[8,'m08-layout']]){
 test('chapter '+chapter+' groups timed defenses without changing their named squads',async()=>{
  const L=await import('../dist/'+id+'.js');
  const schedules=L.HOLD_WAVES??(await import('../dist/ligne9-mission.js')).HOLD_WAVES;
  let reduced=0;
  for(const a of Object.values(schedules)){
   const b=groupDefenceWaves(a,L.ENCOUNTERS);
   assert.deepEqual(b.map(a=>a[1]),a.map(a=>a[1]));
   const counts=new Map();
   for(const [t,k] of b)counts.set(t,(counts.get(t)||0)+L.ENCOUNTERS[k].units.length);
   for(const count of counts.values())assert.ok(count<=MAX_AUTHORED_WAVE);
   for(const v of b)assert.ok(v[0]>=a[0][0]&&v[0]<=a.at(-1)[0]);
   reduced+=a.length-counts.size;
  }
  assert.ok(reduced>0);
 });
}
for(const [n,id,quiet] of [
 [9,'research','access'],[10,'esplanade','access'],[11,'relais-b','relais-a'],
 [12,'gen-a','gen-b'],[13,'security','security-data'],[14,'lock-a','lock-b'],
 [15,'archives','archive-copy'],[16,'security','seal'],[17,'arena','wave-b'],
 [18,'arena','wave-b'],[20,'arena','wave-b']
]){
 test('chapter '+n+' has one larger authored front and a quieter consecutive beat',async()=>{
  const L=await import('../dist/m'+String(n).padStart(2,'0')+'-layout.js');
  const list=L.ENCOUNTERS[id],it=L.INTERACTIONS.find(s=>s.id===id);
  assert.ok(list.length>=4&&list.length<=MAX_AUTHORED_WAVE);
  assert.equal(L.ENCOUNTERS[quiet].length,0);
  assert.ok(L.INTERACTIONS.some(s=>s.id===quiet),'same checkpoint id');
  const tr=L.createTraversal();
  for(const u of list){
   const y=tr.height(u.x,u.z,0,(u.y??it.y)+.4);
   assert.ok(Math.abs(y-(u.y??it.y))<1.6,id+': '+JSON.stringify(u));
  }
  if(n===12){
   assert.equal(L.ENCOUNTERS.breche.length,6);assert.equal(L.ENCOUNTERS.assaut.length,7);
   assert.equal(L.ENCOUNTERS['gen-c'].length,0);
   assert.equal(L.ENCOUNTERS.resonance.length,0);
  }
  if(n===20){assert.equal(L.ENCOUNTERS['s8-0'].length,0);assert.equal(L.ENCOUNTERS.extract.length,0);assert.ok(L.REINFORCEMENTS.truth.length);}
 });
}
test('on resuming N12, one assault starts in its actual zone and never drips additional enemies',async()=>{
 const L=await import('../dist/m12-layout.js'),{createM12Mission}=await import('../dist/m12-mission.js');
 const it=L.INTERACTIONS.find(s=>s.id==='assaut'),stage=L.INTERACTIONS.indexOf(it),saved={version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(a=>a.id)};
 const storage={getItem:()=>JSON.stringify(saved),setItem(){},removeItem(){}};
 const game=new ArenaGame([],()=>.5,L.createTraversal(),'ghju');const m=createM12Mission({game,storage});m.start({resume:true});
 assert.equal(m.alive('assaut'),0);
 Object.assign(game.player,{x:it.x,z:it.z,elevation:it.y});m.update();
 assert.equal(m.alive('assaut'),7);
 game.time+=9;m.update();assert.equal(m.alive('assaut'),7);
 game.enemies=[];m.update();m.update();m.update();
 assert.equal(m.stageId,'relais');assert.equal(game.enemies.length,0);
});
