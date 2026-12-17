import {merge,loft,limb} from './geo.js';
import {FLOORS,buildCollisions,DOORS,walkSurfaces} from './m10-layout.js?v=m10-sols-v1';

export const HELIX_PHOTO='./assets/cc0-m10-env/couronne-aube.webp';
export const HELIX_DEPTH_TOWERS=Object.freeze([
  [77,78,13,12,25],[91,12,13,13,40],[-76,38,12,14,30],
  // East skyline clears the later BASTION annex footprint.
  [-91,-38,12,14,36],[123,-76,14,16,24],[-58,-118,15,12,28],
].map(([x,z,hx,hz,y])=>Object.freeze({x,z,hx,hz,y})));
const inside=(a,x,z,pad=0)=>x>=a.x1+pad&&x<=a.x2-pad&&z>=a.z1+pad&&z<=a.z2-pad;
const pointOnWall=(o,a,t)=>o.hx>o.hz?[o.x+a,o.z+t]:[o.x+t,o.z+a];

export function crownDrainPlan(){
 const candidate=[
  [-5,66,0], [5,66,0], [-4,75,0], [4,81,0],
  [-25,52,0], [25,47,0], [-25,32,0], [25,39,0], [-22,13,0], [18,13,0],
  [34,20,3], [36,33,3], [-16,-12,6], [14,-12,6], [-8,-32,6], [8,-32,6],
  [-13,-38,12],[13,-38,12],[-28,-46,12],[30,-47,12],
  [46.5,-50,12],[62,-47,12],[65,-76,12],[50,-76,12]
 ];
 const blocks=buildCollisions({open:DOORS.map(d=>d.id)});
 return candidate.filter(([x,z,y])=>
  [-1,1].every(s=>walkSurfaces(x+s*.85,z).some(f=>f.height===y))&&
  !blocks.some(b=>!(b.kind==='podium'||b.kind==='screen')&&y>=b.y-.05&&y<b.y+b.height+.12&&Math.abs(z-b.z)<b.hz+.25&&Math.abs(x-b.x)<b.hx+.91)
 );
}

export function crownFacadePlan({low=false,entryRefit=false,glassRefit=false}={}){
 const run=[];
 for(const o of buildCollisions({open:DOORS.map(d=>d.id)})){
  if(!['filter-wall','glass-wall','lobby-wall'].includes(o.kind)||(entryRefit&&o.kind==='filter-wall')||(glassRefit&&o.kind==='glass-wall'))continue;
  const along=o.hx>o.hz, length=2*(along?o.hx:o.hz),half=along?o.hz:o.hx;
  const n=Math.max(2,Math.round(length/(low?4.5:3.4))), width=length/n;
  // Respect the central opening, architecture panels only on actual supported spans.
  for(let i=0;i<n;i++)run.push({wall:o.kind,x:o.x,z:o.z,point:(u,v)=>pointOnWall(o,u+(i+.5-n/2)*width,v),width,along,half,base:o.y,top:o.y+o.height,index:i});
 }
 return run;
}

