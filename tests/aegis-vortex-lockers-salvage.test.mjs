import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {parsePWM} from '../dist/blender-models.js';
import {liftableCompanionMeshes} from '../dist/aegis-dock-display.js';
import {createCompanionDockArt,replaceDockFoyer} from '../dist/aegis-companion-docks.js';
import {replaceLooseOutfitCrates,installOutfitLockers,OUTFIT_LOCKERS} from '../dist/aegis-outfit-lockers.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
const get=f=>readFileSync(new URL('../dist/assets/hideout/'+f,import.meta.url));
function bake(f){const b=gunzipSync(get(f+'.pwm.gz'));return parsePWM(T,b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength));}

test('the official baked spheres split out in full, without duplicating any scene triangles',()=>{
 const list=JSON.parse(get('showcase-materials.json')).catalogue.companions;
 const p=bake('showcase'),sums={};
 for(const {geometry:g} of p.primitives){
  const n=g.index.count,m=liftableCompanionMeshes(T,g,list);
  let split=0;
  for(const s of m){sums[s.id]=(sums[s.id]??0)+s.geometry.index.count/3;split+=s.geometry.index.count;
   assert.ok(s.geometry.attributes.position.count<=s.geometry.index.count);
   s.geometry.dispose();
  }
  assert.equal(g.index.count+split,n);g.dispose();
 }
 for(const s of list)assert.equal(sums[s.id],s.triangles,s.id);
});
test('vortex waves rise from the pad, and only the charging companion lifts and returns',()=>{
 const art=createCompanionDockArt(T,new Map(),{low:true}),p={x:0,z:8.9,elevation:0};
 for(const id of ['gaby','cara']){
  const v=art.root.getObjectByName('AEGIS / vortex '+id),w=v.children.find(g=>g.name.endsWith(id+' 1'));
  assert.ok(v.position.y<.4);
  const a=w.position.y;let lift;
  for(let i=1;i<=35;i++)lift=art.update((id==='gaby'?0:4)+i*.02,p,'charge-'+id);
  assert.notEqual(w.position.y,a);assert.ok(lift[id]>.12);
  assert.ok(lift[id==='gaby'?'cara':'gaby']<.015);
  for(let i=36;i<=195;i++)lift=art.update((id==='gaby'?0:4)+i*.02,p,null);
  assert.ok(lift[id]<.005);
 }
 art.dispose();
});
test('five loose cases are cleared and the rear service rack is reachable without narrowing the doors',()=>{
 const l=JSON.parse(get('layout.json')),p=bake('planque').primitives;
 replaceDockFoyer(p,l);const m=replaceLooseOutfitCrates(p,l);
 assert.equal(m.looseColliders,5);assert.equal(m.removed,11224);
 assert.deepEqual(replaceLooseOutfitCrates(p,l),{removed:0,looseColliders:0});
 assert.equal(l.colliders.filter(g=>g.kind==='tenue exposée').length,2);
 p.forEach(g=>g.geometry.dispose());
 extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installOutfitLockers(l);
 const nav=createHideoutNavigation(l),station=l.stations.find(s=>s.id===OUTFIT_LOCKERS.id);
 assert.ok(nav.free(station.x,station.z,0));assert.ok(nav.path(l.spawn,station)?.length);
 assert.ok(nav.path(station,l.stations.find(s=>s.id==='outfits'))?.length);
 assert.equal(l.colliders.filter(c=>c.kind==='AEGIS / réserve des accessoires').length,1);
});
function battle({deck=null}={}){
 const g=new ArenaGame([],()=>.5,{height:(x,z,t,max)=>deck!==null&&deck<=max?deck:0,surfaces:()=>[],routes:[],lifts:[]});
 g.configureWeaponAccess({mode:'campaign',level:3});g.nextWave=Infinity;g.toSpawn=0;g.nano.placed=true;
 Object.assign(g.player,{x:0,z:0,elevation:0});return g;
}
function killAirborne(g,elevation){
 const e={id:61,x:5,z:0,elevation,hp:1,maxHp:1,tier:3,form:'probe',aimHeight:.26};
 g.enemies.push(e);g.damageEnemy(e,100,{x:5,y:elevation+.26,z:0});return g.nano.drops[0];
}
test('real flying robot elimination drops salvage under gravity; the amount is secured before a visible landing',()=>{
 const g=battle(),d=killAirborne(g,2.4);assert.equal(d.y,2.4);assert.equal(d.landed,false);
 Object.assign(g.player,{x:5,elevation:0});
 for(let i=0;i<20;i++)g.step(.016,{});
 assert.ok(d.y>1.3&&d.y<2.1,d.y);assert.equal(g.nano.profile.balance,d.value);
 for(let i=0;i<45;i++)g.step(.016,{});
 assert.equal(d.y,0);assert.equal(d.landed,true);assert.equal(g.nano.drops.length,1);
 assert.equal(g.nano.profile.balance,d.value);
 for(let i=0;i<40;i++)g.step(.016,{});
 assert.equal(g.nano.drops.length,0);
 assert.equal(g.nano.profile.balance,d.value);
 for(let i=0;i<5;i++)g.step(.016,{});
 assert.equal(g.nano.profile.balance,d.value);
});
test('an elevated platform catches loot only when lower than the eliminated robot',()=>{
 const high=battle({deck:4});const d=killAirborne(high,6.8);
 for(let i=0;i<65;i++)high.step(.016,{});
 assert.equal(d.y,4);assert.equal(d.landed,true);
 const beneath=battle({deck:4});const b=killAirborne(beneath,2.4);
 for(let i=0;i<65;i++)beneath.step(.016,{});
 assert.equal(b.y,0);assert.equal(b.landed,true);
});
