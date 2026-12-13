import {createContactShadows} from './contact-shadows.js';
import {SHADOW_REACH} from './shadow-reach-policy.js';

const bay=(id,x,z,w,d,h,lamp)=>Object.freeze({id,x,z,w,d,h,lamp:Object.freeze(lamp)});
export const RING_WORK_BAYS=Object.freeze([
 bay('diagnostic',-6.57,-52.99,2.52,.83,1.66,{x:-8.77,y:4.19,z:-50.75,color:0xffcb97,intensity:84,distance:11.0,accent:true}),
 bay('chariot-outils',7.05,-53.36,1.48,.93,1.37,{x:8.77,y:4.19,z:-50.75,color:0xbbd8ff,intensity:77,distance:11.0,accent:true})
]);
const part=(x,y,z,w,h,d)=>({x,y,z,hx:w*.5,hz:d*.5,height:h,surface:'metal'});
export function ringWorkstationCollisions(){
 const [west,east]=RING_WORK_BAYS;
 const legs=([-1,1]).flatMap(s=>[-1,1].map(t=>part(west.x+s*1.14,0,west.z+t*.32,.12,1,.12)));
 return [
  {...part(west.x,0,west.z,west.w,west.h,west.d),kind:'ring-diagnostic-bench',shotParts:[
   ...legs,part(west.x,.90,west.z,west.w,.13,west.d),
   part(west.x- .80,.22,west.z-.027,.568,.69,.66),
   part(west.x+.54,1.02,west.z-.10,.80,.62,.51)
  ]},
  {...part(east.x,0,east.z,east.w,east.h,east.d),kind:'ring-hydraulic-cart',shotParts:[
   part(east.x,.14,east.z,1.43,.17,.85),part(east.x,.30,east.z,1.12,.78,.81),
   part(east.x,.97,east.z-.13,1.18,.39,.45)
  ]}
 ];
}
export function ringWorkstationLamps(){return RING_WORK_BAYS.map(b=>b.lamp);}

// Save one of the existing lamp slots for the pink floor wash. Nearby
// workbench lights must not switch it off as the viewer enters the ring.
export function prioritizeRingLights(sorted,limit,power){
 const active=power>.015?sorted:sorted.filter(([l])=>!l.reactor);
 const wash=active.find(([l])=>l.reactor&&l.y<2);
 return (wash?[wash,...active.filter(l=>l!==wash)]:active).slice(0,limit);
}

