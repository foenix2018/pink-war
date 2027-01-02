import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {rdDeparturePreparation,rdAtExitApproach,createRDViewBudget,nanoWallRectangles,rectangleOccludes} from '../dist/aegis-rd-runtime-budget.js';
import {RD_ORIGIN,rdLocal,rdPoint,RD_STAFF,RD_NANO_STATION} from '../dist/aegis-rd-layout.js';
import {HANGAR_ACCESS,HANGAR_FOOT} from '../dist/aegis-hangar-passage.js';
const distances=p=>[...HANGAR_ACCESS,['t01',HANGAR_FOOT]].map(s=>Array.isArray(s)?[s[0],Math.hypot(s[1].x-p.x,s[1].z-p.z)]:[s.hangarVehicle,Math.hypot(s.x-p.x,s.z-p.z)]).sort((a,b)=>a[1]-b[1]);
const plan=(p,options)=>rdDeparturePreparation(rdLocal(p.x,p.z),distances(p),{mobile:true,...options});
test('Simple B and N07 laboratory visits never load the valley or evict the refuge; all physical vehicle access points and exit still prepare',()=>{
 for(const p of [rdPoint(0,25),rdPoint(6,35),rdPoint(10,44),rdPoint(0,47),rdPoint(6.5,47),rdPoint(11.9,47),rdPoint(13.5,47),rdPoint(22,54),RD_NANO_STATION,...RD_STAFF])assert.deepEqual(plan(p),{prepareDecor:false,kind:null},JSON.stringify(p));
 for(const s of HANGAR_ACCESS){const v=plan(s,{accessKind:s.hangarVehicle});assert.equal(v.prepareDecor,true,s.id);assert.equal(v.kind,s.hangarVehicle,s.id);}
 assert.equal(rdAtExitApproach(rdLocal(HANGAR_FOOT.x,HANGAR_FOOT.z)),true);assert.equal(plan(HANGAR_FOOT,{foot:true}).kind,'t01');
 const explicit=plan(rdPoint(9,39),{requested:'shaheen'});assert.deepEqual(explicit,{prepareDecor:true,kind:'shaheen'});
 assert.deepEqual(plan(rdPoint(9,39),{requested:'shaheen',ready:k=>k==='shaheen'}),{prepareDecor:true,kind:null});
 const source=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8'),body=source.slice(source.indexOf('function preparerSortie(){'),source.indexOf('function quitterZoneB('));
 for(const call of ['mettreAuRepos(','ouvrirSortie()','sortieVoulue?.kind'])assert.ok(body.includes(call));
 assert.ok(body.indexOf('if(!intention.prepareDecor)return;')<body.indexOf('mettreAuRepos('));assert.ok(body.indexOf('mettreAuRepos(')<body.indexOf('ouvrirSortie()'));
});
test('Opaque proof rejects partial coverage, camera contact, wrong side and open gap',()=>{
 const wall={k:'x',u:'y',v:'z',plane:5,a:0,b:3,c:-2,d:2};const eye=new T.Vector3(1,1.5,0),box=(x,y,z,s=.2)=>new T.Box3(new T.Vector3(x-s,y-s,z-s),new T.Vector3(x+s,y+s,z+s));
 assert.equal(rectangleOccludes(wall,eye,box(8,1.5,0)),true);assert.equal(rectangleOccludes(wall,eye,box(8,1.5,4)),false);
 assert.equal(rectangleOccludes(wall,eye,box(5,1.5,0)),false);assert.equal(rectangleOccludes(wall,eye,box(4,1.5,0)),false);assert.equal(rectangleOccludes(wall,new T.Vector3(4.99,1.5,0),box(8,1.5,0)),false);
});
async function realRoom(){const b=gunzipSync(readFileSync(new URL('../dist/assets/aegis-rd/nano-treatment-room.glb.gz',import.meta.url)));return (await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;}
test('Actual Blender N07 opaque rectangles and rigid frustum mask preserve all original meshes, lights and render state',async()=>{
 const TScene=new T.Scene(),root=new T.Group();root.position.set(RD_ORIGIN.x,RD_ORIGIN.y,RD_ORIGIN.z);root.rotation.y=RD_ORIGIN.yaw;TScene.add(root);
 const room=await realRoom();root.add(room);root.updateWorldMatrix(true,true);
 const walls=room.getObjectByName('NANO_Walls'),rects=nanoWallRectangles(T,walls);assert.ok(rects.length>10,JSON.stringify(rects.length));
 const eyePoint=rdPoint(24.75,46.5,1.65),eye=new T.Vector3(eyePoint.x,eyePoint.y,eyePoint.z),roomBox=new T.Box3().setFromObject(room);
 let selected=null,target=null;
 for(const r of rects){if(r.k==='y'||r.b-r.a<1||r.d-r.c<1)continue;const q=eye.clone();q[r.k]=(eye[r.k]<r.plane?roomBox.max[r.k]+1:roomBox.min[r.k]-1);const t=(q[r.k]-eye[r.k])/(r.plane-eye[r.k]);if(!(t>1))continue;q[r.u]=eye[r.u]+((r.a+r.b)*.5-eye[r.u])*t;q[r.v]=eye[r.v]+((r.c+r.d)*.5-eye[r.v])*t;const box=new T.Box3(q.clone().addScalar(-.08),q.clone().addScalar(.08));if(!roomBox.intersectsBox(box)&&rectangleOccludes(r,eye,box)){selected=r;target=q;break;}}
 assert.ok(selected,'native opaque wall proof absent');
 const camera=new T.PerspectiveCamera(64,852/393,.05,180);camera.position.copy(eye);camera.lookAt(target);TScene.add(camera);
 const mesh=(world)=>{const o=new T.Mesh(new T.BoxGeometry(.12,.12,.12),new T.MeshStandardMaterial());o.position.copy(root.worldToLocal(world.clone()));root.add(o);return o;};
 const behind=mesh(target),out=mesh(eye.clone().add(eye.clone().sub(target))),shadow=mesh(target);shadow.castShadow=true;
 const active=new T.PointLight(0xffcc88,5,20,2);active.position.copy(eye);TScene.add(active);const dead=new T.PointLight(0xffffff,3,1,2);dead.position.copy(eye.clone().add(new T.Vector3(0,300,0)));TScene.add(dead);const shadowLight=dead.clone();shadowLight.castShadow=true;TScene.add(shadowLight);
 const before=behind.geometry.attributes.position.array.slice(),mask=createRDViewBudget(T,root,room,TScene),restore=mask.hide(camera);
 assert.equal(behind.visible,false);assert.equal(out.visible,false);assert.equal(shadow.visible,true);assert.equal(active.visible,true);assert.equal(dead.visible,false);assert.equal(shadowLight.visible,true);
 const stats=mask.stats();assert.ok(stats.behindWall>0&&stats.offscreen>0&&stats.maskedLights===1,JSON.stringify(stats));console.log('Native wall proof',stats);
 restore();assert.equal(behind.visible,true);assert.equal(out.visible,true);assert.equal(dead.visible,true);assert.deepEqual(behind.geometry.attributes.position.array,before);
 mask.hide(camera,false)();assert.equal(behind.visible,true);assert.equal(mask.stats().active,false);
});
