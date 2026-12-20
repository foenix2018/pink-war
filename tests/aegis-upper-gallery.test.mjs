import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {createRefugeTraversal,extendRefugeLayout,REFUGE_STATIONS} from '../dist/aegis-refuge-layout.js';
import {refugeSurface,refugeRoom} from '../dist/aegis-refuge-acoustics.js';
import {upperGalleryRails,upperGallerySurfaces,upperStairHeight,UPPER_GALLERY_FLIGHTS,UPPER_GALLERY_CONNECTIONS,BAR_OFFSET,UPPER_BAR,UPPER_ROOFS,UPPER_WORKSHOP_SEATS,UPPER_WORK_LIGHTS} from '../dist/aegis-upper-gallery-layout.js';
import {makeUpperGallery,layoutUpperSignAtlas} from '../dist/aegis-upper-gallery-art.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
function layout(){
 const l=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],l);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);return l;
}
test('all four flights respect physical metal treads and leave their eight landings open',()=>{
 const l=layout(),t=createRefugeTraversal();const rails=upperGalleryRails();
 for(let index=0;index<4;index++){
  const f=UPPER_GALLERY_FLIGHTS[index];
  let prev=f.low;
  for(let i=0;i<f.steps;i++){
   const x=f.x0+(i+.5)*(f.x1-f.x0)/f.steps,y=upperStairHeight(f,x);
   assert.ok(y-prev>.1&&y-prev<.19);prev=y;
   assert.ok(upperGallerySurfaces(x,f.z).some(d=>d.id===f.id&&d.height===y));
   assert.ok(Math.abs(t.height(x,f.z,0,y+.024)-y)<1e-6);
   assert.equal(refugeSurface({x,z:f.z,elevation:y}),'metal');
  }
  assert.equal(prev,f.high);
  for(const [j,end] of UPPER_GALLERY_CONNECTIONS[index].entries()){
   assert.equal(t.height(end.x,end.z,0,end.elevation+.05),end.elevation,f.id);
   const x=j?f.x1:f.x0;
   assert.equal(rails.some(r=>r.y===end.elevation&&Math.abs(r.a[0]-x)<.001&&Math.abs(r.b[0]-x)<.001&&r.a[1]<f.z&&r.b[1]>f.z),false,f.id);
  }
 }
 assert.equal(l.colliders.filter(b=>b.kind==='upper-gallery-stair-rail').length,8);
 assert.ok(l.colliders.filter(b=>b.kind.includes('upper-gallery')&&b.kind.includes('rail')).every(b=>b.mantle===false&&b.traversalFloor));
});
test('both heroes reach all upper floors, then the original library and their apartment using the real movement engine',()=>{
 for(const hero of ['ghju','lylu']){
  const l=layout(),nav=createHideoutNavigation(l),doors=createHideoutDoorState(l);
  const game=new ArenaGame([...l.colliders,...doors.colliders],()=>.5,createRefugeTraversal(),hero);
  Object.assign(game.player,l.spawn);game.nextWave=Infinity;game.invulnerable=Infinity;game.inHideout=true;game.toSpawn=0;
  const p=game.player;
  for(const to of [{x:-3,z:8.25,elevation:4.95},{x:23.0,z:23.05,elevation:6.95},{x:17.15,z:22.15,elevation:4.15},{x:-17.0,z:20.88,elevation:0},{x:-12.25,z:20.94,elevation:0},REFUGE_STATIONS.find(s=>s.id==='hub-archive'),l.spawn]){
   const route=nav.path(p,to);assert.ok(route?.length,JSON.stringify({p,to}));
   for(const node of route){
    let reached=false;
    for(let frame=0;frame<1450;frame++){
     const dx=node.x-p.x,dz=node.z-p.z,d=Math.hypot(dx,dz);
     if(d<.19){reached=true;break;}
     const yaw=-Math.atan2(dx,-dz);const y=p.elevation;
     doors.update(1/60,p,{moving:true});game.step(1/60,{x:0,z:-Math.min(1,d/.4),yaw,moveYaw:yaw});
     assert.ok(Math.abs(y-p.elevation)<.35,JSON.stringify({hero,node,p,y}));
    }
    assert.ok(reached,JSON.stringify({hero,node,from:[p.x,p.z,p.elevation]}));
   }
   assert.ok(Math.abs(p.elevation-(to.elevation||0))<.2,JSON.stringify({hero,to,from:[p.x,p.z,p.elevation]}));
   assert.ok(Math.hypot(p.x-to.x,p.z-to.z)<.34,JSON.stringify({to,p:[p.x,p.z,p.elevation]}));
  }
 }
});
test('both wings reuse static metal batches without extra mesh draws per fitting',()=>{
 const materials=new Map(['Métal brossé','Acier patiné','Sol graphite','Béton sombre'].map(n=>[n,new T.MeshStandardMaterial()]));
 const low=makeUpperGallery(T,materials,{low:true}),standard=makeUpperGallery(T,materials);
 assert.equal(low.root.children.length,3);
 assert.ok(low.stats().draws<=40&&low.stats().standaloneDraws>300,JSON.stringify(low.stats()));assert.ok(low.stats().triangles<standard.stats().triangles);
 assert.ok(low.stats().hiddenFaces>110);low.dispose();standard.dispose();
});
test('the three private flats remain closed, the public bar has an open approach',()=>{
 const l=layout(),nav=createHideoutNavigation(l);
 for(const x of [-6.45,-2.83,.80]){
  assert.ok(nav.free(x,8.23,4.95));
  assert.equal(nav.clear({x,z:8.23,elevation:4.95},{x,z:5,elevation:4.95}),false);
  assert.ok(l.colliders.some(b=>b.id==='façade fermée des logements'&&x>=b.x-b.hx&&x<=b.x+b.hx&&b.mantle===false));
  assert.ok(!(l.doors||[]).some(d=>Math.abs((d.y||0)-4.95)<.1&&Math.abs(d.x-x)<.25));
 }
 assert.ok(nav.free(-17.05,20.82,0));
 const barDoor={x:-17.05,z:20.82,elevation:0},westApron={x:-20.10,z:19.45,elevation:0};
 assert.ok(nav.path(westApron,barDoor)?.length,'reach the bar through its own front aperture');
 const pass={x:-19.85,z:24.22,elevation:0},across={x:-18.40,z:30.3,elevation:0};
 assert.ok(nav.path(westApron,pass)?.length&&nav.path(pass,across)?.length,'leave the promenade toward the lounge open');
 const x=UPPER_BAR.counter.x+BAR_OFFSET.x,z=UPPER_BAR.counter.z+BAR_OFFSET.z;
 assert.equal(nav.free(x,z,0),false);
 assert.ok(nav.free(22.55,22.94,4.15));
 assert.equal(refugeRoom({x,z,elevation:0}),'forum-bar');
 assert.equal(refugeRoom({x:22.94,z:20.59,elevation:4.15}),'archives-etage-un');
 assert.ok(l.colliders.filter(c=>c.id?.startsWith('bar-')).every(c=>c.y===0&&c.x<0));
 assert.ok(UPPER_ROOFS.every(r=>l.colliders.some(c=>c.id===r.id+'-plafond'&&c.y>=2.55)));

});

