// Galerie de séparation: an overhead cable ladder mounted under the existing
// slab. Branches end at the west wall penetration and over the eastern cabinet.
export function planGalleryServices(room,story){
 const relay=story.find(p=>p.id==='story-1-2'&&p.kind==='breaker');
 if(room?.id!=='sector-1'||!relay)return null;
 const ceiling=room.height+room.h,y=ceiling-1.15,z=room.z-2.5;
 const left=room.x-room.w/2+.92,right=relay.x;
 const rail=[left,right],supports=[-15,-11.2,-7.3,-3.4,.5,4.4,8.3,12.2,15.7].map(dx=>room.x+dx);
 const westZ=room.z-8.5,wallX=room.x-room.w/2+.30;
 // The exported breaker lid at this landing is 2.945 m; the collider is taller.
 const cabinetLid=relay.y+2.945,cabinetY=cabinetLid+.095;
 return {floor:room.height,ceiling,y,z,rail,supports,westZ,wallX,relay,cabinetY,cabinetLid};
}
export function renderGalleryServices(room,story,{box,beam,light}){
 const p=planGalleryServices(room,story);
 if(!p)return {hangers:0,rungs:0,runs:0,parts:0};
 const {floor,ceiling,y,z,rail:[left,right],supports,westZ,wallX,relay,cabinetY,cabinetLid}=p;
 let parts=0,rungs=0;const B=(...a)=>{box(...a);parts++;},M=(...a)=>{beam(...a);parts++;};
 const ladder=(a,b)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len;
  for(const s of [-1,1]){
   const h=s*.425;
   M([a[0]+nx*h,y+.06,a[1]+nz*h],[b[0]+nx*h,y+.06,b[1]+nz*h],.106,'steel');
   M([a[0]+nx*h,y-.026,a[1]+nz*h],[b[0]+nx*h,y-.026,b[1]+nz*h],.036,'dark');
  }
  for(let t=.28;t<len-.15;t+=.67){
   const x=a[0]+dx*t/len,v=a[1]+dz*t/len;
   M([x-nx*.38,y-.012,v-nz*.38],[x+nx*.38,y-.012,v+nz*.38],.068,'dark');
   rungs++;
  }
 };
 ladder([left,z],[right,z]);ladder([left,westZ],[left,z-.04]);ladder([right,z+.04],[right,relay.z-.32]);
 const hanger=(x,v,rot=false)=>{
  B(x,ceiling-.023,v,rot?.44:1.15,.064,rot?1.15:.44,'steel');
  for(const s of [-1,1]){
   const u=rot?x:x+s*.492,w=rot?v+s*.492:v;
   M([u,y-.16,w],[u,ceiling-.045,w],.048,'steel','cyl');
   B(u,y-.164,w,.13,.09,.13,'dark');
  }
  B(x,y-.13,v,rot?.16:1.09,.12,rot?1.09:.16,'steel');
 };
 for(const x of supports)hanger(x,z);
 hanger(left,westZ+2.9,true);hanger(right,relay.z-2.65,true);
 // Four quiet reusable cable colors; only the outer jacket is rendered.
 for(let i=0;i<4;i++){
  const n=(i-1.5)*.177,cy=y+.14+(i%2)*.012,mat=['cable','copper','dark','cable'][i];
  const points=[[wallX,cy,westZ-n],[left-.47+n,cy,westZ-n],[left+n,cy,westZ+.47],[left+n,cy,z-.44+n],[left+.44,cy,z+n],[right-.43,cy,z+n],[right+n,cy,z+.49],[right+n,cy,relay.z-.54],[right+n,cy-.39,relay.z-.45],[right+n,cabinetY,relay.z-.45]];
  for(let j=1;j<points.length;j++)M(points[j-1],points[j],.084,mat,'cyl');
 }
 B(wallX+.036,y+.14,westZ,.16,.53,1.14,'dark');
 B(wallX+.121,y+.14,westZ,.048,.33,.79,'steel');
 B(right,cabinetLid+.035,relay.z-.45,.85,.087,.38,'dark');
 for(const u of [-.265,-.088,.088,.265])B(right+u,cabinetY-.022,relay.z-.45,.134,.074,.135,'steel');
 // Physical maintenance lights tap the existing point-light pool.
 const lamps=[[room.x-5.8,z],[room.x+6.8,z],[right,relay.z-2.65]];
 for(const [x,v] of lamps){
  B(x,y-.16,v,.85,.095,.23,'dark');
  B(x,y-.215,v,.67,.035,.112,'warm');
  light?.(x,y-.35,v,0xffd1a1,38,12);
 }
 // The hood sits on the existing east-wall segment beside the cabinet.
 const wallLightX=room.x+room.w/2-.45,wallLightZ=relay.z+1.6;
 B(wallLightX,room.height+3.46,wallLightZ,.31,.25,.57,'dark');
 B(wallLightX-.16,room.height+3.43,wallLightZ,.035,.107,.415,'warm');
 light?.(wallLightX-.42,room.height+3.37,wallLightZ,0xffd5a9,28,8);
 return {hangers:supports.length,branchHangers:2,rungs,runs:4,parts,lamps:lamps.length+1,glandTop:cabinetY,minCrossingHeight:y-.23-floor};
}
