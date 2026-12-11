export function wagonWorkFit(w){
 const side=w.width*.33;
 return w.mark==='R-087'?{
  role:'atelier mobile',
  items:[
   {id:'etabli',x:side,z:-1.55,hx:.32,hz:1.04,h:1.04},
   {id:'servante',x:side,z:1.41,hx:.28,hz:.49,h:.83},
  ]
 }:{
  role:'fourgon de pièces',
  items:[
   {id:'rack-avant',x:side,z:-1.68,hx:.30,hz:.99,h:1.74},
   {id:'rack-arriere',x:side,z:1.51,hx:.30,hz:.80,h:1.44},
  ]
 };
}

export function fitRailWagon(w,y,{box,rod}){
 const {x,z,width,door,length}=w,{role,items}=wagonWorkFit(w);
 const B=(m,a,b,c,ww,hh,dd,r=0,bev=.025)=>box(m,[x+a,y+b,z+c],[ww,hh,dd],r,bev);
 const R=(m,a,b,r)=>rod(m,[x+a[0],y+a[1],z+a[2]],[x+b[0],y+b[1],z+b[2]],r);
 // Side aperture: surviving frame and a sliding skin left caught outside
 // the existing opening. Both torn end portals remain open.
 const edge=-width*.49;
 for(const s of [-1,1]){
  B('iron',edge,1.26,s*(door*.5+.087),.16,2.38,.095);
  B('railPlate',edge,.24,s*(door*.5+.08),.24,.15,.17);
 }
 B('iron',edge,2.43,.30,.18,.13,door+1.29);
 const parked=door*.5+.81;
 B('ash',edge-.17,1.30,parked,.13,2.16,1.16,0,.063);
 for(const h of [.49,1.22,2.02])B('railPlate',edge-.25,h,parked,.040,.091,1.08);
 B('iron',edge-.23,1.02,parked-.4,.078,.28,.13);
 B('railPlate',edge-.10,.10,0,.33,.10,door-.14);
 for(const dz of [-.42,0,.42])B('dark',edge-.12,.155,dz,.19,.015,.029);
 // Roof-mounted strip, supported by the existing roof ribs rather than floating.
 for(const dz of [-(length*.29),length*.16]){
  B('dark',width*.29,2.33,dz,.18,.14,1.20);
  B('blue',width*.29,2.254,dz,.102,.018,.96);
  R('iron',[width*.29,2.39,dz-.46],[width*.29,2.51,dz-.46],.025);
  R('iron',[width*.29,2.39,dz+.46],[width*.29,2.51,dz+.46],.025);
 }
 if(w.mark==='R-087'){
  const [a,b]=items;
  for(const s of [-1,1])for(const q of [-1,1])
   B('iron',a.x+s*.257,.55,a.z+q*.91,.06,.87,.073);
  B('railPlate',a.x,.989,a.z,2*a.hx,.105,2*a.hz,0,.039);
  B('ash',a.x,.84,a.z-.31,.54,.24,1.17);
  for(const dz of [-.70,-.34,.04])B('iron',a.x-.295,.84,a.z+dz,.032,.066,.19);
  B('dark',a.x+.24,1.39,a.z,.083,.65,2.00);
  for(const k of [-.62,-.25,.25,.62]){
   R('iron',[a.x+.19,1.59,a.z+k],[a.x+.16,1.27,a.z+k+.08],.022);
   B('railPlate',a.x+.15,1.54,a.z+k,.058,.10,.043);
  }
  B('iron',a.x-.13,1.12,a.z-.70,.25,.16,.28);
  R('iron',[a.x-.31,1.17,a.z-.72],[a.x+.01,1.17,a.z-.71],.032);
  B('dark',b.x,.49,b.z,2*b.hx,.66,2*b.hz,0,.066);
  for(const h of [.41,.58,.72])B('railPlate',b.x-.293,h,b.z,.04,.063,.76);
  for(const dz of [-.31,.31])
   R('iron',[b.x-.252,.23,b.z+dz],[b.x-.298,.23,b.z+dz],.097);
 }else{
  for(const [j,t] of items.entries()){
   for(const s of [-1,1])for(const q of [-1,1]){
    B('iron',t.x+s*.252,t.h*.5+.07,t.z+q*(t.hz-.07),.073,t.h-.06,.063);
    B('railPlate',t.x+s*.252,.149,t.z+q*(t.hz-.07),.114,.07,.094);
   }
   for(const h of [.37,.91,1.34].slice(0,j?2:3)){
    B('railPlate',t.x,h,t.z,2*t.hx,.073,2*t.hz);
    for(const n of [-1,0,1]){
     const dz=t.z+n*(t.hz*.58),d=(.38-.032*Math.abs(n)),hh=.29+.04*Math.cos(n+j);
     B(n%2?'ash':'dark',t.x,h+hh*.5+.05,dz,.46,hh,d,0,.035);
     B('iron',t.x-.241,h+hh*.53,dz,.024,.064,.13);
     B('railPlate',t.x,h+hh+.055,dz,.49,.038,d+.018);
    }
    B('iron',t.x-.307,h+.085,t.z,.049,.10,2*t.hz);
   }
   R('railPlate',[t.x-.26,.50,t.z-t.hz],[t.x-.26,t.h-.10,t.z+t.hz],.030);
  }
 }
 return {id:w.mark,role,fittings:items.length,endsClear:true};
}
