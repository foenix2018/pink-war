import {janusRoofBands} from './m08-joint-roofs.js';

export const SECURITY_HD_BANKS=Object.freeze([
 {id:'control',x:-84.25,width:9.55,bottom:1.52,top:6.16},
 {id:'remote',x:-60.05,width:5.34,bottom:1.72,top:5.90},
].map(Object.freeze));
export const SECURITY_HD_BACK=-39.745;
export const SECURITY_HD_LIGHTS=Object.freeze([-88.4,-81.5,-59.2].map((x,i)=>Object.freeze({
 x,z:-38.72,y:6.14,aim:[x+(i===0?1.1:-.54),1.25,-34.2],angle:.61,color:i===1?0xc2e6f4:0xd9e8f4,range:13.6,intensity:i===2?121:158
})));

export function planSecurityHD(){
 return SECURITY_HD_BANKS.flatMap(bank=>{
  if(bank.id==='remote')return [{bank:bank.id,x:bank.x,y:2.55,w:4.59,h:1.91,feed:3}];
  return [-1,1].flatMap((side,i)=>[0,1].map((tier)=>({
   bank:bank.id,x:bank.x+side*2.235,y:2.56+tier*1.63,w:4.11,h:1.37,feed:i+2*tier
  })));
 });
}

export function renderSecurityHD({M,piece,quad,floorRect,feeds,areas,low}){
 const Z=SECURITY_HD_BACK,bankScreens=planSecurityHD();
 const area=areas.find(a=>a.id==='securite'),sections=janusRoofBands(area);
 let lightCount=0,cassetteCount=0;
 for(const b of SECURITY_HD_BANKS){
  const w=b.width,h=b.top-b.bottom;
  // Actual stepped housings. The new faces replace the previous isolated
  // wall displays and attach to the same solid masonry.
  piece(M.securityHDFrame,b.x,b.bottom,Z+.114,w,h,.230);
  piece(M.securityHDSkin,b.x,b.bottom+.067,Z+.244,w-.128,h-.16,.075);
  piece(M.securityHDTrim,b.x,b.top-.134,Z+.258,w-.045,.083,.15);
  for(const s of [-1,1]){
   piece(M.securityHDTrim,b.x+s*(w*.5-.056),b.bottom+.015,Z+.241,.095,h-.04,.135);
   piece(M.securityHDInset,b.x+s*(w*.5-.21),b.bottom+.14,Z+.296,.135,h-.27,.032);
  }
  // Patch panel below the monitors including recessed ventilation and two
  // flush status lamps, not a directional sign.
  const n=b.id==='control'?5:3,dx=(w-.41)/n;
  for(let i=0;i<n;i++){
   const x=b.x+(i-(n-1)/2)*dx;
   piece(M.securityHDInset,x,b.bottom+.19,Z+.296,dx-.055,.531,.054);
   piece(M.securityHDSkin,x,b.bottom+.584,Z+.332,dx-.099,.067,.041);
   for(let j=0;j<(low?4:6);j++)piece(M.securityHDTrim,x,b.bottom+.248+j*(low?.058:.043),Z+.331,dx*.69,.013,.012);
   piece(i%3===0?M.ledBlue:M.ledRed,x+dx*.344,b.bottom+.656,Z+.336,.059,.030,.017);
  }
  // Under-panel aluminium service box is wall-fixed, not furniture in the aisle.
  for(const a of [-1,1]){
   const x=b.x+a*(w*.5-.75);
   piece(M.securityHDFrame,x,.008,Z+.146,.64,b.bottom,.30);
   piece(M.securityHDTrim,x,.022,Z+.251,.72,.084,.173);
  }
 }
 for(const p of bankScreens){
  piece(M.securityHDInset,p.x,p.y-.10,Z+.310,p.w+.20,p.h+.18,.083);
  piece(M.securityHDTrim,p.x,p.y+p.h+.052,Z+.355,p.w+.16,.047,.041);
  piece(M.securityHDTrim,p.x,p.y-.062,Z+.356,p.w+.16,.036,.040);
  for(const s of [-1,1])piece(M.securityHDTrim,p.x+s*(p.w*.5+.053),p.y-.04,Z+.355,.043,p.h+.09,.052);
  piece(feeds?.[p.feed]??M.screen,p.x,p.y,Z+.366,p.w,p.h,.013);
 }
 for(const l of SECURITY_HD_LIGHTS){
  if(!sections.some(r=>l.z-.30>r.from&&l.z+.30<r.to))continue;
  for(const a of [-1,1]){
   piece(M.securityHDTrim,l.x+a*.53,l.y+.20,l.z,.087,area.roof-l.y-.21,.10);
   piece(M.securityHDTrim,l.x+a*.53,area.roof-.077,l.z,.22,.077,.22);
  }
  piece(M.securityHDFrame,l.x,l.y+.035,l.z,1.77,.16,.46);
  piece(M.securityHDTrim,l.x,l.y-.012,l.z,1.78,.057,.48);
  piece(M.coolOpal,l.x,l.y-.031,l.z,1.51,.021,.268);lightCount++;
 }
 // Removable ceiling plates over the main console bank. The frames stay
 // under the -40...-30 roof band and leave the open strip at -30 untouched.
 for(const x of [-89.42,-78.82]){
  const y=7.49;
  piece(M.securityHDFrame,x,y,-35.13,.14,.24,8.96);
  for(const z of [-38.4,-35.13,-31.85]){
   piece(M.securityHDTrim,x,y+.225,z,.09,.278,.13);
   piece(M.securityHDTrim,x,7.956,z,.30,.043,.25);
  }
 }
 for(const [i,x] of [-88.61,-86.05,-83.53,-80.98].entries()){
  for(const [j,z] of [-37.72,-35.41,-33.16].entries()){
   const w=2.49,L=[2.19,2.24,2.15][j],a=x-w*.5,b=z-L*.5;
   quad(i%3===0?M.securityHDFrame:M.securityHDSkin,[a,7.515,b],[w,0,0],[0,0,L]);
   piece(M.securityHDTrim,x,7.487,z-L*.5,w,.035,.038);
   for(const v of [-1,1])piece(M.securityHDTrim,x+v*(w*.5-.021),7.487,z,.037,.036,L);
   cassetteCount++;
  }
 }
 // Recessed floor service plate from the main desk to its wall feed.
 // The return ends clear of the terminal and never passes through a door.
 for(const z of [-37.93,-36.30,-34.67]){
  floorRect(M.joinSeal,-86.27,-83.87,z-.08,z+.82,.017);
  floorRect(M.serviceDeck,-86.231,-83.909,z-.042,z+.783,.019);
  for(const x of [-86.12,-84.02])floorRect(M.securityHDTrim,x-.017,x+.017,z+.034,z+.70,.022);
 }
 return {banks:SECURITY_HD_BANKS.length,displays:bankScreens.length,taskLights:lightCount,ceilingPlates:cassetteCount};
}
