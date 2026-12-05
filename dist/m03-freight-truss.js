// The freight silhouette in the N03 wallpaper: an open arched travelling
// crane, not a yellow cuboid. Reuses the same two piers and hoist rail.
export function planM03FreightTruss(site){
 const {x1,x2,z,height}=site, span=x2-x1;
 return {
  site,
  bays:Array.from({length:11},(_,i)=>{
   const f=i/10,h=.58+3.16*Math.sin(Math.PI*f)**.82;
   return {x:x1+span*f,z,bottom:height+.22+.12*Math.sin(Math.PI*f),top:height+h};
  }),
  piers:[x1,x2].map(x=>({x,z,half:.55,height})),
 };
}

export function emitM03FreightTruss(site,{M,piece,rod}){
 const {piers,bays}=planM03FreightTruss(site);
 for(const p of piers){
  const {x,z,half,height}=p;
  piece(M.dark,[1.44,.24,1.44],[x,.12,z]);
  for(const s of [-1,1])for(const q of [-1,1]){
   const X=x+s*.41,Z=z+q*.40;
   rod(M.yellow,[X,.21,Z],[X,height+.29,Z],.112);
   rod(M.galva,[X,.25,Z],[x+s*.30,height+.29,z+q*.29],.063);
  }
  for(const a of [-1,1])for(let n=0;n<4;n++){
   const Y=.64+n*2.56,H=Y+2.55,Z=z+a*.36;
   rod(M.yellow,[x+a*.39,Y,Z],[x-a*.39,H,Z],.061);
   rod(M.galva,[x-.41,Y,Z],[x+.41,Y,Z],.071);
   const X=x+a*.36;
   rod(M.galva,[X,Y,z+a*.38],[X,H,z-a*.38],.054);
  }
  // Upper taper closes onto the arched ribs; no change to ground clearance.
  for(const s of [-1,1])rod(M.galva,[x,height-1.6,z+s*half*.74],[x+(x===site.x1?2.36:-2.36),height+.32,z+s*.82],.08);
 }
 for(let i=1;i<bays.length;i++){
  const a=bays[i-1],b=bays[i];
  for(const s of [-1,1]){
   const z=a.z+s*.81;
   rod(M.yellow,[a.x,a.top,z],[b.x,b.top,z],.18);
   rod(M.yellow,[a.x,a.bottom,z],[b.x,b.bottom,z],.15);
   rod(M.galva,[a.x,a.bottom,z],[a.x,a.top,z],.072);
   rod(M.galva,[a.x,i%2?a.bottom:a.top,z],[b.x,i%2?b.top:b.bottom,z],.09);
   if(i===bays.length-1)rod(M.galva,[b.x,b.bottom,z],[b.x,b.top,z],.07);
  }
  rod(M.galva,[a.x,a.top,a.z-.81],[a.x,a.top,a.z+.81],.064);
  rod(M.galva,[a.x,a.bottom,a.z-.81],[a.x,a.bottom,a.z+.81],.072);
  if(i%2===1){
   rod(M.dark,[a.x,a.top,a.z-.81],[b.x,b.top,b.z+.81],.064);
   piece(M.dark,[.45,.18,.28],[a.x,a.bottom-.15,a.z+.83]);
   piece(M.neonRed,[.29,.031,.13],[a.x,a.bottom-.25,a.z+.91]);
  }
 }
 const {x1,x2,z,height}=site;
 piece(M.galva,[x2-x1,.15,.65],[(x1+x2)/2,height-.08,z]);
 return {bays:bays.length-1,piers:piers.length,summit:Math.max(...bays.map(a=>a.top))};
}
