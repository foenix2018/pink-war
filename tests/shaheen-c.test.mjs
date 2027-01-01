import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {faces} from '../dist/shaheen-c-instruments.js';
import {cockpitTilt} from '../dist/shaheen-c-stand.js';

const asset=readFileSync(new URL('../dist/assets/aegis-rd/shaheen-c.glb.gz',import.meta.url));
const bytes=Uint8Array.from(gunzipSync(asset));
const {scene,animations}=await new GLTFLoader().parseAsync(bytes.buffer,'');
const node=name=>assertNode(scene.getObjectByName(name),name);
function assertNode(o,name){assert.ok(o,'Pièce absente '+name);return o}
const bounds=o=>new T.Box3().setFromObject(o,true);
const corners=['AV_G','AV_D','AR_G','AR_D'];
scene.updateMatrixWorld(true);

test('Shaheen C • charge utile autonome, dimensions et quatre appuis',()=>{
 const html=readFileSync(new URL('../dist/shaheen-c.html',import.meta.url),'utf8');
 assert.equal(Number(html.match(/expectedBytes:(\d+)/)[1]),bytes.byteLength);
 assert.ok(asset.byteLength<1024*1024);
 const size=bounds(scene).getSize(new T.Vector3());
 const fuselage=bounds(node('Cellule')).getSize(new T.Vector3());
 assert.ok(fuselage.x>7.6&&fuselage.x<7.8);
 assert.ok(size.x>8.08&&size.x<8.11&&size.y>2&&size.y<2.2&&size.z>4.25&&size.z<4.6);
 for(const side of corners)assert.ok(Math.abs(bounds(node('Train_'+side)).min.y)<.001);
 for(const id of ['Pilote','Regard','Reacteur_G','Reacteur_D','Emetteur_G','Emetteur_D','Dome'])node(id);
 assert.equal(scene.children.filter(o=>o.name==='Pilote').length,1);
});

test('Shaheen C • dégagement radial dans les quatre carénages',()=>{
 const ray=new T.Raycaster();
 for(const side of corners){
  const rotor=node('Rotor_'+side);
  let radius=0;
  rotor.traverse(o=>{
   if(!o.isMesh)return;
   const p=o.geometry.getAttribute('position');
   for(let j=0;j<p.count;j++)radius=Math.max(radius,Math.hypot(p.getX(j),p.getZ(j)));
  });
  assert.ok(radius>.47);
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16;
   for(const y of [-.031,0,.026]){
    const center=rotor.position.clone();center.y+=y;
    ray.set(center,new T.Vector3(Math.cos(a),0,Math.sin(a)));
    ray.near=.20;ray.far=radius+.002;
    assert.equal(ray.intersectObject(node('Cellule'),true).length,0,side+' angle '+i+' hauteur '+y);
   }
  }
 }
});

test('Shaheen C • une boucle anime la verrière, les rotors et le regard',()=>{
 assert.equal(animations.length,1);
 const clip=animations[0];
 assert.equal(clip.duration,6);
 for(const name of ['Sphere','Verriere',...corners.map(k=>'Rotor_'+k)]){
  const track=clip.tracks.find(t=>t.name===name+'.quaternion');
  assert.ok(track,name);
  const a=new T.Quaternion().fromArray(track.values),b=new T.Quaternion();
  let amplitude=0;
  for(let i=0;i<track.values.length;i+=4){
   b.fromArray(track.values,i);amplitude=Math.max(amplitude,a.angleTo(b));
  }
  assert.ok(amplitude>.7,name);
  assert.ok(a.angleTo(b)<.002,name);
 }
});

test('Shaheen C • trois dalles UV visibles du siège sans obstacle et manche articulé',()=>{
 const eye=node('Regard').position;
 const stick=node('Manche');
 assert.ok(stick.position.x<eye.x&&stick.position.x>node('Ecran_Vol').position.x-2);
 const ray=new T.Raycaster();
 for(const suffix of ['Vol','Radar','Armes']){
  const display=node('Ecran_'+suffix);
  const {position,uv}=display.geometry.attributes;
  assert.ok(uv.count>=8);
  const center=bounds(display).getCenter(new T.Vector3());
  ray.set(eye,center.clone().sub(eye).normalize());
  assert.equal(ray.intersectObject(scene,true)[0].object.name,display.name);
  const hit=ray.intersectObject(display)[0];
  assert.ok(Math.abs(hit.uv.x-.5)<.01&&Math.abs(hit.uv.y-.5)<.01);
  // Contrôler aussi les extrémités, en retrait du chanfrein autour du verre.
  for(let i=0;i<position.count;i++){
   const corner=new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(display.matrixWorld);
   ray.set(eye,corner.lerp(center,.08).sub(eye).normalize());
   assert.equal(ray.intersectObject(scene,true)[0].object.name,display.name,suffix+' • bord '+i);
  }
 }
});

test('Shaheen C • les dalles vues du siège respectent les axes et les proportions des instruments',()=>{
 const camera=new T.PerspectiveCamera(54,1,.028,260);
 camera.position.copy(node('Regard').position);
 camera.lookAt(new T.Vector3(-Math.cos(cockpitTilt),-Math.sin(cockpitTilt),0).add(camera.position));
 camera.updateMatrixWorld();
 const centers={};
 for(const [name,[width,height]] of Object.entries(faces)){
  const display=node('Ecran_'+name);
  const {position,uv}=display.geometry.attributes;
  const points=Array.from({length:position.count},(_,i)=>
   new T.Vector3().fromBufferAttribute(position,i).applyMatrix4(display.matrixWorld).project(camera));
  const box=new T.Box3().setFromPoints(points),size=box.getSize(new T.Vector3());
  centers[name]=box.getCenter(new T.Vector3());
  assert.ok(Math.abs(size.x/size.y-width/height)<.002,name+' • proportions');
  // Les coins coupés permettent de vérifier chaque bord sans supposer un ordre des sommets.
  points.forEach((p,i)=>{
   assert.ok(Math.abs((p.x-box.min.x)/size.x-uv.getX(i))<.001,name+' • verticale');
   assert.ok(Math.abs((box.max.y-p.y)/size.y-uv.getY(i))<.001,name+' • horizontale');
  });
 }
 assert.ok(centers.Radar.x<0&&Math.abs(centers.Radar.x+centers.Armes.x)<.001);
 assert.ok(Math.abs(centers.Radar.y-centers.Armes.y)<.001);
});

test('Shaheen C • deux fûts distincts et bouche de tir au bout de chaque canon',()=>{
 const nose=bounds(node('Cellule')).min.x;
 for(const side of ['G','D']){
  const muzzle=node('Emetteur_'+side).position;
  const barrel=bounds(node('Canon_'+side));
  assert.ok(barrel.min.x<nose-.37&&barrel.max.x>nose);
  assert.ok(muzzle.x<=barrel.min.x&&muzzle.x>=barrel.min.x-.01);
  assert.ok(Math.abs(muzzle.z-(side==='G'?.6:-.6))<.001);
  assert.ok(Math.abs(muzzle.y-.66)<.001);
 }
});
