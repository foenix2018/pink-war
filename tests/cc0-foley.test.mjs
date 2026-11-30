import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {createSurfaceSteps,walkingSurface,SURFACE_CLIPS} from '../dist/surface-steps.js';
test('Every registered foley clip is local',()=>{
 for(const file of Object.values(SURFACE_CLIPS).flat())assert.ok(existsSync(new URL('../dist/'+file,import.meta.url)),file);
});
test('Concrete variants cycle without repeats and surface metadata takes precedence',async()=>{
 const used=[],param=()=>({value:0}),node=()=>({connect(){},disconnect(){},gain:param(),pan:param(),frequency:param()});
 const ctx={state:'running',currentTime:0,decodeAudioData:async(data)=>({duration:.2,id:data.id}),createGain:node,createBiquadFilter:node,createStereoPanner:node,createBufferSource(){return {...node(),playbackRate:param(),start(){used.push(this.buffer.id)},stop(){this.onended?.();}}}};
 const bank=createSurfaceSteps(ctx,{fetchFile:async(url)=>({ok:true,arrayBuffer:async()=>({id:url.href})})});
 await bank.load();for(let i=0;i<8;i++)assert.equal(bank.play('concrete',{destination:{}}),true);
 assert.equal(new Set(used.slice(0,4)).size,4);assert.deepEqual(used.slice(0,4),used.slice(4));assert.ok(used.every((v,i)=>!i||v!==used[i-1]));
 assert.equal(walkingSurface({player:{x:0,z:0,elevation:4},obstacles:[],surfacesAt:()=>[{height:4,material:'wood'}]}),'wood');
 bank.dispose();assert.equal(bank.play('concrete',{destination:{}}),false);
});
