import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
import * as T from '../dist/vendor/three.module.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {PROJECTOR_ANCHORS,projectorBay,pickProjector,projectorFade,createStandHologramProjectors} from '../dist/stand-hologram-projectors.js';
const testLoad=async()=>{const b=await fs.readFile(new URL('../dist/assets/stand/projector-head.glb',import.meta.url));return new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');};
const t=(id,x,z,born=0)=>({id,x,z,y:1.55,born,hologram:true,profile:{height:2.66,width:1.7,hover:0}});
test('12 anchors coincide with real transverse trusses and remain in separate baffle bays',()=>{assert.equal(PROJECTOR_ANCHORS.length,12);for(const a of PROJECTOR_ANCHORS){assert.ok(Math.abs((16.86-a.z)/6-Math.round((16.86-a.z)/6))<1e-8);assert.equal(projectorBay(a.z),a.bay);assert.ok(Math.abs(a.x)<=6&&a.y<=5.4&&a.y>5);} const used=new Set;for(let i=0;i<3;i++){const j=pickProjector(t(i,0,-12),used);assert.ok(j>=0);assert.equal(PROJECTOR_ANCHORS[j].bay,2);used.add(j);}assert.equal(pickProjector(t(4,0,-12),used),-1);});
test('projection rise and collapse, no hitbox or gameplay change',()=>{assert.equal(projectorFade(t(0,0,0),0),0);assert.equal(projectorFade(t(0,0,0),.45),1);assert.equal(projectorFade({...t(0,0,0),hit:true,hitAt:1},1.42),0);});
test('real authored fixture loads; three instance calls; beam follows actor, crosses bay by switching source and disappears',async()=>{
 const root=new T.Group(),api=createStandHologramProjectors(T,root,{compact:true,loader:testLoad}),sim={mode:'training',trainingActive:true,trainingDrill:'enemies',time:1,targets:[t(1,1,8),t(2,-4,-8),t(3,5,-39)]};
 assert.equal(await api.prepare(),true);api.update(sim);let s=api.stats();assert.equal(s.active,2);assert.equal(s.drawCalls,7);assert.equal(s.maxBeams,2);assert.deepEqual(s.activeIds[0].to,[1,1.55,8]);const first=s.activeIds[0].fixture;
 sim.targets[0].x=5;sim.targets[0].z=7;sim.targets[0].y=2.1;sim.targets[0].actor={elevation:1.2};api.update(sim);s=api.stats();assert.equal(s.activeIds[0].fixture,first);assert.deepEqual(s.activeIds[0].to,[5,2.1,7]);
 sim.targets[0].z=-15;api.update(sim);s=api.stats();assert.equal(PROJECTOR_ANCHORS[s.activeIds[0].fixture].bay,2);assert.notEqual(s.activeIds[0].fixture,first);
 sim.targets[0].hit=true;sim.targets[0].hitAt=1;sim.time=2;api.update(sim);s=api.stats();assert.ok(!s.activeIds.some(a=>a.id===1));sim.trainingDrill='targets';api.update(sim);assert.equal(api.stats().active,0);
 api.update(sim,{enabled:false});assert.equal(root.children[0].visible,false);api.dispose();assert.equal(root.children.length,0);
});
