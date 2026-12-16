import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {makeM01Sky} from '../dist/m01bis-sky.js';

test('N1 sky is a seamless, translation-independent scene panorama',()=>{
 let data;
 const doc={createElement:()=>({getContext:()=>({createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:im=>{data=im.data;}})})};
 const tex=makeM01Sky(T,doc);
 assert.equal(tex.mapping,T.EquirectangularReflectionMapping);
 assert.equal(tex.colorSpace,T.SRGBColorSpace);
 assert.equal(tex.image.width,512);
 assert.equal(tex.image.height,256);
 for(let y=0;y<256;y++)for(let c=0;c<3;c++)
  assert.ok(Math.abs(data[(y*512)*4+c]-data[(y*512+511)*4+c])<7);
});
