import {subtractFacadeWindows} from './m08-vesper-glass.js?v=1';
import {officePane} from './m08-vesper-night.js?v=1';
// JANUS-only architectural replacements in the view from the east exit.
export const isVesperEastTower=t=>t.band===0&&(t.sector===11||t.sector===0);

export function renderVesperServiceCentre(M,s,box,piece,low,glass=false){
 const {x,z,halfX:a,halfZ:d}=s;
 const west=x-a,east=x+a,north=z-d,south=z+d;
 // The street level reads as an inhabited service block, not one slab of windows.
 const shell=(m,x1,x2,y1,y2,z1,z2)=>box(m,x1,x2,y1,y2,z1,z2,{skip:['bottom']});
 shell(M.eastSkirt,west-.15,east+.13,-.24,.46,north-.11,south+.14);
 const g0=west+2.35,entryZ=z+4.05;
 const bays=[[north+1.00,z-3.60],[z-2.80,z+4.32],[z+5.11,south-3.68]];
 const loading=[z-10.08,z-6.57,z-2.53].map((v,i)=>({z1:v-[2.92,2.72,3.06][i]*.5,z2:v+[2.92,2.72,3.06][i]*.5,y1:.45,y2:3.34}));
 if(!glass){
  shell(M.vesperConcrete,g0,east,.46,4.52,north,south);
  shell(M.vesperConcrete,g0,east-.54,4.52,10.76,north+.11,south-2.85);
 }else{
  const rear=g0+4.42,upNorth=north+.11,upSouth=south-2.85;
  shell(M.vesperConcrete,rear,east,.46,4.52,north,south);
  const rearSouth=upSouth-3.0;
  shell(M.vesperConcrete,rear,east-.54,4.52,10.76,upNorth,rearSouth);
  const xStart=west+13.12-4.225,xEnd=west+13.12+4.225;
  const southVoids=[5.42,8.09].map(y=>({z1:xStart,z2:xEnd,y1:y-.018,y2:y+1.548}));
  for(const t of subtractFacadeWindows(rear,east-.54,4.52,10.76,southVoids))
   shell(M.vesperConcrete,t.z1,t.z2,t.y1,t.y2,upSouth-.19,upSouth);
  shell(M.vesperConcrete,east-.73,east-.54,4.52,10.76,rearSouth,upSouth);
  for(const y of [4.52,7.44,10.67])shell(M.vesperInner,rear,east-.56,y-.17,y,rearSouth,upSouth);
  for(const y of [4.52,7.44]){
   for(const x0 of [west+10.06,west+13.12,west+16.33])
    piece(M.vesperInner,x0,y+.67,upSouth-1.6,1.58,.116,.84);
   piece(M.vesperRoomLight,west+14.49,y+2.52,upSouth-1.84,1.33,.038,.13);
  }
  const pier=(t)=>shell(M.vesperConcrete,g0,g0+.19,t.y1,t.y2,t.z1,t.z2);
  subtractFacadeWindows(north,south,.40,4.52,[...loading,{z1:entryZ-3.14,z2:entryZ+3.14,y1:.45,y2:3.02}]).forEach(pier);
  const apertures=bays.flatMap(([z1,z2])=>[5.36,8.06].map(y=>({z1,z2,y1:y-.035,y2:y+1.52})));
  subtractFacadeWindows(upNorth,upSouth,4.51,10.76,apertures).forEach(pier);
  for(const [z1,z2,y1,y2] of [[north,north+.18,.4,4.52],[south-.18,south,.4,4.52],[upNorth,upNorth+.18,4.52,10.76],[upSouth-.18,upSouth,4.52,10.76]])
   shell(M.vesperConcrete,g0,rear,y1,y2,z1,z2);
  // Visible room depth with a lobby, a rear wall, floor slabs and occupied desks.
  shell(M.vesperInner,g0,rear,.43,.50,north,south);
  for(const y of [4.52,7.44,10.67])shell(M.vesperInner,g0,rear,y-.17,y,upNorth,upSouth);
  for(const zc of [z-3.1,z+4.68])shell(M.vesperInner,g0+.32,rear,4.54,10.69,zc-.053,zc+.053);
  for(const [i,[z1,z2]] of bays.entries())for(const [j,y] of [4.52,7.44].entries()){
   const mid=(z1+z2)*.5,n=2+(i%2);
   for(let p=0;p<n;p++){
    const v=z1+(p+.55)*(z2-z1)/n;
    piece(M.vesperInner,g0+2.51,y+.68,v,1.53,.10,.96);
    for(const s of [-1,1])piece(M.vesperMetal,g0+2.45,y,v+s*.36,1.13,.70,.074);
    piece(M.vesperDark,g0+2.78,y+.78,v,0.12,.35,.60);
   }
   if((i+j)%3!==1)piece(M.vesperRoomLight,g0+2.45,y+2.545,mid,1.52,.045,.112);
  }
  piece(M.vesperInner,g0+2.76,.50,entryZ+1.03,1.15,.88,2.35);
  piece(M.vesperMetal,g0+2.74,1.34,entryZ+1.03,1.24,.099,2.41);
  piece(M.vesperRoomLight,g0+2.72,2.89,entryZ,.089,.056,3.55);
 }

 shell(M.vesperMetal,west+5.25,east-1.42,10.76,13.07,north+2.81,south-4.1);
 shell(M.eastRoof,west+5.05,east-1.20,13.07,13.35,north+2.71,south-3.97);
 shell(M.vesperDark,west+10.20,west+13.97,13.34,14.61,north+5.66,north+10.8);
 shell(M.eastRoof,west+10.10,west+14.12,14.61,14.86,north+5.51,north+10.92);
 // Directly visible west entrance: stepped rain ledge on freestanding posts.
 const ground=west+2.35,entry=z+4.05;
 shell(M.eastSkirt,west-.18,ground+.12,.015,.165,entry-3.31,entry+3.33);
 shell(M.vesperMetal,west+.06,ground+.25,3.39,3.64,entry-3.49,entry+3.49);
 for(const q of [-1,1]){
  piece(M.vesperMetal,west+.22,.15,entry+q*3.13,.205,3.26,.196);
  piece(M.vesperDark,west+.22,.142,entry+q*3.13,.397,.115,.397);
 }
 if(!glass)piece(M.vesperDark,ground-.058,.39,entry,.158,2.77,6.45);
 for(const j of [-2,-1,0,1,2]){
  const v=entry+j*1.25;
  piece(glass?M.vesperClear:j===0?M.eastGlassWarm:j===-1?M.eastGlassBlue:M.eastGlassDark,ground-.158,.478,v,.037,2.53,1.175);
  if(j<2)piece(M.vesperMetal,ground-.191,.43,v+.625,.101,2.69,.062);
 }
 for(const zz of [entry-.63,entry+.63])piece(M.vesperMetal,ground-.19,1.48,zz,.143,.59,.040);
 piece(M.eastGlassWarm,west+.68,3.363,entry,.095,.033,1.22);
 // Solid equipment piers, cut back around the entrance. Three differently sized loading doors.
 for(const [j,v] of [z-10.08,z-6.57,z-2.53].entries()){
  const w=[2.92,2.72,3.06][j];
  piece(M.vesperDark,ground-.065,.356,v,.163,3.14,w+.21);
  piece(M.eastShutter,ground-.160,.48,v,.062,2.82,w);
  for(let i=0;i<(low?6:11);i++)piece(M.vesperMetal,ground-.202,.63+i*(low?.42:.23),v,.021,.046,w-.12);
  piece(M.vesperMetal,ground-.16,3.45,v,.36,.119,w+.26);
 }
 // Upper offices use long recessed bands interrupted by a concrete stair core.
 const upperW=west+2.35;
 for(const [section,[a0,b0]] of bays.entries()){
  const u=(a0+b0)/2,len=b0-a0;
  for(const [i,y] of [5.36,8.06].entries()){
   if(!glass)piece(M.vesperDark,upperW-.063,y-.09,u,.158,1.81,len+.17);
   const n=Math.max(2,Math.round(len/1.26)),step=len/n;
   for(let k=0;k<n;k++){
    const q=a0+(k+.5)*step,tag=officePane(k,i,section),finish=glass?(tag==='eastGlassDark'?M.vesperPetrol:M.vesperClear):M[tag];
    piece(finish,upperW-.166,y,q,.035,1.48,step-.089);
    if(k<n-1)piece(M.vesperMetal,upperW-.185,y-.017,q+step*.5,.087,1.515,.056);
    if((k+i+section)%4===0)piece(M.vesperDark,upperW+(glass?.46:-.188),y+.96,q,.017,.49,step-.145);
   }
   piece(M.vesperMetal,upperW-.141,y-.117,u,.40,.096,len+.38);
  }
  for(const y of [5.12,7.85,10.43])piece(M.vesperDark,upperW-.041,y,u,.095,.031,len+.39);
  for(const v of [a0-.22,b0+.22])piece(M.vesperConcrete,upperW-.06,4.45,v,.203,6.28,.218);
 }
 // South return, where the vertical stair lantern gives the building its identity.
 const sy=south-2.85,sc=west+6.6;
 if(!glass){
  shell(M.vesperMetal,sc-1.25,sc+1.25,.25,11.38,sy-.41,south-.33);
  piece(M.eastGlassDark,sc,.96,south-.272,2.12,9.25,.068);
 }else{
  for(const s of [-1,1])shell(M.vesperMetal,sc+s*1.155-.105,sc+s*1.155+.105,.25,11.38,sy-.41,south-.33);
  shell(M.vesperMetal,sc-1.25,sc+1.25,10.34,11.38,sy-.41,south-.30);
  for(const y of [1.01,2.82,4.88,7.1,9.21]){
   shell(M.vesperInner,sc-1.03,sc+1.03,y-.11,y+.015,sy-.20,south-.40);
   piece(M.vesperMetal,sc,y+.10,south-.58,1.99,.052,.084);
   if(y!==1.01)piece(M.vesperRoomLight,sc,y-.139,south-1.0,.48,.034,.15);
  }
  piece(M.vesperClear,sc,.96,south-.272,2.12,9.25,.038);
 }
 for(const y of [2.78,4.84,7.06,9.18])piece(M.vesperMetal,sc,y,south-.25,2.19,.102,.136);
 for(const q of [-.38,.38])piece(M.vesperMetal,sc+q,.92,south-.212,.067,9.35,.067);
 if(!glass)piece(M.eastGlassBlue,sc-.41,5.02,south-.238,.66,1.99,.052);
 for(const y of [5.42,8.09]){
  if(!glass)piece(M.vesperDark,west+13.12,y-.048,sy+.051,8.76,1.79,.138);
  piece(glass?M.vesperClear:M.eastGlassDark,west+13.12,y,sy+.15,8.45,1.53,.039);
  for(let x0=west+9.68;x0<west+17.2;x0+=1.49)piece(M.vesperMetal,x0,y,sy+.194,.085,1.53,.093);
 }
 for(const q of [-1,1]){
  const v=north+5.02+q*2.7;
  piece(M.vesperDark,west+16.8,13.33,v,2.46,.86,1.81);
  piece(M.vesperMetal,west+16.8,14.172,v,2.53,.127,1.91);
 }
 return 1;
}

