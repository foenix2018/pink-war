import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {approvedRec02Vertices} from '../dist/rec02-approved-mesh.js';
import {createCampaignRec02} from '../dist/campaign-rec02.js';
import {M12_REC02_SITE as site} from '../dist/m12-rec02-site.js';
import {buildCollisions,createTraversal} from '../dist/m12-layout.js';

test('approved REC-02 Default has the exact selected pieces, without its viewer base',()=>{
 const floats=approvedRec02Vertices();
 assert.equal(floats.length%39,0);
 let sourceTris=0;
 for(let i=0;i<floats.length;i+=39)if(floats[i+11]<3&&floats[i+12]<=1)sourceTris++;
 const root=new T.Scene(),rec=createCampaignRec02(T,root,site);
 let liveTris=0;
 rec.root.traverse(o=>{if(o.isMesh&&o.userData.recPiece!==undefined)liveTris+=o.geometry.attributes.position.count/3;});
 assert.equal(liveTris,sourceTris);
 assert.ok(rec.snapshot().batches<=6);
 assert.equal(createTraversal().height(site.x,site.z),site.y);
 rec.dispose();
});

test('REC02 assists only on the powered breach; hostile simulation hits can disable it',()=>{
 const rec=createCampaignRec02(T,new T.Scene(),site);
 const game=new ArenaGame(buildCollisions(),()=>.5,createTraversal());game.obstacles=[];game.nextWave=Infinity;game.toSpawn=0;
 game.campaignPropTarget=(a,b,t,shot)=>shot.hostile?rec.hitbox(a,b,t):null;
 game.onCampaignPropImpact=()=>rec.impact();
 Object.assign(game.player,{x:-103,z:42,elevation:4});
 game.enemies.push({id:41,form:'synth',m12Group:'breche',x:site.x,z:site.z-3,elevation:site.y,aimHeight:1,hp:100});
 rec.update(game,{powered:false,defending:true});
 assert.equal(rec.snapshot().pulses,0);
 rec.update(game,{powered:true,defending:false});assert.equal(rec.snapshot().pulses,0);
 rec.update(game,{powered:true,defending:true});assert.equal(rec.snapshot().pulses,1);
 assert.equal(game.bullets[0].hostile,false);assert.equal(game.bullets[0].companion,true);
 game.enemies=[];game.bullets=[];
 for(let i=0;i<4;i++){game.bullets.push({id:game.nextId++,x:site.x+1.6,y:site.y+.9,z:site.z,vx:-120,vy:0,vz:0,damage:14,life:1,hostile:true,weapon:'enemy'});game.step(1/60,{});}
 assert.equal(rec.snapshot().health,0);rec.update(game,{powered:true,defending:true});assert.equal(rec.snapshot().active,false);
 rec.reset();assert.equal(rec.snapshot().health,4);
 rec.dispose();
});
