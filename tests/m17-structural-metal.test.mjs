import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {STRUCTURAL_METAL,structuralMetalUV,createM17StructuralSky} from '../dist/m17-structural-metal.js';
import {attachFreightRearWalls} from '../dist/m17-fret-back-walls.js';
import {ZONES} from '../dist/m17-zones-data.js';

const asset=(file)=>readFileSync(new URL('../dist/assets/m17/'+file,import.meta.url));
test('l’acier et la peinture n’utilisent pas la même finition ni un gris uniforme',()=>{
 const [steel,paint]=['Acier porteur Vesper','Acier jaune'].map(n=>STRUCTURAL_METAL[n]);
 assert.notEqual(steel,paint);
 assert.notDeepEqual(structuralMetalUV(steel,4,8,-40,1),structuralMetalUV(paint,4,8,-40,1));
 const loader=readFileSync(new URL('../dist/m17-zones.js',import.meta.url),'utf8');
 assert.match(loader,/roughnessMap:orm,metalnessMap:orm/);
 assert.match(loader,/wrapS=t.wrapT=T.ClampToEdgeWrapping/);
 assert.match(loader,/envMap:structuralSky/);
 for(const axis of [0,1,2])for(const finish of [0,1,2,3]){
  const uv=structuralMetalUV(finish,4,7,-115,axis);
  assert.ok(uv[0]>finish%2/2&&uv[0]<(finish%2+1)/2&&uv[1]>Math.floor(finish/2)/2&&uv[1]<(Math.floor(finish/2)+1)/2);
 }
 let size=0;
 for(const n of ['base','orm','normal']){
  const b=asset('metal-structure-'+n+'-compact.webp');assert.equal(b.toString('ascii',8,12),'WEBP');size+=b.length;
 }
 assert.ok(size<365*1024);
 const sky=createM17StructuralSky(T);
 assert.equal(sky.mapping,T.EquirectangularReflectionMapping);
 const a=sky.image.data;
 let bright=0,dark=Infinity;
 for(let i=0;i<a.length;i+=4){const v=T.DataUtils.fromHalfFloat(a[i]);bright=Math.max(bright,v);dark=Math.min(dark,v);}
 assert.ok(bright>dark*4);sky.dispose();
});
test('les traversées, éclairages et modèles ferroviaires originaux gardent leur place',()=>{
 for(const [i,sha] of [[4,'d82d9c68333ead70254fea9dfc8406088d390b17b6e63b51b044feba508edb0b'],
  [5,'bb8b07bab4ddc4526c6a1a652fd3741c088529c755362f8878adf4e2af9f0348']]){
  const z=ZONES[i],b=gunzipSync(asset('zone-'+(i+1)+'.glb.gz'));
  assert.equal(z.bytes,b.length);
  assert.equal(createHash('sha256').update(JSON.stringify([z.colliders,z.lights])).digest('hex'),sha);
 }
 assert.equal(createHash('sha256').update(asset('zone-6.glb.gz')).digest('hex'),'d21cc0d7bf3f2b8876ad6c5517b4a6096733597d88bb2baba86f9e1afc69a7cb');
});
test('les pignons côté voies portent les combles mais la rue centrale reste ouverte',()=>{
 const g=new T.Group();g.position.y=12;attachFreightRearWalls(T,g);g.updateMatrixWorld(true);
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(1,0,0),0,11);
 for(const z of [-124,-106]){
  ray.ray.origin.set(28,19,z);
  assert.ok(ray.intersectObject(g,true).some(a=>Math.abs(a.point.x-32)<.01));
 }
 ray.ray.origin.set(28,13.8,-115);
 assert.deepEqual(ray.intersectObject(g,true),[]);
 assert.ok(g.userData.triangles<1990);
});
