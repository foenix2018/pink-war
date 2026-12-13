import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import * as L from '../dist/m20-layout.js';
import {INSIDE,OUTSIDE} from '../dist/m20-floor-spec.js';
import {attachVeilleSolarHalo,solarHaloTexels,veilleSolarState,VEILLE_SUN} from '../dist/m20-solar-halo.js';
import {renderTerraceFieldKit,buildVeilleFloor,renderVeilleRoofServices,buildVeillePlanterFoliage} from '../dist/m20-environment-finish.js';
import {planDawnPause} from '../dist/m20-dawn-terrace.js';
import {createWorldShadows} from '../dist/world-shadows.js';

test('sunrise is progressive, hidden before the quiet finale, and fades out if the state resets',()=>{
 assert.deepEqual(veilleSolarState(false,42),{light:0,haze:0,core:0});
 assert.deepEqual(veilleSolarState(true,1.3).core,0);
 assert.ok(veilleSolarState(true,5).haze>veilleSolarState(true,5).core);
 assert.deepEqual(veilleSolarState(true,9),{light:1,haze:1,core:1});
 const tex=solarHaloTexels(65),alpha=(x,y)=>(tex[(y*65+x)*4+3]);
 assert.ok(alpha(32,32)>100&&alpha(32,32)>10*alpha(32,53));assert.equal(alpha(0,0),0);
});
test('sun halo, directional lighting and shadows point at the same world direction; foreground depth is respected',()=>{
 const scene=new T.Scene(),sun=new T.DirectionalLight();sun.position.fromArray(VEILLE_SUN);scene.add(sun);
 sun.userData.pwDynamicDirection=sun.position.clone();
 const world=createWorldShadows(T,{scene,renderer:{shadowMap:{}},light:sun,direction:{x:45,y:110,z:75}});
 world.update(0,{x:110,z:-145,elevation:12},{maps:false});
 assert.ok(sun.position.clone().sub(sun.target.position).distanceTo(new T.Vector3(...VEILLE_SUN))<.001);
 const effects=attachVeilleSolarHalo(T,{root:scene,sun,compact:true}),cam=new T.PerspectiveCamera(54,1.5,.1,450);
 const o=scene.getObjectByName('Halo atmosphérique de Veille');cam.position.set(109,16,-141);
 effects.update(veilleSolarState(true,8),cam);
 assert.equal(o.material.depthTest,true);assert.equal(o.material.depthWrite,false);
 assert.equal(o.material.blending,T.AdditiveBlending);assert.ok(o.visible);
 const d=o.position.clone().sub(cam.position);assert.ok(d.length()<cam.far&&d.length()>100);
 const expected=new T.Vector3(...VEILLE_SUN).normalize();
 assert.ok(d.normalize().distanceTo(expected)<.00001);
 cam.position.set(-20,17,50);effects.update(veilleSolarState(true,8),cam);
 assert.ok(o.position.clone().sub(cam.position).normalize().distanceTo(expected)<.00001);
 effects.update(veilleSolarState(false,8),cam);assert.equal(o.visible,false);
 effects.dispose();world.dispose();assert.equal(scene.getObjectByName(o.name),undefined);
});

test('all nine surfaces remain flat in their original footprints with irregular mineral grading',()=>{
 for(const r of [...L.FLOORS.filter(x=>OUTSIDE[x.id]),...L.ROOMS]){
  const g=buildVeilleFloor(T,r,INSIDE[r.id]??OUTSIDE[r.id],{compact:true});
  g.computeBoundingBox();assert.deepEqual(g.boundingBox.min.toArray(),[-r.w/2,-r.d/2,0]);
  assert.deepEqual(g.boundingBox.max.toArray(),[r.w/2,r.d/2,0]);
  assert.ok(new Set(g.attributes.color.array.filter((_,i)=>i%3===0)).size>40);
  g.dispose();
 }
});
test('all four screen stations replace their placeholder cubes entirely inside the original collision footprints',()=>{
 const items=L.PROPS.filter(p=>p.material==='gate'&&p.id.startsWith('prop-8-'));assert.equal(items.length,4);
 for(const p of items){
  const box=(x,y,z,w,h,d)=>{assert.ok(Math.abs(x-p.x)+w/2<=p.w/2+.001);assert.ok(Math.abs(z-p.z)+d/2<=p.d/2+.001);assert.ok(y+h/2<=p.y+p.h&&y-h/2>=p.y-.001);};
  const screens=[],display={face:(...a)=>screens.push(a)};
  assert.equal(renderTerraceFieldKit(p,{box,cyl:(x,y,z,r,h)=>box(x,y,z,r*2,h,r*2),beam(){},display}),true);
  assert.equal(screens.length,1);const [kind,x,y,z,w,h]=screens[0]; box(x,y,z,w,h,0);
  assert.ok(['relay','data','console','lab'].includes(kind));
 }
});
test('service vents attach to the ceiling and terrace plants stay in the two existing planters',()=>{
 let parts=0,panels=0;
 for(const r of L.ROOMS){
  const n=renderVeilleRoofServices(r,{box(x,y,z,w,h,d){
   parts++;
   assert.ok(Math.abs(x-r.x)+w/2<r.w/2);assert.ok(Math.abs(z-r.z)+d/2<r.d/2);
   assert.ok(y-h/2>r.height+5.9&&y+h/2<r.height+r.h+.1);
  }});
  panels+=n;
 }
 assert.equal(panels,16);assert.ok(parts>250);
 const places=planDawnPause(L.FLOORS[8]),g=buildVeillePlanterFoliage(T,places,{compact:true}),p=g.attributes.position;
 assert.equal(p.count,62*2*15);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i);
  assert.ok(y>=12.36&&y<12.83);
  assert.ok(places.some(r=>{const b=r.models.find(m=>m.name==='bac');return Math.abs(b.x-x)<b.w/2&&Math.abs(b.z-z)<b.d/2;}));
 }
 g.dispose();
});

test('interior lighting is emitted below real side wall luminaires, not above passages',async()=>{
 const {renderVeilleInteriorWash}=await import('../dist/m20-environment-finish.js');
 const traces=[],boxes=[];
 const n=renderVeilleInteriorWash(L.ROOMS,L.WALLS,{box:(...v)=>boxes.push(v),light:(...v)=>traces.push(v)});
 assert.equal(n,L.ROOMS.length*4);
 for(const [x,y,z,,energy,range] of traces){
  assert.ok(L.WALLS.some(w=>w.w<w.d&&Math.abs(w.x-x)<.91&&Math.abs(w.z-z)<2));
  assert.equal(y,14.59);assert.ok(energy<=21&&range<12);
 }
 assert.equal(boxes.length,5*n);
});
