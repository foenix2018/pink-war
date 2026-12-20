// Visible cable routing stays close to the existing wall and follows the
// authored service housings. Objects are merged into the room's wall kit.
export const CABLE_SPECS=Object.freeze({
 drain:[2.78,3.55,.030,2,6.20],
 security:[3.18,4.14,.033,2,6.85],
 assembly:[3.50,4.53,.036,3,7.40],
 heat:[3.52,4.57,.048,2,6.25],
 control:[3.15,3.99,.024,3,6.55],
 bridge:[2.51,3.32,.031,2,5.75],
 arena:[6.47,7.23,.043,2,7.05],
 lift:[3.77,4.50,.027,2,5.90],
});
const S=350/1505;
export function addWallCables(T,{mesh,p,block,a,type,low,wh,baseHeight}){
 const [entry,y,r,count,available]=CABLE_SPECS[type],d=a.runSign,L=Math.min(available,a.runLength),portDepth=.700,
  // World ceiling clearance is respected by these wall-mounted parts.
  elevationOffset=type==='arena'?3.26:0;
 if(L<1.50)return {rails:0,cables:0,length:0};
 const {pos,uv,col,ix}=mesh,up=new T.Vector3(0,1,0),V=arr=>new T.Vector3(...arr);
 function patch(x,z,h){return wh(a.u+(a.tx*x+a.nx*z)/S,a.v+(a.ty*x+a.ny*z)/S)-baseHeight-elevationOffset+h;}
 const P=(x,z,h)=>V(p(x,z,patch(x,z,h)));
 function tube(route,N,t,radius){
  const first=pos.length/3,metric=[0];for(let j=1;j<route.length;j++)metric.push(metric[j-1]+route[j].distanceTo(route[j-1]));
  for(let j=0;j<route.length;j++){
   const C=route[j],axis=route[Math.min(j+1,route.length-1)].clone().sub(route[Math.max(0,j-1)]).normalize();
   const S=axis.clone().cross(Math.abs(axis.y)>.94?new T.Vector3(a.tx,0,a.ty):up).normalize(),H=axis.clone().cross(S);
   for(let s=0;s<=N;s++){
    const a=2*Math.PI*(s%N)/N,Q=C.clone().addScaledVector(S,radius*Math.cos(a)).addScaledVector(H,radius*Math.sin(a));
    pos.push(Q.x,Q.y,Q.z);uv.push(s/N,metric[j]*.55);col.push(t,t*.984,t*.972);
   }
  }
  for(let j=1;j<route.length;j++)for(let s=0;s<N;s++){
   const q=first+(j-1)*(N+1)+s,R=q+N+1;ix.push(q,q+1,R+1,q,R+1,R);
  }
 }
 const ref=type==='heat'?.18:type==='control'?.22:.27;
 const offsetStart=type==='assembly'?-.50:type==='arena'?0:type==='security'?d*.50:type==='lift'?d*.58:0;
 const tailStart=Math.abs(offsetStart)+.78,terminal=L-.16;
 const blockAt=(x,h,w,H,n,f,t,b=.025)=>block(d*x,patch(d*x,portDepth,h),w,H,n,f,t,low&&w>.49?0:b);
 // One slim protective duct strip, divided into transportable sections and
 // fixed through the mounting tabs. The last box is sealed, not a switch.
 const chunks=Math.max(1,Math.ceil((terminal-tailStart)/1.7)),step=(terminal-tailStart)/chunks;
 for(let j=0;j<chunks;j++){
  const x=tailStart+(j+.50)*step;
  blockAt(x,y-.19,step-.024,.125,.615,.795,.67+(j%3)*.06);
  blockAt(x,y+.010,step-.024,.054,.612,.773,.58,.011);
  if(!low||j%2===0)blockAt(x,y-.09,.15,.41,.606,.806,.81,low?0:.018);
 }
 blockAt(terminal,y-.025,.39,.45,.606,.812,.82,.055);
 blockAt(terminal,y-.025,.263,.30,.785,.818,.61,.030);
 const cables=low?Math.min(2,count):count;
 for(let j=0;j<cables;j++){
  const x0=offsetStart+d*(j-(cables-1)*.5)*.164;
  const h=y-.085+j*.105,start=entry+j*.025;
  const far=terminal-.155,elbow=.25+j*.055;
  const run=[
   // The Descent cabinet is upright at the wall anchor while the cable
   // tray follows the slope. Seat its first end in the real coplanar lid.
   type==='drain'?V(p(x0,.681,2.798)):P(x0,portDepth,start),P(x0,portDepth,h-elbow),
   P(x0+d*.045,portDepth,h-elbow*.36),P(x0+d*elbow,portDepth,h),
   P(d*(tailStart+ref),portDepth+.014,h),P(d*far,portDepth+.014,h)
  ];
  tube(run,low?5:8,.62+j*.11,r);
  block(x0,type==='drain'?2.824:patch(x0,portDepth,start+.055),.11,.105,.645,.755,.86,low?0:.021);
 }
 // Branches live below the original tray; the texture and vertex tint are
 // reused from the wall kit, so no additional material or draw is needed.
 const end=ix.length,branches=[];
 const legDepth=type==='arena'?.827:.842;
 const intoCabinet=type==='heat'?.64:type==='security'?.67:type==='lift'?.62:.35;
 const source=type==='assembly'?-.65:d*intoCabinet;
 const out=d*(terminal-.13),drop=type==='bridge'?.56:.70;
 const pipeY=y-drop;
 const pipeR={drain:.088,security:.086,assembly:.122,heat:.147,control:.075,bridge:.118,arena:.137,lift:.098}[type];
 const bedLength=terminal-1.10;
 const record=(start,kind)=>branches.push({start,end:ix.length,kind});
 if(bedLength>.30){
  let j=ix.length;
  // Covered lower duct: staggered joints, structural ledger and end cover.
  const pieces=Math.ceil(bedLength/2.5);
  for(let n=0;n<pieces;n++){
   const L=bedLength/pieces,x=1.10+L*(n+.5);
   blockAt(x,pipeY-.33,L-.037,.27,.603,.832,.71+(n%2)*.09,.025);
   blockAt(x,pipeY-.195,L-.037,.044,.83,.872,.94,.009);
  }
  blockAt(terminal,pipeY-.30,.41,.42,.611,.875,.84,.026);
  record(j,'goulotte');
  j=ix.length;
  const h0=Math.min(pipeY-.44,entry-.39);
  tube([P(source,.718,h0),P(source,legDepth,pipeY-.30),
   P(source+d*.075,legDepth,pipeY-.11),P(source+d*.29,legDepth,pipeY),
   P(out,legDepth,pipeY),type==='drain'?P(d*terminal,.807,pipeY-.215):P(out+d*.11,.75,pipeY-.06)],low?6:10,.95,pipeR);
  // Clamps connect the pipe back to the bracket strip rather than floating.
  for(const x of [1.32,terminal-.40,...(bedLength>3.1?[1.10+bedLength*.52]:[])]){
   if(x>=terminal-.16)continue;
   blockAt(x,pipeY,.115,pipeR*1.45,.610,legDepth,.91,.013);
   tube([P(d*(x-.059),legDepth,pipeY),P(d*(x+.059),legDepth,pipeY)],low?6:10,1.08,pipeR+.020);
  }
  record(j,'tuyau');
  j=ix.length;
  const h1=pipeY-.12-pipeR,fx=source-d*.40;
  tube([P(fx,.717,h0-.26),P(fx,.777,h0-.13),P(fx+d*.16,.784,h1-.10),
   P(fx+d*.32,.787,h1),P(d*(terminal-.23),.788,h1),P(out,.749,h1-.096)],low?4:7,.57,.047);
  record(j,'gaine souple');
 }
 return {originalEnd:end,rails:chunks,cables,length:terminal,portHeight:entry,branches};
}