test('upper floor signage keeps its metric aspect and shares one batched texture',()=>{
 const labels=[...[0,1,2].map(n=>({label:'0'+(n+1),w:.193,h:.139})),
  {label:'Logements',w:1.37,h:.221},{label:'Dépôt',w:.83,h:.192},
  {label:'Le Ralliement',w:1.76,h:.309},{label:'Comptoir',w:1.18,h:.214}];
 for(const low of [true,false]){
  const {width,height,entries}=layoutUpperSignAtlas(labels,low);
  for(const [i,s] of entries.entries()){
   assert.ok(Math.abs((s.W/s.H)/(s.w/s.h)-1)<.033);
   assert.ok(s.X+s.W<width&&s.Y+s.H<height);
   for(const t of entries.slice(i+1)){
    assert.ok(s.X+s.W+4<=t.X||t.X+t.W+4<=s.X||s.Y+s.H+4<=t.Y||t.Y+t.H+4<=s.Y);
   }
  }
  if(low)assert.ok(width*height<=71680);
 }
 const prev=globalThis.document,drawn=[];
 const ctx={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},strokeRect(){},
  beginPath(){},arc(){},fill(){},save(){},restore(){},translate(){},scale(){},
  fillText(...a){drawn.push(a);},measureText(s){return {width:s.length*18,actualBoundingBoxAscent:27,actualBoundingBoxDescent:2};}};
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 const materials=new Map(['Métal brossé','Acier patiné','Sol graphite','Béton sombre'].map(k=>[k,new T.MeshStandardMaterial()]));
 try {
  const view=makeUpperGallery(T,materials,{low:true});
  assert.equal(view.stats().signTextures,1);
  assert.equal(drawn.length,7);
  assert.ok(drawn.every(args=>args.length===3),'no Canvas maxWidth glyph squeezing');
  const meshes=view.root.children.flatMap(g=>g.children).filter(m=>m.name.startsWith('Signalétique métrique'));
  assert.equal(meshes.length,3);assert.ok(meshes.every(m=>m.material.map===meshes[0].material.map));
  assert.equal(meshes.reduce((n,m)=>n+m.geometry.index.count,0),7*6);
  view.dispose();
 } finally {globalThis.document=prev;}
});

test('upper rooms have distinct furniture and light anchors on their own floors',()=>{
 const l=layout(),nav=createHideoutNavigation(l);
 for(const [x,z] of UPPER_WORKSHOP_SEATS){
  const c=l.colliders.find(p=>p.id==='atelier-tabouret-'+x);
  assert.deepEqual([c.x,c.z,c.y,c.height],[x,z,4.15,.57]);
  assert.equal(nav.free(x,z,4.15),false);
 }
 assert.ok(nav.free(22.55,22.94,4.15));
 assert.ok(nav.free(23,23.05,6.95));
 assert.ok(nav.free(-16.8,20.86,0));
 for(const a of UPPER_WORK_LIGHTS){
  const floor=a.id==='atelier-lampe'?4.15:a.id==='depot-lampe'?6.95:a.id==='logements-lampe'?4.95:0;
  assert.ok(a.y-floor>1.8&&a.y-floor<2.6);
 }
 assert.ok(!l.stations.some(s=>s.id?.startsWith('bar-')));
});
