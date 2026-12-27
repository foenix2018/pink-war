import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {MELEE_COMBO,MELEE_DAMAGE,updateMelee,forwardOf} from '../dist/armor-combat.js';
import {createCampaignCombatEffects} from '../dist/campaign-combat-effects.js';
import {createPremiumStrikeFX} from '../dist/melee-flow-fx.js';
import {presentationMeleeBlow,readMeleeBodyImpact} from '../dist/melee-body-contact.js';
import {patchM20Entry} from '../dist/m20-v50-entry-audio-patch.mjs';
import {patchM20Physical} from '../dist/m20-v50-physical-patch.mjs';
import {patchM20Pweis} from '../dist/m20-v50-pweis-patch.mjs';
import {patchM20Melee} from '../dist/m20-v50-melee-visual-patch.mjs';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
const game=()=>{const g=new ArenaGame([],()=>.5);g.nextWave=999;g.toSpawn=0;g.player.x=g.player.z=0;g.player.yaw=0;g.enableArmorShield();return g;};
const target=(extra={})=>({id:42,form:'stalker',x:0,z:-1.4,elevation:0,aimHeight:1.15,hp:1e5,maxHp:1e5,radius:.5,speed:0,awareness:'engaged',attackTimer:99,stunnedUntil:0,limpUntil:0,ranged:false,yaw:Math.PI,phase:0,alertedUntil:1e6,...extra});
const tick=(g,n)=>{for(let i=0;i<Math.ceil(n*100);i++){g.time+=.01;updateMelee(g);}};
test('six native engine hits carry one visual contact each, never a new projectile or extra impact/damage event',()=>{
 const g=game(),e=target();g.enemies=[e];const ammo=[...g.ammo];let hits=[];
 for(let i=0;i<6;i++){assert.ok(g.meleeCombo(forwardOf(0)));tick(g,MELEE_COMBO[i%3].next+.025);const events=g.drainEvents();assert.equal(events.filter(x=>x.type==='melee-start').length,1);const hit=events.filter(x=>x.type==='melee');assert.equal(hit.length,1);assert.equal(hit[0].hit,true);assert.ok(readMeleeBodyImpact(hit[0]));hits.push(hit[0]);assert.equal(events.filter(x=>x.type==='shot'||x.type==='impact').length,0);}
 assert.deepEqual(hits.map(x=>x.kind),['butt','punch','kick','butt','punch','kick']);assert.deepEqual(g.ammo,ammo);assert.equal(g.bullets.length,0);
 const dmg=2*MELEE_DAMAGE*MELEE_COMBO.reduce((n,c)=>n+c.damage,0);assert.ok(Math.abs((1e5-e.hp)-dmg)<dmg*.05);
});
test('miss, protected enemy, and practice bag have no body contact overlay',()=>{
 for(const [name,e,setup] of [['miss',target({z:-22}),()=>{}],['shield',target({shield:25}),g=>g.projectedShieldsEnabled=true],['bag',target({dummy:true}),()=>{}]]){
 const g=game();setup(g);g.enemies=[e];g.meleeCombo(forwardOf(0));tick(g,.5);const hit=g.drainEvents().find(x=>x.type==='melee');assert.ok(hit,name);assert.equal(readMeleeBodyImpact(hit),null,name);}
});
test('native hit feeds both existing plasma and physical fragment pools without a laser trail, ground flare or extra sound event',()=>{
 const g=game(),e=target();g.enemies=[e];g.meleeCombo(forwardOf(0));tick(g,.5);
 const events=g.drainEvents(),scene=new T.Scene(),camera=new T.PerspectiveCamera(),fx=createCampaignCombatEffects(T,scene,'lylu',{low:true});
 camera.position.set(0,1.5,2);for(const ev of events)fx.event(ev);fx.update(g,.016,camera);
 const s=fx.stats();assert.ok(s.impacts.active>0);assert.ok(s.laser.enemyBursts>0);assert.equal(s.laser.trails,0);assert.equal(s.laser.groundGlows,0);assert.equal(s.laser.cachedProjectiles,0);assert.ok(s.laser.impactGlows>0);
 fx.reset();assert.equal(fx.stats().impacts.active,0);assert.equal(fx.stats().laser.impactGlows,0);fx.dispose();
});
test('approved V3 ribbons stay bounded, reuse buffers and vanish on reset/pause, with hero and civil colours',()=>{
 for(const low of [false,true]){
 const root=new T.Group(),scene=new T.Scene(),camera=new T.PerspectiveCamera(),trail=createPremiumStrikeFX(T,root,{low});scene.add(root,camera);
 camera.position.set(0,2,4);scene.updateMatrixWorld(true);const buffers=root.children.map(o=>o.geometry.attributes.position.array);
 for(let i=0;i<44;i++)trail.sample(new T.Vector3(.12*Math.sin(i/5),1,.10*Math.cos(i/6)),i*.016,Math.floor(i/11),i<20?0xff53a6:i<32?0x45a5ff:0xffffff,camera,.065);
 const before=trail.stats();assert.ok(before.activeTrails<=(low?2:3));assert.ok(before.samples<=(low?32:72));assert.equal(before.color,'ffffff');
 root.children.forEach((o,i)=>assert.equal(o.geometry.attributes.position.array,buffers[i]));
 trail.advance(2,camera);assert.equal(trail.stats().visible,false);trail.clear();assert.equal(trail.stats().samples,0);trail.dispose();assert.equal(root.children.length,0);
 }
});
test('packed Convergence keeps existing source modules and routes V4 interior and exterior correctly in classic loader',()=>{
 const html=read('niveau20.html'),p=JSON.parse(html.match(/<script type="application\/json" id="pw-modules">([\s\S]*?)<\/script>/)[1]);let f=JSON.parse(gunzipSync(Buffer.from(p.__gzip__,'base64')));
 f['v32-campaign-entry.mjs']=patchM20Entry(f['v32-campaign-entry.mjs']);f=patchM20Pweis(patchM20Physical(f));
 const actual=patchM20Melee(f);assert.deepEqual(Object.keys(actual),Object.keys(f));
 assert.deepEqual(Object.keys(actual).filter(k=>actual[k]!==f[k]).sort(),['armor-combat.js','m20-vallee-v14.mjs','v32-campaign-entry.mjs']);
 assert.match(actual['armor-combat.js'],/bodyImpact=meleeBodyContact/);
 assert.match(actual['m20-vallee-v14.mjs'],/api\.shoot\(a,d,0xfacee1,110,2\.2,\{meleeVisual:true\}\)/);
 assert.match(actual['m20-vallee-v14.mjs'],/else if\(shot&&!meleeVisual\)/);
 assert.match(actual['v32-campaign-entry.mjs'],/game\.presentationMelee=\{kind:'butt'/);assert.match(html,/imports\['pw\/melee-body-contact\.js'\]/);
 const ctx={};vm.runInNewContext(read('m20-v50-loader-patches.js'),ctx);assert.equal(JSON.stringify(ctx.__PW_M20_LOADER_PATCHES.patchM20Melee(f)),JSON.stringify(actual));
 const pv={state:'playing',time:.2,presentationMelee:{kind:'butt',id:1,at:0}};
 assert.equal(presentationMeleeBlow(pv).kind,'butt');assert.equal(presentationMeleeBlow({...pv,time:1}),null);assert.equal(readMeleeBodyImpact({type:'melee-start',hit:true}),null);
});
