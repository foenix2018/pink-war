import {emitM02TransitShafts} from './m02-transit-side-shafts.js';
// Industrial/civic massing for the two landmarks in the Bas-Niveaux.
// Tower tiers all sit over the lobby roof; public openings, routes and
// ceiling colliders stay in m02-extension-layout.js.
export function transitTowerPlan(lobby) {
 const z=(lobby.z1+lobby.z2)/2;
 return [
  {y:8.30,x:0,w:14,d:5.82,z,cut:2.20},
  {y:10.45,x:0,w:14,d:5.82,z,cut:2.20},
  {y:11.55,x:-.80,w:12.8,d:5.45,z:z-.23,cut:1.75},
  {y:20.55,x:-.80,w:12.8,d:5.45,z:z-.23,cut:1.75},
  {y:22.10,x:-2.40,w:10.2,d:4.85,z:z-.53,cut:2.15},
  {y:29.40,x:-2.40,w:10.2,d:4.85,z:z-.53,cut:2.15},
  {y:30.80,x:-2.40,w:9.1,d:4.42,z:z-.53,cut:2.12},
  {y:31.35,x:-2.40,w:8.65,d:4.1,z:z-.60,cut:2.05},
 ];
}
export const octagon=({x,y,z,w,d,cut})=>[
 [-w+cut,d],[w-cut,d],[w,d-cut],[w,-d+cut],[w-cut,-d],[-w+cut,-d],[-w,-d+cut],[-w,d-cut]
].map(([a,b])=>[x+a,y,z+b]);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);

export function buildM02BuildingEnvelopes({M,rooms,quad,box,low,triangle}){
 const lobby=rooms.find(r=>r.id==='tour'),market=rooms.find(r=>r.id==='marche');
 const tier=transitTowerPlan(lobby),rings=tier.map(octagon);
 const wall=M.helixBlack,join=M.plate,screen=M.transitGlazing,light=M.helix,dark=M.dark;
 const span=(mat,a,b,c)=>quad(mat,a,b.map((v,i)=>v-a[i]),c.map((v,i)=>v-a[i]));
 const poly=(mat,P)=>{
  if(Math.abs(P[0][0]+P[2][0]-P[1][0]-P[3][0])<1e-8&&Math.abs(P[0][2]+P[2][2]-P[1][2]-P[3][2])<1e-8&&Math.abs(P[0][1]+P[2][1]-P[1][1]-P[3][1])<1e-8)span(mat,P[0],P[1],P[3]);
  else {triangle(mat,P[0],P[1],P[2]);triangle(mat,P[0],P[2],P[3]);}
 };
 let bays=0;
 for(let row=0;row<rings.length-1;row++){
  const A=rings[row],B=rings[row+1],floorBand=row===2||row===4;
  for(let i=0;i<A.length;i++){
   const j=(i+1)%A.length,mat=i%2?join:wall;
   if(!floorBand||i%2){poly(row===5?join:mat,[A[i],A[j],B[j],B[i]]);continue;}
   const width=Math.hypot(A[j][0]-A[i][0],A[j][2]-A[i][2]);
   const cols=i===0||i===4?(low?5:7):(low?2:3),floors=row===2?3:2;
   const faceY=tier[row+1].y-tier[row].y;
   const at=(u,v)=>mix(mix(A[i],A[j],u),mix(B[i],B[j],u),v);
   const patch=(m,u,U,v,V)=>poly(m,[at(u,v),at(U,v),at(U,V),at(u,V)]);
   const nx=-(A[j][2]-A[i][2])/width,nz=(A[j][0]-A[i][0])/width;
   for(let f=0;f<floors;f++){
    const v=f/floors,V=(f+1)/floors,base=v+.56/faceY,cap=V-.43/faceY;
    patch(join,0,1,v,base);patch(wall,0,1,cap,V);
    for(let k=0;k<cols;k++){
     const a=k/cols,b=(k+1)/cols,u=a+.28/width,U=b-.28/width;
     patch(wall,a,u,base,cap);patch(wall,U,b,base,cap);
     const corners=[at(u,base),at(U,base),at(U,cap),at(u,cap)];
     const inner=corners.map(([x,y,z])=>[x-nx*.34,y,z-nz*.34]);
     for(let q=0;q<4;q++){const Q=(q+1)%4;poly(q===0?join:dark,[corners[q],corners[Q],inner[Q],inner[q]]);}
     poly(screen,inner);bays++;
     if(i===0&&(k===0||k===cols-1)){
      const L=at(u+.035/width,base+.24/faceY),R=at(U-.035/width,base+.24/faceY);
      L[0]+=nx*.013;L[2]+=nz*.013;R[0]+=nx*.013;R[2]+=nz*.013;
      span(light,L,R,[L[0],L[1]+.044,L[2]]);
     }
    }
   }
  }
 }
 const top=rings.at(-1),center=[tier.at(-1).x,tier.at(-1).y,tier.at(-1).z];
 for(let i=0;i<top.length;i++)triangle(join,center,top[i],top[(i+1)%top.length]);
 // Reclaimed market: two asymmetric agricultural-metal hoods stand above
 // the old slab with distinct ridge positions; the existing daylight aperture
 // remains uncovered between the hoods (-11 … -5).
 const hoods=[{a:-29.88,b:-11.44,f:.40,h:2.45},{a:-4.56,b:11.88,f:.63,h:1.78}];
 for(const {a,b,f,h} of hoods){
  const z1=market.z1+.12,z2=market.z2-.12,eave=market.ceiling+.61,c=a+(b-a)*f,ridge=eave+h;
  span(M.corrugated,[a,eave,z1],[a,eave,z2],[c,ridge,z1]);
  span(M.corrugated,[c,ridge,z1],[c,ridge,z2],[b,eave,z1]);
  triangle(M.facade,[a,eave,z1],[c,ridge,z1],[b,eave,z1]);
  triangle(M.facade,[a,eave,z2],[b,eave,z2],[c,ridge,z2]);
  // The hoods rest on upstands cast on the retained slab, including the
  // two sides closest to the skylight where there is no perimeter wall.
  for(const x of [a,b])box(M.facade,x-.063,x+.063,market.ceiling+.295,eave,z1,z2);
  for(const z of [z1,z2])box(M.facade,a,b,market.ceiling+.295,eave,z-.06,z+.06);
  box(join,c-.065,c+.065,ridge-.045,ridge+.070,z1,z2);
  for(const x of [a,b])box(join,x-.042,x+.042,eave-.15,eave-.025,z1,z2);
 }
 return {towerTiers:tier.length,windowBays:bays,marketHoods:hoods.length,transitShafts:emitM02TransitShafts(lobby,M,triangle)};
}
