import {cutJanusRect} from './m08-junctions.js';

const R=(x1,x2,z1,z2)=>({x1,x2,z1,z2});
const clip=(a,b)=>{const r=R(Math.max(a.x1,b.x1),Math.min(a.x2,b.x2),Math.max(a.z1,b.z1),Math.min(a.z2,b.z2));return r.x2-r.x1>.002&&r.z2-r.z1>.002?r:null;};
const cut=(a,masks)=>masks.reduce((p,b)=>p.flatMap(c=>cutJanusRect(c,b)),a);
const tags=(rects,type)=>rects.map(r=>({...r,type}));
const fract=x=>x-Math.floor(x);
const rand=(i,j)=>fract(Math.sin(i*18.77+j*71.25+.4)*14847.717);
export const LOGISTICS_AWNING=Object.freeze({x:-5,z:83,hx:2.07,hz:5.97,roof:5.4,clear:4.96});
export const LOGISTICS_DOCK_BACK=Object.freeze({x1:.08,x2:59.92,z1:97.22,z2:97.43,y:1.40,top:6.44});
export const M08_LOGISTICS_IDS=Object.freeze(['entree','ateliers','quai']);
const groundPierZ=[76.79,89.21];
const apron=R(-40.25,-31.85,74.62,81.29),booth=R(8.15,15.87,61.20,67.18);
export const JANUS_WHEEL_LANES=Object.freeze([[33.1,43.72,68.54,93.15],[58.05,69.78,62.91,92.57]].map(a=>Object.freeze(R(...a))));

function pours(r,dx,dz,type,offset=0,joint=.024){
 const out=[];let x=r.x1,i=0;
 while(x<r.x2-.0001){
  const next=Math.min(r.x2,x+dx*(.79+.41*rand(i,offset)));
  let z=r.z1,j=0;
  while(z<r.z2-.0001){
   const t=Math.min(r.z2,z+dz*((j===0?.75:.85)+.37*rand(i+offset,j+2)));
   const a=R(x+(i?joint*.5:0),next-(next<r.x2?joint*.5:0),z+(j?joint*.5:0),t-(t<r.z2?joint*.5:0));
   if(a.x2>a.x1&&a.z2>a.z1)out.push({...a,type,finish:.92+.16*rand(i+offset,j+3),du:rand(i,j+1)*1.8,dv:rand(i+6,j)*1.8,reverse:(j+i)%2===0});
   z=t;j++;
  }
  x=next;i++;
 }
 return out;
}
const keep=(panels,regions)=>panels.flatMap(a=>regions.map(r=>clip(a,r)).filter(Boolean).map(r=>({...a,...r})));

export function planJanusLogistics(a,regions,obstacles=[]){
 const masks=[],panels=[],push=(r,dx,dz,t,seed,j)=>{masks.push(r);panels.push(...pours(r,dx,dz,t,seed,j));};
 if(a.id==='entree'){
  push(apron,3.8,2.38,'entryConcrete',2);
  // The resurfaced service approach meets the original concrete opening.
  const approach=[R(-32.8,-22.1,81.32,86.84),R(-22.1,-13.6,80.53,87.31),R(-13.6,-5,79.18,86.82)];
  masks.push(...approach);panels.push(...tags(approach,'runwayPatch').map((r,i)=>({...r,finish:.94+i*.038})));
  panels.push(...tags(cut([a],masks),'entryBase'));
 }
 if(a.id==='ateliers'){
  const arm=obstacles.filter(o=>o.kind==='robot-arm');
  const beds=obstacles.filter(o=>o.kind==='assembly').map(o=>R(o.x-o.hx-.62,o.x+o.hx+.62,o.z-o.hz-.55,o.z+o.hz+.55));
  const bases=arm.map(o=>R(o.x-1.10,o.x+1.10,o.z-1.10,o.z+1.10));
  const service=R(-25.05,-17.07,58.0,66.45),landingWalk=R(-80.12,-24.99,42.38,44.22);
  [...bases,...beds,service,landingWalk].forEach(r=>masks.push(r));
  panels.push(...bases.map((r,i)=>({...r,type:'armSteel',finish:.91+.14*rand(i,14),du:rand(i,3)*.51})));
  panels.push(...beds.flatMap((r,i)=>pours(r,4.35,r.z2-r.z1+1,'machineBed',i+.4,.018)));
  panels.push(...pours(service,3.56,2.38,'serviceDeck',4,.027));
  panels.push(...pours(landingWalk,4.14,2.4,'serviceDeck',8,.023));
  panels.push(...pours(a,8.35,7.15,'shopConcrete',6,.028).flatMap(r=>cut([r],masks).map(c=>({...r,...c}))));
 }
 if(a.id==='quai'){
  push(booth,3.22,2.22,'entryConcrete',3);
  const routes=JANUS_WHEEL_LANES.map((r,i)=>({...r,type:'loadingConcrete',finish:i?.89:.96}));
  masks.push(...routes);
  for(const [i,r] of routes.entries())panels.push(...pours(r,4.8,8.8,'loadingConcrete',i+6,.026).map(x=>({...x,finish:x.finish*r.finish})));
  panels.push(...pours(a,11.28,12.41,'quayConcretePass',12,.030).flatMap(r=>cut([r],masks).map(c=>({...r,...c}))));
 }
 return keep(panels,regions);
}