export function buildCrownDepth(T,root,{low,stone,steel,seal,frost,entryRefit=false,glassRefit=false}){
 const frame=new T.Group();frame.name='HELIX / ville moyenne, doubles peaux et sous-face du quai';
 frame.userData.keepDynamic=true;root.add(frame);
 const upper=new T.MeshStandardMaterial({color:0x93869b,roughness:.71,metalness:.27});
 const pane=new T.MeshStandardMaterial({color:0x7d8fa7,roughness:.5,metalness:.16,emissive:0x5c5274,emissiveIntensity:.23});
 const bins=new Map(),add=(m,g)=>{if(!bins.has(m))bins.set(m,[]);bins.get(m).push(g);};
 const block=(m,x,y,z,w,h,d)=>add(m,new T.BoxGeometry(w,h,d).translate(x,y,z));
 const beam=(m,a,b,r1,r2=r1)=>add(m,limb(a,b,r1,r2,low?5:7));
 const section=(m,t,rings,k,angle)=>add(m,loft(rings,k).rotateY(angle).translate(t.x,0,t.z));
 const facades=crownFacadePlan({low,entryRefit,glassRefit});
 for(const p of facades){
  for(const s of [-1,1]){
   const face=(material,u,y,w,h,t,off=0)=>{
    const [x,z]=p.point(u,s*(p.half+t/2+off));
    block(material,x,y,z,p.along?w:t,h,p.along?t:w);
   };
   const h=p.top-p.base, deck=p.base+.26, head=p.top-.27, w=p.width;
   if(p.wall==='glass-wall'){
    face(steel,-w/2+.065,p.base+h*.46,.075,h*.88,.12);
    face(seal,0,p.base+2.96,w-.03,.082,.14);
    face(steel,0,p.base+3.03,w-.03,.030,.097);
    // service channel is below the facade name board, not over the entry bay
    face(frost,0,p.base+6.53,w-.16,.11,.15);
   }else{
    const lower=p.base+.55, upper=p.base+Math.min(h*.70,h-.68);
    face(p.wall==='lobby-wall'?frost:steel,0,(lower+upper)/2,w-.21,upper-lower,.046,.006);
    face(seal,0,lower+.18,w-.23,.035,.060,.040);
    face(steel,0,upper-.13,w-.24,.043,.071,.042);
    face(seal,0,deck,w-.095,.32,.067);
    face(frost,0,head,w-.095,.18,.13);
    face(steel,-w/2+.065,p.base+h*.49,.105,h-.54,.081);
    if(p.index%3!==1){
     const y=p.base+h*.66;
     face(seal,0,y,Math.min(w-.62,1.42),.50,.075);
     for(const a of [-.135,0,.135])face(steel,0,y+a,Math.min(w-.70,1.33),.025,.045,.093);
     if(p.wall==='lobby-wall')face(frost,0,y-.44,Math.min(w-.60,.92),.09,.075,.039);
    }
   }
  }
 }
 const drains=crownDrainPlan();
 for(const [x,z,y] of drains){
  block(seal,x,y+.007,z,1.72,.010,.24);
  for(let u=-.78;u<.79;u+=low?.125:.093)block(steel,x+u,y+.015,z,.034,.010,.175);
 }
 // Outer superstructure, separate from the playable slab and integrated in six materials.
 for(const [i,t] of HELIX_DEPTH_TOWERS.entries()){
  const {x,z,hx,hz,y}=t,a=(i%2?.24:-.13), n=low?8:12;
  section(stone,t,[[-321,hx*.94,hz,0],[-46,hx,hz,0],[-10,hx*.94,hz*.92,0],[y-4,hx*.80,hz*.76,0],[y-1,hx*.71,hz*.67,0]],n,a);
  section(upper,t,[[y-4,hx*.825,hz*.79,0],[y-1,hx*.73,hz*.69,0]],n,a);
  section(upper,t,[[y-1,hx*.71,hz*.66,0],[y+5,hx*.65,hz*.60,0],[y+6,hx*.39,hz*.36,0]],n,a);
  const ringAt=(h)=>{
   const k=h<-10?(h+46)/36:(h+10)/(y+6);
   const taper=(a,b,c)=>h<-10?a+(b-a)*k:b+(c-b)*k;
   return [h,hx*(taper(1,.94,.80)+.009),hz*(taper(1,.92,.76)+.009),0];
  };
  for(let yy=y-35;yy<y-5;yy+=4.5)section(pane,t,[ringAt(yy),ringAt(yy+1.50)],n,a);
  for(const sign of [-1,1]){
   const xx=x+sign*hx*.38;
   beam(frost,[xx,y-.2,z],[xx,y+4.1,z],.41,.29);
   beam(seal,[xx,y+4.1,z],[xx,y+9.7+(i%3)*1.6,z],.13,.052);
   if(i%2===0)beam(upper,[xx,y+6.4,z],[xx+sign*hx*.2,y+7.82,z+.25],.16,.11);
  }
 }
 // Make the east walkway read as a supported structure rather than a floating plane.
 // Every point ends below y=12 or within the existing solid building edge.
 const quay=FLOORS.find(f=>f.id==='quai-aegis');
 // The liaison between the two structures is modelled by m10-room-bridge-profiles.
 // Retain the quay’s own piers and brackets below, not the old bridge cross-beams.
 for(const z of [-74,-64,-54,-46]){
  block(seal,(quay.x1+quay.x2)*.5,10.80,z,27.7,1.65,.43);
  for(const x of [47.1,69.3]){
   block(frost,x,9.81,z,.85,.39,.85);
   beam(steel,[x,4.10,z],[x,10.77,z],.54,.41);
   const from=x<60?x+12:x-12;
   beam(upper,[x,5.55,z],[from,10.83,z],.33,.27);
  }
 }
 for(const x of [45.3,69.7])block(seal,x,4.15,-62,.56,.58,36);
 let triangles=0,elements=0;const batches=[];
 for(const [m,g] of bins){
  const geom=merge(g),mesh=new T.Mesh(geom,m);mesh.name='HELIX / lot sur mesure';
  mesh.userData.noWorldShadow=true;frame.add(mesh);batches.push(geom);
  triangles+=geom.attributes.position.count/3;elements+=g.length;g.forEach(s=>s.dispose());
 }
 return {dispose(){frame.removeFromParent();batches.forEach(g=>g.dispose());upper.dispose();pane.dispose();},
 stats:()=>({towers:HELIX_DEPTH_TOWERS.length,facadeBays:facades.length,drains:drains.length,underdeckPiers:8,elements,triangles,batches:batches.length})};
}
