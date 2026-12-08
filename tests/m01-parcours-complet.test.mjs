import test from 'node:test';
import assert from 'node:assert/strict';
import {CampaignLevel1,LEVEL1,LEVEL1_ENCOUNTERS} from '../dist/campaign-level1.js';
import {createLevel1Obstacles} from '../dist/level1-layout.js';
import {installM01Extension} from '../dist/m01-extension.js';
import {INTERACTIONS} from '../dist/m01-extension-layout.js';

test('all canonical level 1 objectives chain from Caserne 07 to the freight lift, without forcing a stage',()=>{
 const game=new CampaignLevel1(createLevel1Obstacles(),()=>.5,'ghju');
 const extension=installM01Extension(game,{});
 extension.start();game.invulnerable=1e9;
 const step=()=>game.step(1/60,{});
 const stage=name=>assert.equal(game.stage,name);
 const at=p=>{
  Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y??0,grounded:true,verticalSpeed:0});
  step();
 };
 const clear=()=>{game.enemies.length=0;game.toSpawn=0;};
 const core=(p,id)=>{
  at(p);assert.equal(game.getInteraction()?.id,id);
  assert.ok(game.interact(),'interaction '+id);extension.takeJournal();
 };
 const use=id=>{clear();core(INTERACTIONS.find(i=>i.id===id),id);};
 const skip=s=>{game.time+=s;step();extension.takeJournal();};
 // Spawn each authored enemy normally, then simulate its defeat. This checks
 // campaign hand-offs and canon; it intentionally does not rate combat difficulty.
 const wave=(before,after)=>{
  stage(before);
  for(let i=0;i<64&&game.toSpawn;i++){
   assert.ok(game.activePortals.length,before+' has a valid entry portal');
   game.enemies.length=0;game.time+=20;game.spawnEnemy();
  }
  assert.equal(game.spawned,LEVEL1_ENCOUNTERS[game.encounter].length);
  assert.equal(game.toSpawn,0);game.enemies.length=0;step();stage(after);
 };
 stage('x-cour');at({x:-82,z:48});stage('x-garde');use('main-courante');stage('x-vestiaires');
 use('casier');stage('x-groupe');use('gazole');use('demarreur');skip(35);stage('x-remise');
 use('porte-remise');stage('x-sortie');clear();at({x:-70,z:88});stage('approach');

 const isolate=game.campaign.objective;core(isolate.position,isolate.id);stage('power');
 core(LEVEL1.power,'power');stage('archive');core(LEVEL1.archive,'archive');stage('breach');skip(8);
 wave('combat','workshop');core(LEVEL1.workshop,'workshop');
 wave('combat2','investigation');core(LEVEL1.investigation,'investigation');stage('crossing');
 at(LEVEL1.junction);stage('sabotage');core(LEVEL1.sabotage,'sabotage');wave('combat3','exit');
 core(LEVEL1.exit,'exit');stage('x-route');

 clear();at({x:6,z:-64.5});stage('x-entree');use('deverrouillage');stage('x-bivouac');
 use('doc-visiteurs');use('bivouac');stage('x-copie');use('copie');skip(80);stage('x-depart');
 use('monte-charge');stage('x-fin');at({x:45,z:-80});assert.equal(game.state,'won');
});
