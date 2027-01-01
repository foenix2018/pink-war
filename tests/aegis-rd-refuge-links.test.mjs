import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.core.min.js';
import {lireZone} from '../dist/m18-rendu.js';
import {RD_C_SOLID,RD_C_DOOR,rdRefugeIsolated,createRDMainOcclusion,isRDCourFurnitureObstacle} from '../dist/aegis-rd-refuge-links.js';
import {planqueSolides} from '../dist/planque-solides.js';
import {extendRefugeLayout,REFUGE_STATIONS} from '../dist/aegis-refuge-layout.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {RD_STATIONS,RD_DECKS,rdPoint,isRDPortalObstacle} from '../dist/aegis-rd-layout.js';
import {PLANQUE_ZONES} from '../dist/planque-decor.js';
const closed={a:{open:0},b:{open:0}},p=rdPoint(0,20),c={x:p.x-1,z:p.z,y:-2.7};
test('occlusion is only behind a physically sealed sas, never in wide view, passage, outside or both doors open',()=>{
 assert.ok(rdRefugeIsolated(p,c,false,closed));
 assert.ok(rdRefugeIsolated(p,c,false,{a:{open:1},b:{open:0}}));
 assert.ok(rdRefugeIsolated(p,c,false,{a:{open:0},b:{open:1}}));
 for(const [a,b,w,s]of [[p,c,true,closed],[p,c,false,{a:{open:1},b:{open:1}}],[rdPoint(0,5),c,false,closed],[p,rdPoint(0,4,1.9),false,closed],[p,{...c,y:-15},false,closed],[p,{...c,z:1},false,closed]])assert.equal(rdRefugeIsolated(a,b,w,s),false);
});
test('static-only main geometry is hidden during render, restored afterward; actors, lights, R&D and original hidden states retained',()=>{
 const root=new T.Group(),mesh=(x,n='static')=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());m.position.x=x;m.name=n;return m;};
 const stat=mesh(5),off=mesh(-5),future=mesh(4),rd=mesh(40),resident=mesh(3,'AEGIS habitants'),moving=mesh(12),light=new T.Group();moving.userData.shadowActor=true;off.visible=false;light.add(mesh(14),new T.PointLight());root.add(stat,off,future,rd,resident,moving,light);
 const mask=createRDMainOcclusion(T,root,[future]);const restore=mask.hide(true);
 assert.equal(stat.visible,false);assert.equal(off.visible,false);for(const q of [future,rd,resident,moving,light])assert.equal(q.visible,true);
 assert.equal(mask.stats().active,true);restore();assert.equal(stat.visible,true);assert.equal(off.visible,false);mask.hide(false);assert.equal(mask.stats().active,false);
});
test('exact baked court mask preserves floor indices and remaining terrace; C adds no navigable zone and its sealed wall blocks passage',()=>{
 const b=gunzipSync(readFileSync(new URL('../dist/assets/planque/cour-rd.bin.gz',import.meta.url))),ab=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
 const old=lireZone(ab),newTable=lireZone(ab,{rdCour:true,rdC:false}),newC=lireZone(ab,{rdCour:true,rdC:true});
 const tri=h=>h.groups.reduce((n,g)=>n+g.ni/3,0);
 assert.ok(tri(newTable)<tri(old));assert.ok(tri(newC)<tri(newTable));
 const floor=h=>h.groups.filter(g=>['larmee','pave','sol','beton','caillebotis'].includes(g.role)).reduce((n,g)=>n+g.ni/3,0);
 assert.equal(floor(old),floor(newTable));assert.equal(floor(old),floor(newC));console.log('Cour triangles',tri(old),tri(newTable),tri(newC),'floor unchanged',floor(newC));
 const layout=extendRefugeLayout({stations:[],rooms:[],doors:[],colliders:[]}),coll=planqueSolides(PLANQUE_ZONES.map(q=>q.id));layout.colliders=layout.colliders.filter(c=>c.id!=='rd-access-infill'&&!isRDPortalObstacle(c)).concat(coll.filter(c=>!isRDPortalObstacle(c)&&!isRDCourFurnitureObstacle(c,true)),RD_C_SOLID);
 const nav=createHideoutNavigation(layout),base=REFUGE_STATIONS.find(q=>q.id==='cour');
 for(const [x,z]of [[22.6,33.9],[24.2,31.9]])assert.ok(nav.free(x,z,-4.6),'table removed');
 for(const [x,z]of [[13,33.6],[16.2,34.6]])assert.equal(nav.free(x,z,-4.6),false,'remaining furniture');
 assert.ok(nav.free(-25.65,RD_C_DOOR.z,-4.6));assert.equal(nav.free(RD_C_DOOR.x,RD_C_DOOR.z,-4.6),false);assert.equal(nav.free(-27.6,RD_C_DOOR.z,-4.6),false);
 assert.deepEqual(RD_DECKS.map(d=>d.id),['rd-passerelle','rd-grotte','rd-hall','rd-b03']);
 // Le tunnel de la zone C a son propre sol. Aucun plancher de B ne traverse sa cloison.
 assert.equal(RD_DECKS.some(d=>d.x1<=-28&&d.x2>=-28&&d.z1<=RD_C_DOOR.z&&d.z2>=RD_C_DOOR.z),false);
 for(const station of RD_STATIONS){assert.ok(nav.path(base,station)?.length);assert.ok(nav.path(station,base)?.length);}
});
test('actual default research clock retains captures on a short exit and retries at eight real seconds',async(t)=>{
 const {createRDResearch}=await import('../dist/aegis-rd-research.js');
 let ms=0,loads=0,disposes=0;
 const own=Object.getOwnPropertyDescriptor(performance,'now');
 Object.defineProperty(performance,'now',{value:()=>ms,configurable:true});
 t.after(()=>own?Object.defineProperty(performance,'now',own):delete performance.now);
 const profile={completed:[16],lastChapter:16},inside={x:60.7,z:25,elevation:-4.6},outside={x:1,z:1,elevation:0},idle=()=>new Promise(r=>setTimeout(r,10));
 const capture=()=>{const carrier=new T.Group();return{carrier,triangles:99,batches:3,vertices:50,dispose(){disposes++;carrier.removeFromParent();}};};
 const r=createRDResearch(T,{low:true,loadCapture:async()=>{loads++;return capture();}});
 r.update(inside,profile,17,'ghju');await idle();assert.equal(loads,3);assert.ok(r.snapshot().slots.some(s=>s.stage===7&&s.loaded));
 ms=16;r.update(outside,profile,17,'ghju');assert.equal(r.root.visible,false);assert.equal(disposes,0);
 ms=32;r.update(inside,profile,17,'ghju');await idle();assert.equal(loads,3);
 ms=33;r.update(outside,profile,17,'ghju');ms=12032;r.update(outside,profile,17,'ghju');assert.equal(disposes,0);
 ms=12033;r.update(outside,profile,17,'ghju');assert.equal(disposes,3);
 ms=12034;r.update(inside,profile,17,'ghju');await idle();assert.equal(loads,6);r.dispose();
 let attempts=0;ms=0;
 const retry=createRDResearch(T,{low:true,loadCapture:async()=>{if(++attempts===1)throw Error('Temporary capture test');return capture();}});
 retry.update(inside,profile,17,'ghju');await idle();assert.equal(attempts,1);
 ms=7999;retry.update(inside,profile,17,'ghju');await idle();assert.equal(attempts,1);
 ms=8000;retry.update(inside,profile,17,'ghju');await idle();assert.equal(attempts,4);assert.ok(retry.snapshot().slots.every(s=>s.loaded));retry.dispose();
});
