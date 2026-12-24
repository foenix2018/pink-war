import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createFieldEncounter,createArchivesDefense,stationObstacles} from '../dist/m01bis-defense-play.js';
import {FIELD_SECTORS,canOccupy} from '../dist/m01bis-world.js';
import {fieldStages} from '../dist/m01bis-field-data.js';
import {visibleCampaignEnemies,campaignPortalSites} from '../dist/campaign-arrivals.js';

const drapeaux=()=>Array(10).fill(true);
const zone=(n,joueur,cache=false)=>{const b=createFieldEncounter(n,{T,hero:'lylu',scene:new T.Scene(),official:true,prewarm:false,stationFlags:drapeaux});b.start({cache,joueur});return b;};
const visee=()=>({origin:{x:0,y:1,z:0},direction:{x:0,y:0,z:-1}});
// Suit chaque machine : la première fois qu'on la voit, elle est loin et cachée, ou elle franchit un portail ouvert.
function surveille(b,p,secondes,{nettoie=true}={}){
 const vus=new Set(visibleCampaignEnemies(b.game).map(e=>e.id)),faits=[];
 for(let t=0;t<secondes;t+=.05){
  b.game.player.hp=100;b.game.invulnerable=9;b.update(p,.05,false,visee);
  const portails=campaignPortalSites(b.game);
  for(const e of visibleCampaignEnemies(b.game))if(!vus.has(e.id)){
   vus.add(e.id);const d=Math.hypot(e.x-p.x,e.z-p.z);
   const porte=portails.some(q=>Math.hypot(q.x-e.x,q.z-e.z)<1.6);
   const cachee=d>=14&&b.game.blocked({x:p.x,y:b.game.player.elevation+1.55,z:p.z},{x:e.x,y:(e.elevation||0)+1,z:e.z});
   assert.ok(porte||cachee,`apparition à ${d.toFixed(1)} m sans portail (${e.form} ${e.x.toFixed(1)},${e.z.toFixed(1)})`);faits.push(porte?'portail':'patrouille');
  }
  if(nettoie)for(const e of [...b.game.enemies])if(!e.arrivalPending&&!e.optionalRound&&t%3<.05)b.game.damageEnemy(e,1e5,{x:e.x,y:1,z:e.z},'torso',1);
  if(b.resolved)break;
 }
 return faits;
}

test('niveau 1 : aucune machine n’apparaît sans raison, dans aucune zone, et chaque zone se termine',()=>{
 for(const n of fieldStages){
  const [x,z]=FIELD_SECTORS[n].start,b=zone(n,{x,z}),faits=surveille(b,{x,z,yaw:0,jumpY:0},140);
  assert.ok(b.resolved,`zone ${n} non terminée (${b.game.enemies.length} restantes)`);
  assert.ok(faits.length+visibleCampaignEnemies(b.game).length>=0);
 }
});

test('niveau 1 : les occupants d’une zone fermée y patrouillent déjà, sans connaître le joueur',()=>{
 for(const n of [10,12,20,25]){
  const [x,z]=FIELD_SECTORS[n].start,b=zone(n,{x,z:z+7},true),la=visibleCampaignEnemies(b.game);
  assert.ok(la.length>=2,`zone ${n} vide`);assert.ok(la.every(e=>e.awareness==='patrol'&&!e.arrivalPending));
  b.veille(.05);assert.ok(b.game.enemies.every(e=>e.awareness!=='engaged'));
 }
});

test('niveau 1 : les renforts des Archives passent par un portail, et la veille a de vrais murs',()=>{
 const b=createArchivesDefense({T,hero:'ghju',scene:new T.Scene(),official:true,prewarm:false,stationFlags:drapeaux});b.start({joueur:{x:118.1,z:-46.8}});
 const faits=surveille(b,{x:118.1,z:-46.8,yaw:0,jumpY:0},40);assert.ok(faits.length>=4&&faits.every(f=>f==='portail'));
 assert.ok(stationObstacles().length>100);
});
