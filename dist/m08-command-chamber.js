// The round control room keeps its consoles, documents and routes.
// One shared plan defines the solid canopy, its skin and weather coverage.
export const COMMAND_ROOF=Object.freeze({x:55,z:-74,r:14.48,y:7.67,depth:.265,facets:40});
export const COMMAND_ANCHORS=Object.freeze([[46.8,-81.2],[55,-81.2],[63.2,-81.2],[44.5,-73.25],[65.1,-73.25],[47.7,-65.1],[55,-65.1],[62.3,-65.1]].map(Object.freeze));
const PI2=Math.PI*2;
const diff=(a,b)=>a.map((v,i)=>v-b[i]);
const polar=(r,a,y)=>[COMMAND_ROOF.x+Math.cos(a)*r,y,COMMAND_ROOF.z+Math.sin(a)*r];
const isEntrance=a=>Math.sin(a)>.82;

export function commandShelterAt(x,z){
 const p=COMMAND_ROOF;
 const dx=x-p.x,dz=z-p.z;
 return dx*dx+dz*dz<(p.r*Math.cos(Math.PI/p.facets))**2?p.y+p.depth:-Infinity;
}
export function commandRoofCollider(){
 const p=COMMAND_ROOF,r=p.r*Math.cos(Math.PI/p.facets);
 return {kind:'sup-command-ceiling',surface:'metal',shape:'disc',x:p.x,z:p.z,hx:r,hz:r,y:p.y,height:p.depth,navPad:.16};
}

export const COMMAND_LIGHTS=Object.freeze([
 [49.4,-67.8,49,-70,0xceeaf7,146],[61.1,-67.9,61,-70,0xc7e4f4,146],
 [48.35,-77.6,45.55,-76.3,0xa7d7f0,106],[61.35,-78.8,64.9,-77.55,0xb0e1f4,114],
 [55.0,-81.8,55.0,-81.5,0xcce7ff,121],[54.95,-74.0,56.15,-74.4,0xd4e9f6,115],
].map(([x,z,a,b,color,intensity],id)=>Object.freeze({id,x,z,y:id===5?7.20:7.36,aim:[a,id===5?1.12:.9,b],color,intensity,range:id===5?11.8:14.9,angle:.76})));

export function renderCommandChamber({M,piece,quad,box,floorRect,low}){
 const R=COMMAND_ROOF,yo=R.y,yt=yo+R.depth;
 const tri=(m,A,B,C)=>quad(m,A,diff(B,A),diff(C,A),true);
 const fan=(m,r,y,top)=>{
  for(let i=0;i<R.facets;i++){
   let a=i*PI2/R.facets,b=(i+1)*PI2/R.facets;
   if(top)[a,b]=[b,a];
   tri(m,[R.x,y,R.z],polar(r,a,y),polar(r,b,y));
  }
 };
 const pie=(m,a,b,r1,r2,y)=>{
  const A=polar(r1,a,y),B=polar(r2,a,y),C=polar(r2,b,y),D=polar(r1,b,y);
  tri(m,A,B,C);tri(m,A,C,D);
 };
 // True lid. Layered steel panels hang below a dark deck, so seams have actual depth.
 fan(M.graphite,R.r,yo,false);
 fan(M.agedSteel,R.r,yt,true);
 for(let i=0;i<R.facets;i++){
  const a=i*PI2/R.facets,b=(i+1)*PI2/R.facets;
  const A=polar(R.r,b,yo),B=polar(R.r,a,yo);
  quad(M.helixSteel,A,diff(B,A),[0,R.depth,0]);
  pie(i%5===0?M.commandDark:M.commandSteel,a+.0019,b-.0019,3.54,R.r-.055,yo-.016);
  // Segmented optics, not a continuous exposed neon halo.
  pie(M.graphite,a+.002,b-.002,3.13,3.64,yo-.198);
  pie(M.helixSteel,a+.003,b-.003,3.16,3.33,yo-.208);
  if(i%5!==4)pie(M.coolOpal,a+.006,b-.006,3.28,3.48,yo-.217);
 }
 fan(M.commandDark,3.135,yo-.196,false);
 // Radial carrier sections and flange plates outside the central diffuser.
 for(let i=0;i<8;i++){
  const a=(i+.5)*PI2/8,rm=8.94,[x,,z]=polar(rm,a,yo);
  piece(M.graphite,x,yo-.135,z,10.43,.123,.23,-a);
  piece(M.helixSteel,x,yo-.159,z,10.48,.037,.31,-a);
 }
 for(const [x,z] of COMMAND_ANCHORS){
  piece(M.agedSteel,x,yt-.03,z,.115,14-yt+.03,.115);
  piece(M.helixSteel,x,yt-.012,z,.33,.083,.32);
  piece(M.helixSteel,x,13.946,z,.32,.061,.32);
 }
 // Elevated ventilated cable bridge on the original monitor crown, clear of the entrance.
 for(let i=0;i<20;i++){
  const a=i*PI2/20;
  if(isEntrance(a))continue;
  const [x,,z]=polar(12.81,a,6.21),yaw=-a-Math.PI/2;
  piece(M.agedSteel,x,6.27,z,3.91,.132,.49,yaw);
  piece(M.helixSteel,x,6.236,z,3.86,.056,.39,yaw);
  for(const off of [-.205,.205]){
   const [u,,v]=polar(12.81+off,a,6.4);
   piece(M.graphite,u,6.38,v,3.9,.18,.072,yaw);
  }
  if(i%2===0){
   const [u,,v]=polar(12.57,a,6.2);
   piece(M.helixSteel,u,6.54,v,.083,yo-6.57,.087);
   piece(M.steel,u,yo-.068,v,.23,.065,.25);
   piece(M.graphite,u,5.83,v,.31,.52,.25,yaw);
  }
 }
 for(const l of COMMAND_LIGHTS){
  const {x,z,y}=l,central=l.id===5,length=central?1.27:1.75,roof=central?yo-.196:yo-.018;
  for(const s of [-1,1]){
   piece(M.agedSteel,x+s*length*.33,y+.14,z,.07,roof-y-.14,.073);
   piece(M.helixSteel,x+s*length*.33,roof-.038,z,.19,.037,.19);
  }
  piece(M.commandDark,x,y+.019,z,length,.145,.49);
  piece(M.helixSteel,x,y-.016,z,length+.055,.049,.52);
  piece(M.coolOpal,x,y-.029,z,length-.18,.022,.28);
 }
 // Flush fasteners and technical floor outlets, clear of both notes and the center console.
 for(const a of [-2.49,-1.92,-1.19,-.48]){
  const [x,,z]=polar(10.47,a,.017);
  floorRect(M.joinSeal,x-.52,x+.52,z-.21,z+.21,.014);
  floorRect(M.helixSatin,x-.471,x+.471,z-.165,z+.165,.017);
  for(const sx of [-1,1])for(const sz of [-1,1])floorRect(M.agedSteel,x+sx*.405-.024,x+sx*.405+.024,z+sz*.105-.012,z+sz*.105+.012,.019);
  if(!low)floorRect(M.routeCool,x-.189,x+.189,z-.019,z+.019,.020);
 }
 return {panels:R.facets,anchors:COMMAND_ANCHORS.length,lamps:COMMAND_LIGHTS.length};
}
