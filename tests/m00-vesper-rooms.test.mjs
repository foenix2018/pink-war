import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createVesperRoomDetails,VESPER_ROOM_CATALOG} from '../dist/m00-vesper-rooms.js';
import {readFileSync} from 'node:fs';
const world=readFileSync(new URL('../dist/m00-vesper-world.js',import.meta.url),'utf8');

function make(compact=true){
 const city=new T.Group(),ward=new T.Group(),ruins=new T.Group();city.add(ruins);
 return {city,ward,ruins,...createVesperRoomDetails(T,{city,archive:city,ward,ruins},{compact})};
}

test('prologue maps five functional locations to their own story spaces',()=>{
 const r=make();
 assert.deepEqual(Object.keys(r.stats().rooms),['promenade','station','archives','ward','return']);
 assert.equal(r.groups.ward.parent,r.ward);
 assert.equal(r.groups.return.parent,r.ruins);
 assert.equal(r.groups.archives.parent,r.city);
 assert.deepEqual(VESPER_ROOM_CATALOG.archives.stage,[1]);assert.deepEqual(VESPER_ROOM_CATALOG.ward.stage,[4]);assert.deepEqual(VESPER_ROOM_CATALOG.return.stage,[5]);
 assert.match(world,/roomDetails.groups.archives.visible=index===1/);
 assert.match(world,/ruins.visible=index===5/);
 assert.match(world,/const f=vesperFrame\(index,seconds,\{reduced\}\),inside=index===4/);
 r.dispose();
});

test('street furniture and rail fixtures are outside the 9.245m traffic edge',()=>{
 const r=make();
 const b=k=>new T.Box3().setFromObject(r.groups[k]);
 assert.ok(b('promenade').min.x>9.245);
 assert.ok(b('station').max.x<-9.245);
 assert.ok(b('archives').min.x>-4 && b('archives').max.x < -1.9);
 r.dispose();
});

test('the witness view to the medical cradles is unobstructed',()=>{
 const r=make();
 r.groups.ward.updateMatrixWorld(true);
 const target=new T.Vector3(),cam=new T.Vector3(),norm=new T.Vector3(),ray=new T.Raycaster();
 for(const start of [[-.35,2.04,3.7],[-.08,2.04,.75]])for(const x of [-2.7,-2.2,-1.7,0,1.7,2.2,2.7])for(const y of [1.05,1.88,2.55]){
  cam.set(...start);target.set(x,y,-9.63);norm.subVectors(target,cam);ray.far=norm.length();ray.set(cam,norm.normalize());
  assert.equal(ray.intersectObject(r.groups.ward,true).length,0,'path to '+x+', '+y);
 }
 r.dispose();
});

test('mobile geometry costs less than desktop and cleans up all owned assets',()=>{
 const low=make(),high=make(false),l=low.stats(),h=high.stats();
 assert.equal(l.parts,h.parts);assert.ok(l.parts>270);
 assert.ok(l.triangles<8300 && l.triangles<h.triangles);
 assert.ok(Object.values(l.drawsByRoom).every(n=>n<7));
 assert.ok(l.drawsByRoom.promenade+l.drawsByRoom.station+l.drawsByRoom.archives<=16);
 const all=new Set();let freed=0;
 Object.values(low.groups).forEach(g=>g.traverse(m=>{if(m.isMesh){all.add(m.geometry);all.add(m.material);}}));
 for(const item of all)item.addEventListener('dispose',()=>freed++);
 low.dispose();high.dispose();
 assert.equal(freed,all.size);assert.ok(Object.values(low.groups).every(g=>g.parent===null));
});
