import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {P9_APRON,attachM05P9Apron,makeM05PumpRotor} from '../dist/m05-p9-apron.js';
import {buildCollisions,roomAt,WATER,INTERACTIONS} from '../dist/ligne9-layout.js';

test('La plateforme du pupitre est dans la salle P9, hors points d’eau et sans nouveaux obstacles',()=>{
 const help=INTERACTIONS.find(i=>i.id==='pupitre-p9');
 assert.deepEqual([help.x,help.z],[-72,34.4]);
 assert.equal(roomAt(help.x,help.z),'pompes');
 assert.equal(P9_APRON.features.length,10);
 const d=buildCollisions().find(o=>o.desk==='p9');
 const M=Object.fromEntries(['steel','dark','plate','rail','black','rust','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const floors=[],boxes=[],pieces=[];
 const parent=new T.Group();
 const a=attachM05P9Apron(T,parent,M,{
  floorRect:(m,x1,x2,z1,z2,y)=>floors.push({x1,x2,z1,z2,y}),
  box:(m,x1,x2,y1,y2,z1,z2)=>boxes.push({x1,x2,z1,z2,y:y2}),
  piece:(m,x,y,z,w,h,p)=>pieces.push({x1:x-w/2,x2:x+w/2,z1:z-p/2,z2:z+p/2,y:y+h})
 },{low:true});
 for(const r of [...floors,...boxes,...pieces]){
  for(const [x,z] of [[r.x1,r.z1],[r.x2,r.z2]]){
   assert.equal(roomAt(x,z),'pompes');
   assert(!WATER.some(w=>x>w.x1&&x<w.x2&&z>w.z1&&z<w.z2));
   if(r.y>.038){
    assert(Math.abs(x-d.x)<=d.hx+.025);
    assert(Math.abs(z-d.z)<=d.hz+.015);
   }
  }
 }
 assert.equal(a.bladesDrawsBefore-a.bladesDrawsAfter,15);
 assert.equal(a.features,10);
});
test('Six pales, mêmes triangles et attributs, un seul lot de rendu animé',()=>{
 const group=makeM05PumpRotor(T,new T.MeshStandardMaterial());
 assert.equal(group.children.length,1);
 const packed=group.children[0].geometry;
 assert.equal(packed.attributes.position.count,6*36);
 for(const [i,name] of ['position','normal','uv'].entries()){
  const data=packed.attributes[name],n=data.itemSize*36;
  for(let k=0;k<6;k++){
   const ref=new T.BoxGeometry(1.4,.04,.16).rotateY(k/6*Math.PI).toNonIndexed();
   for(let j=0;j<n;j++)assert(Math.abs(data.array[k*n+j]-ref.attributes[name].array[j])<=1.e-7);
  }
  assert.equal(data.itemSize,i===2?2:3);
 }
});
