import test from 'node:test';import assert from 'node:assert/strict';import {m02AcousticMix} from '../dist/m02-acoustics.js';import {PBR_ASSETS} from '../dist/level2-materials.js';
test('M02 distinct local material families',()=>{for(const k of ['clinic','wornTile','brushedPlate'])assert.equal(PBR_ASSETS[k].local,'ligne9');assert.equal(PBR_ASSETS.paintedPanel.asset,'rusty_painted_metal');});
test('M02 powered enclave, vault and occlusion',()=>{const p={x:20,z:85};assert.equal(m02AcousticMix(p).gain,0);assert.equal(m02AcousticMix(p,0,{enclave:true}).id,'dispensaire');assert.ok(m02AcousticMix(p).shelter>.9);const v={x:-27,z:-89};assert.equal(m02AcousticMix(v).id,'coffre');assert.ok(m02AcousticMix(v,0,{obstacles:[{height:2}],trace:()=>.5}).gain<m02AcousticMix(v).gain);});

test('M02 spatializes a vent on the correct side after rotating the camera', () => {
  const listener = {x:-30,z:-93};
  const facingWest = m02AcousticMix(listener, Math.PI/2);
  const facingEast = m02AcousticMix(listener, -Math.PI/2);
  assert.equal(facingWest.id, 'coffre');
  assert.ok(facingWest.pan < -.5);
  assert.ok(facingEast.pan > .5);
  assert.equal(facingWest.gain, facingEast.gain);
});
