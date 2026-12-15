import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {makeM07PlantViewGate,syncM07Device} from '../dist/m07-render-cost.js';

test('forest visibility is not rebuilt while a viewpoint stays fixed',()=>{
 const g=makeM07PlantViewGate(),camera=new T.PerspectiveCamera();
 for(let i=0;i<180;i++)g.shouldRefresh(camera,1/60,1.52);
 assert.equal(g.count(),1);
 camera.position.y=.2;
 assert(g.shouldRefresh(camera,1/60,1.52));
 assert(g.shouldRefresh(camera,1/60,1.57));
 assert.equal(g.count(),3);
});

test('walking, a sudden turn, and a forced teleport all refresh the forest view',()=>{
 const g=makeM07PlantViewGate(),camera=new T.PerspectiveCamera();
 assert(g.shouldRefresh(camera,1/60,1.52));
 let changed=false;
 for(let i=0;i<9;i++){camera.position.x+=.04;changed=g.shouldRefresh(camera,1/60,1.52)||changed;}
 assert(changed);
 camera.rotation.y=.35;
 let turn=false;
 for(let i=0;i<4;i++)turn=g.shouldRefresh(camera,1/60,1.52)||turn;
 assert(turn);
 camera.position.z=-59;
 assert(g.shouldRefresh(camera,0,1.52,true));
});

test('world switches are updated at state transitions; documents remain accessible',()=>{
 const received=[],station={setState:(...state)=>received.push(state)};
 const door={it:{},done:false,available:false,station};
 const doc={it:{log:'contact'},done:false,available:false,station};
 assert(syncM07Device(door));assert(!syncM07Device(door));
 door.available=true;assert(syncM07Device(door));
 door.done=true;assert(syncM07Device(door));assert(!syncM07Device(door));
 assert(syncM07Device(doc));
 assert.deepEqual(received,[[false,false],[false,true],[true,true],[false,true]]);
});
