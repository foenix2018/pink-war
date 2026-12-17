import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ANNEX_PORTAL,annexPortalPhase,mountAnnexPortalV75,seesAnnexPortal} from '../dist/m01bis-annex-portal-v75.js';
import {canOccupy} from '../dist/m01bis-world.js';

test('La liaison reflète l’état réel et ne simule aucun délai',()=>{
 assert.equal(annexPortalPhase({stage:8,ready:true,door:0}),0);
 assert.equal(annexPortalPhase({stage:8,ready:true,door:0,blocked:true}),5);
 assert.equal(annexPortalPhase({stage:9,ready:false,door:0}),1);
 assert.equal(annexPortalPhase({stage:9,ready:true,door:0}),2);
 assert.equal(annexPortalPhase({stage:9,ready:true,door:.9699}),2);
 assert.equal(annexPortalPhase({stage:9,ready:true,door:.97}),3);
 assert.equal(annexPortalPhase({stage:10,ready:true,door:1}),3);
 assert.equal(annexPortalPhase({stage:9,failed:true,ready:false,door:0}),4);
});
test('Le portail ne bloque pas la traversée et reste hors des deux vantaux',()=>{
 const portal=mountAnnexPortalV75(T);
 portal.root.updateMatrixWorld(true);
 for(const m of portal.root.children){
  const pos=m.geometry.attributes.position,p=new T.Vector3();
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld);
   if(p.y<3.31)assert(p.x<=ANNEX_PORTAL.clearX[0]||p.x>=ANNEX_PORTAL.clearX[1]);
   assert(p.z> -49.78);
  }
 }
 for(const z of [-48.9,-49.3,-49.7,-50.5,-51.8,-53.6])assert(canOccupy(27.93,z,.29,true,true,true));
 assert(!canOccupy(27.93,-49.8,.29,true,true,false));
});
test('Une seule texture préparée, pas de réallocation ou d’écriture UV à état constant',()=>{
 let canvasSetup=0,calls=0;
 const makeCanvas=()=>{canvasSetup++;return {getContext:()=>({fillRect(){calls++},strokeRect(){calls++},fillText(){calls++}})}};
 const a=mountAnnexPortalV75(T,{makeCanvas}),uv=a.root.children[2].geometry.attributes.uv;
 const state={stage:9,ready:true,x:27.75,z:-47.48,door:0};
 a.update(state);const start=uv.version;
 for(let i=0;i<500;i++)a.update({...state,door:i*.001});
 assert.equal(uv.version,start);assert.equal(a.stats().updates,1);
 a.update({...state,door:.99});assert.equal(uv.version,start+1);assert.equal(a.stats().updates,2);
 assert(a.stats().packing.every(p=>p.after<p.before));
 assert.equal(a.stats().atlasBytes,393216);assert.equal(canvasSetup,1);assert.equal(calls,36);
 assert(a.root.children.every(m=>m.isMesh));assert.equal(a.root.children.length,3);
 assert(!seesAnnexPortal(2,-40)&&seesAnnexPortal(27,-47.48)&&!seesAnnexPortal(27,-65));
});
