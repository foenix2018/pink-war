import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM15NyxArt} from '../dist/m15-nyx-art.js';
import {NYX_GENERATORS} from '../dist/m15-nyx.js';
const snapshot={x:125,z:-25,y:14,yaw:0,phase:1,coreOpen:false,action:'track',aim:null,
 clones:Array.from({length:3},(_,i)=>({index:i,x:120+i*4,z:-31,elevation:14,yaw:0})),isolated:[]};
test('NYX draws three distinct lightweight ghosts, a real articulated body, and physical terminals',()=>{
 const scene=new T.Scene(),art=createM15NyxArt(T,scene,{low:true});
 art.update(snapshot,2,2);
 const [root]=scene.children;
 assert.ok(root.visible);
 let meshes=0;root.traverse(o=>{if(o.isMesh)meshes++;});
 assert.ok(meshes<130);
 const [real,...rest]=root.children;
 assert.equal(real.position.x,125);
 assert.ok(real.children.some(o=>o.isGroup));
 const ghosts=rest.slice(0,3);
 assert.ok(ghosts.every(o=>o.visible&&o.children.every(m=>m.material.wireframe)));
 assert.equal(new Set(ghosts.map(o=>o.position.x)).size,3);
 for(const generator of NYX_GENERATORS){const p=root.getObjectByName(generator.label);assert.ok(p?.isGroup);assert.equal(p.position.x,generator.x);}
 // The wing lights and the combat visual state do not remain after the scene resets.
 art.reset();assert.equal(root.visible,false);
});
test('core colour and tell are rendered by the exact state used by NYX damage',()=>{
 const scene=new T.Scene(),art=createM15NyxArt(T,scene);
 art.update({...snapshot,phase:3,coreOpen:true,action:'exposed',clones:[]},2,2);
 const root=scene.children[0],real=root.children[0],core=real.children.find(o=>o.isMesh&&o.geometry.type==='OctahedronGeometry');
 assert.ok(core?.visible);
 art.update({...snapshot,phase:3,coreOpen:false,action:'charge',aim:{x0:125,z0:-25,x:126,z:-30},warn:.6,clones:[]},3,3);
 assert.equal(core.visible,false);
 const tell=root.children.find(o=>o.isMesh&&o.geometry.type==='PlaneGeometry');
 assert.ok(tell?.visible);
 const direction=new T.Vector3(0,1,0).applyQuaternion(tell.quaternion);
 assert.ok(direction.dot(new T.Vector3(1,0,-5).normalize())>.99);
});
