import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {filmPixelRatio,detailGrain,createFilmSurfacePack,morningRoofUses,dressMorningRoofs} from '../dist/m20-film-detail.js';

test('cutscene renders more native pixels without changing a low/VR game buffer or exceeding the phone budget',()=>{
 const w=844,h=390,phone={phone:true},r=filmPixelRatio(phone,3,w,h,.84,'auto');
 assert.ok(r>=2);assert.ok(w*h*r*r<=1550000.01);
 assert.equal(filmPixelRatio(phone,3,w,h,.84,'low'),.84);
 assert.equal(filmPixelRatio(phone,3,w,h,.82,'performance'),.82);
 assert.equal(filmPixelRatio({headset:true},3,w,h,.82,'auto'),.82);
 assert.equal(filmPixelRatio({},1,1920,1080,.95,'high'),1);
 assert.ok(filmPixelRatio({},2,1700,1320,1,'auto')**2*1700*1320<=2850000.01);
});

test('one shared PBR pack provides periodic normal/colour maps and can be disposed',()=>{
 for(const a of [0,.38,.76,1]) {
  const x=detailGrain(a,.237),y=detailGrain(a+1,.237);
  assert.ok(Math.abs(x.value-y.value)<1e-10);assert.ok(Math.abs(x.height-y.height)<1e-10);
 }
 const p=createFilmSurfacePack(T,{compact:true}),m=new T.MeshStandardMaterial();
 p.apply(m,{strength:.57});
 assert.equal(p.size,256);assert.equal(m.normalMap,p.relief);assert.equal(m.map,p.color);
 assert.equal(m.map.colorSpace,T.SRGBColorSpace);assert.equal(m.normalMap.colorSpace,T.NoColorSpace);
 assert.ok(new Set(p.relief.image.data).size>=50);
 let released=0;for(const x of [p.relief,p.color])x.addEventListener('dispose',()=>released++);
 p.dispose();assert.equal(released,2);
});

test('new roof utilities use their actual slab elevation and leave distant buildings unchanged',()=>{
 const b=(row,col,i,service)=>({row,col,i,top:15,service,at:()=>({x:4,z:5,w:8,d:10})});
 const all=[b(1,2,2,true),b(3,7,5,false),b(2,7,9,false),b(2,13,8,false)];
 assert.equal(morningRoofUses(all).length,2);
 const detail=[];
 const out=dressMorningRoofs(all,(...p)=>detail.push(p),{frame:'frame',solar:'glass',black:'black',gravel:'block'});
 assert.deepEqual(out,{panels:3,vents:2});
 assert.ok(detail.every(([,x,y,z,w,h,d])=>y-h*.5>=15&&Math.abs(x-4)+w/2<=4&&Math.abs(z-5)+d/2<=5));
});
