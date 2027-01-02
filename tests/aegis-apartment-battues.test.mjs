import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {installEntryLaps} from '../dist/aegis-apartment-door-laps.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
const d={id:'aegis-apartment',z:11.9,x:0,y:0,width:3.3,axis:'z',manual:true};
test('battues obligatoires: continuité sur les quatre côtés, face cour et intérieure, sans chargement GLB',()=>{
 const s=createHideoutDoorState({doors:[d]}),root=new T.Group(),laps=installEntryLaps(T,root,s.states);
 root.updateMatrixWorld(true);assert.equal(root.children.length,3);
 const probes=[];
 for(let i=0;i<33;i++){const y=.015+2.55*i/32;for(const x of [-1.637,1.637,0])probes.push([x,y]);}
 for(let i=0;i<41;i++){const x=-1.63+3.26*i/40;probes.push([x,2.574],[x,.004]);}
 const hit=(x,y,side)=>new T.Raycaster(new T.Vector3(x,y,11.9+side*2),new T.Vector3(0,0,-side)).intersectObjects(root.children,false).length>0;
 for(const [x,y] of probes)for(const side of [-1,1])assert.ok(hit(x,y,side),'unsealed '+[x,y,side]);
 s.open(d.id);for(let i=0;i<15;i++)s.update(.05,{x:6,z:15});laps.sync();root.updateMatrixWorld(true);assert.equal(s.states[0].open,1);
 for(let i=0;i<19;i++)for(let j=0;j<13;j++)for(const side of [-1,1])assert.equal(hit(-1.60+3.20*i/18,.04+2.49*j/12,side),false,'open passage obstructed');
 for(const b of s.states[0].leaves)assert.ok(Math.abs(b.x)-b.hx>=d.width*.5);
 for(let i=0;i<100;i++)s.update(.05,{x:6,z:15});laps.sync();root.updateMatrixWorld(true);assert.equal(s.states[0].open,0);assert.ok(hit(0,1.1,1));laps.dispose();assert.equal(root.children.length,0);
});
test('les autres portes ne reçoivent pas de battue spécifique',()=>{
 assert.equal(installEntryLaps(T,new T.Group(),[{id:'armurerie'}]),null);
});
