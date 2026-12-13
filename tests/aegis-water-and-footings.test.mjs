import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {northDistrictRock,NORTH_DISTRICT as D,paintNorthDistrict,createNorthProfiles} from '../dist/m12-north-district.js';
import {M12_RESERVOIR_HEIGHT as water} from '../dist/m12-perimeter-mist.js';
import {pavementTone,pavementGrain} from '../dist/aegis-pavement.js';
import {createNeriticSurface,RESERVOIR_WAVES} from '../dist/neritic-surface.js';

test('les bâtiments bas et le relais reposent sur une assise continue sous le lac',()=>{
 for(const compact of [false,true]){
  const g=northDistrictRock(T,{compact}),m=new T.Mesh(g,new T.MeshBasicMaterial()),ray=new T.Raycaster();
  const direction=new T.Vector3(0,-1,0),b=new T.Box3().setFromObject(m);assert.ok(b.min.y<water-8);
  const boxes=[],profiles=[];
  const stats=paintNorthDistrict({box:(...a)=>boxes.push(a),prism:(...a)=>profiles.push(a),beam:()=>{}},{compact});
  assert.equal(stats.buildings,10);
  const [,,,sw,sh,sd]=boxes[0],street=boxes[0][1]+sh/2;
  for(const [x,z,w,d] of [...D.sites,[D.ordres.x,D.ordres.z,D.ordres.w,D.ordres.d]]){
   for(const a of [-1,1])for(const c of [-1,1]){
    const X=x+a*w/2,Z=z+c*d/2;
    assert.ok(Math.abs(X-D.x)<sw/2&&Math.abs(Z-D.z)<sd/2);
    ray.set(new T.Vector3(X,22,Z),direction);
    const y=ray.intersectObject(m)[0]?.point.y;
    assert.ok(y>street-sh&&y<street);
   }
   const shell=profiles.find(p=>p[0]===x&&p[1]===z&&p[2]===d);
   assert.ok(shell, 'vrai volume de bâtiment');
   const min=Math.min(...shell[3].map(p=>p[1]));
   assert.ok(boxes.some(b=>b[0]===x&&b[2]===z&&b[3]>=w&&b[1]-b[4]/2<street&&b[1]+b[4]/2>=min));
  }
  assert.ok(g.index.count/3<1100);g.dispose();m.material.dispose();
 }
});
test('les profils des bâtiments sont différenciés, fermés et groupés pour le rendu',()=>{
 const mat=new T.MeshBasicMaterial(),mats=new Proxy({},{get:()=>mat});
 assert.equal(new Set(D.sites.map(s=>s[5])).size,5);
 assert.ok(D.sites.every(([, ,w,,h,,rise])=>w>h*1.27&&rise>=3));
 for(const compact of [true,false]){
  const group=new T.Group(),{prism,build}=createNorthProfiles(T,group,mats);
  paintNorthDistrict({box:()=>{},prism,beam:()=>{}},{compact});
  const p=build();
  assert.ok(p.batches<=8&&p.triangles<4500);
  assert.ok(group.children.every(obj=>obj.geometry.attributes.position.array.every(Number.isFinite)));
  const ray=new T.Raycaster(new T.Vector3(-14,D.street+7,-125),new T.Vector3(0,0,-1));
  assert.ok(ray.intersectObjects(group.children).length>0,'la halle ne disparaît pas vue du refuge');
  group.children.forEach(o=>o.geometry.dispose());
 }
 mat.dispose();
});
test('les sols minéraux ont un grain borné et une patine sans motif tous les deux mètres',()=>{
 const t=pavementGrain(T,{compact:true}),{data}=t.image;
 assert.ok(t.generateMipmaps);
 const tones=Array.from({length:36},(_,i)=>pavementTone(4+i*2,-137));
 assert.ok(tones.every(x=>x>.80&&x<1.17));
 assert.ok(new Set(tones.map(x=>Math.round(x*1000))).size>25);
 assert.ok(Math.abs(pavementTone(10.00001,-139)-pavementTone(9.99999,-139))<.0001);
 assert.ok(data[0]>165&&data[0]<237);t.dispose();
});
test('les rides du réservoir partagent un vent dominant, à la différence des films de pluie',()=>{
 assert.ok(RESERVOIR_WAVES.every(([x,z])=>x>.7&&z>.25));
 for(const low of [false,true]){
  const gl=createNeriticSurface(T,{low,profile:'reservoir',opacity:1,refraction:false});
  assert.match(gl.material.fragmentShader,/q\+=sin\(dot\(xz/);
  const native=createNeriticSurface(T,{webgpu:true,low,profile:'reservoir',opacity:1,refraction:false});
  assert.ok(native.material.isNodeMaterial);assert.ok(!native.material.transparent);
  native.update(8);gl.update(8);assert.equal(native.clock.value,gl.clock.value);
  native.dispose();gl.dispose();
 }
});
