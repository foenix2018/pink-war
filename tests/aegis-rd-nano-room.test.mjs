import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {rdPoint} from '../dist/aegis-rd-layout.js';
import {createNanoDoorState,loadNanoRoom,NANO_DOOR,NANO_ROOM_ASSET,NANO_PORTAL_ASSET} from '../dist/aegis-rd-nano-room.js';
const at=(h,m=0)=>new Date(2096,0,2,h,m);
const point=(x,z=47)=>rdPoint(x,z);
const iterate=(d,p,n=40)=>{for(let i=0;i<n;i++)d.tick(.05,p);};
test('N-07 closed after hours cannot be opened externally, always permits safe egress',()=>{
 let now=at(12,15),door=createNanoDoorState({clock:()=>now});
 assert.equal(door.request(),false);iterate(door,point(16));assert.equal(door.snapshot().open,0);
 iterate(door,point(19.3));assert.equal(door.snapshot().open,1);
 iterate(door,point(17.92));assert.equal(door.snapshot().open,1,'closing must not crush a person');
 iterate(door,point(15));assert.equal(door.snapshot().open,0);
 now=at(14);assert.equal(door.request(),true);iterate(door,point(16));assert.equal(door.snapshot().open,1);
 now=at(18,30);iterate(door,point(16));assert.equal(door.snapshot().open,0);
});
function gltf(url){const b=gunzipSync(readFileSync(url));assert.equal(b.toString('ascii',0,4),'glTF');return{b,j:JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)))};}
test('N-07 Blender room has both real door leaves and explicit aperture replacement metadata',()=>{
 const room=gltf(NANO_ROOM_ASSET),portal=gltf(NANO_PORTAL_ASSET);
 const names=new Set(room.j.nodes.map(n=>n.extras?.name));for(const n of ['NANO_Floor','NANO_Walls','NANO_Ceiling','NANO_EntranceTunnel','NANO_PortalFrame','NANO_DOOR_L','NANO_DOOR_R','NANO_STATUS'])assert.ok(names.has(n),n);
 assert.deepEqual(new Set(portal.j.nodes.map(n=>n.extras?.pwNanoReplaces)),new Set(['01 | Titane | bord machiné','02 | Schiste / 02','10 | Graphite | acier thermolaqué']));
 assert.equal(NANO_DOOR.width,3.44);
});
const three=new URL('../dist/vendor/three.core.min.js',import.meta.url),loader=new URL('../dist/vendor/s19-gltf-loader.js',import.meta.url);
test('N-07 staged installation, moving collision, machine interlock, restore on disposal',{skip:!existsSync(three)||!existsSync(loader)?'sparse checkout excludes engine; run in complete repo':false},async()=>{
 const T=await import(three.href),{GLTFLoader}=await import(loader.href);
 const expected=gltf(NANO_PORTAL_ASSET).j.nodes.map(n=>n.extras.pwNanoReplaces);
 const rd=new T.Group();
 for(const name of expected){const n=new T.Group();n.name=name;rd.add(n);}
 const originalChildren=[...rd.children];let now=at(12);
 const loadAsset=async url=>{
  // The actual portal contains texture images, which the browser loader handles.
  // In Node the replacement names are reconstructed from its shipped metadata.
  if(url.pathname.endsWith('nano-treatment-portal.glb.gz')){
   const root=new T.Group();for(const name of expected){const n=new T.Group();n.userData.pwNanoReplaces=name;root.add(n);}return{root};
  }
  const b=gzipRead(url);return{root:(await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene,byteLength:b.length};
 };
 const gzipRead=url=>gunzipSync(readFileSync(new URL(url.href.split('?')[0])));
 await assert.rejects(loadNanoRoom(T,rd,{clock:()=>now,loadAsset:async url=>{if(url.pathname.endsWith('nano-treatment-portal.glb.gz'))throw Error('missing portal');return loadAsset(url);}}));
 assert.deepEqual(rd.children,originalChildren,'failure must retain intact source rock');
 const room=await loadNanoRoom(T,rd,{clock:()=>now,loadAsset,low:true});
 assert.ok(rd.children.includes(room.root));assert.ok(originalChildren.every(x=>!rd.children.includes(x)));
 const passageHits=()=>{room.root.updateMatrixWorld(true);return [.45,1.65].flatMap(h=>[-.45,0,.45].map(dz=>new T.Raycaster(new T.Vector3(12.15,h,47+dz),new T.Vector3(1,0,0),0,8.15).intersectObject(room.root,true).filter(hit=>hit.object.visible)));};
 const closed=room.colliders.map(x=>x.x);
 for(let i=0;i<40;i++)room.update(.05,point(16),[],true,true);
 assert.equal(room.doorDescriptor().open,0);assert.equal(room.machine.snapshot().active,false);assert.ok(passageHits().every(hits=>hits.length>0),'closed visible gate blocks the entrance');
 for(let i=0;i<40;i++)room.update(.05,point(19.2),[],true,true);
 assert.equal(room.doorDescriptor().open,1);assert.equal(room.machine.snapshot().active,false);assert.ok(passageHits().every(hits=>hits.length===0),'open gate clear at six heights/offsets');
 assert.ok(Math.abs(room.colliders[0].x-(closed[0]-NANO_DOOR.slide))<1e-8);
 assert.ok(Math.abs(room.colliders[1].x-(closed[1]+NANO_DOOR.slide))<1e-8);
 now=at(14);room.update(.05,point(19.2),[],false,true);assert.equal(room.machine.snapshot().active,false);
 room.update(.05,point(19.2),[],true,true);assert.equal(room.machine.snapshot().active,true);
 room.dispose();assert.deepEqual(rd.children,originalChildren);
});

test('N-07 daytime door sealed away from approach, holds real loading, never blocks safe exit',()=>{
 let now=at(10),d=createNanoDoorState({clock:()=>now});
 for(let i=0;i<60;i++)d.tick(.05,point(10),[point(21.3,42),point(21.3,50.8)]);
 assert.equal(d.snapshot().open,0,'working technicians away from threshold do not leave gate open');
 for(let i=0;i<60;i++)d.tick(.05,point(16.65),[],{entryReady:false,isLoading:true});
 assert.equal(d.snapshot().open,0);assert.equal(d.snapshot().loading,true);
 assert.equal(d.request(),true);
 for(let i=0;i<60;i++)d.tick(.05,point(16.65),[],{entryReady:false,isLoading:true});
 assert.equal(d.snapshot().open,0,'ACTION cannot bypass real loading');
 for(let i=0;i<40;i++)d.tick(.05,point(16.65),[],{entryReady:true});
 assert.equal(d.snapshot().open,1);
 for(let i=0;i<40;i++)d.tick(.05,point(22,44),[point(21.3,42)]);
 assert.equal(d.snapshot().open,0,'inside away from doorway, close and retain production');
 now=at(22,30);
 assert.equal(d.request(),false);
 for(let i=0;i<40;i++)d.tick(.05,point(19.4),[],{entryReady:false,isLoading:true});
 assert.equal(d.snapshot().open,1,'even failed GPU preparation cannot stop a safe egress');
 for(let i=0;i<40;i++)d.tick(.05,point(16.65),[],{entryReady:true});
 assert.equal(d.snapshot().open,0,'do not reopen externally after hours');
});
