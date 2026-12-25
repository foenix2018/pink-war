// « Les ennemis humain ne réagissent pas à mes coups. » : les soldats en poste sont des cibles du corps à corps, ils encaissent et reculent.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {meleeCombo,meleeInContact,updateMelee} from '../dist/armor-combat.js';
const lire=f=>readFileSync(new URL('../dist/'+f,import.meta.url),'utf8');
function partie(){
 const impacts=[],garde={guard:true,id:'human-janus:g1',guardId:'g1',x:0,z:-1.4,elevation:0,yaw:0,radius:.3,aimHeight:1.32,hp:84,maxHp:84,stunnedUntil:0,shove:(x,z)=>{garde.x+=x;garde.z+=z;return true;}};
 const g={state:'playing',time:1,cooldown:0,enemies:[],turrets:[],player:{x:0,z:0,elevation:0,yaw:0,grounded:true},weapon:{},blocked:()=>false,event(){},
  meleeLayers:new Set([()=>[garde]]),onCampaignPropImpact(cible,{bullet}){impacts.push({cible,bullet});garde.hp-=bullet.damage;}};
 return {g,garde,impacts};
}
test('un garde humain au contact est touché, repoussé, sonné et reçoit le sens du coup',()=>{
 const {g,garde,impacts}=partie();assert.ok(meleeInContact(g,{x:0,z:-1}));
 meleeCombo(g,{x:0,z:-1});for(let i=0;i<40;i++){g.time+=1/60;updateMelee(g);}
 assert.equal(impacts.length,1);const {cible,bullet}=impacts[0];
 assert.equal(cible.guardId,'g1');assert.equal(bullet.weapon,'melee');assert.ok(bullet.struck.z<-.9);
 assert.ok(bullet.damage<=84*.45,'un seul coup ne le met pas à terre');assert.ok(garde.z<-1.6,'il recule');assert.ok(garde.stunnedUntil>1.5);
});
test('un garde tombé n\'est plus une cible',()=>{const {g,garde}=partie();garde.hp=0;assert.ok(!meleeInContact(g,{x:0,z:-1}));});
test('toutes les couches de gardes s\'inscrivent, et chaque corps humain joue le coup',()=>{
 for(const f of ['campaign-human-guards.js','campaign-human-guards-nano.js','m02-ordre-guards.js','niveau8.js'])assert.match(lire(f),/meleeLayers\?\?=new Set\(\)\)\.add/,f);
 for(const f of ['m08-augmented-guards.js','m08-augmented-guards-nano.js','trooper-enemy.js','m12-trooper-v237.js'])assert.match(lire(f),/\.struck/,f);
 const a=lire('human-actor.js');assert.match(a,/struck\(\{x = 0/);assert.match(a,/if \(st\.dead\) auSol\(\)/);
});
