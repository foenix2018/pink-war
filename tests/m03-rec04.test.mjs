import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createCampaignRec04} from '../dist/campaign-rec04.js';
import {approvedRec04Vertices} from '../dist/rec04-approved-mesh.js';
import {M03_REC04_SITE as site,m03Rec04Patrol} from '../dist/m03-rec04-site.js';
import {sectorObstacles,sectorTraversal} from '../dist/m03-sector.js';
import {extraObstacles} from '../dist/m03-layout.js';
import {bodyOverlapsHeight,footprintContains} from '../dist/world-collision.js';

const meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
const obstacles=sectorObstacles(meta,extraObstacles()),traversal=sectorTraversal(meta);

test('the original ORDRE panoramic geometry is preserved and its patrol envelope clears the baked city',()=>{
 const src=approvedRec04Vertices(),scene=new T.Scene(),rec=createCampaignRec04(T,scene,site);
 let actual=0,expected=0;
 for(let i=0;i<src.length;i+=39)if(src[i+11]<3&&src[i+12]<=1)expected++;
 rec.root.traverse(o=>{if(o.isMesh)actual+=o.geometry.attributes.position.count/3;});
 assert.equal(actual,expected);
 assert.ok(rec.snapshot().batches<=6);
 for(let i=0;i<128;i++){
  const p=m03Rec04Patrol(site,i*Math.PI*2/(.66*128)),body={x:p.x,z:p.z,elevation:p.y-.38,bodyHeight:.79};
  assert.ok(traversal.height(p.x,p.z,0,p.y)<p.y-.45);
  assert.ok(!obstacles.some(c=>!c.walkableSurface&&bodyOverlapsHeight(body,c)&&footprintContains(c,p.x,p.z,1.18)),JSON.stringify(p));
 }
 rec.dispose();
});

test('world projectiles disable REC04, but a wall interrupts and jamming also works without shooting',()=>{
 const game=new ArenaGame([],()=>.5,traversal);
 game.nextWave=Infinity;game.toSpawn=0;
 Object.assign(game.player,{x:6.5,z:-24,elevation:0});
 const scene=new T.Scene(),rec=createCampaignRec04(T,scene,site);
 game.campaignPropTarget=(a,b,t,shot)=>!shot.hostile?rec.hitbox(a,b,t):null;
 game.onCampaignPropImpact=()=>rec.impact(game);
 rec.update(game,{active:true});
 const p=rec.snapshot().position;
 const fire=()=>game.bullets.push({id:game.nextId++,x:p.x-2,y:p.y,z:p.z,vx:330,vy:0,vz:0,damage:14,life:1,hostile:false,weapon:'r9'});
 game.obstacles=[{x:p.x-1.6,y:p.y-.7,z:p.z,hx:.12,hz:1,height:1.9}];
 fire();game.step(1/60,{});
 assert.equal(rec.snapshot().health,3);
 game.obstacles=[];
 for(let i=0;i<3;i++){fire();game.step(1/60,{});}
 assert.equal(rec.snapshot().health,0);
 game.time+=2;rec.update(game,{active:true});
 assert.equal(rec.snapshot().landed,true);assert.equal(rec.snapshot().powered,false);
 const min=new T.Box3().setFromObject(rec.root,true).min.y;
 assert.ok(min>=0&&min<.03,JSON.stringify(min));
 rec.reset();rec.update(game,{active:true});rec.update(game,{neutralized:true});
 game.time+=2;rec.update(game,{neutralized:true});
 assert.equal(rec.snapshot().health,3);
 assert.equal(rec.snapshot().landed,true);assert.equal(rec.snapshot().powered,false);
 rec.dispose();
});
