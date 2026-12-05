import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM08SupervisionDisplays,m08SupervisionPaneways,paintM08SupervisionAtlas} from '../dist/m08-supervision-display.js';

test('supervision uses one mesh per bank with every panel facing its reader and the south opening clear',()=>{
 const root=new T.Group(),center={x:55,z:-74},material=new T.MeshBasicMaterial();
 for(const kind of ['outer','inner']){
  const panels=m08SupervisionPaneways(kind),m=createM08SupervisionDisplays(T,root,center,material,kind);
  assert.equal(m.geometry.index.count,6*panels.length);
  assert.equal(m.geometry.attributes.position.count,4*panels.length);
  if(kind==='outer'){
   assert.equal(panels.length,27);
   assert.ok(panels.every(p=>Math.sin(p.angle)<=.92));
  }else assert.equal(panels.length,12);
  for(const [i,p] of panels.entries()){
   const n=new T.Vector3().fromBufferAttribute(m.geometry.attributes.normal,4*i);
   const dot=n.x*Math.cos(p.angle)+n.z*Math.sin(p.angle);
   assert.ok(p.outward?dot>.9985:dot<-.9985,[kind,i,dot]);
  }
 const uv=m.geometry.attributes.uv.array;
 assert.ok(uv.every(x=>x>=.005&&x<=.995));
 }
 assert.equal(root.children.length,2);
});
test('a single atlas draws four distinct archival terminal interfaces without a network source',()=>{
 const written=[],c=new Proxy({}, {get(o,k){
  if(k==='fillText')return text=>written.push(text);
  return ()=>{};
 }});
 paintM08SupervisionAtlas(c,384);
 for(const label of ['INTERCONNEXION','SUPERVISION','ARCHIVES HELIX','RELAIS'])assert.ok(written.includes(label));
});
