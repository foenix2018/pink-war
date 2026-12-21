import test from 'node:test';
import assert from 'node:assert/strict';
import {xrControllerSources,reconcileHandSources,syncTrackedHands,xrPad} from '../dist/xr-hands.js';
const pad=(buttons=[],axes=[0,0,0,0])=>({connected:true,mapping:'xr-standard',buttons,axes});
const source=(handedness,gamepad=pad())=>({handedness,gamepad,targetRayMode:'tracked-pointer',gripSpace:{},targetRaySpace:{}});
const mat=()=>({elements:Array(16).fill(0),fromArray(m){this.elements=[...m];}});
const pose={transform:{matrix:Array.from({length:16},(_,i)=>i)}};
test('Touch Plus supersedes hand tracking and gaze, one source per hand',()=>{
 const hand={...source('left',null),hand:{}},left=source('left'),right=source('right'),gaze={...source('right'),targetRayMode:'gaze'};
 const slots=[{source:hand},{source:right}];
 assert.deepEqual(xrControllerSources([hand,gaze,right,left]),[left,right]);
 reconcileHandSources(slots,[hand,gaze,right,left]);
 assert.equal(slots[0].source,left);assert.equal(slots[1].source,right);
 assert.equal(xrPad(source('left',{connected:false})),null);
});
test('grip loss does not block a live target ray; hidden sessions suppress tracking',()=>{
 const left=source('left'),entry={ray:{matrix:mat(),userData:{}},anchor:{matrix:mat()}};
 const session={inputSources:[left],visibilityState:'visible'};
 const frame={getPose(space){if(space===left.gripSpace)throw Error('Grip temporarily unavailable');return pose;}};
 syncTrackedHands([entry],session,frame,{});
 assert.equal(entry.tracked,true);assert.equal(entry.anchor.visible,true);assert.equal(entry.ray.matrix.elements[12],12);
 session.visibilityState='visible-blurred';
 syncTrackedHands([entry],session,frame,{});
 assert.equal(entry.tracked,false);assert.equal(entry.anchor.visible,false);
});
test('when both XR poses are lost, the held model does not remain a valid muzzle',()=>{
 const left=source('left'),entry={ray:{matrix:mat(),userData:{}},anchor:{matrix:mat()}};
 syncTrackedHands([entry],{inputSources:[left],visibilityState:'visible'},{getPose(){return null;}},{});
 assert.equal(entry.tracked,false);assert.equal(entry.anchor.visible,false);
});
