import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createDoorSealGeometry,createDoorSealKit,DOOR_SEAL_STATS} from '../dist/aegis-door-seal-kit.js';
const T=await import(process.env.PW_THREE_URL||'../dist/vendor/three.webgpu.min.js');
const mat=new T.MeshStandardMaterial({color:0x242e34,metalness:.10,roughness:.92});
function mesh(role,size){return new T.Mesh(createDoorSealGeometry(T,role,size),mat);}
function ray(root,x,y,side,reverse=false){root.updateWorldMatrix(true,true);const origin=new T.Vector3(x,y,side*4).applyMatrix4(root.matrixWorld);const dir=new T.Vector3(0,0,-side).transformDirection(root.matrixWorld);return new T.Raycaster(origin,dir).intersectObjects(root.children).length>0;}
test('dormants Blender ajustables : contrôles deux faces pour petites suites, passage standard, sas et hangar',()=>{
 let count=0;
 for(const [w,h] of [[1.14,2.65],[1.84,2.65],[2.65,2.65],[3.3,2.65],[3.8,3.35],[16.8,4.5]]){
  const root=new T.Group();root.rotation.y=w>2?Math.PI/2:0;root.position.set(13.1,-.551,8.35);const m=mesh('frame',{width:w,height:h});root.add(m);
  for(const s of [-1,1]){
   for(let i=0;i<17;i++){const y=.02+(h-.14)*i/16;assert.ok(ray(root,-w/2+.011,y,s));assert.ok(ray(root,w/2-.011,y,s));count+=2;}
   for(let i=0;i<17;i++){const x=(-w/2+.023)+(w-.046)*i/16;assert.ok(ray(root,x,h-.049,s));assert.ok(ray(root,x,.011,s));count+=2;}
   for(let i=0;i<9;i++)for(let j=0;j<9;j++){const x=-w/2+.036+(w-.072)*i/8,y=.032+(h-.132)*j/8;assert.ok(!ray(root,x,y,s),`${w}×${h}: obstruction à ${x},${y}`);count++;}
  }m.geometry.dispose();
 }assert.equal(count,1788);
});
test('lèvre mobile indépendante: rotation, ouverture, masquage sincère des profils non requis',()=>{
 const o=new T.Group();o.rotation.y=Math.PI/2;const m=mesh('leading',{height:2.6});o.add(m);for(const s of[-1,1])for(const x of[-.012,0,.012])assert.ok(ray(o,x,1.30,s));
 m.position.x=-1.52;for(const s of[-1,1])assert.ok(!ray(o,0,1.3,s));assert.ok(Math.abs(m.geometry.boundingBox.min.y-.003)<1e-6);m.geometry.dispose();
 const kit=createDoorSealKit(T);assert.equal(kit.meeting,kit.leading);assert.ok(Object.keys(DOOR_SEAL_STATS).every(k=>kit[k].isBufferGeometry));kit.dispose();
});
test('ajustements de largeur : sections métalliques et joints gardent les mêmes millimètres',()=>{
 for(const [role,a,b] of [['head',1,16.8],['threshold',1,3.8],['sweep',1,1.5]]){
  const ga=createDoorSealGeometry(T,role,{width:a}),gb=createDoorSealGeometry(T,role,{width:b});const da=ga.boundingBox.getSize(new T.Vector3()),db=gb.boundingBox.getSize(new T.Vector3());assert.ok(Math.abs((db.x-da.x)-(b-a))<.00002);assert.equal(da.y,db.y);assert.equal(da.z,db.z);ga.dispose();gb.dispose();
 }assert.throws(()=>createDoorSealGeometry(T,'head',{width:0}),RangeError);
});
test('fermé : raccord continu seuil/lèvre/linteau y0–2.65, notamment y2.591–2.64, y compris vues obliques',()=>{
 const o=new T.Group();o.add(mesh('frame',{width:3.3,height:2.65}),mesh('leading',{height:2.6}));o.updateMatrixWorld(true);
 for(const y of [.001,.003,.006,.02,.025,.026,.031,1.3,2.55,2.57,...Array.from({length:61},(_,i)=>2.584+.001*i)])for(const x of[-.009,0,.009])for(const s of[-1,1])for(const slant of[-.27,0,.27]){
  const a=new T.Vector3(x+slant*1.3,y,s*1.3),b=new T.Vector3(-slant,0,-s).normalize();assert.ok(new T.Raycaster(a,b,0,3).intersectObjects(o.children).length,'jour y='+y+' en '+[x,s,slant]);
 }for(const m of o.children)m.geometry.dispose();
});
