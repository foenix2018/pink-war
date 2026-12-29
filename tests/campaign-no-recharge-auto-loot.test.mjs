import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {autoCollectGuardParts,createGuardParts} from '../dist/m08-guard-neutralization.js';
// N5-specific sources are excluded from this release by the owner; global runtime policy is still tested.
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');

test('campaign supply producers all go through retired-pickup policy and no emergency heal',()=>{
 const js=readdirSync(new URL('../dist/',import.meta.url)).filter(n=>n.endsWith('.js'));
 for(const n of js.filter(n=>!['game-logic.js','ligne9-mission.js'].includes(n)))assert.doesNotMatch(source(n),/game\.pickups\.push\(/,n);
 assert.doesNotMatch(source('m01-creuset-play.js'),/Prendre une réserve d’urgence|seq\.supply\(/);
 assert.doesNotMatch(source('controller-journal.js'),/Soins de réserve/);
 assert.match(source('m02bis-play.js'),/Insérer la cellule dans le banc/,'objective battery survives');
 const g=new ArenaGame([],()=>.5);
 for(const kind of ['heal','cell'])assert.equal(g.addPickup({kind}),false);
 assert.equal(g.pickups.length,0);
});
test('human neutralization secures electronics automatically once, independently of camera',()=>{
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 const ids=['m03-test-human','m12-test-human'],a=createGuardParts('ghju',storage,ids),b=createGuardParts('ghju',storage,ids);
 const actors=ids.map(id=>({fall:null,p:{id},rig:{visible:false},loot:false,module:{visible:true}}));
 assert.equal(autoCollectGuardParts(actors,a),0);
 actors[0].fall={start:1};assert.equal(autoCollectGuardParts(actors,a),1);
 assert.equal(actors[0].module.visible,false);assert.equal(actors[0].loot,true);assert.equal(actors[1].module.visible,true);
 actors[1].fall={start:2};assert.equal(autoCollectGuardParts(actors,b),1);
 assert.equal(a.total(),2);assert.equal(autoCollectGuardParts(actors,a),0);
 // A replay/reset or second cached layer cannot pay the same item again.
 actors[0].loot=false;actors[0].module.visible=true;
 assert.equal(autoCollectGuardParts(actors,b),0);assert.equal(actors[0].module.visible,false);
 assert.equal(createGuardParts('ghju',storage,ids).total(),2);
 assert.equal(createGuardParts('lylu',storage,ids).total(),0);
});
test('no manual human pickup control or interaction interception survives in campaign entry points',()=>{
 for(const n of ['campaign-human-guards.js','campaign-human-guards-nano.js']){
  const s=source(n);assert.doesNotMatch(s,/ensureLootControl|document\.createElement\('button'\)/);assert.match(s,/layer\.collectNeutralized\(parts\)/);
 }
 const entries=readdirSync(new URL('../dist/',import.meta.url)).filter(n=>/^niveau\d+\.js$/.test(n)).concat(['m01bis-play.js','m02bis-play.js','ile-play.js']);
 for(const n of entries)assert.doesNotMatch(source(n),/\.collectNearby(?:\?\.)?\(\)|nearbyElectronics\(|nearbyGuardPart\(|mission\.collectAirLoot\(|Récupérer la pièce électronique/i,n);
 for(const n of ['niveau8.js','m02bis-play.js'])assert.match(source(n),/collectNeutralized/);
});

test('all mission constructors start and restart with zero recharge objects',async()=>{
 const names=['m03','m04','m04bis','m06','m07','m08','m09','m10','m11','m12','m13','m14','m15','m16','m17','m18','m19','m20'];
 for(const n of names){
  const layout=await import('../dist/'+n+'-layout.js');
  const mod=await import('../dist/'+n+'-mission.js');
  const init=Object.entries(mod).find(([key,value])=>/^create.*Mission$/.test(key)&&typeof value==='function')?.[1];
  assert.ok(init,n);
  const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  const g=new ArenaGame(layout.buildCollisions?.()??[],()=>.5,layout.createTraversal?.(),'ghju');
  const m=init({game:g,characterId:'ghju',storage,campaign:true});
  m.start({resume:false});
  assert.equal(g.pickups.length,0,n+' start');
  m.start({resume:false});
  assert.equal(g.pickups.length,0,n+' restart');
 }
});
