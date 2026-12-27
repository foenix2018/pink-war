import assert from 'node:assert/strict';
import {meleeBodyContact,readMeleeBodyImpact} from '../dist/melee-body-contact.js';
const player={x:0,z:0,elevation:0},target={id:3,form:'stalker',x:0,z:1.6,elevation:0,hp:100,radius:.4};
const spheres=[{x:0,y:1.4,z:1.6,r:.25,zone:'torso'},{x:0,y:.8,z:1.6,r:.19,zone:'limb'}];
for(const kind of ['butt','punch','kick']){
 const e=meleeBodyContact(target,player,kind,{spheres});
 assert.equal(e.type,'impact');assert.equal(e.weapon,'m12');assert.equal(e.targetId,3);assert.equal(e.meleeVisual,true);assert.equal(e.noDecal,true);
 assert.ok(e.z<target.z);assert.equal(e.zone,kind==='kick'?'limb':'torso');
 assert.ok(Math.abs(Math.hypot(e.normal.x,e.normal.y,e.normal.z)-1)<1e-8);
 assert.ok(Math.abs(e.normal.z+e.direction.z)<1e-8);
 assert.equal(e.bulletId,undefined);assert.equal(e.trailStart,undefined);
 assert.equal(readMeleeBodyImpact({type:'melee',hit:true,bodyImpact:e}),e);
 assert.equal(readMeleeBodyImpact({type:'melee',hit:false,bodyImpact:e}),null);
}
assert.equal(meleeBodyContact({...target,dummy:true},player,'punch',{spheres}),null);
assert.equal(meleeBodyContact(target,player,'punch',{shielded:true,spheres}),null);
assert.equal(meleeBodyContact({...target,hp:0},player,'punch',{spheres}),null);
assert.equal(meleeBodyContact({...target,defenceTurret:true},player,'punch',{spheres}),null);
assert.equal(readMeleeBodyImpact({type:'impact',hit:true,bodyImpact:{type:'impact',meleeVisual:true,x:0,y:0,z:0}}),null);
const coincident=meleeBodyContact({...target,z:0,form:undefined},player,'punch');
assert.ok([coincident.x,coincident.y,coincident.z].every(Number.isFinite));
assert.equal(target.hp,100);
console.log('PASS: zones visuelles, contact externe, direction, cibles invalides, bouclier, absence de projectile.');
