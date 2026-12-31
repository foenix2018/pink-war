import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import * as T from '../dist/vendor/three.core.min.js';
import {createT01Bench,installT01,T01_STATION,t01Frame,loadT01} from '../dist/aegis-t01.js';
import {extendRefugeLayout,createRefugeTraversal} from '../dist/aegis-refuge-layout.js';
import {rdPoint,rdLabPoint} from '../dist/aegis-rd-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
const bytes=readFileSync(new URL('../dist/assets/aegis-rd/aegis-t01.glb.gz',import.meta.url));
const parse=async()=> (await new GLTFLoader().parseAsync(Uint8Array.from(gunzipSync(bytes)).buffer,'')).scene;
test('T-01 • export, axes, contact du pont et budget de la baie', async()=>{
 const b=await loadT01(T,parse);
 assert.ok(bytes.length<1600000);assert.ok(b.snapshot().batches<=56);
 assert.ok(b.snapshot().triangles<140000);
 for(const id of ['Assise_G','Assise_D','Poste_GAB1','Poste_CAR14','Sortie'])assert.ok(b.root.getObjectByName(id));
 b.root.updateMatrixWorld(true);
 const bounds=new T.Box3().setFromObject(b.root.getObjectByName("Vehicule"),true);
 assert.ok(Math.abs(bounds.min.y-.2144)<.002);
 const size=bounds.getSize(new T.Vector3());
 assert.ok(size.z>5.2&&size.z<5.4&&size.x>2.1&&size.x<2.3);
 const cibles=b.root.getObjectByName('Cibles');assert.equal(cibles.visible,false);assert.ok(new T.Box3().setFromObject(cibles,true).max.y<0,'cibles rentrées dans le sol');cibles.position.y=0;b.root.updateMatrixWorld(true);
 assert.ok(Math.abs(new T.Box3().setFromObject(b.platform,true).min.y)<.002);
 b.update({x:0,z:0},false,0);assert.equal(b.root.visible,false);
 b.update({x:5,z:51},false,0);assert.equal(b.root.visible,true);
});
test('T-01 • les quatre configurations, le retour au repos et les impacts sur les vraies cibles',async()=>{
 for(const gaby of [false,true])for(const cara of [false,true]){
  const root=await parse(),b=createT01Bench(root);
  if(!gaby)b.command('gaby');if(!cara)b.command('cara');
  assert.equal(root.getObjectByName('Gaby').visible,gaby);
  assert.equal(root.getObjectByName('Cara').visible,cara);
  b.update(10);assert.ok(b.command('test'));assert.ok(!b.command('test'));assert.ok(!b.command('gaby'));
  for(const [i,side] of [1,-1,0].entries()){
   b.update(11+i*1.8);
   assert.equal(root.getObjectByName('Bouclier').visible,gaby);
   const flash=root.getObjectByName('Impulsion');assert.ok(flash.visible);
   const impact=flash.localToWorld(new T.Vector3(162*.0067,0,0));
   assert.ok(Math.abs(impact.x-(936-429)*.0067)<.004);
   assert.ok(Math.abs(impact.z+(cara?side:0)*105*.0067)<.004);
  }
  assert.ok(b.update(16));assert.ok(!b.update(17));
  const result=b.snapshot();assert.equal(result.blocked,gaby?3:0);assert.equal(result.hits,cara?3:1);
  assert.equal(result.fire,false);assert.equal(result.yaw,0);assert.equal(result.shield,false);
  assert.ok(b.command('test'));assert.equal(b.snapshot().shots,0);
 }
});
test('T-01 • le banc ne dépend pas du nombre d’images rendues',()=>{
 const st={gaby:true,cara:true};for(const elapsed of [-1,0,.4,1,1.8,3.8,5.4,14]){
  const f=t01Frame(st,elapsed);
  assert.ok(Number.isFinite(f.yaw)&&Math.abs(f.yaw)<.37);
  assert.equal(f.running,elapsed>=0&&elapsed<5.4);
 }
});
test('T-01 • accès à pied, pupitre et tour du pont, voie centrale et porte de maintenance dégagées',()=>{
 const layout=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]});
 installT01(layout);const nav=createHideoutNavigation(layout),tr=createRefugeTraversal();
 const s=T01_STATION;assert.ok(nav.inRoom(s,s.room));assert.ok(nav.free(s.x,s.z,s.y));
 assert.ok(nav.clear(rdPoint(0,20.6),rdPoint(0,59)));
 for(const [x,z] of [[9.3,52.8],[10.8,55.4],[9.3,50],[8.42,54.26],[10.18,51.15]]){
  const q=rdPoint(x,z);assert.equal(nav.free(q.x,q.z,q.y),false);
 }
 const route=[rdPoint(0,38),s,rdPoint(6.2,53.35),rdPoint(9.3,57),rdPoint(9.3,47.4),rdPoint(6.2,47.45),rdLabPoint(7.4,36.9),s,rdPoint(0,53)];
 const p={...route[0],worldCanWalk:tr.canWalk,worldBounds:tr.bounds};
 for(const target of route.slice(1)){
  const path=nav.path(p,target);assert.ok(path?.length,JSON.stringify(target));
  for(const q of path){
   const count=Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)/.06);
   for(let i=0;i<count;i++)moveInArena(p,(q.x-p.x)/(count-i),(q.z-p.z)/(count-i),.55,layout.colliders);
  }
  assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<.15,JSON.stringify({p,target}));
 }
});
test('T-01 • aller-retour depuis l’accueil du forum dans la planque meublée',async()=>{
 const {extendAegisLayout}=await import('../dist/hideout-aegis.js');
 const {normalizeDistrictPlan}=await import('../dist/hideout-district-layout.js');
 const {FORUM_WELCOME}=await import('../dist/aegis-forum-welcome.js');
 const layout=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 extendAegisLayout(layout);extendRefugeLayout(layout);normalizeDistrictPlan(layout);
 assert.ok(!layout.stations.some(s=>s.id===T01_STATION.id));
 installT01(layout);
 const nav=createHideoutNavigation(layout),forum=layout.stations.find(s=>s.id===FORUM_WELCOME.id);
 assert.ok(nav.path(forum,T01_STATION)?.length);
 assert.ok(nav.path(T01_STATION,forum)?.length);
});
