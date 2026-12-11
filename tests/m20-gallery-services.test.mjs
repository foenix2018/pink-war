import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m20-layout.js';
import {planGalleryServices,renderGalleryServices} from '../dist/m20-gallery-services.js';

const room=L.ROOMS.find(r=>r.id==='sector-1');
const plan=planGalleryServices(room,L.STORY_PROPS);
test('gallery hangers attach to the actual roof inside the hall, with clear deck and door headroom',()=>{
 const existing=L.chapterSpaces();
 const ceiling=Math.max(...existing.walls.filter(w=>w.id.startsWith('s20-sector-1-')).map(w=>w.y+w.h));
 assert.ok(ceiling<plan.y-.25,'annexes remain below the ladder');
 const parts=[],add=(kind)=>(...args)=>parts.push({kind,args});
 const s=renderGalleryServices(room,L.STORY_PROPS,{box:add('box'),beam:add('beam')});
 assert.equal(s.hangers,9);assert.equal(s.branchHangers,2);assert.equal(s.runs,4);
 assert.ok(s.minCrossingHeight>5.5&&s.rungs>60&&s.parts<270);
 const pads=parts.filter(({kind,args})=>kind==='box'&&args[1]>plan.ceiling-.04);
 assert.equal(pads.length,11);
 for(const {args:[x,y,z,w,h,d]} of pads){
  assert.ok(Math.abs(x-room.x)+w/2<=room.w/2);
  assert.ok(Math.abs(z-room.z)+d/2<=room.d/2);
  assert.ok(y+h/2>=plan.ceiling&&y-h/2<plan.ceiling);
 }
 for(const {kind,args} of parts){
  if(kind==='box'){
   const [x,y,z,w,h,d]=args;
   if(y-h/2<plan.y-.3&&x<room.x+room.w/2-.85)assert.ok(Math.abs(x-plan.relay.x)+w/2<plan.relay.w/2&&Math.abs(z-plan.relay.z)+d/2<plan.relay.d/2);
  }else{
   for(const a of args.slice(0,2))if(a[1]<plan.y-.3){
    assert.ok(Math.abs(a[0]-plan.relay.x)<plan.relay.w/2&&Math.abs(a[2]-plan.relay.z)<plan.relay.d/2);
    assert.ok(a[1]>plan.floor+2.79);
   }
  }
 }
 const west=parts.find(({kind,args})=>kind==='box'&&Math.abs(args[0]-(plan.wallX+.036))<.001);
 const wall=L.WALLS.find(w=>w.x===room.x-room.w/2&&Math.abs(w.z-plan.westZ)<w.d/2);
 assert.ok(west&&wall&&west.args[0]-west.args[3]/2<=wall.x+wall.w/2,'west penetration attaches to actual wall');
 assert.equal(planGalleryServices(room,[]),null);
});
test('the cable gland lands on the exported cabinet, and small worklights use the existing light hook',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {GLTFLoader}=await import('../dist/vendor/s19-gltf-loader.js');
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/m20-workshop/breaker.glb.gz',import.meta.url)));
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 scene.updateWorldMatrix(true,true);
 for(const x of [-.265,-.088,.088,.265]){
  const ray=new T.Raycaster(new T.Vector3(x,4,-.45),new T.Vector3(0,-1,0));
  const top=ray.intersectObject(scene,true)[0]?.point.y;
  assert.ok(Math.abs((top??0)-(plan.cabinetLid-plan.floor))<.021,'the actual welded lid is below the gland');
 }
 const lights=[];
 const s=renderGalleryServices(room,L.STORY_PROPS,{box(){},beam(){},light:(...v)=>lights.push(v)});
 assert.equal(lights.length,s.lamps);
 assert.ok(lights.every(([x,y,z,colour,intensity,range],i)=>y>plan.floor+(i===3?3:5)&&intensity<45&&range<=12));
 const [x,y,z]=lights[3],wall=L.WALLS.find(w=>w.x===room.x+room.w/2&&Math.abs(z-w.z)<w.d/2&&y<w.y+w.h);
 assert.ok(wall&&Math.abs(wall.x-x)<1);
});