export function paintRingWorkstations({b,pipe,M,low,concrete}){
 const [west,east]=RING_WORK_BAYS;
 const {iron,steel,black,blue,red,ivory,rubber,amber,white,cyan,alert,rust,yellow}=M;
 const local=(o,mat,x,y,z,w,h,d)=>b(mat,o.x+x,y,o.z+z,w,h,d);
 const tube=(o,m,x,y,z,X,Y,Z,r)=>pipe(m,[o.x+x,y,o.z+z],[o.x+X,Y,o.z+Z],r);
 // Lights are carried by the existing electrical towers, not floating in the room.
 for(const b of RING_WORK_BAYS){
  const l=b.lamp,s=Math.sign(l.x),lens=s<0?amber:white;
  const anchor=l.x+s*.53;
  const box=(m,x,y,z,w,h,d)=>local({x:l.x,z:l.z},m,x,y,z,w,h,d);
  box(iron,s*.46,4.52,0,.49,.21,.23);
  pipe(steel,[anchor,4.54,l.z],[l.x+s*.055,4.43,l.z],.059);
  pipe(iron,[anchor,4.71,l.z-.094],[l.x,4.44,l.z-.094],.036);
  box(black,0,4.385,0,.59,.19,.48);
  box(steel,0,4.292,0,.588,.043,.47);
  box(lens,0,4.265,0,.49,.018,.39);
  for(const z of [-.20,.20])box(black,0,4.258,z,.52,.021,.022);
 }
 const w=(...a)=>local(west,...a);
 for(const x of [-1.14,1.14])for(const z of [-.32,.32]){
  w(iron,x,.47,z,.11,.86,.11);w(black,x,.051,z,.22,.102,.22);
  for(const u of [-.056,.056])w(steel,x+u,.106,z,.023,.022,.031);
 }
 for(const x of [-1.115,1.115])w(steel,x,.32,0,.118,.10,.65);
 w(iron,0,.48,-.305,2.20,.10,.106);
 w(steel,0,.932,0,2.52,.058,.83);
 w(rust,0,1.003,0,2.50,.084,.815);
 w(black,0,.971,.417,2.50,.060,.018);
 // Locking service drawers: separate catches, side panel and wear edge.
 w(blue,-.80,.550,-.025,.58,.67,.67);
 for(const y of [.34,.535,.73]){
  w(black,-.80,y,.321,.548,.178,.033);w(blue,-.80,y,.343,.509,.143,.025);
  w(steel,-.80,y+.029,.373,.192,.021,.035);
  w(ivory,-.66,y-.024,.358,.051,.030,.006);
 }
 // Bench oscilloscope and perforated service panel.
 w(iron,.54,1.607,-.283,.77,.075,.19);
 w(iron,.56,1.31,-.137,.80,.52,.426);
 w(black,.56,1.317,.084,.746,.446,.033);
 w(blue,.46,1.349,.106,.445,.255,.016);
 for(const x of [.32,.45,.57])w(cyan,x,1.357+(x-.45)*.26,.117,.090,.016,.009);
 for(const z of [-.27,-.11,.05])w(steel,.902,1.288,z,.024,.313,.010);
 for(const x of [.714,.803]){
  tube(west,steel,x,1.283,.106,x,1.283,.142,.024);
  w(amber,x,1.441,.122,.018,.015,.013);
 }
 for(const x of [-.28,-.05,.17]){
  w(ivory,x,1.048,-.043,.12,.021,.230);
  w(steel,x,1.068,-.1,.10,.013,.046);
 }
 // Small test leads clipped to the bench back instead of lying in the aisle.
 for(const [x,m] of [[.28,red],[.36,black],[.44,red]]){
  tube(west,m,x,1.215,-.33,x,1.039,-.33,.012);
  tube(west,m,x,1.04,-.33,x-.09,1.04,-.10,.012);
 }
 const e=(...a)=>local(east,...a);
 e(black,0,.207,0,1.43,.134,.87);
 e(blue,0,.628,0,1.22,.708,.77);
 e(rust,0,1.02,0,1.44,.101,.87);
 for(const x of [-.54,.54])for(const z of [-.316,.316]){
  e(steel,x,.273,z,.106,.146,.11);
  tube(east,rubber,x-.049,.11,z,x+.049,.11,z,.110);
  tube(east,steel,x-.058,.11,z,x+.058,.11,z,.052);
 }
 for(const y of [.496,.721,.903]){
  e(black,0,y,.392,1.17,.169,.031);e(blue,0,y,.413,1.112,.140,.021);e(steel,0,y+.031,.436,.349,.020,.030);
 }
 tube(east,steel,.658,.888,-.31,.707,1.209,-.31,.032);
 tube(east,steel,.707,1.209,-.31,.707,1.209,.31,.033);
 tube(east,steel,.707,1.209,.31,.658,.888,.31,.032);
 // Gauge manifold secures the pump trolley and differentiates it from a generic crate.
 for(const x of [-.36,-.09,.18]){
  tube(east,iron,x,1.08,-.123,x,1.260,-.123,.042);
  tube(east,black,x,1.294,-.095,x,1.294,-.035,.069);
  tube(east,ivory,x,1.294,-.029,x,1.294,-.020,.055);
  tube(east,red,x,1.294,-.012,x+.025,1.324,-.012,.006);
  e(amber,x,1.12,-.068,.022,.018,.023);
 }
 for(const x of [.35,.51]){
  e(iron,x,1.102,.213,.13,.057,.27);
  e(yellow,x,1.121,.288,.089,.030,.097);
 }
 if(!low)for(const y of [.37,.65,.82])for(const x of [-.58,.58])e(steel,x,y,.431,.027,.023,.021);
}

// Project representative surfaces along the actual task light rays to the deck.
export function ringProjectedPose(b,{w=b.w,d=b.d,y=b.h*.65}={}){
 const l=b.lamp,k=y/Math.max(.5,l.y-y);
 const dx=b.x-l.x,dz=b.z-l.z,offset=Math.hypot(dx,dz)*k;
 return {x:b.x+dx*k*.61,y:.026,z:b.z+dz*k*.61,
  w:w*(1+k*.64)*.92,d:d*(1+k*.64)+offset,yaw:Math.atan2(dx,dz)};
}
export function createRingWorkShadows(T,group){
 const pressure=createContactShadows(T,group,12,{rectangular:true,opacity:.35,name:'JANUS · appuis au sol'});
 const cast=createContactShadows(T,group,8,{rectangular:true,opacity:.28,name:'JANUS · ombres des lampes de service'});
 const contacts=[],projected=[];
 for(const b of RING_WORK_BAYS){
  for(const x of [-1,1])for(const z of [-1,1])contacts.push({x:b.x+x*(b.id==='diagnostic'?1.14:.54),y:.034,z:b.z+z*.32,w:.56,d:.48});
  projected.push(ringProjectedPose(b,{y:b.id==='diagnostic'?.96:.92}));
  if(b.id==='diagnostic'){
   projected.push(ringProjectedPose({...b,x:b.x+.54,z:b.z-.16},{w:.80,d:.42,y:1.55}));
   projected.push(ringProjectedPose({...b,x:b.x-.80,z:b.z},{w:.60,d:.67,y:.70}));
  }
 }
 for(const s of [-1,1]){
  contacts.push({x:s*9.52,y:.028,z:-51.27,w:2.55,d:2.55});
  contacts.push({x:s*13.9,y:.028,z:-59.2,w:3.71,d:2.83});
 }
 return {update(player){
  if(!player){pressure.clear();cast.clear();return;}
  const near=({x,y,z,w,d})=>Math.hypot(x-player.x,(player.elevation||0)-y,z-player.z)<SHADOW_REACH+Math.max(w,d)*.5;
  pressure.update(contacts.filter(near));cast.update(projected.filter(near));
 },dispose(){pressure.dispose();cast.dispose();}};
}
