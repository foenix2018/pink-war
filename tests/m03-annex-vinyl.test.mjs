import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M03_INLAYS,M03_ANNEX_ROLL_SEAMS,m03AnnexVinylTexture,m03GroundSurface,buildM03FloorFinish} from '../dist/m03-floor-finish.js';

test('annex uses a deterministic, fine, color-neutral embedded grain with stable filtering',()=>{
 const map=m03AnnexVinylTexture(T),b=m03AnnexVinylTexture(T),{data,width,height}=map.image;
 assert.ok(map.isDataTexture&&map.generateMipmaps);
 assert.equal(map.colorSpace,T.SRGBColorSpace);
 assert.equal(map.minFilter,T.LinearMipmapLinearFilter);
 assert.equal(map.wrapS,T.RepeatWrapping);
 assert.equal(map.wrapT,T.RepeatWrapping);
 assert.deepEqual([width,height],[128,128]);
 assert.deepEqual(data,b.image.data);
 let lo=255,hi=0,flakes=0;
 for(let i=0;i<data.length;i+=4){
  assert.deepEqual([data[i+1],data[i+2],data[i+3]],[data[i],data[i],255]);
  lo=Math.min(lo,data[i]);hi=Math.max(hi,data[i]);
  if(data[i]<225)flakes++;
 }
 assert.ok(lo>=190&&hi<=255);
 assert.ok(flakes>width*height*.035&&flakes<width*height*.055);
 map.dispose();b.dispose();
});

test('vinyl sheet and guidance band reuse one batch and preserve the original floor datum and sounds',()=>{
 const a=M03_INLAYS.filter(p=>p.area==='annexe'), [rim,sheet,lane] = a;
 assert.deepEqual([rim.x1,rim.x2,rim.z1,rim.z2,rim.y],[-43.9,-14.5,14,50,.043]);
 assert.deepEqual([lane.x1,lane.x2,lane.z1,lane.z2,lane.y],[-27.5,-25.5,15,50,.048]);
 assert.equal(sheet.y,.046);
 assert.equal(sheet.material,lane.material);
 assert.notEqual(sheet.tint,lane.tint);
 for(const p of M03_ANNEX_ROLL_SEAMS){
  assert.equal(p.material,'vinylBorder');
  assert.ok(p.x2-p.x1<.013&&p.x1>=sheet.x1&&p.x2<=sheet.x2&&p.z1>=sheet.z1&&p.z2<=sheet.z2);
  assert.ok(p.y>.046&&p.y<.049);
  assert.equal(m03GroundSurface({x:(p.x1+p.x2)/2,z:(p.z1+p.z2)/2}),'concrete');
 }
 assert.equal(m03GroundSurface({x:-14.75,z:30}),'metal','visitable sill');
 const loaded=[];
 const Faux={...T,TextureLoader:class{load(url){loaded.push(url);return new T.Texture();}}};
 const root=new T.Group();
 buildM03FloorFinish(Faux,root,{low:false,rich:true});
 const group=root.children[0], vinyl=group.children.filter(o=>o.material.map?.isDataTexture);
 assert.equal(vinyl.length,1);
 const [v]=vinyl;
 assert.ok(v.material.vertexColors&&v.material.metalness===0&&!v.material.normalMap);
 assert.equal(v.geometry.attributes.color.count,8);
 assert.equal(v.geometry.index.count,12);
 const weld=group.children.find(o=>o.material.name==='soudures et rives de l’annexe');
 assert.equal(weld.geometry.index.count,6*(1+M03_ANNEX_ROLL_SEAMS.length));
 assert.ok(loaded.every(path=>!path.includes('vinyle')));
});
