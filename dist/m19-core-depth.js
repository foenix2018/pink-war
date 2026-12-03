export const CORE_MOON = './assets/cc0-m19-env/vesper-clair-de-lune.webp';

// On the rooms, keep work above the sightline and within the structural bays.
// Outside, concentrate skyline silhouettes around the actual route and keep playable ground unchanged.
export function renderCoreDepth(L,{box,beam,cyl,inst},compact=false){
 let pieces=0,wallBays=0,roofUnits=0,landmarks=0,conduits=0;
 const B=(...a)=>{box(...a);pieces++;},E=(...a)=>{beam(...a);pieces++;},
 C=(...a)=>{cyl(...a);pieces++;},I=(...a)=>{inst(...a);pieces++;};
 for(const w of L.WALLS){
  const axis=w.w>w.d,span=axis?w.w:w.d,thick=axis?w.d:w.w,n=Math.floor(span/4.15);
  for(let i=0;i<n;i++){
   const u=(i-(n-1)/2)*(span/n),cx=w.x+(axis?u:0),cz=w.z+(axis?0:u),normal=thick/2,profile=i%2;
   const stamp=(U,Y,N,W,H,D,m)=>B(cx+(axis?U:N),w.y+Y,cz+(axis?N:U),axis?W:D,H,axis?D:W,m);
   for(const side of [-1,1]){
    stamp(0,8.35,side*(normal+.025),2.88,2.18,.13,'dark');
    stamp(0,8.35,side*(normal+.109),2.63,1.93,.066,profile?'concrete':'steel');
    stamp(0,7.23,side*(normal+.16),2.93,.13,.31,'steel');
    stamp(0,9.44,side*(normal+.08),2.88,.09,.16,'rust');
    for(const j of [-1,1])stamp(j*1.35,8.34,side*(normal+.15),.085,2.03,.095,'rust');
    if(!compact||!profile)for(let l=0;l<4;l++)stamp(0,7.76+l*.37,side*(normal+.154),2.42,.082,.065,'dark');
   }
   wallBays++;
  }
 }
 for(const [index,r] of L.ROOMS.entries()){
  const top=r.height+r.h+.36;
  for(const s of [-1,1]){
   const x=r.x+s*r.w*.27,z=r.z+s*r.d*.22;
   B(x,top+.19,z,4.7,.38,3.8,'concrete');
   B(x,top+1.12,z,4.20,1.62,3.18,'dark');
   B(x,top+1.98,z,4.56,.20,3.54,'steel');
   B(x,top+1.30,z+1.61,3.75,.95,.11,'rust');
   for(let j=0;j<6;j++)B(x,top+.91+j*.145,z+1.69,3.64,.065,.09,'dark');
   for(const q of [-1,1]){
    C(x+q*.76,top+2.52,z,.29,1.08,'steel');
    C(x+q*.76,top+3.06,z,.38,.13,'dark');
   }
   roofUnits++;
  }
  // Twin feeds cross the room overhead, snapped to its real ceiling;
  // no floor props, colliders, changing lights or blocked sign faces.
  const x=r.x+(index%2?-1:1)*r.w*.28,y=top-1.11;
  for(const q of [-1,1]){
   const xx=x+q*.53;
   E([xx,y,r.z-r.d*.41],[xx,y,r.z+r.d*.41],.20,q<0?'steel':'rust','cyl');
   for(let j=-2;j<=2;j++){
    const z=r.z+r.d*.15*j;
    B(xx,y+.45,z,.17,.94,.18,'dark');
    B(xx,y-.09,z,.55,.09,.35,'steel');
   }
   conduits++;
  }
 }
 const sites=[
  [-218,144,26,14,9,1],[-227,114,17,12,16,0],[-208,-17,30,16,10,1],
  [-205,-108,24,14,15,0],[-160,-183,32,14,13,1],[-116,-207,19,12,10,0],
  [-40,-192,25,14,12,1],[9,-196,19,11,15,0],[184,-148,22,12,14,1],
  [205,-102,27,13,9,0],[205,91,21,14,14,1],[196,135,25,13,10,0],
  [135,190,20,13,12,1],[62,203,19,10,15,0],[-88,206,23,14,9,0]
 ];
 for(const [x,z,w,d,h,kind] of sites){
  const footprint=[[-1,-1],[-1,1],[0,0],[1,-1],[1,1]];
  if(footprint.some(([j,k])=>L.inside(x+j*(w/2+1),z+k*(d/2+1))))continue;
  const g=Math.min(...footprint.map(([j,k])=>L.groundSample(x+j*w/2,z+k*d/2)))-.22;
  B(x,g+h/2,z,w,h,d,'concrete');
  B(x,g+h+.14,z,w+.45,.28,d+.45,'dark');
  B(x,g+h+.90,z,w*.63,1.85,d*.56,'dark');
  B(x,g+h+1.87,z,w*.67,.18,d*.63,'steel');
  for(const side of [-1,1]){
   for(let j=-2;j<=2;j++){
    const xx=x+j*w*.168;
    B(xx,g+h*.60,z+side*(d/2+.065),w*.138,h*.32,.19,'dark');
    B(xx,g+h*.43,z+side*(d/2+.18),w*.158,.18,.38,'steel');
   }
  }
  if(kind)for(const j of [-1,1]){
   const xx=x+j*w*.28,zz=z+j*d*.17;
   C(xx,g+h+3.0,zz,.52,6,'dark');
   C(xx,g+h+6.05,zz,.61,.20,'steel');
   C(xx,g+h+6.24,zz,.16,.21,'warm');
  }else{
   const z1=z-d*.28,z2=z+d*.28,h0=g+h+1.95,h1=h0+6;
   for(const q of [-1,1])E([x+q*2.7,h0,z1],[x+q*.58,h1,z2],.18,'steel');
   E([x-2.6,h0+.22,z1],[x+.56,h1,z2],.13,'rust');
   E([x+2.6,h0+.22,z1],[x-.56,h1,z2],.13,'rust');
   I('cyl','steel',x,h1+.2,z2,.33,.13,.33);
  }
  landmarks++;
 }
 return Object.freeze({pieces,wallBays,roofUnits,landmarks,conduits});
}

// Thin material islands on the same heightfield as the route: no level geometry change.
export function coreWearPatches(L){
 const patches=[];
 for(const [i,p] of L.STREET.slice(0,-1).entries()){
  const b=L.STREET[i+1],dx=b[0]-p[0],dz=b[1]-p[1],span=Math.hypot(dx,dz),ux=dx/span,uz=dz/span;
  for(let dist=24;dist<span-21;dist+=5.8){
   for(const side of [-1,1]){
    let t=.40*Math.sin(dist*.82+i),sw=2.23+t*.23;
    const x=p[0]+ux*dist-side*uz*sw,z=p[1]+uz*dist+side*ux*sw;
    const w=2.2+.65*Math.sin(i+dist*.45),h=.44+.16*Math.cos(i-dist*.77);
    const pts=[[-1,-1],[-1,1],[1,-1],[1,1]].map(([u,v])=>{
     const xx=x+u*ux*w/2-v*uz*h/2,zz=z+u*uz*w/2+v*ux*h/2;
     return [xx,L.groundSample(xx,zz)+.046,zz];
    });
    if(pts.every(([xx,,zz])=>L.inside(xx,zz)))patches.push(pts);
   }
  }
 }
 return patches;
}
