import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createFunctionalProp} from '../dist/functional-props.js';
import {createEnclaveReceiver} from '../dist/m02-enclave-receiver.js';
import {extensionObstacles,INTERACTIONS} from '../dist/m02-extension-layout.js';

const M=Object.fromEntries(['plate','steel','dark','black','screenOff','white','amber','green','glass','paintedMetal'].map(n=>[n,new T.MeshStandardMaterial()]));
const consoleAt=extensionObstacles().find(o=>o.kind==='console');
const triangles=root=>{let n=0;root.traverse(m=>{if(m.isMesh)n+=(m.geometry.index?.count??m.geometry.attributes.position.count)/3;});return n;};
for(const low of [false,true])test('radio fits flat on its console, remains batched and keeps state visual only; low='+low,()=>{
 const {hx,hz,height:h}=consoleAt;
 const top=Math.min(h,.93)+.04;
 const tray=createFunctionalProp(T,'console',{w:hx*2,d:hz*2,h,low,M,clearTop:true});
 const legacy=createFunctionalProp(T,'console',{w:hx*2,d:hz*2,h,low,M});
 const own=createEnclaveReceiver(T,{top,low,M}),body=new T.Box3().setFromObject(own.root),counter=new T.Box3().setFromObject(tray);
 assert.ok(Math.abs(counter.max.y-body.min.y)<.002,JSON.stringify({body,counter}));
 assert.ok(body.min.x>-.35&&body.max.x<.35&&body.min.z>-.48&&body.max.z<.02,JSON.stringify(body));
 assert.ok(body.max.y<2 && body.max.y>1.92);
 assert.ok(triangles(own.root)<1650,triangles(own.root));
 assert.ok(triangles(own.root)+triangles(tray)<triangles(legacy)+850);
 assert.ok(own.meshCount<=7);
 assert.equal(own.screen.material,M.screenOff);
 own.setState(false,{available:true});assert.equal(own.screen.material,M.amber);
 own.setState(true);assert.equal(own.screen.material,M.green);
 own.setState(false,{available:false});assert.equal(own.screen.material,M.screenOff);
 assert.ok(INTERACTIONS.some(o=>o.id==='radio'&&o.x===32&&o.z===82.4));
 assert.ok(INTERACTIONS.some(o=>o.id==='batterie'&&o.x===31&&o.z===87.4));
});
