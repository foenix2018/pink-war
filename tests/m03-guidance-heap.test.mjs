import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createM03Guidance} from '../dist/m03-guidance.js';

test('guidance retains the baseline detour and switches sides when the ambulance moves',()=>{
 const router=createM03Guidance({grid:{x0:0,z0:0,w:25,h:25,cell:1}});
 const wall={x:10,z:9,hx:.15,hz:7,height:5},shed={x:17,z:18,hx:.6,hz:2,height:5};
 const van={van:true,x:10,z:19,hx:1.15,hz:2.9,height:3},scene=[wall,shed,van];
 const from={x:4,z:9,elevation:0},target={x:20,z:9,y:0};
 assert.deepEqual(router.waypoint(from,target,scene),{x:10,z:1,y:0,length:24.3846});
 van.z=1;
 assert.deepEqual(router.waypoint(from,target,scene),{x:10,z:17,y:0,length:24.3846});
 van.z=19;
 assert.deepEqual(router.waypoint(from,target,scene),{x:10,z:1,y:0,length:24.3846});
});
