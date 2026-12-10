import {REFUGE_CAMP} from './m12-refuge-shell-plan.js';

const shelter=REFUGE_CAMP.find(s=>s.id==='m12-triage');
// Worktop under the rear window; preserve the doorway and both cot approaches.
export const INFIRMARY=Object.freeze({
 x:shelter.x,y:shelter.y,z:shelter.z,
 console:Object.freeze({u:0,v:-2.09,w:1.55,d:.54,h:1.01}),
 lights:Object.freeze([-1.66,1.66].map(u=>Object.freeze({u,v:-.99,h:3.076})))
});
export function m12InfirmaryColliders(){
 const {x,y,z,console:c}=INFIRMARY;
 return [{kind:'meuble de soins AEGIS',x:x+c.u,y,z:z+c.v,hx:c.w/2,hz:c.d/2,height:c.h,navPad:.08}];
}
