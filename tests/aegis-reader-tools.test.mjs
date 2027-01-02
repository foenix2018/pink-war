import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {doorPanelFrame,doorPanelTarget,createDoorPanelArt} from '../dist/aegis-door-controls.js';
import {RD_AIRLOCK_DOORS} from '../dist/aegis-rd-layout.js';
import {createRDAirlock} from '../dist/aegis-rd-airlock.js';
import {partitionRDAirlockVisibility} from '../dist/aegis-rd-entrance-budget.js';
import {planRDOldReaderRetirement,installRDReaderArt} from '../dist/aegis-rd-reader-art.js';
import {createWorkshopGeometry,createWorkshopMaterial} from '../dist/aegis-workshop-tools-authored.js';
import {installHallServiceTools,HALL_SERVICE_TOOLS} from '../dist/aegis-hall-service-tools.js';
import {createAegisRoomFixtures} from '../dist/aegis-room-fixtures.js';
globalThis.document={createElement(){const c={width:0,height:0};c.getContext=()=>new Proxy({}, {get:()=>()=>{}});return c;}};
function originalEntrance(file='../dist/assets/aegis-rd/aile-rd.glb.gz'){
 const raw=gunzipSync(readFileSync(new URL(file,import.meta.url))),length=raw.readUInt32LE(12),j=JSON.parse(raw.toString('utf8',20,20+length)),base=28+length;
 const materials=new Map(),types={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array,5122:Int16Array,5120:Int8Array},sizes={SCALAR:1,VEC2:2,VEC3:3,VEC4:4},attrs={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',TEXCOORD_1:'uv1',COLOR_0:'color',TANGENT:'tangent'};
 function access(i){const a=j.accessors[i],v=j.bufferViews[a.bufferView],A=types[a.componentType],n=sizes[a.type],off=base+(v.byteOffset??0)+(a.byteOffset??0),data=new A(a.count*n),src=new DataView(raw.buffer,raw.byteOffset,raw.byteLength);for(let k=0;k<a.count;k++)for(let d=0;d<n;d++){const p=off+k*(v.byteStride??n*A.BYTES_PER_ELEMENT)+d*A.BYTES_PER_ELEMENT;data[k*n+d]=A===Float32Array?src.getFloat32(p,true):A===Uint32Array?src.getUint32(p,true):A===Uint16Array?src.getUint16(p,true):A===Int16Array?src.getInt16(p,true):A===Int8Array?src.getInt8(p):src.getUint8(p);}return new T.BufferAttribute(data,n,!!a.normalized);}
 function material(i){if(!materials.has(i))materials.set(i,new T.MeshStandardMaterial({name:j.materials[i].name}));return materials.get(i);}
 function mesh(p){const g=new T.BufferGeometry();for(const [id,i] of Object.entries(p.attributes))g.setAttribute(attrs[id]??id,access(i));g.setIndex(access(p.indices));return new T.Mesh(g,material(p.material));}
 const root=new T.Group();root.position.set(26.7,-4.6,32.75);root.rotation.y=Math.PI/2;
 for(const n of j.nodes.filter(o=>/^01\s*\||^10\s*\|\s*Joints EPDM$|^RD_(?:Door_[AB]_[LR]|Indicator_[AB])$/.test(o.name))){const primes=j.meshes[n.mesh].primitives,o=primes.length===1?mesh(primes[0]):new T.Group();if(primes.length!==1)for(const p of primes)o.add(mesh(p));o.name=n.name;o.userData={...n.extras};o.position.set(...(n.translation??[0,0,0]));o.quaternion.set(...(n.rotation??[0,0,0,1]));o.scale.set(...(n.scale??[1,1,1]));root.add(o);}
 return root;
}

function indices(root){let n=0;root.traverse(o=>{if(o.isMesh)n+=o.geometry.index?.count??o.geometry.attributes.position.count;});return n;}
function makeNative({cut=false}={}){const root=originalEntrance();let portal=null;if(cut){const repl=originalEntrance('../dist/assets/aegis-rd/nano-treatment-portal.glb.gz'),old=root.children.find(o=>/^01\s*\|.*Titane/.test(o.name)),replacement=repl.children.find(o=>o.userData?.pwNanoReplaces===old.name);assert.ok(replacement,'native N07 cut');old.removeFromParent();portal=new T.Group();portal.name='N07 portal';replacement.name='NANO_Cut_0';portal.add(replacement);root.add(portal);}return{root,portal};}
for(const cut of [false,true])test('Sas B '+(cut?'avec':'sans')+' découpe N07, retire les 800 seuls triangles des lecteurs et suit interlock',()=>{
 const {root,portal}=makeNative({cut}),{entry,body}=partitionRDAirlockVisibility(T,root,{portal});const plan=planRDOldReaderRetirement(T,root);assert.ok(plan.ok,JSON.stringify(plan.counts));assert.equal(plan.total,800);
 const count=indices(root);assert.equal(indices(root),count,'inspection pure');const nodes=Object.fromEntries(['A_L','A_R','B_L','B_R'].map(x=>['RD_Door_'+x,root.getObjectByName('RD_Door_'+x)])),lock=createRDAirlock(nodes);
 const bank=installRDReaderArt(T,root,entry,lock,{low:true});assert.ok(bank);assert.equal(bank.retired,800);assert.equal(bank.snapshot().panels,8);assert.equal(bank.snapshot().phases,'00000000');body.visible=false;assert.equal(bank.root.parent,entry);assert.ok(bank.root.visible);
 const after=indices(root)-indices(bank.root);assert.equal(after,count-800*3);
 assert.ok(lock.control('rd-sas-a-avant'));bank.update();assert.equal(bank.snapshot().phases,'11110000');
 for(let t=0;t<70;t++)lock.tick(.02,null);bank.update();assert.equal(bank.snapshot().phases,'22220000');assert.equal(lock.snapshot().a.open,1);
 assert.ok(lock.control('rd-sas-b-avant'));bank.update();assert.equal(bank.snapshot().phases,'11111111');for(let t=0;t<120;t++)lock.tick(.02,null);bank.update();assert.equal(bank.snapshot().phases,'00002222');assert.equal(lock.snapshot().a.open,0);assert.equal(lock.snapshot().b.open,1);bank.dispose();
 });
test('Native retirement preserves all geometry on mismatch',()=>{const {root}=makeNative();const source=root.children.find(o=>/^01\s*\|.*Signal/.test(o.name));assert.ok(source);source.name='different';const count=indices(root),p=planRDOldReaderRetirement(T,root);assert.equal(p.ok,false);assert.equal(p.apply(),false);assert.equal(indices(root),count);});
test('Both local door faces display actual state without changing the existing target',()=>{
 const d={id:'aegis-apartment',name:'Appartement',x:0,z:0,y:0,axis:'z',width:3.3,manual:true};const doors=createHideoutDoorState({doors:[d]});const b=createDoorPanelArt(T,doors.states,{low:true});assert.equal(b.snapshot().panels,2);assert.equal(b.snapshot().phases,'00');
 for(const sign of [-1,1]){const f=doorPanelFrame(d,sign),p={x:f.x+.85*f.rx,z:f.z+.85*f.rz,elevation:f.y};assert.equal(doorPanelTarget(doors.states,p,f.yaw)?.door,d.id);}
 doors.open(d.id);b.update();assert.equal(b.snapshot().phases,'11');for(let i=0;i<20;i++)doors.update(.05,{x:10,z:10});b.update();assert.equal(b.snapshot().phases,'22');for(let i=0;i<120;i++)doors.update(.05,{x:10,z:10});b.update();assert.equal(b.snapshot().phases,'00');b.dispose();
});
test('Authored workshop cases fit their original dimensions and hall worktop bounds',()=>{
 for(const low of [false,true]){const g=createWorkshopGeometry(T,'case',{low}),b=g.boundingBox;assert.ok(Math.abs(b.min.x+.5)<.004&&Math.abs(b.max.x-.5)<.004&&b.min.y>=-.001&&b.max.y<=1.004);assert.ok(b.min.z>=-.504&&b.max.z<=.504);assert.ok(g.attributes.color.normalized);g.dispose();}
 const root=new T.Group(),bank=installHallServiceTools(T,root,{low:true});assert.ok(bank);assert.equal(bank.root.children.length,3);root.updateMatrixWorld(true);
 for(const mesh of bank.root.children){const b=new T.Box3().setFromObject(mesh);assert.ok(b.min.x>17&&b.max.x<20.2&&b.min.z>=72.43&&b.max.z<=73.27,mesh.name);assert.ok(Math.abs(b.min.y-.95)<.002);assert.equal(mesh.material.map,null);}
 assert.equal(installHallServiceTools(T,root,{low:true}),null,'no duplication');bank.dispose();assert.equal(root.children.length,0);
});
test('Engineering fixture instantiates the authored new instrument in its original deferred room',()=>{
 const props=createAegisRoomFixtures(T,{low:true,apartmentV3:true});for(let i=0;i<5;i++)props.update({x:19.5,z:8.61,elevation:0});const node=props.root.getObjectByName('Objets / aegis-engineering');assert.ok(node,JSON.stringify(props.snapshot()));let verts=0;node.traverse(o=>{if(!o.isMesh)return;const {normal,color,position}=o.geometry.attributes;assert.ok(normal&&color&&position);for(let i=0;i<normal.count;i++){assert.ok(Math.abs(normal.getX(i))<=1.001&&Math.abs(normal.getY(i))<=1.001&&Math.abs(normal.getZ(i))<=1.001);assert.ok(color.getX(i)>=0&&color.getX(i)<=1.05);verts++;}});assert.ok(verts>0);props.dispose();
});
