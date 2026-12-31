import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resetShaheenWalk,stepShaheenWalk} from '../dist/shaheen-walk.js';
import {createTouchOrbit,TOUCH_LOOK_HOLD} from '../dist/touch-orbit.js';
import {playerTravelSpeed,travelScale} from '../dist/locomotion.js';
const terrain={solRoulant:()=>0},pied=()=>{const p={x:0,z:0,y:0,yaw:0};resetShaheenWalk(p);return p;};
const walk=(p,input,dt=1/60,n=120,libre=()=>true)=>{for(let i=0;i<n;i++)stepShaheenWalk(p,dt,i===0?input:{...input,jump:false,crouchToggle:false},terrain,libre);return p;};
test('marche, course, accroupi et manette utilisent les règles exactes de campagne',()=>{
 for(const [input,speed] of [[{z:1},2.2],[{z:1,sprint:true},4.8],[{z:1,touchMoving:true},4.8*1.25],[{z:1,gamepadMoving:true,gamepadRunBlend:1},3.5*1.25],[{z:1,crouchToggle:true},1.1],[{z:-1},2.2*.75],[{x:1,sprint:true},2.2]]){
  const p=walk(pied(),input);assert.ok(Math.abs(Math.hypot(p.vx,p.vz)-speed)<.012,JSON.stringify(input)+': '+Math.hypot(p.vx,p.vz));
 }
 const gentle=walk(pied(),{z:.35,touchMoving:true});assert.ok(Math.abs(Math.abs(gentle.vz)-.35*playerTravelSpeed()*travelScale({touch:true}))<.012);assert.equal(gentle.sprint,false);
});
test('saut, accroupi, collision, arrêt et pas de dérive',()=>{
 let p=pied();walk(p,{jump:true},1/60,8);assert.ok(p.y>.5&&!p.grounded);walk(p,{},1/60,100);assert.ok(p.grounded&&p.y===0);
 p=pied();walk(p,{crouchToggle:true,jump:true},1/60,5);assert.equal(p.y,0);assert.ok(p.crouched);
 p=pied();walk(p,{z:1,sprint:true},1/30,80,q=>q.z>-.85);assert.ok(p.z>-.85);assert.ok(Math.abs(p.vz)<.1);walk(p,{},1/60,100,q=>q.z>-.85);assert.ok(Math.abs(p.vz)<.01);
});
test('regard continu comme la campagne, recadrage et relâchement',()=>{
 const orbit=createTouchOrbit({swipe:true});orbit.start(4,280,200,393);orbit.move(4,370,200);let a=0;for(let i=0;i<60;i++)a+=orbit.step(1/60)*TOUCH_LOOK_HOLD;assert.ok(a>1);
 orbit.move(4,280,200);assert.equal(orbit.step(1/60),0);orbit.move(4,200,200);assert.ok(orbit.step(1/60)<0);orbit.end(4);assert.equal(orbit.step(1),0);
});
test('les deux points d’entrée de jeu emploient le même regard et les commandes de marche',()=>{
 const source=readFileSync(new URL('../dist/shaheen-essai-play.js',import.meta.url),'utf8'),hud=readFileSync(new URL('../dist/shaheen-essai-hud.js',import.meta.url),'utf8');
 assert.equal([...source.matchAll(/readInput\(c,g,dt\)/g)].length,3);assert.match(source,/orbit\.step\(dt\)\*TOUCH_LOOK_HOLD/);assert.match(source,/orbit\.end\(ev\.pointerId\)/);assert.match(source,/touchcancel/);assert.match(hud,/data-a="jump"/);assert.match(hud,/data-a="crouch"/);assert.match(hud,/writeHidden\(h.foot,e.mode!=='pied'/);
});