// Simplified architectural LOD at the positions of four existing silhouettes.
export function renderVesperEastSkyline(M,layout,piece,floorRect,low){
 const glass=M.vesperUseGlass===true;
 const distinct=[];
 for(const t of layout){
  const {x,z,width:w,depth:d,top, yaw}=t;
  const variant=t.sector===11?(z<-60?0:1):(z<50?2:3),H=top;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const local=(u,y,v,w,h,d,m)=>piece(m,x+u*c+v*s,y,z-u*s+v*c,w,h,d,yaw);
  const body=(m,y,h,W,D,u=0,v=0)=>local(u,y,v,W,h,D,m);
  const ground=-.65;
  body(M.vesperDark,ground,3.48,w+2.07,d+2.91);
  body(M.vesperConcrete,ground+3.48,Math.min(11.9,H*.17),w+1.12,d+1.21);
  const parts=variant===0?
    [[2.83,H*.71,w*1.08,d*.97,-w*.082,0],[H*.71,H*.92,w*.79,d*.91,w*.02,-d*.04],[H*.92,H,w*.49,d*.61,w*.04,-d*.08]]:
    variant===1?[[2.83,H*.84,w*1.18,d*1.19,.31,0],[H*.84,H,w*.8,d*.90,w*.03,-d*.05]]:
    variant===2?[[2.83,H*.43,w*.97,d*.99,0,0],[H*.43,H*.85,w*.83,d*.99,-w*.07,0],[H*.85,H,w*.60,d*.77,-w*.085,-d*.14]]:
    [[2.83,H*.54,w*1.07,d*.98,0,0],[H*.54,H*.83,w*.83,d*.94,w*.11,0],[H*.83,H,w*.67,d*.82,w*.16,0]];
  for(const [k,[a,b,W,D,U,V]] of parts.entries()){
   body(k%2===0?M.vesperTower:M.vesperConcrete,a,b-a,glass?W-1.45:W,glass?D-1.45:D,U,V);
   body(M.vesperMetal,b-.63,.63,W+.33,D+.32,U,V);
   // Window bands have mullions on concrete breaks rather than pixel colours at every window.
   const spacing=variant===2?4.7:variant===1?3.66:4.15,cut=low?.12:.08;
   for(const sgn of [-1,1])for(const axis of [0,1]){
    const faceLen=axis?D:W,side=axis?W:D,along=axis?V:U,normal=axis?U:V;
    const at=(u,y,wide,height,depth,m,o=0)=>{
     const q=normal+sgn*(side/2+depth/2+o);
     local(axis?q:along+u,y,axis?along+u:q,axis?depth:wide,height,axis?wide:depth,m);
    };
    for(let i=0,y=a+(k===0?5.15:1.55);y+2.35<b-1.10;y+=spacing,i++){
     const n=variant===1?2:variant===3?4:3,step=(faceLen-1.31)/n;
     for(let q=0;q<n;q++){
      const u=(q+.5-n/2)*step;
      if(variant===0&&q===0&&i%4===0)continue;
      const m=(i+k*2+q*3+axis*4)%15===2?M.eastGlassWarm:(i+q+k)%6===0?M.eastGlassBlue:M.eastGlassDark;
      if(glass){
      at(u,y,step*(variant===1?.71:.88),variant===3?2.16:1.86,.036,m,.018-.48);
      at(u,y,step*(variant===1?.71:.88),variant===3?2.16:1.86,.034,M.vesperPetrol,.027);
      at(u,y-.19,step*.94,.185,.51,M.vesperMetal,-.50);
     }else at(u,y,step*(variant===1?.71:.88),variant===3?2.16:1.86,.086,m,.018);
      if(variant===1||variant===3)at(u,y-.228,step*.91,.165,variant===1?.93:.55,M.vesperMetal,.035);
      if(!low||i%3===0)for(const d of [-1,1])at(u+d*step*.174,y,.070,1.87,.091,M.vesperMetal,.098);
     }
     if(i%3===0||variant===2)at(0,y-.265,faceLen-.41,.131,variant===2?.33:.21,M.vesperMetal,cut);
    }
    if(M.vesperAccent&&axis===variant%2&&k===1&&(variant===0||variant===3)){
     at(faceLen*.09,b-1.10,faceLen*.55,.164,.057,M.vesperAccent,.209);
     if(variant===3)at(faceLen*.38,b-7.22,.195,4.21,.057,M.vesperAccent,.212);
    }
    const ribs=variant===0?4:variant===2?6:3;
    for(let j=0;j<ribs;j++){
     const u=(j+.5-ribs/2)*(faceLen/ribs);
     at(u,a+.19,variant===2?.353:.46,b-a-.61,variant===2?.72:.32,M.vesperConcrete,.08);
    }
   }
  }
  const last=parts.at(-1),[,b,W,D,U,V]=last;
  body(M.vesperDark,b,variant===1?3.45:2.13,W*.42,D*.68,U-.60,V+.39);
  body(M.vesperMetal,b+(variant===1?3.42:2.1),.29,W*.47,D*.74,U-.60,V+.39);
  if(variant!==3){local(U-W*.22,b+1.12,V+.15,.28,variant===2?4.28:3.34,.26,M.vesperMetal);local(U-W*.22,b+(variant===2?5.31:4.43),V+.15,.33,.23,.33,M.eastGlassWarm);}
  distinct.push(variant);
 }
 floorRect(M.eastYard,154,251,-108,97,.002);
 return {replaced:distinct.length,silhouettes:new Set(distinct).size};
}
