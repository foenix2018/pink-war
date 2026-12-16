import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCampaignPlayerCompanion} from '../dist/campaign-player-companion.js';
const fresh=()=>({state:'playing',player:{x:0,z:0,elevation:0,yaw:0,hp:100},time:0,enemies:[],obstacles:[]});
for(const [id,name] of [['ghju','Gaby'],['lylu','Cara']]){
 test(name+' visible et unique, même après avoir terminé la campagne, en FPS portrait',()=>{
  const game=fresh(),scene=new T.Scene(),camera=new T.PerspectiveCamera(64,.46,.065,130);
  camera.position.set(0,1.67,0);camera.updateMatrixWorld(true);
  for(const storage of [null,{getItem:()=> '20'}]){
   const actor=createCampaignPlayerCompanion(T,scene,id,{storage});
   actor.update(.016,{camera,game,escort:true});
   const s=actor.snapshot();
   assert.deepEqual(s.spheres.map(q=>[q.name,q.visible]),[[name,true]]);
   const p=new T.Vector3(...s.position).project(camera);
   assert.ok(Math.abs(p.x)<.8&&Math.abs(p.y)<.8&&p.z<1);
   actor.dispose();
  }
 });
}
test('le compagnon suit le joueur hors combat, s’ajuste aux murs, puis laisse la place à la scène finale',()=>{
 const game=fresh(),scene=new T.Scene(),a=createCampaignPlayerCompanion(T,scene);
 for(let i=0;i<80;i++)a.update(.016,{game,escort:true,
  followPlayer:{x:8,z:-10,elevation:2,yaw:0},placementClear:(x,z)=>x>=8});
 assert.ok(a.root.position.x>=8&&a.root.position.y>3&&a.root.position.z<-10);
 assert.deepEqual(game.player,{x:0,z:0,elevation:0,yaw:0,hp:100});
 game.nanoEmitterUnavailable=true;
 a.update(.016,{game,escort:true});
 assert.equal(a.root.visible,false);
});
test('les 20 entrées de campagne chargent la même logique de compagnon',()=>{
 const script=['m01bis-play','m02bis-play',...Array.from({length:18},(_,i)=>i===2?'ligne9':'niveau'+(i+3))];
 const html=['niveau1bis','niveau2',...Array.from({length:18},(_,i)=>i===2?'ligne9':i===4?'foret':'niveau'+(i+3))];
 for(let i=0;i<20;i++){
  const src=readFileSync(new URL('../dist/'+script[i]+'.js',import.meta.url),'utf8');
  const page=readFileSync(new URL('../dist/'+html[i]+'.html',import.meta.url),'utf8');
  assert.match(page,new RegExp(script[i]+'\\.js\\?v=[^"\']*hero-escort'));
  assert.match(src,/createCampaignPlayerCompanion\(T,scene,(characterId|hero)\)/);
  assert.match(src,/escort:/);
  assert.doesNotMatch(src,/showReplay:/);
 }
});
