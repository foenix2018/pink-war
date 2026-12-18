import {Assembly,bevelBox,limb,matrix} from './geo.js';

// Maintenance annex suspended beyond the east quay. This room has one
// physical route in and out; the evacuation console stays on the quay.
export const BASTION_ARENA=Object.freeze({
 floor:{id:'bastion-annexe',x1:74,x2:95.5,z1:-79,z2:-47,height:12},
 throat:{id:'bastion-passerelle',x1:72,x2:74,z1:-67,z2:-61,height:12},
 door:{id:'bastion-airlock',x:72,z:-64,y:12,width:6,height:4.2,axis:'z'},
 threshold:{x1:76,x2:93.7,z1:-77.8,z2:-48.2},
 retry:{x:77.5,z:-64,yaw:-Math.PI*.5},
 returnPoint:{x:68.9,z:-64,yaw:Math.PI*.5},
 boss:{x:89.45,z:-65.6},
});
const cover=[
 {x:81.25,z:-72.35,hx:.92,hz:1.55,height:1.61},
 {x:81.25,z:-55.65,hx:.92,hz:1.55,height:1.61},
 {x:87.45,z:-68.8,hx:1.38,hz:.66,height:1.36},
 {x:88.85,z:-59.7,hx:1.38,hz:.66,height:1.36},
];
const wall=(x,z,hx,hz)=>({kind:'bastion-annexe',x,z,hx,hz,height:7.35,y:12});
export const bastionArenaCollisions=()=>{
 const {floor}=BASTION_ARENA;
 return [
  wall(74,-73, .27,6),wall(74,-54,.27,7),
  wall(73,-67,1,.20),wall(73,-61,1,.20),
  {kind:'bastion-annexe',x:72,z:-64,hx:.50,hz:3.03,height:3.1,y:16.2},
  wall(95.5,-63,.27,16),wall(84.75,-79,10.75,.27),wall(84.75,-47,10.75,.27),
  ...cover.map(c=>({kind:'bastion-annexe',y:floor.height,...c}))
 ];
};
export function inBastionArena(p){
 const a=BASTION_ARENA.threshold;
 return Math.abs(p.elevation-12)<=1.24&&p.x>=a.x1&&p.x<=a.x2&&p.z>=a.z1&&p.z<=a.z2;
}

