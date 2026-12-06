import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {REFUGE_GLAZING as W,REFUGE_WINDOW_PLATE,refugeWindowCrop} from '../dist/refuge-window-panorama.js';

const sample=(eye,dx,dy)=>{
 const k=refugeWindowCrop(eye),z=Math.max(.46,eye.z-W.z);
 return [k.u+k.x*(eye.x+dx*z-W.left)/W.width,k.v+k.y*(eye.y+dy*z-W.bottom)/W.height];
};
test('approaching the actual glass does not zoom into the same few pixels',()=>{
 for(const x of [-3.6,0,3.8])for(const rx of [-1.4,0,1.4])for(const ry of [-.50,0,.70]){
  const near=sample({x,y:1.66,z:-11.03},rx,ry),far=sample({x,y:1.66,z:-6.15},rx,ry);
  for(let i=0;i<2;i++){assert.ok(Math.abs(near[i]-far[i])<1e-10);assert.ok(near[i]>0&&near[i]<1);}
 }
});
test('photographic plate is small, and only the outdoor mode uses the old city',()=>{
 const asset=new URL('../dist/assets/hideout/'+REFUGE_WINDOW_PLATE,import.meta.url);
 assert.ok(statSync(asset).size<240_000);assert.equal(readFileSync(asset).toString('ascii',8,12),'WEBP');
 const art=readFileSync(new URL('../dist/hideout-art.js',import.meta.url),'utf8');
 const entry=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
 assert.match(art,/createHideoutCity\(materials,\{low,windowPass:false\}\)/);
 assert.doesNotMatch(art,/panorama\.map\s*=\s*city\.texture/);
 assert.match(entry,/wideView\|\|refugeSkyVisible/);
});
