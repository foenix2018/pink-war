import test from 'node:test';
import assert from 'node:assert/strict';
import {INTERCHANGE_BOUNDARY,INTERCHANGE_SECTIONS,interchangeAt} from '../dist/m03-interchange.js';
import {VAN_PATH,INTERACTIONS} from '../dist/m03-layout.js';

test('the cinematic deck never intersects the real ambulance, boards or the playable wall line',()=>{
 const cut=Math.min(...INTERCHANGE_SECTIONS.map(s=>s.x-s.w*.5-.8));
 assert.ok(cut>INTERCHANGE_BOUNDARY);
 assert.ok(VAN_PATH.every(p=>p.x<INTERCHANGE_BOUNDARY-2));
 for(const name of ['treuil','arrimage','regulation']){
  const p=INTERACTIONS.find(i=>i.id===name);assert.ok(p.x<INTERCHANGE_BOUNDARY-2);
 }
});
test('the opposite sibling appears during the collapse, with no replay when restoring the aftermath',()=>{
 assert.equal(interchangeAt(2.7,{collapsed:true,characterId:'ghju'}).hero,'lylu');
 assert.equal(interchangeAt(2.7,{collapsed:true,characterId:'lylu'}).hero,'ghju');
 assert.equal(interchangeAt(2.7,{collapsed:true}).contact,true);
 assert.equal(interchangeAt(0,{collapsed:true}).segments.every(x=>x.drop===0),true);
 assert.equal(interchangeAt(4,{collapsed:true}).segments.filter(s=>s.drop>5).length,2);
 const resumed=interchangeAt(null,{collapsed:true});assert.equal(resumed.done,true);assert.equal(resumed.contact,false);assert.equal(resumed.dust,0);
 assert.ok(interchangeAt(2,{reduced:true}).dust<interchangeAt(2).dust);
});
