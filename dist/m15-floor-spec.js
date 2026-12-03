export const M15_ROOM_FLOORS=Object.freeze({
 lab:{material:'labFloor',tile:1.55,sound:'concrete'},
 archives:{material:'archiveFloor',tile:2.55,sound:'concrete'},
 pods:{material:'stasisFloor',tile:1.8,sound:'concrete'},
 data:{material:'archiveFloor',tile:2.55,sound:'concrete'},
 destruct:{material:'reactorFloor',tile:1.75,sound:'metal'},
});
export const M15_GRAVEL_TILE=3.15;
export const M15_DRIVEWAYS=[
 {width:5.5,points:[[-110,131],[-110,92],[-110,69],[-110,47],[-110,25],[-110,-1],[-110,-22]]},
 {width:5,points:[[125,-25],[125,-1],[125,54],[125,79]]},
];
const dist=(x,z,a,b)=>{
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
};
export function m15GroundSound(x,z,rooms){
 const room=rooms.find(r=>Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2);
 if(room&&M15_ROOM_FLOORS[room.id])return M15_ROOM_FLOORS[room.id].sound;
 if(M15_DRIVEWAYS.some(r=>r.points.slice(1).some((b,i)=>dist(x,z,r.points[i],b)<=r.width*.5)))return'tarmac';
 return'gravel';
}
export function m15TrailSamples(points,height,maxSpacing=.75){
 const out=[];let along=0;
 for(let k=1;k<points.length;k++){
  const [ax,az]=points[k-1],[bx,bz]=points[k],length=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.ceil(length/maxSpacing));
  for(let j=k===1?0:1;j<=n;j++){
   const t=j/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,y=height(x,z),g=out.at(-1);
   if(g)along+=Math.hypot(x-g.x,y-g.y,z-g.z);
   out.push({x,y,z,along});
  }
 }
 for(const [i,p] of out.entries()){
  const a=out[Math.max(0,i-1)],b=out[Math.min(out.length-1,i+1)];
  const len=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=(b.z-a.z)/len,nz=-(b.x-a.x)/len;
  const seg=Math.hypot(b.x-p.x,b.z-p.z);
  const alignment=seg?Math.max(.78,(nx*(b.z-p.z)-nz*(b.x-p.x))/seg):1;
  p.nx=nx/alignment;p.nz=nz/alignment;
 }
 return out;
}
