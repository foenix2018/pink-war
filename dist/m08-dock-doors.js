// Fixed shutter details for the existing dock face. The bay platform and rear
// wall remain the authoritative collision shapes; no new passage is implied.
const BAY_PLATFORM=Object.freeze({x:30,z:96,hx:30,hz:1.4,height:1.4});
const COOL_WEAR=[.10,.03,.066,.059,.034,.088,.050];

export function planDockDoors(o=BAY_PLATFORM){
 const {x,z,hx,hz,height}=o,w=hx*2,n=Math.floor(w/8),pitch=w/n;
 const face=z+hz-.21,edge=z-hz;
 return Array.from({length:n},(_,i)=>{
  const at=x-hx+(i+.5)*pitch;
  return {i,x:at,face,edge,y:height,opening:3.47,clear:3.58,
   fixture:{x:at,y:height+3.99,z:face-.79,aim:[at,height+.42,face-.252],color:0xffc28b,angle:.71,intensity:164+(i%3)*8,range:12.1,area:'quai',warmDock:true}};
 });
}
export const dockDoorLights=()=>planDockDoors().map(p=>p.fixture);
export function renderDockDoors(o,M,{box,quad,piece,low}){
 const doors=planDockDoors(o),{x,z,hx,hz,height:y}=o;
 const edge=z-hz,face=z+hz-.21;
 box(M.wallJanus,x-hx,x+hx,0,y,edge,z+hz);
 // Separate weathered apron edging rather than an uninterrupted yellow stripe.
 piece(M.dockRail,x,y-.095,edge+.028,2*hx-.095,.093,.106);
 let slats=0,stops=0;
 for(const d of doors){
  const {i,x,y,opening:w,clear:h,fixture:l}=d,x1=x-w*.5,x2=x+w*.5;
  const front=(m,a,b,n,k,z)=>quad(m,[a,n,z],[0,k-n,0],[b-a,0,0]);
  const flank=(m,x,y1,y2,z1,z2)=>piece(m,x,y1,(z1+z2)*.5,.15,y2-y1,z2-z1);
  // Rubber dock shelter sits in front of the metal frame, with a top fold and real side returns.
  piece(M.dockSeal,x,y+.015,face-.061,w+.15,h+.01,.106);
  for(const s of [-1,1]){
   const j=x+s*(w*.5+.09);
   flank(M.dockRail,j,y+.022,y+h+.073,face-.37,face+.007);
   piece(M.dockSeal,j+s*.127,y+.142,face-.340,.117,h-.04,.157);
   piece(M.dockRail,j+s*.215,y+.091,face-.346,.068,h+.048,.094);
   for(const at of [.27,h-.23])piece(M.agedSteel,j,y+at,face-.427,.063,.058,.027);
   // Both buffers touch the platform face and flank, rather than sit in front of the track.
   piece(M.dockRail,x+s*1.35,y-.724,edge+.022,.405,.566,.142);
   piece(M.dockSeal,x+s*1.35,y-.670,edge-.065,.298,.453,.119);
   piece(M.routeAmber,x+s*1.35,y-.620,edge-.133,.147,.297,.017);
   for(const a of [-.133,.133])piece(M.agedSteel,x+s*1.35,y-.455+a,edge-.147,.068,.048,.027);
   // Side guide rail and rubber landing seal at the junction with the apron.
   piece(M.refTruckTrim,x+s*(w*.5-.057),y+.042,face-.142,.081,h-.012,.116);
   stops++;
  }
  const pitch=h/(low?11:18);
  for(let j=0;j<(low?11:18);j++){
   const a=y+.031+j*pitch,b=y+.031+(j+1)*pitch-.010;
   const shift=face-.189-(j%5===0?.016:.004);
   const p=[x1+.080,a,shift+.036],q=[x1+.080,a+.057,shift],u=[x1+.080,b-.023,shift],v=[x1+.080,b,shift+.032];
   const diff=(a,b)=>a.map((v,i)=>v-b[i]),across=[x2-x1-.160,0,0];
   const steel=(j+2*i)%6===1?M.dockSlatAlt:M.dockSlat;
   quad(steel,p,diff(q,p),across);quad(steel,q,diff(u,q),across);quad(steel,u,diff(v,u),across);
   slats++;
  }
  const yb=y+h+.043;
  piece(M.dockRail,x,yb,face-.178,w+.39,.244,.421);
  piece(M.dockSeal,x,yb+.039,face-.373,w+.19,.180,.101);
  piece(M.dockRail,x,yb+.232,face-.232,w+.34,.075,.321);
  front(M.dockSeal,x1+.081,x2-.081,y+.021,y+.076,face-.233);
  const a=edge+.64;
  piece(M.dockRail,x,y+.001,(a+face)*.5,w-.27,.022,face-a-.1);
  piece(M.dockSlatAlt,x,y+.023,a+.219,w-.318,.028,.394);
  // Actual lamp housing, arm and lens; aim is computed from this socket.
  piece(M.dockRail,x,l.y-.021,face-.302,.325,.207,.574);
  piece(M.dockSeal,x,l.y+.011,l.z+.037,1.52,.184,.284);
  piece(M.dockRail,x,l.y-.023,l.z+.023,1.56,.052,.252);
  piece(M.warmOpal,x,l.y-.038,l.z,1.39,.033,.165);
  if(i%2===0){
   const u=x+w*.5+.438;
   piece(M.dockSeal,u,y+1.36,face-.189,.247,.431,.091);
   piece(M.dockRail,u,y+1.416,face-.247,.205,.317,.042);
   piece(M.dockStatus,u,y+1.651,face-.273,.105,.038,.019);
  }
  // Alternate sunken infill panels in the upper cladding. Their wear pattern is nonuniform.
  const wear=COOL_WEAR[i%COOL_WEAR.length];
  if(i%2===0)piece(M.dockRail,x-w*.45,yb+.377,face+.010,.10,.53+wear,.096);
 }
 return {doors:doors.length,slats,stops,fixtures:doors.length};
}
