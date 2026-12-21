import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createMissionXR} from '../dist/mission-xr.js';

const ident=new T.Matrix4().toArray();
const pose={transform:{matrix:ident}};
const source=hand=>({handedness:hand,targetRaySpace:{hand},gamepad:{buttons:Array.from({length:6},()=>({pressed:false})),axes:[0,0,0,0]}});
const press=(s,i,pressed=true)=>{s.gamepad.buttons[i].pressed=pressed;};
async function mission(t,{startup,blurBefore=false}={}){
 const descriptors=new Map();
 function stub(name,value){descriptors.set(name,Object.getOwnPropertyDescriptor(globalThis,name));Object.defineProperty(globalThis,name,{value,configurable:true,writable:true});}
 t.after(()=>{for(const [n,d] of descriptors){if(d)Object.defineProperty(globalThis,n,d);else delete globalThis[n];}});
 const left=source('left'),right=source('right'),rays=[new T.Group(),new T.Group()];
 class SimSession extends EventTarget{visibilityState=blurBefore?'visible-blurred':'visible';inputSources=[right,left];async end(){this.dispatchEvent(new Event('end'));}focus(next){this.visibilityState=next;this.dispatchEvent(new Event('visibilitychange'));}}
 const session=new SimSession(),ctx=new Proxy({},{get:()=>()=>{}});
 stub('isSecureContext',true);
 stub('navigator',{xr:{requestSession:async()=>session}});
 stub('document',{createElement:()=>({getContext:()=>ctx}),body:{classList:{add(){},remove(){}}}});
 stub('Path2D',class{});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera();scene.add(camera);
 let loop=null,exits=0,resumes=0,paused=false;
 const renderer={isWebGLRenderer:true,setAnimationLoop:fn=>{loop=fn;},xr:{getReferenceSpace:()=>({}),getController:i=>rays[i],updateCamera(){},setReferenceSpaceType(){},setSession:startup|| (async()=>{})}};
 const game=new ArenaGame([],()=>.5);game.wave=7;game.nextWave=-1;game.toSpawn=0;game.ownedWeapons.add(3);game.selectWeapon(3);game.cooldown=0;game.drainEvents();
 const api=createMissionXR({getWorld:()=>({T,game,scene,camera,renderer,createGun:()=>new T.Group(),createHand:()=>new T.Group()}),
 onFrame(){},isPaused:()=>paused,onPause:()=>{paused=true;},onResume:()=>{paused=false;resumes++;},onExit:()=>{exits++;}});
 const input=(getPose=()=>pose)=>api.input({getPose},.016);
 return {api,session,left,right,game,input,renderer,camera,scene,paused:()=>paused,loop:()=>loop,resumes:()=>resumes,exits:()=>exits};
}

test('campaign: a momentarily lost muzzle cancels stored charge, not the player’s movement',async t=>{
 const m=await mission(t);await m.api.enter();m.input();
 press(m.right,0);m.left.gamepad.axes[3]=-1;assert.equal(m.input().fire,true);
 const origin={x:0,y:1.4,z:0},dir={x:0,y:0,z:-1};
 const ammo=m.game.ammo[3];m.game.charge=.5;m.game.triggerHeld=true;
 const missing=m.input(space=>space.hand==='right'?null:pose);
 assert.equal(missing.fire,false);assert.equal(missing.z,-1);assert.equal(m.paused(),false);
 m.game.trigger(missing.fire,.016,origin,dir);assert.equal(m.game.ammo[3],ammo);
 assert.equal(m.input().fire,false);press(m.right,0,false);m.input();
 press(m.right,0);assert.equal(m.input().fire,true);
 // A real release with valid tracking still fires the partial charge.
 m.game.charge=.5;m.game.triggerHeld=true;press(m.right,0,false);
 m.game.trigger(m.input().fire,.016,origin,dir);assert.equal(m.game.ammo[3],ammo-1);
 await m.api.exit();
});
test('campaign: held pause and trigger do not resume or fire after the system menu',async t=>{
 const m=await mission(t);await m.api.enter();m.input();
 press(m.left,4);press(m.right,0);
 m.session.focus('visible-blurred');assert.equal(m.paused(),true);m.input();
 m.session.focus('visible');assert.equal(m.input().fire,false);assert.equal(m.paused(),true);
 press(m.left,4,false);m.input();press(m.left,4);assert.equal(m.input().fire,false);assert.equal(m.paused(),false);
 press(m.right,0,false);m.input();press(m.right,0);assert.equal(m.input().fire,true);
 await m.api.exit();
});
test('campaign startup: an ended XR session cannot restart its render loop after setSession resolves',async t=>{
 let release,started;
 const awaiting=new Promise(r=>{started=r;});
 const m=await mission(t,{startup:()=>new Promise(r=>{release=r;started();})});
 const entering=m.api.enter();await awaiting;await m.session.end();release();await entering;
 assert.equal(m.api.active,false);assert.equal(m.loop(),null);assert.equal(m.resumes(),0);
 assert.equal(m.exits(),1);assert.equal(m.camera.parent,m.scene);assert.equal(m.renderer.xr.enabled,false);
});
