import test from 'node:test';
import assert from 'node:assert/strict';
import {finishM05LockGallery,syncLigne9DoorPose} from '../dist/m05-lock-gallery.js';
import {buildCollisions,DOORS,roomAt} from '../dist/ligne9-layout.js';

test('La grille et les équipements sont hors de la voie et du débattement; les deux seuils restent affleurants',()=>{
 const gate=DOORS.find(d=>d.id==='galerie');
 assert.deepEqual([gate.fixed,gate.centre,gate.width,gate.height],[52,-76,3,3.2]);
 const open=buildCollisions({open:['galerie']});
 assert(open.every(o=>o.door!=='galerie'));
 const rect=[],objects=[];
 const results=finishM05LockGallery(new Proxy({},{get:(_,key)=>key}),{
  floorRect:(m,x1,x2,z1,z2,y)=>rect.push({x1,x2,z1,z2,y}),
  piece:(m,x,y,z,w,h,d)=>objects.push({x1:x-w/2,x2:x+w/2,y,z1:z-d/2,z2:z+d/2})
 });
 assert.equal(results.features,10);
 for(const a of rect){assert(a.x2>a.x1&&a.z2>a.z1);assert(a.y<=.024&&a.y>=0);}
 for(const a of objects){
  if(a.y<2.5&&a.y>.04){assert(a.x2<-77.50||a.x1>-74.58);assert(a.z1>55);}
  if(a.y>=2.5&&a.z1<55)assert(a.y>=3.06||a.x1>-74.6);
 }
 assert.equal(roomAt(-76,58),'couloirEcluse');assert.equal(roomAt(-76,65),'sas');
});
test('Les portes immobiles n’écrivent plus, tandis que les positions et changements de verrou restent appliqués',()=>{
 let touches=0;
 const model={root:{userData:{openAmount:0,locked:true}},update(openAmount,locked){touches++;Object.assign(this.root.userData,{openAmount,locked});}};
 const door={state:'closed',open:0,model};const meter={considered:0,skipped:0,writes:0};
 for(let i=0;i<600;i++)syncLigne9DoorPose(door,meter);
 assert.deepEqual(meter,{considered:600,skipped:600,writes:0});
 door.state='open'; assert(syncLigne9DoorPose(door,meter));
 assert.equal(model.root.userData.locked,false);
 for(const n of [.18,.47,.86,1]){door.open=n;assert(syncLigne9DoorPose(door,meter));}
 for(let i=0;i<600;i++)syncLigne9DoorPose(door,meter);
 assert.equal(touches,5);assert.equal(model.root.userData.openAmount,1);assert.equal(meter.skipped,1200);
 door.state='closed';door.open=0;assert(syncLigne9DoorPose(door,meter));assert(model.root.userData.locked);
});
