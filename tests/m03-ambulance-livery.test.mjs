import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createRescueVehicle} from '../dist/rescue-vehicle-detail.js';
import {VAN} from '../dist/m03-layout.js';

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{
 get:(target,key)=>target[key]??(()=>{}),
 set:(target,key,value)=>(target[key]=value,true),
})})};

const vehicle=options=>createRescueVehicle(T,{kind:'ambulance',length:VAN.halfLength*2,width:VAN.halfWidth*2,low:true,...options});
function parts(root){
 const materials=new Set();
 let triangles=0;
 root.traverse(o=>{if(o.isMesh){materials.add(o.material);triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 return {materials:[...materials],triangles,bound:new T.Box3().setFromObject(root).getSize(new T.Vector3())};
}
test('the field ambulance applies worn green camouflage without changing its envelope or lamps',()=>{
 const field=vehicle({livery:'aegis-worn',fieldMarkings:true}),stock=vehicle({});
 const rendered=parts(field),original=parts(stock),camo=rendered.materials.find(m=>m.userData.livery==='camo');
 const colors=new Set(rendered.materials.map(m=>m.color?.getHex()));
 assert.equal(field.userData.vehicle.livery,'camo-olive-worn');
 assert.equal(stock.userData.vehicle.livery,'original');
 assert.ok(camo?.map?.isDataTexture);
 assert.ok(colors.has(0x0066c9)&&colors.has(0x777e60)&&!colors.has(0xdce719));
 assert.equal(rendered.triangles,original.triangles);
 assert.ok(rendered.bound.distanceTo(original.bound)<1e-6);
 assert.doesNotThrow(()=>field.userData.updateVehicle(.016,{speed:2}));
});
test('a wreck keeps its burnt finish instead of taking the convoy livery',()=>{
 const wreck=vehicle({livery:'aegis-worn',fieldMarkings:true,burnt:true});
 assert.ok(!parts(wreck).materials.some(m=>m.userData.livery==='camo'));
});
