import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createArmorFeedback} from '../dist/armor-feedback.js';
import {loadRobotSamples} from '../dist/enemy-shutdown-audio.js';
import {audioMock} from './audio-mock.mjs';
import {createGrenadeExplosionV4} from '../dist/grenade-explosion-v4.js';

function visible(mesh,filter=()=>true){
 const m=new T.Matrix4(),v=new T.Vector3(),out=[];
 for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,m);v.setFromMatrixPosition(m);
  if(v.y>-90&&filter(i))out.push(v.clone());}
 return out;
}
test('flash is followed by visible orange flame, then clears on low and full quality',()=>{
 for(const quality of ['low','normal']){
  const scene=new T.Scene(),fx=createGrenadeExplosionV4(T,scene,{quality});
  const b=fx.spawn({x:0,y:.06,z:0,radius:7.5,groundY:0});
  fx.update(.055);assert.ok(visible(b.fire).length>0);
  const tint=new T.Color();b.fire.getColorAt(3,tint);assert.ok(tint.r>tint.g&&tint.g>tint.b);
  fx.update(.26);assert.equal(visible(b.fire,i=>i<3).length,0);assert.ok(visible(b.fire,i=>i>=3).length>3);
  assert.ok(visible(b.smoke,i=>i%4===0).length>5);
  assert.ok(visible(b.smoke,i=>i%4!==0).length>5);
  fx.update(.9);assert.equal(visible(b.fire).length,0);assert.equal(visible(b.smoke,i=>i%4===0).length,0);
  assert.ok(visible(b.smoke,i=>i%4!==0).length>5);
  assert.equal(fx.stats().draws,3);
  fx.dispose();assert.equal(scene.children.length,0);
 }
});
test('existing raised floor drives dust height and an airborne impact cannot create a hanging dust front',()=>{
 const scene=new T.Scene(),fx=createGrenadeExplosionV4(T,scene,{quality:'low'});
 const floor=fx.spawn({x:0,y:8.06,z:0,groundY:8,radius:7.5});
 const air=fx.spawn({x:10,y:15,z:0,groundY:8,radius:7.5});
 fx.update(.35);
 const dust=visible(floor.smoke,i=>i%4===0);
 assert.ok(dust.length>0&&dust.every(v=>v.y>8&&v.y<8.6));
 assert.equal(visible(air.smoke,i=>i%4===0).length,0);
 assert.ok(visible(air.smoke,i=>i%4!==0).length>5);
 fx.dispose();
});

test('both grenade variants use the layered detonation on their game event',async()=>{
 for(const kind of [undefined,'launcher']){
  const {ctx,calls}=audioMock(),scene=new T.Scene();
  ctx.decodeAudioData=async()=>({duration:3});
  await loadRobotSamples(ctx,async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(16)}));
  const fx=createArmorFeedback({T,scene,low:true,audio:()=>ctx,listener:()=>({x:3,z:4})});
  fx.handle({type:'charge-blast',kind,x:0,y:.06,z:0,radius:kind?5.5:7.5});
  assert.equal(calls.oscillators,0);
  assert.equal(calls.buffers,0);
  assert.equal(calls.starts,2);
  assert.equal(scene.children.filter(o=>o.isInstancedMesh).length,3);
  fx.dispose();
 }
});