export function buildBastionArena(T,root,{floorMaterial,low=false,deferThreshold=false,deferFirstBenches=false,deferCenterBenches=false,deferShell=false}={}){
 const group=new T.Group();group.name='HELIX / Annexe des essais de blindage';root.add(group);
 const make=(color,metalness,roughness)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const skin=make(0x243442,.56,.58),frame=make(0x586673,.71,.44),dark=make(0x18202a,.55,.69);
 const wax=make(0xb67827,.21,.56),trim=make(0x987c5e,.43,.63),tile=floorMaterial||make(0x33404a,.51,.73);
 const light=new T.MeshBasicMaterial({color:0xffae5c,toneMapped:false});
 const pale=new T.MeshBasicMaterial({color:0x9be4f3,toneMapped:false});
 const owns=[skin,frame,dark,wax,trim,light,pale,...(!floorMaterial?[tile]:[])];
 const parts=new Assembly(),manual=[];let sink=parts;
 const walls=bastionArenaCollisions().filter(c=>c.height>5);let legacyShell=[];
 function place(g,m,x,y,z,yaw=0){sink.add(g,m,matrix([x,y,z],[0,yaw,0]),false);g.dispose();}
 function plate(m,x,y,z,w,h,d,b=.045,yaw=0){place(bevelBox(w,h,d,b,1),m,x,y,z,yaw);}
 const {floor,throat}=BASTION_ARENA;
 for(const f of [floor,throat]){
  const w=f.x2-f.x1,d=f.z2-f.z1,x=(f.x2+f.x1)*.5,z=(f.z2+f.z1)*.5;
  plate(dark,x,11.73,z,w,.53,d);
  const surface=new T.Mesh(new T.PlaneGeometry(w,d),tile);
  const uv=surface.geometry.attributes.uv,s=tile.userData.tile||3;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/s,uv.getY(i)*d/s);
  surface.rotation.x=-Math.PI*.5;surface.position.set(x,12.004,z);surface.receiveShadow=true;
  group.add(surface);manual.push(surface.geometry);
 }
 function plainWall(c){const w=c.hx*2,d=c.hz*2;
  plate(skin,c.x,15.3,c.z,w*.995,6.6,d*.985);
  plate(frame,c.x,18.75,c.z,w+.03,.34,d+.12);
  plate(dark,c.x,12.34,c.z,w+.04,.68,d+.09);
 }
 for(const c of walls.filter(w=>w.x===73))plainWall(c);
 let shellBuilt=false;
 function addLegacyShell(useShared=false){
  if(shellBuilt)return;shellBuilt=true;
  const fallback=useShared?parts:new Assembly();sink=fallback;
  for(const c of walls.filter(w=>w.x!==73))plainWall(c);
  sink=parts;if(useShared)return;legacyShell=fallback.build(group);
  for(const o of legacyShell){o.name='HELIX / repli des parois BASTION';o.receiveShadow=true;}
  for(const it of fallback.items)it.geometry.dispose();
 }
 if(!deferShell)addLegacyShell(true);
 for(const c of walls){
  const w=c.hx*2,d=c.hz*2,longX=w>d;
  const len=longX?w:d, sides=Math.max(1,Math.floor(len/2.5));
  const inward=longX?(c.z<-64?1:-1):(c.x<85?1:-1);
  for(let n=0;n<sides;n++){
   const off=(n+.5)*len/sides-len*.5;
   const x=c.x+(longX?off:inward*(c.hx+.11)),z=c.z+(longX?inward*(c.hz+.11):off),yaw=longX?0:Math.PI*.5;
   plate(frame,x,15.04,z,.21,5.25,.25,.027,yaw);
   plate(dark,x,13.21,z,.45,.90,.30,.043,yaw);
   if(n%2===0&&len>3)plate(pale,x,16.9,z,.095,1.08,.285,.022,yaw);
  }
  if(len>5){
   const transverse=longX?c.z+inward*(c.hz+.23):c.x+inward*(c.hx+.23);
   plate(trim,longX?c.x:transverse,14.57,longX?transverse:c.z,len-.35,.10,.05,.016,longX?0:Math.PI*.5);
  }
 }
 for(const z of [-75.75,-68.05,-59.93,-51.8]){
  // Portal frames bridge the open annex without masking the HELIX skyline.
  plate(frame,84.8,19.1,z,20.9,.55,.65,.078);
  plate(dark,84.80,18.78,z,19.8,.24,.82,.057);
  for(const x of [76.3,93.25]){
   plate(frame,x,15.2,z,.49,6.42,.65,.048);
   plate(skin,x,12.38,z,.74,.72,.91,.065);
   plate(light,x,17.4,z,.52,.52,.16,.046);
  }
  for(const x of [79.7,85.0,90.3]){
   plate(wax,x,18.66,z,1.7,.12,.43,.026);
   plate(light,x,18.58,z,1.48,.04,.32,.014);
  }
 }
 // The commissioned replacement is visual only; old geometry is kept as a load fallback.
 let legacyThreshold=[],legacyBuilt=false;
 function addLegacyThreshold(useShared=false){
 if(legacyBuilt)return;legacyBuilt=true;
 const fallback=useShared?parts:new Assembly();sink=fallback;
 for(const z of [-67.17,-60.83]){
  plate(frame,72.05,14.25,z,1,4.55,.43,.058);
  plate(dark,71.57,14.25,z,.18,4.30,.65,.052);
  for(let i=0;i<5;i++)plate(wax,71.454,12.52+i*.23,z,.024,.10,.43,.008);
  plate(light,71.44,15.54,z,.04,.60,.21,.023);
 }
 plate(frame,72.08,16.40,-64,1,.42,6.8,.069);
 plate(skin,72.08,18.05,-64,.96,2.88,6.8,.08);
 plate(dark,71.66,16.69,-64,.26,.50,6.97,.049);
 plate(light,71.50,16.67,-64,.055,.12,3.54,.018);
 sink=parts;if(useShared)return;legacyThreshold=fallback.build(group);
 for(const o of legacyThreshold){o.name='HELIX / seuil BASTION hérité';o.receiveShadow=true;}
 for(const item of fallback.items)item.geometry.dispose();
 }
 if(!deferThreshold)addLegacyThreshold(true);
 function oldBench(c){
  const w=c.hx*2,d=c.hz*2;
  plate(dark,c.x,12+.44*c.height,c.z,w,c.height*.88,d,.14);
  plate(skin,c.x,12+.57*c.height,c.z,w-.16,c.height*.82,d-.17,.13);
  plate(frame,c.x,12+c.height-.08,c.z,w-.045,.16,d-.035,.052);
  for(const ux of [-.35,.35])for(const uz of [-.34,.34]){
   plate(trim,c.x+ux*w,12.14,c.z+uz*d,.25,.25,.27,.028);
   const p=[c.x+ux*w,12+c.height,c.z+uz*d];
   place(limb(p,[p[0],p[1]+.045,p[2]],.038,.033,6),dark,0,0,0);
  }
  for(const side of [-1,1]){
   const z=c.z+side*(d*.5+.013);
   plate(wax,c.x,12+c.height*.46,z,w*.55,.125,.027,.014);
   for(const dx of [-.30,.30])plate(frame,c.x+dx*w,12+c.height*.69,z,.19,.09,.045,.02);
  }
 }
 let legacyBenches=[],legacyCenter=[],benchesBuilt=false,centerBuilt=false;
 function addLegacyBenches(){
  if(benchesBuilt)return;benchesBuilt=true;
  const fallback=new Assembly();sink=fallback;
  for(const c of cover.slice(0,2))oldBench(c);
  sink=parts;legacyBenches=fallback.build(group);
  for(const o of legacyBenches){o.name='HELIX / repli des bancs ouest';o.receiveShadow=true;}
  for(const it of fallback.items)it.geometry.dispose();
 }
 function addLegacyCenter(){
  if(centerBuilt)return;centerBuilt=true;
  const fallback=new Assembly();sink=fallback;
  for(const c of cover.slice(2))oldBench(c);
  sink=parts;legacyCenter=fallback.build(group);
  for(const o of legacyCenter){o.name='HELIX / repli des bancs centraux';o.receiveShadow=true;}
  for(const it of fallback.items)it.geometry.dispose();
 }
 for(const [i,c] of cover.entries())if(i<2?!deferFirstBenches:!deferCenterBenches)oldBench(c);
 // Inset floor guide and light-bearing cage rails evoke a load-test workshop.
 for(const z of [-76.5,-49.5]){
  for(let x=76.8;x<94;x+=2.1)plate(wax,x,12.016,z,1.08,.016,.095,.006);
  const zside=z<-64?-1:1;
  for(const x of [78,83,89,93]){
   plate(frame,x,12.68,z+zside*.70,1.45,.19,.29,.037);
   place(limb([x-.76,12.28,z+zside*.82],[x-.76,13.11,z+zside*.82],.069,.069,8),dark,0,0,0);
   place(limb([x-.76,13.11,z+zside*.82],[x+.76,13.11,z+zside*.82],.053,.053,8),frame,0,0,0);
  }
 }
 const built=parts.build(group);
 for(const o of built){o.name='HELIX / structure et bancs anti-recul';o.receiveShadow=true;}
 const casts=low?[]:[[-72,0xffa45b],[-55,0x71cde7]].map(([z,color])=>{
  const l=new T.PointLight(color,52,21,2.1);l.position.set(85.1,17.8,z);group.add(l);return l;
 });
 let lastNearby=null,lightWrites=0;
 return{group,addLegacyShell,addLegacyThreshold,addLegacyBenches,addLegacyCenter,setNearby(x,z){const visible=x>51&&z< -40&&z>-87;if(visible===lastNearby)return;lastNearby=visible;for(const light of casts){if(light.visible!==visible){light.visible=visible;lightWrites++;}}},
  get stats(){return{batches:built.length+legacyShell.length+legacyThreshold.length+legacyBenches.length+legacyCenter.length,obstacles:bastionArenaCollisions().length,lights:casts.length,lightWrites,legacyShell:legacyShell.length,legacyThreshold:legacyThreshold.length,legacyBenches:legacyBenches.length,legacyCenter:legacyCenter.length};},
  dispose(){for(const o of [...built,...legacyShell,...legacyThreshold,...legacyBenches,...legacyCenter])o.geometry.dispose();manual.forEach(g=>g.dispose());owns.forEach(m=>m.dispose());group.removeFromParent();}
 };
}
