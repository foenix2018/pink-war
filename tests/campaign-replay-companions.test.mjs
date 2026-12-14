import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {campaignFinishedForCompanions,createCampaignReplayCompanions} from '../dist/campaign-replay-companions.js';
import {replayCompanionHover,companionClear} from '../dist/companion-escort.js';
const record=(...levels)=>JSON.stringify({version:1,completed:levels,lastChapter:20});
const storage=(data)=>({getItem:k=>data[k]??null,setItem(){assert.fail('Aucun changement de sauvegarde');}});
const game=()=>({state:'playing',player:{x:0,z:0,elevation:12,yaw:0,hp:100},obstacles:[],enemies:[],nanoReloading:false});

test('seule une victoire de chapitre 20 ou son ancienne marque débloque la paire',()=>{
 assert.equal(campaignFinishedForCompanions(storage({'pink-wars-hideout-v1-ghju':record(1,6,19)})),false);
 assert.equal(campaignFinishedForCompanions(storage({'pink-wars-hideout-v1-lylu':record(20)})),true);
 assert.equal(campaignFinishedForCompanions(storage({'pink-wars-last-cleared':'20'})),true);
 assert.equal(campaignFinishedForCompanions(storage({'pink-wars-last-cleared':'21'})),false);
 assert.equal(campaignFinishedForCompanions(storage({'pink-wars-hideout-v1-ghju':'{', 'pink-wars-hideout-v1-lylu':record(20)})),true);
});
test('Cara et Gaby sont visibles à gauche et à droite dans le champ FPS de GHJU et LYLU',()=>{
 for(const hero of ['ghju','lylu']){
  const scene=new T.Scene(),g=game();
  const duo=createCampaignReplayCompanions(T,scene,hero,{storage:storage({'pink-wars-hideout-v1-ghju':record(20)})});
  const opts={game:g,active:false,showReplay:true};
  duo.update(.016,opts);
  const shots=duo.snapshot();
  assert.deepEqual(shots.spheres.map(x=>x.name).sort(),['Cara','Gaby']);
  assert.ok(shots.spheres.every(s=>s.visible&&s.position[2]<-1.6&&s.position[1]>13.5));
  assert.equal(shots.assists,0);
  const gab=shots.spheres.find(s=>s.name==='Gaby'),cara=shots.spheres.find(s=>s.name==='Cara');
  assert.ok(gab.position[0]<-.6&&cara.position[0]>.6);
  duo.reset();assert.ok(duo.snapshot().spheres.every(s=>!s.visible));duo.dispose();
 }
});
test('les scènes scénarisées et l’après-sacrifice restent protégés, pas de double sphère',()=>{
 const scene=new T.Scene(),g=game(),yes=storage({'pink-wars-last-cleared':'20'}),duo=createCampaignReplayCompanions(T,scene,'ghju',{storage:yes});
 duo.update(0,{active:false});assert.ok(duo.snapshot().spheres.every(s=>!s.visible));
 duo.update(.016,{game:g,showReplay:true,partnerSphereVisible:true,active:false});
 assert.equal(duo.snapshot().spheres.filter(s=>s.visible).length,1);
 g.nanoEmitterUnavailable=true;
 duo.update(0,{game:g,showReplay:true,active:false});
 assert.ok(duo.snapshot().spheres.every(s=>!s.visible));duo.dispose();
});
test('une première partie ne reçoit aucune nouvelle sphère et la recherche respecte la paroi',()=>{
 const g=game(),a=createCampaignReplayCompanions(T,new T.Scene(),'ghju',{storage:storage({})});
 a.update(.016,{game:g,showReplay:true,active:false});assert.ok(a.snapshot().spheres.every(s=>!s.visible));a.dispose();
 const b=createCampaignReplayCompanions(T,new T.Scene(),'ghju',{storage:storage({'pink-wars-last-cleared':'20'})});
 g.obstacles=[{x:-.58,z:-1.45,hx:.41,hz:.48,y:12,height:4}];
 for(let i=0;i<5;i++)b.update(.016,{game:g,showReplay:true,active:false});
 for(const q of b.snapshot().spheres.filter(s=>s.visible)){
  const [x,y,z]=q.position;assert.ok(companionClear(replayCompanionHover(g.player).head,{x,y,z},g.obstacles));
 }
 b.dispose();
});
test('La fonderie ne crée que la sphère du héros en relecture, sans déverrouillage prématuré ni attaque bonus',()=>{
 for(const [hero,name] of [['ghju','Gaby'],['lylu','Cara']]){
  for(const unlocked of [false,true]){
   const scene=new T.Scene(),g=game();
   const companion=createCampaignReplayCompanions(T,scene,hero,{storage:storage(unlocked?{'pink-wars-last-cleared':'20'}:{}),allowReplayPair:false});
   companion.update(.016,{game:g,active:false,showReplay:true});
   const shots=companion.snapshot();
   assert.deepEqual(shots.spheres.filter(s=>s.visible).map(s=>s.name),unlocked?[name]:[]);
   assert.equal(shots.spheres.filter(s=>s.position===null).length,1);
   assert.equal(shots.assists,0);
   assert.ok(!scene.children.some(o=>o.name.includes('escorte de relecture')));
   companion.dispose();
  }
 }
});
