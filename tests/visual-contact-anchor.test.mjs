import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createVisualContactAnchor,updateVisualContactAnchor} from '../dist/visual-contact-anchor.js';
import {createEnemyLaserBurst,impactVisualProfile} from '../dist/enemy-laser-burst.js';
import {createCampaignCombatEffects} from '../dist/campaign-combat-effects.js';
import {meleeBodyContact} from '../dist/melee-body-contact.js';
const near=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);
const event={type:'impact',enemy:true,hostile:false,weapon:'r9',targetId:37,targetForm:'stalker',targetScale:1,power:.8,zone:'torso',x:0,y:1.2,z:-1.6,normal:{x:0,y:0,z:1}};
function actor(){return {id:37,form:'stalker',x:0,z:-2,elevation:0,yaw:0,hp:100};}
test('visible contact follows the same actor translation and body yaw; never modifies physics, HP, or projectile events',()=>{
 const target=actor(),g={enemies:[target]},anchor=createVisualContactAnchor(event,event,event.normal);
 updateVisualContactAnchor(anchor,g,.016);
 const before={...target};assert.equal(anchor.attached,true);assert.deepEqual(target,before);
 target.x=.25;target.yaw=Math.PI/2;target.elevation=.1;updateVisualContactAnchor(anchor,g,.033);
 near(anchor.point.x,.65);near(anchor.point.y,1.3);near(anchor.point.z,-2);
 near(anchor.normal.x,1);near(anchor.normal.z,0);
 const snapshot={...anchor.point};updateVisualContactAnchor(anchor,g,.02,false);
 target.x+=.6;updateVisualContactAnchor(anchor,g,.033);assert.deepEqual(anchor.point,snapshot);assert.equal(anchor.attached,false);assert.equal(target.hp,100);
});
test('contact never reattaches to recycled IDs, dead or teleported actors, unrelated props or missing targets',()=>{
 const t=actor(),g={enemies:[t]},a=createVisualContactAnchor(event,event,event.normal);updateVisualContactAnchor(a,g,.016);
 const old={...a.point};g.enemies=[{...t,x:1}];updateVisualContactAnchor(a,g,.033);assert.deepEqual(a.point,old);assert.equal(a.finished,true);assert.equal(a.actor,null);
 const g2={enemies:[t]},b=createVisualContactAnchor(event,event,event.normal);updateVisualContactAnchor(b,g2,.016);
 t.x=55;updateVisualContactAnchor(b,g2,.016);assert.equal(b.finished,true);assert.deepEqual(b.point,old);
 const t3=actor(),c=createVisualContactAnchor(event,event,event.normal);updateVisualContactAnchor(c,{enemies:[t3]},.016);t3.hp=0;updateVisualContactAnchor(c,{enemies:[t3]},.016);assert.equal(c.actor,null);
 const mismatch=createVisualContactAnchor(event,event,event.normal);updateVisualContactAnchor(mismatch,{enemies:[{...actor(),form:'trooper'}]},.016);assert.equal(mismatch.finished,true);
 assert.equal(createVisualContactAnchor({...event,targetId:null},event,event.normal),null);
});
for(const low of [false,true])test('approved plasma stays on moving armour briefly; ejected material stays in world, fixed GPU batch (low='+low+')',()=>{
 const scene=new T.Scene(),target=actor(),g={enemies:[target]},burst=createEnemyLaserBurst(T,scene,low);
 const nodes=new Set(scene.children);burst.emit(event,new T.Color(0xff4099));burst.update(.016,g);
 let state=burst.contacts()[0];assert.equal(state.attached,true);const origin=state.ejection.slice();
 target.x=.3;burst.update(.033,g);state=burst.contacts()[0];near(state.anchor[0]-origin[0],.3);assert.deepEqual(state.ejection,origin);
 // The compact hold is unchanged; expanding vapour detaches as it fades.
 target.x=.5;burst.update(.045,g);const attached=burst.contacts()[0].anchor;burst.update(.09,g);target.x=.9;burst.update(.015,g);
 state=burst.contacts()[0];assert.deepEqual(state.anchor,attached);assert.equal(state.attached,false);
 for(let i=0;i<80;i++)burst.emit({...event,targetId:null,x:i*.1},new T.Color(0xff4099));
 burst.update(.016,g);assert.ok(burst.active<=(low?6:12));assert.equal(scene.children.length,nodes.size);
 for(const n of scene.children)assert.ok(nodes.has(n));
 burst.reset();assert.equal(burst.active,0);assert.equal(burst.attached,0);assert.equal(burst.contacts().length,0);
 burst.dispose();assert.equal(scene.children.length,0);
});
test('both laser and fictional melee use the existing contact profile and follow the actor without increasing particle count or adding projectiles',()=>{
 const target=actor(),game={enemies:[target],bullets:[]},scene=new T.Scene(),fx=createCampaignCombatEffects(T,scene,'lylu',{low:true});
 const body=meleeBodyContact(target,{x:0,z:0,elevation:0},'punch',{spheres:[{x:0,y:1.2,z:-2,r:.4,zone:'torso'}]});
 assert.equal(body.meleeVisual,true);assert.equal(body.weapon,'m12');assert.ok(impactVisualProfile(body,true).size<impactVisualProfile(event,true).size);
 fx.event(event);fx.event({type:'melee',hit:true,bodyImpact:body});fx.update(game,.016,new T.PerspectiveCamera());
 assert.equal(fx.stats().laser.enemyBursts,2);assert.equal(fx.stats().laser.attachedImpacts,2);
 target.x=.3;fx.update(game,.033,new T.PerspectiveCamera());assert.equal(fx.stats().laser.attachedImpacts,2);
 assert.equal(game.bullets.length,0);assert.equal(target.hp,100);fx.reset();assert.equal(fx.stats().laser.attachedImpacts,0);fx.dispose();
});
