import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createReleaseGate,RELEASE_SECONDS} from '../dist/m20-consent-gold.mjs';
const html=readFileSync(new URL('../dist/niveau20.html',import.meta.url),'utf8');
const pack=JSON.parse(html.match(/<script[^>]*id="pw-modules"[^>]*>(.*?)<\/script>/s)[1]);
const packed=JSON.parse(gunzipSync(Buffer.from(pack.__gzip__,'base64')));
test('same pure gate is embedded in the actual level',()=>{
 assert.equal(packed['m20-consent-gold.mjs'],readFileSync(new URL('../dist/m20-consent-gold.mjs',import.meta.url),'utf8'));
 assert.match(packed['v32-campaign-entry.mjs'],/releaseHeld:!document\.hidden/);
 assert.match(packed['level2-input.js'],/interactHeld:actions\.interact/);
});
test('click, held before readiness and interrupted hold never authorize PINK',()=>{
 const g=createReleaseGate();
 for(let i=0;i<200;i++)assert.equal(g.step({ready:true,down:true,dt:.05}),false);
 g.step({ready:true,down:false});
 for(let i=0;i<20;i++)assert.equal(g.step({ready:true,down:true,dt:.05}),false);
 assert.ok(g.progress>0);g.step({ready:true,down:false});assert.equal(g.progress,0);
 for(let i=0;i<43;i++)assert.equal(g.step({ready:true,down:true,dt:.05}),false);
 assert.equal(g.step({ready:true,down:true,dt:.05}),true);
 assert.equal(RELEASE_SECONDS,2.2);
});
test('actual packed mission: old checkpoint, dialogue, motif, hold, save completion',async()=>{
 const source=packed['m20-brief-mission-v11.mjs'].replace(/^import .*$/gm,'');
 const mocks=`
  const configureNanoForge=()=>{},applySuitLoadout=()=>{},applyHideoutPreparation=()=>{},readHideoutProfile=()=>{};
  const WEAPONS=[{capacity:5}],weaponAllowedForCharacter=()=>true;
  const L={ORIGIN:{x:-140},world:(x,z,y)=>({x:x-140,z:z+105,y})};
  const createPrimeEncounter=()=>({save:()=>({}),reset:()=>{},snapshot:()=>null,defeated:true});
  const primeInside=()=>false,primeArenaObstacles=()=>[],primeColliders=()=>[],PRIME_POSITION={};
  `;
 const gateImport='import {createReleaseGate} from '+JSON.stringify(new URL('../dist/m20-consent-gold.mjs',import.meta.url).href)+';\n';
 const {createBriefMission}=await import('data:text/javascript;base64,'+Buffer.from(gateImport+mocks+source).toString('base64'));
 const writes=new Map([['pw-convergence-v32-cp-ghju',JSON.stringify({version:1,phase:'terrace',p:{x:62,z:108.8,y:12},opened:true,distributionVerified:true,endingCut:false,label:'Salle de Veille'})]]);
 const storage={getItem:k=>writes.get(k),setItem:(k,v)=>writes.set(k,v),removeItem:k=>writes.delete(k)};
 const noop=()=>{},game={time:0,player:{hp:100,shield:60},ammo:[5],weaponIndex:0,ownedWeapons:new Set([0]),charges:2,shieldCapacity:60,
  reset:noop,configureWeaponAccess:noop,enableArmorShield:noop,enableProjectedShields:noop,replaceObstacles:noop,isWeaponAvailable:()=>true};
 const lift={states:[{},{}],reset:noop,setAccess:noop,collisions:()=>[],interaction:()=>null,tick:()=>false};
 const events=[];const mission=createBriefMission({game,lift,character:'ghju',campaign:true,storage,onNarrative:id=>{events.push(id);return 5;},notice:t=>events.push(t)});
 assert.equal(mission.resumeSaved(),true);assert.equal(mission.phase,'terrace');
 assert.equal(mission.interact().kind,'consent');assert.equal(mission.releaseAvailable,false);
 game.time=5;assert.equal(mission.takeVeilleMotif(),true);assert.equal(mission.takeVeilleMotif(),false);assert.equal(mission.releaseAvailable,false);
 game.time=8.48;assert.equal(mission.releaseAvailable,true);
 assert.equal(mission.interact().kind,'cut');assert.equal(mission.companionAbsent,false);
 mission.update(.05,{releaseHeld:false});
 for(let i=0;i<20;i++)mission.update(.05,{releaseHeld:true});
 assert.equal(mission.companionAbsent,false);
 mission.update(.05,{releaseHeld:false});assert.equal(mission.releaseProgress,0);
 for(let i=0;i<44;i++)mission.update(.05,{releaseHeld:true});
 assert.equal(mission.companionAbsent,true);
 assert.equal(JSON.parse(writes.get('pw-convergence-v32-cp-ghju')).endingCut,true);
 assert.ok(events.includes('AUTORITÉ HUMAINE RESTAURÉE'));
});
