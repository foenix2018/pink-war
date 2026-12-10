import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createRebuiltCombatFeedback,removeRebuiltRobot} from '../dist/rebuilt-combat-feedback.js';
import {createHitFeedback} from '../dist/hit-feedback.js';

test('a destroyed flying robot falls onto the real lower floor, not an assumed height',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),fx=createRebuiltCombatFeedback(T,scene,camera,'ghju',{low:true});
 const robot=new T.Group();robot.position.set(1,8,2);scene.add(robot);
 const game={bullets:[],groundHeight:(x,z,y)=>{assert.deepEqual([x,z,y],[1,2,8]);return 3.2;},
  events:[{type:'kill',id:7,form:'probe',x:1,y:8.3,z:2}]};
 assert.ok(removeRebuiltRobot(scene,robot,game,7,fx));
 assert.equal(robot.parent,scene);assert.equal(fx.stats().robots.falling,1);
 assert.ok(fx.stats().robots.chunks>0);
 let landed=false;
 for(let i=0;i<100;i++){fx.update(game,.04);assert.ok(robot.position.y>=3.2);landed||=robot.position.y===3.2;}
 assert.ok(landed);assert.equal(robot.parent,null);
});

test('a patrol removed at a checkpoint does not fake an explosion; a real blast uses the mobile effect',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),fx=createRebuiltCombatFeedback(T,scene,camera,'lylu',{low:true});
 const robot=new T.Group();scene.add(robot);
 const game={bullets:[],events:[{type:'kill',id:99}],groundHeight:()=>1};
 assert.equal(removeRebuiltRobot(scene,robot,game,7,fx),false);
 assert.equal(robot.parent,null);assert.equal(fx.stats().robots,undefined);
 fx.event({type:'charge-blast',x:4,y:2,z:5,radius:5},game);fx.update(game,.025);
 assert.equal(fx.stats().grenades.active,1);
 assert.ok(fx.stats().grenades.firePerBlast>0);
 assert.equal(fx.stats().grenades.draws,3);
});

test('hit, shield and companion damage have different confirmation; no false confirmation',()=>{
 const camera=new T.PerspectiveCamera(),hud=createHitFeedback(T,camera,{shieldCue:true});
 assert.equal(hud.hit({type:'hit',damage:10,playerSource:false}),false);
 assert.ok(hud.hit({type:'hit',zone:'shield',damage:0,absorbed:11}));
 assert.equal(hud.mesh.material.color.getHex(),0x75d9ff);
 assert.ok(hud.hit({type:'hit',zone:'head',damage:22,playerSource:true}));
 assert.equal(hud.mesh.material.color.getHex(),0xffcf7a);
 hud.update(.19);assert.equal(hud.mesh.visible,false);hud.dispose();
});

test('the FPS flash follows the drawn barrel without editing the simulated shot origin',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),fx=createRebuiltCombatFeedback(T,scene,camera,'ghju',{low:true});
 const game={bullets:[]},origin=Object.freeze({x:0,y:1.6,z:0});
 fx.event({type:'shot',weapon:'r9',origin,bulletId:1},game,{x:.18,y:1.4,z:-.4});
 const lights=[];scene.traverse(o=>{if(o.isPointLight&&o.intensity>0)lights.push(o);});
 assert.equal(lights.length,1);assert.deepEqual(lights[0].position.toArray(),[.18,1.4,-.4]);
 assert.deepEqual(origin,{x:0,y:1.6,z:0});
});

test('scripted defenses can burst without taking ownership away from their authored collapse',async()=>{
 const {createEnemyDestructionFX}=await import('../dist/enemy-destruction-fx.js');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),sound=[];
 const fx=createEnemyDestructionFX(T,scene,{camera,low:true,onSound:(kind,source)=>sound.push([kind,source.form])});
 assert.ok(fx.burstAt({id:42,x:1,y:6,z:2,form:'probe'},1));
 assert.equal(fx.stats().falling,0);
 assert.equal(fx.stats().explosions,1);
 assert.ok(fx.stats().chunks>0);assert.deepEqual(sound,[['blast','probe']]);
 for(let i=0;i<130;i++)fx.update(.04);
 assert.equal(fx.stats().explosions,0);
 fx.dispose();
});
