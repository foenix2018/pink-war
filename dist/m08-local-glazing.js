// Visual geometry only: the windows remain solid to player collision.
export function renderJanusHallGlass(o,M,{box,piece}){
 const x1=o.x-o.hx,x2=o.x+o.hx,z=o.z,back=z-o.hz,front=z+o.hz;
 const h=o.height,sill=1.36,transom=4.78,header=8.76,count=12,step=(x2-x1)/count;
 box(M.wallJanus,x1,x2,0,sill,back,front);
 box(M.panel,x1,x2,header,h,back,front);
 for(const y of [sill,transom,header])piece(M.graphite,o.x,y-.053,z,x2-x1,.106,.61);
 for(let i=0;i<=count;i++){
  const x=x1+i*step;
  piece(M.steel,Math.min(x2-.078,Math.max(x1+.078,x)),sill,z,.156,header-sill,.44);
 }
 for(let i=0;i<count;i++){
  const x=x1+(i+.5)*step;
  for(const [a,b] of [[sill,transom],[transom,header]])
   piece(i%4===3?M.glassSmoked:M.glass,x,a+.035,z,step-.13,b-a-.07,.035);
 }
 return count*2;
}

export function badgeBoothSide(M,piece,{x,z,depth,sill,roof}){
 const floor=.26,a=sill+.16,b=sill+.86,W=1.66,span=depth-.24,thick=.16;
 piece(M.panel,x,floor,z,thick,a-floor,span);
 piece(M.panel,x,b,z,thick,roof-b,span);
 for(const s of [-1,1])piece(M.panel,x,a,z+s*(span+W)/4,thick,b-a,(span-W)/2);
 piece(M.glass,x,a+.032,z,.031,b-a-.064,W-.064);
 for(const y of [a,b-.055])piece(M.graphite,x,y,z,.20,.055,W+.08);
 for(const s of [-1,1])piece(M.graphite,x,a,z+s*(W/2-.022),.20,b-a,.055);
}

export function renderJanusHelixWindows(b,M,{box,piece,low}){
 const {x1,x2,z1,z2,h}=b;
 const recess=2.34;
 box(M.concreteDark,x1+recess,x2-recess,0,h,z1+recess,z2-recess);
 box(M.panel,x1,x2,h-.27,h,z1,z2);
 let panes=0;
 const face=(along,fixed,lo,hi,side)=>{
  const length=hi-lo,count=Math.max(2,Math.ceil(length/4.2)),step=length/count,mid=(lo+hi)/2;
  const at=(mat,u,y,span,height,depth,offset=0)=>{
   const pos=fixed+side*offset;
   piece(mat,along?u:pos,y,along?pos:u,along?span:depth,height,along?depth:span);
  };
  at(M.plate,mid,0,length,3.0,.22,-.10);
  for(let y=3;y<h-2;y+=4){
   at(M.vesperInner,mid,y-.22,length,.22,recess,-recess/2);
   at(M.graphite,mid,y+1.33,length,.14,recess,-recess/2);
   at(M.plate,mid,y+1.45,length,Math.min(2.55,h-y-1.45),.23,-.10);
   at(M.steel,mid,y-.03,length,.088,.29,-.013);
   at(M.dark,mid,y+1.36,length,.10,.27,.005);
   for(let i=0;i<count;i++){
    const u=lo+(i+.5)*step;
    const floor=Math.round((y-3)/4),lit=(i*3+floor+side+6)%7<3;
    at(M.steel,u-step/2+.080,y,.12,1.42,.25,-.052);
    at(M.graphite,u-step/2+.080,y,.13,1.40,1.60,-.94);
    at(lit?M.glass:M.glassSmoked,u+.06,y+.058,step-.24,1.29,.033,-.074);
    if(lit){
     at(M.vesperRoomLight,u-.26,y+1.273,step*.42,.040,.155,-.80);
     at(M.vesperInner,u+.53,y+.32,step*.41,.075,.57,-1.47);
     if(!low||i%2===0)at(M.steel,u+.57,y+.045,.077,.28,.112,-1.55);
    }
    panes++;
   }
  }
  const topBand=3+Math.max(0,Math.ceil((h-5)/4))*4;
  if(topBand<h-.27)at(M.plate,mid,topBand,length,h-.27-topBand,.23,-.10);
  at(M.steel,mid,h-.29,length,.27,.27,-.03);
 };
 face(true,z1,x1,x2,-1);face(true,z2,x1,x2,1);face(false,x1,z1,z2,-1);face(false,x2,z1,z2,1);
 return panes;
}

// An actual hole through the sliding leaf, not a second pane glued to each side.
export function buildJanusServiceLeaf(M,part,w,h,sign){
 const mid=h*.66,a=mid-.083,b=mid+.083,W=w*.58,top=h+.025;
 part(M.plate,0,(.025+a)/2,0,w,a-.025,.155);
 part(M.plate,0,(b+top)/2,0,w,top-b,.155);
 for(const s of [-1,1])part(M.plate,s*(W+w)/4,mid,0,(w-W)/2,b-a,.155);
 part(M.glass,0,mid,0,W,.166,.024);
 for(const y of [.23,h-.19])part(M.steel,0,y,0,w+.006,.09,.158);
 for(const q of [-1,1]){
  for(const s of [-1,1])part(M.dark,0,mid+s*.090,q*.079,W+.062,.024,.024);
  for(const s of [-1,1])part(M.dark,s*(W/2+.016),mid,q*.079,.032,.180,.024);
  part(M.yellow,-sign*(w*.5-.07),.80,q*.092,.083,.32,.022);
 }
}
