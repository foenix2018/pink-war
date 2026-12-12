import test from 'node:test';
import assert from 'node:assert/strict';
import {FORGE_SHIELD_MESH} from '../dist/m19bis-forge-shield-mesh.js';
import {heatShieldPose} from '../dist/m19bis-forge-heat-shield.js';
import {VATS,FORGE_DECK,FORGE_FLOOR} from '../dist/m19bis-forge-plan.js';

test('forge shields stay west of the pour, below and away from the playable catwalk',()=>{
 let faces=0;
 for(const [pts,idx] of Object.values(FORGE_SHIELD_MESH)){
  assert.equal(pts.length%3,0);
  assert.ok(idx.every(i=>i>=0&&i<pts.length/3));
  for(const vat of VATS){
   const {x,y,scale}=heatShieldPose(vat,FORGE_FLOOR+1.67);
   for(let i=0;i<pts.length;i+=3){
    assert.ok(x+pts[i]*scale<vat.x-.7);
    assert.ok(x+pts[i]*scale<FORGE_DECK.x-FORGE_DECK.hx);
    assert.ok(y+pts[i+1]*scale<FORGE_DECK.y-1.0);
   }
  }
  faces+=idx.length/3;
 }
 assert.ok(faces<1500);
});