export function logisticsLights(){
 return [
  ...[-3.68,-6.32].map(x=>({x,y:5.025,z:83,aim:[x+(x<-5?-1.5:1.75),0,83],angle:.72,color:0xd9d3bb,intensity:146,range:17})),
  ...[14.15,31.25,48.38].map(x=>({x,y:5.04,z:94.11,aim:[x,.45,89.48],angle:.65,color:0xffd0a1,intensity:155,range:16})),
  {x:12,y:2.52,z:61.74,aim:[12,0,57.3],angle:.70,color:0xf0d1a2,intensity:61,range:10},
  ...[23.61,59.47].flatMap(z=>[-66,-50].map(x=>({x,y:6.14,z,aim:[x,.58,z+2.7],angle:.63,color:0xdbeaf2,intensity:152,range:15})))
 ];
}
export function janusLogisticsRain(x,z){
 const p=LOGISTICS_AWNING;
 return Math.abs(x-p.x)<p.hx&&Math.abs(z-p.z)<p.hz?p.roof:-Infinity;
}

export function renderJanusLogistics({obstacles,M,piece,box,floorRect,low}){
 const P=LOGISTICS_AWNING;
 // Bear the canopy on existing masonry returns. No columns in the opening.
 for(const z of groundPierZ){
  piece(M.plate,-5,4.82,z,1.56,.74,.29);
  for(const x of [-5.47,-4.53])for(const y of [4.92,5.41])piece(M.steel,x,y,z,.105,.094,.36);
  piece(M.agedSteel,-5,5.11,z,4.14,.28,.35);
 }
 for(const x of [-6.91,-3.09]){
  piece(M.agedSteel,x,P.clear,83,.18,.36,12.6);
  piece(M.steel,x,5.31,83,.27,.11,12.6);
 }
 for(let z=77.42;z<89;z+=.91)piece(M.agedSteel,-5,5.299,z,3.87,.096,.89);
 for(const x of [-6.32,-3.68]){
  piece(M.dark,x,5.056,83,.33,.15,5.90);
  piece(M.warmOpal,x,5.039,83,.21,.019,5.53);
 }
 // Floor fixtures are cut into the original crossing, not raised speed bumps.
 for(const z of [79.47,86.53])for(let x=-11.66;x<2.8;x+=1.38){
  floorRect(M.joinSeal,x,x+.42,z-.041,z+.041,.020);
  floorRect(M.routeGray,x+.039,x+.38,z-.018,z+.018,.021);
 }

 const arm=obstacles.filter(o=>o.kind==='robot-arm');
 for(const [i,o] of arm.entries()){
  // Four anchors are alongside the genuine Blender foot envelope. No feet float.
  for(const x of [-.90,.90])for(const z of [-.90,.90]){
   piece(M.joinSeal,o.x+x,0,o.z+z,.188,.021,.188);
   piece(M.steel,o.x+x,.021,o.z+z,.105,.023,.105);
  }
  for(const s of [-1,1])floorRect(M.joinSeal,o.x+s*.99-.015,o.x+s*.99+.015,o.z-1.06,o.z+1.06,.018);
  // Twin cable glands along the service side and covers above the recessed channel.
  const z=o.z+(i%2===0?1:-1)*.84;
  piece(M.graphite,o.x+.47,.028,z,.34,.11,.21);
  piece(M.steel,o.x+.47,.137,z,.27,.027,.17);
 }
 for(const z of [23.61,59.47])for(const x of [-66,-50]){
  // Existing hall roof at 14m; double hangers physically land on it.
  for(const p of [-.65,.65]){
   piece(M.agedSteel,x+p,6.20,z,.093,7.84,.089);
   piece(M.steel,x+p,13.93,z,.30,.07,.27);
  }
  piece(M.graphite,x,6.14,z,2.34,.154,.28);
  piece(M.coolOpal,x,6.123,z,2.11,.02,.192);
 }
 // Recessed, staggered stainless maintenance envelopes along each conveyor.
 for(const z of [27.6,63.6])for(let x=-73.9;x<-46.2;x+=4.57){
  floorRect(M.joinSeal,x,x+2.34,z-.23,z+.23,.019);
  floorRect(M.joinSteel,x+.039,x+2.299,z-.196,z+.196,.020);
  for(const s of [-1,1])floorRect(M.agedSteel,x+.34,x+.94,z+s*.108-.016,z+s*.108+.016,.021);
 }
 // Actual receiving wall behind the shutters, seated on the existing platform.
 const dock=LOGISTICS_DOCK_BACK;
 box(M.bayBacking,dock.x1,dock.x2,dock.y,dock.top,dock.z1,dock.z2);
 const span=(dock.x2-dock.x1)/14;
 for(let i=0;i<14;i++){
  const x=dock.x1+(i+.5)*span,z=dock.z1-.03;
  piece(i%3===0?M.bayLinerAlt:M.bayLiner,x,1.55,z,span-.045,4.67,.069);
  piece(M.agedSteel,x+span/2-.022,1.52,z-.039,.041,4.76,.04);
 }
 piece(M.agedSteel,30,6.32,97.18,59.8,.12,.19);
 piece(M.bayBacking,30,6.425,96.94,59.8,.13,.98);
 piece(M.steel,30,6.47,96.435,59.8,.088,.038);
 for(let x=-76;x<=-28;x+=8){
  piece(M.bayLiner,x,.005,41.5,.87,.17,.87);
  piece(M.agedSteel,x,.174,41.5,.72,.097,.72);
  for(const a of [-.31,.31])for(const b of [-.31,.31])piece(M.steel,x+a,.175,41.5+b,.085,.064,.076);
  piece(M.bayLiner,x,.271,41.5,.62,.48,.62);
 }
 // Real hood fixtures and bumper backing on the existing dock face.
 for(const x of [14.15,31.25,48.38]){
  piece(M.steel,x,5.052,94.51,1.13,.14,.27);
  piece(M.graphite,x,5.018,94.24,.94,.18,.48);
  piece(M.warmOpal,x,5.005,94.13,.78,.021,.23);
 }
 for(const x of [4.29,12.86,21.43,30,38.57,47.14,55.71]){
  for(const s of [-1,1]){
   piece(M.agedSteel,x+s*1.28,.72,94.565,.38,.55,.13); // backing sits on the existing vertical face
   piece(M.graphite,x+s*1.28,.75,94.478,.28,.47,.12);
   for(const y of [.80,1.11])piece(M.steel,x+s*1.28,y,94.411,.075,.05,.025);
  }
 }
 // Seven recessed wheel stops painted onto the quay, not physical obstacles.
 for(const [i,x] of [4.29,12.86,21.43,30,38.57,47.14,55.71].entries()){
  for(const s of [-1,1])floorRect(M.routeAmber,x+s*1.42-.036,x+s*1.42+.036,92.03-(i%2)*.23,94.21,.021);
 }
 return {arms:arm.length,canopies:1,dockBumpers:14,fixtures:9,dockWallModules:14};
}
