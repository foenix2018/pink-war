import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {ARMOR_STAGES,suitStage,suitCapabilities,waveSuitStage,MAX_SUIT_STAGE} from '../dist/armor-progression.js';
import {configureNanoForge,discoverNanoBlueprint,fabricateNano,nanoRecipes} from '../dist/nano-forge.js';
import {tryJump,updateJetpack,jetpackFuel} from '../dist/locomotion.js';
import {execFileSync} from 'node:child_process';

const storage=()=>{const m=new Map();return{getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
function fixture({hero='ghju',level=17}={}){const g=new ArenaGame([],()=>.5,{height:()=>0,surfaces:()=>[],routes:[],lifts:[]},hero);g.configureWeaponAccess({mode:'campaign',level});g.nano=null;configureNanoForge(g,{storage:storage()});g.enableArmorShield();g.enableProjectedShields();g.nextWave=Infinity;g.toSpawn=0;return g;}
function craft(g,n){g.inHideout=true;g.nano.profile.balance=20000;for(let i=2;i<=n;i++){discoverNanoBlueprint(g,'tenue-'+i);assert.ok(fabricateNano(g,'suit:'+i),'tenue '+i);}g.inHideout=false;g.step(.01,{});}

test('Ultimate Carbon est la 6ᵉ tenue, au-delà de Bastion, dont le plan se trouve au niveau 17',()=>{
  const uc=ARMOR_STAGES[5],bastion=ARMOR_STAGES[4];
  assert.equal(MAX_SUIT_STAGE,7);assert.equal(uc.name,'Ultimate Carbon');assert.equal(uc.level,6);assert.equal(uc.chapter,17);
  assert.ok(uc.shield>bastion.shield&&uc.resistance<bastion.resistance&&uc.shieldResistance<bastion.shieldResistance,'plus protectrice que Bastion');
  assert.ok(uc.jetpackDuration>2,'jetpack plus endurant');assert.ok(uc.cost>bastion.cost);
  assert.equal(suitStage(6),6);assert.equal(suitStage(10),7);assert.deepEqual(suitCapabilities(6),{doubleJump:true,shield:true,jetpack:true,grapple:true,ultimate:true,arc:true});
  assert.equal(suitCapabilities(5).ultimate,false);
  assert.deepEqual([1,3,5,9,16,17,20].map(waveSuitStage),[1,3,5,5,5,6,6],'vagues sans forge : stade 6 à partir de 17');
});

for(const hero of ['ghju','lylu'])test(hero+' : le plan Ultimate Carbon n’est pas récupérable avant le niveau 17, puis la tenue se fabrique après Bastion',()=>{
  const early=fixture({hero,level:16});craft(early,5);early.inHideout=true;assert.equal(discoverNanoBlueprint(early,'tenue-6'),false,'niveau 16 : plan introuvable');
  assert.equal(fabricateNano(early,'suit:6'),false);
  const g=fixture({hero,level:17});craft(g,4);g.inHideout=true;g.nano.profile.balance=20000;
  assert.ok(discoverNanoBlueprint(g,'tenue-6'));assert.equal(fabricateNano(g,'suit:6'),false,'Bastion d’abord');
  assert.match(nanoRecipes(g).find(r=>r.id==='suit:6').reason,/stade 5/);
  discoverNanoBlueprint(g,'tenue-5');assert.ok(fabricateNano(g,'suit:5'));assert.ok(fabricateNano(g,'suit:6'));
  assert.match(nanoRecipes(g).find(r=>r.id==='suit:6').name,/Tenue 6 \/ 7 · Ultimate Carbon/);
  g.inHideout=false;g.step(.01,{});assert.equal(g.equipment.level,6);assert.equal(g.equipment.name,'Ultimate Carbon');assert.equal(g.suitStage,6);
});

test('Ultimate Carbon en jeu : bouclier 240, santé −60 %, bouclier −45 %, jetpack 10 s, toutes les capacités précédentes',()=>{
  const g=fixture();craft(g,6);const p=g.player;
  assert.equal(g.shieldCapacity,240);assert.equal(g.grappleEnabled,true);
  p.shield=0;g.damage(20);assert.equal(p.hp,92,'20 dégâts → 8 PV');
  g.invulnerable=0;p.shield=240;p.shieldDeployed=true;g.damage(20,{x:0,z:-10});assert.equal(p.shield,229,'20 dégâts → 11 de bouclier');
  Object.assign(p,{grounded:true,crouched:false,lastGroundedAt:0});assert.equal(tryJump(p,[],1),'ground');assert.equal(tryJump(p,[],1.1),'double');
  let t=0;while(updateJetpack(p,.05,true)&&t<10)t+=.05;assert.ok(Math.abs(t-10)<.11,'autonomie '+t.toFixed(2)+' s');
  const b=fixture();craft(b,5);const q=b.player;Object.assign(q,{grounded:true,crouched:false,lastGroundedAt:0});tryJump(q,[],1);tryJump(q,[],1.1);
  let u=0;while(updateJetpack(q,.05,true)&&u<10)u+=.05;assert.ok(Math.abs(u-10)<.11,'Bastion garde 10 s : '+u.toFixed(2));
  assert.equal(jetpackFuel({jetpackArmed:true,jetpackElapsed:1.5,jetpackDuration:3}),.5);
});

test('Ultimate Carbon se finance au chapitre 17 avec la récolte de référence (60 % des affrontements écrits des chapitres 1 à 17)',()=>{
  const report=JSON.parse(execFileSync(process.execPath,[new URL('../tools/balance-outfits.mjs',import.meta.url).pathname],{encoding:'utf8',maxBuffer:1<<24}));
  assert.equal(report.rows.at(-1).chapter,17);assert.ok(report.rows.slice(10).every(r=>/authored/.test(r.source)),'chapitres 11 à 17 : vrais affrontements');
  const uc=report.stages.find(s=>s.stage===6);assert.equal(uc.chapter,17);assert.equal(uc.cumulativeCost,report.totalSuitCost);
  assert.ok(report.expectedBudget>=uc.cumulativeCost,'budget '+report.expectedBudget+' ≥ '+uc.cumulativeCost);
  assert.ok(report.optionalWeaponEquipmentBudget>500,'reste pour les armes : '+report.optionalWeaponEquipmentBudget);
});
