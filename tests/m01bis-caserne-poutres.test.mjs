import test from 'node:test';
import assert from 'node:assert/strict';
import {CASERNE_STEEL} from '../dist/m01bis-caserne-poutres-mesh.js';
import {M01_HANGAR_TRANSOM} from '../dist/m01bis-station-seams.js';

test('Caserne cladding meets the floor and roof, but never narrows the active door',()=>{
 const points=CASERNE_STEEL.flatMap(x=>x[0]);
 assert(points.some(([,y])=>y<.10)&&points.some(([,y])=>y>7.30));
 for(const [x,y,z] of points){
  assert(Math.abs(x)<13&&z>=-13.35&&z< -13.1);
  if(y<3.51)assert(Math.abs(x)>1.77,'steel obstructs the original door');
 }
 assert(M01_HANGAR_TRANSOM.bottom>3.5);
});
