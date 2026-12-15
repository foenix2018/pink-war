import {JANUS_LAB_VENTS} from './m08-laboratory-floor.js?v=plaques-2';
// Service throat and interconnection approaches, all in metres.
export const JANUS_SAS_SHELL=Object.freeze({
 clear:5.48,top:5.94,centreZ:20,
 wings:[Object.freeze({x1:-9.05,x2:-5.34}),Object.freeze({x1:-4.67,x2:-.95})],
 z1:16.48,z2:23.52
});
export const JANUS_CENTRE_TROLLEY_RUNS=Object.freeze([[1.54,9.12,18.16],[9.12,14.18,18.16]].map(Object.freeze));
const bounded=(x1,x2,z1,z2)=>({x1,x2,z1,z2});
export const avoidsJanusVents=r=>!JANUS_LAB_VENTS.some(v=>r.x1<v.x2+.043&&r.x2>v.x1-.043&&r.z1<v.z2+.043&&r.z2>v.z1-.043);
export const janusSasRainShelter=(x,z)=>z>JANUS_SAS_SHELL.z1&&z<JANUS_SAS_SHELL.z2&&JANUS_SAS_SHELL.wings.some(w=>x>w.x1&&x<w.x2)?JANUS_SAS_SHELL.top:-Infinity;
export const centrePassageLights=()=>[
 {x:-7.68,y:5.46,z:20,aim:[-8.6,.02,20],angle:.70,color:0xdfebf5,intensity:133,range:12},
 {x:-2.34,y:5.46,z:20,aim:[-.15,0,20],angle:.68,color:0xd9e7f3,intensity:138,range:13},
 {x:7.8,y:6.62,z:20.45,aim:[9.6,.11,15.75],angle:.70,color:0xdce9f3,intensity:159,range:17},
 {x:25.85,y:6.62,z:12.4,aim:[24.25,.25,9.75],angle:.67,color:0xd9e6f4,intensity:145,range:15}
];
export function janusCabinetServiceRuns(obstacles){
 return obstacles.filter(v=>v.kind==='cabinet').map((o,i)=>{
  const dx=o.x-20,dz=o.z,l=Math.hypot(dx,dz),u=[dx/l,dz/l];
  const a=[20+u[0]*5.05,u[1]*5.05],b=[o.x-u[0]*.39,o.z-u[1]*.39];
  const count=7+(i%2),pitch=(l-5.44)/count;
  return {x:o.x,z:o.z,u,a,b,count,pitch,yaw:Math.atan2(u[0],u[1])};
 });
}
export function renderJanusCentrePassage({T,M,obstacles,piece,box,quad,floorRect,low}){
 const P=JANUS_SAS_SHELL, contacts=[];
 for(const w of P.wings){
  const x=(w.x1+w.x2)/2,W=w.x2-w.x1;
  box(M.bayBacking,w.x1,w.x2,5.72,5.90,16.58,23.42);
  // Two frame posts per side outside z=17..23; leaves retract into the
  // original wall at x=-5 and never intersect this return.
  const postsX=w.x1<-5?w.x1+.19:w.x2-.19;
  for(const z of [16.70,23.30]){
   piece(M.graphite,postsX,0,z,.46,.115,.39);
   piece(M.agedSteel,postsX,.115,z,.23,5.61,.24);
   for(const a of [-.125,.125])for(const b of [-.118,.118])
    piece(M.steel,postsX+a,.115,z+b,.058,.043,.058);
   piece(M.bayLiner,x,5.49,z,W,.26,.23);
   piece(M.steel,x,5.45,z,W,.083,.086);
   // Continuous edge skin, with visible screwed joints.
   for(let i=0;i<4;i++){
    const u=w.x1+(i+.5)*W/4;
    piece(M.bayLinerAlt,u,5.72,z,W/4-.014,.214,.14);
    piece(M.steel,u,5.788,z+(z<20?-.081:.081),.036,.040,.022);
   }
   contacts.push({x:postsX,z});
  }
  for(const t of [-1,0,1]){
   const zz=20+t*1.73;
   piece(M.agedSteel,x,5.675,zz,W-.055,.081,.14);
  }
  const lamp=w.x1<-5?-7.68:-2.34;
  piece(M.graphite,lamp,5.482,20,.36,.19,2.52);
  piece(M.steel,lamp,5.459,20,.36,.049,2.46);
  piece(M.coolOpal,lamp,5.450,20,.218,.019,2.14);
 }
 // Unequal countersunk strips leave the original door's moving rail alone.
 for(const x of [-8.52,-6.69,-3.39,-1.34]){
  floorRect(M.joinSeal,x-.105,x+.105,17.22,22.78,.019);
  floorRect(M.agedSteel,x-.071,x+.071,17.25,22.75,.020);
  for(const z of [17.42,19.1,20.9,22.58])floorRect(M.steel,x-.048,x+.048,z-.025,z+.025,.021);
 }
 for(const [a,b,z] of JANUS_CENTRE_TROLLEY_RUNS){
  const n=Math.ceil((b-a)/1.52),step=(b-a)/n;
  for(let i=0;i<n;i++){
   const x=a+i*step;
   piece(M.joinSeal,x+step/2,.006,z,step,.013,.342);
   piece(M.serviceDeck,x+step/2,.019,z,step-.020,.005,.292);
   for(const s of [-1,1])floorRect(M.agedSteel,x+.16,x+.23,z+s*.082-.018,z+s*.082+.018,.025);
  }
 }
 // The crown reads as a flush maintenance band, not a step or glowing ring.
 let sectors=0;
 const n=low?20:28;
 for(let k=0;k<n;k++){
  const a=k*2*Math.PI/n+.0022,b=(k+1)*2*Math.PI/n-.0022;
  const r1=4.88,r2=5.20,j=.018*Math.sin(k*21.78);
  const p=(ang,r)=>[20+Math.sin(ang)*r,.017,Math.cos(ang)*r];
  const A=p(a,r1),B=p(b,r1),C=p(b,r2+j),D=p(a,r2+j),sub=(q,v)=>q.map((u,i)=>u-v[i]);
  const xx=[A[0],B[0],C[0],D[0]],zz=[A[2],B[2],C[2],D[2]];
  if(!avoidsJanusVents(bounded(Math.min(...xx),Math.max(...xx),Math.min(...zz),Math.max(...zz))))continue;
  const m=k%5===0?M.agedSteel:M.serviceDeck;
  quad(m,A,sub(D,A),sub(B,A),true);quad(m,D,sub(C,D),sub(B,D),true);sectors++;
 }
 const runs=janusCabinetServiceRuns(obstacles);
 for(const p of runs){
  const yaw=p.yaw;
  piece(M.joinSeal,p.x,.004,p.z,1.39,.013,1.39);
  for(let j=0;j<p.count;j++){
   const k=(j+.5)*p.pitch,x=p.a[0]+p.u[0]*k,z=p.a[1]+p.u[1]*k;
   const ex=Math.abs(p.u[0])*(p.pitch/2)+Math.abs(p.u[1])*.183;
   const ez=Math.abs(p.u[1])*(p.pitch/2)+Math.abs(p.u[0])*.183;
   if(!avoidsJanusVents(bounded(x-ex,x+ex,z-ez,z+ez)))continue;
   piece(M.joinSeal,x,.004,z,.366,.011,p.pitch,yaw);
   piece(j%4===0?M.agedSteel:M.serviceDeck,x,.015,z,.323,.007,p.pitch-.022,yaw);
   if(j===0||j===p.count-1)piece(M.steel,x,.022,z,.245,.003,.055,yaw);
  }
 }
 for(const [x,z] of [[7.8,20.45],[25.85,12.4]]){
  // Both hanger pairs are inside existing closed roof bands at 16 m.
  for(const a of [-.82,.82]){
   piece(M.agedSteel,x+a,6.83,z,.07,9.17,.071);
   piece(M.steel,x+a,15.93,z,.25,.07,.29);
  }
  piece(M.bayBacking,x,6.68,z,2.58,.16,.47);
  piece(M.steel,x,6.626,z,2.59,.055,.49);
  piece(M.coolOpal,x,6.615,z,2.31,.023,.24);
 }
 return {supports:contacts.length,roofWings:2,serviceRuns:runs.length,sectors,workLights:4};
}
