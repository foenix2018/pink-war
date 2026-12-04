// Canonical parts drive rendering and collisions. A fixed-open sliding panel
// is a real solid on its rail, outside the aperture, never an invisible door.
export const M11_RESCUE_BUILDINGS=Object.freeze([
 {id:'triage',title:'TRIAGE',sub:'AEGIS / PRISE EN CHARGE',x:-79.2,y:8,z:15.8,w:5.54,d:4.64,heading:1,profile:'medical'},
 {id:'accueil',title:'ACCUEIL CIVIL',sub:'AEGIS / ORIENTATION',x:-79.8,y:8,z:25.9,w:5.50,d:4.56,heading:1,profile:'reception'},
 {id:'poste-c',title:'POSTE C',sub:'AEGIS / MATÉRIEL DE SECOURS',x:-59,y:8,z:11.4,w:4.36,d:4.34,heading:0,profile:'stores',through:true,clearWidth:2.34},
].map(Object.freeze));
export const M02_DORMITORIES=Object.freeze([-26,-18,-10].map((x,i)=>Object.freeze({
 id:'dortoir-'+(i+1),title:'DORTOIR 0'+(i+1),sub:'ENCLAVE / REPOS CIVIL',x,y:0,z:95.35,w:4.36,d:3.64,heading:2,profile:'sleep'
})));
export const CIVIL_PORTAL=Object.freeze({width:1.88,height:2.24,wall:.23});

export function civilLocalToWorld(s,u,y,v){
 switch(s.heading??0){
  case 1:return [s.x+v,s.y+y,s.z-u];
  case 2:return [s.x-u,s.y+y,s.z-v];
  case 3:return [s.x-v,s.y+y,s.z+u];
  default:return [s.x+u,s.y+y,s.z+v];
 }
}
export function civilBuildingParts(s){
 const parts=[],W=s.w/2,D=s.d/2,T=CIVIL_PORTAL.wall,opening=s.clearWidth??CIVIL_PORTAL.width,O=opening/2,H=CIVIL_PORTAL.height;
 const ceiling=s.ceiling??(s.profile==='sleep'?2.78:s.profile==='medical'?3.16:2.93);
 const p=(id,m,u,y,v,w,h,d,solid=false)=>parts.push({id,m,u,y,v,w,h,d,solid});
 function wallX(id,a,b,y0,y1,z,m='wall'){if(b>a&&y1>y0)p(id,m,(a+b)/2,(y0+y1)/2,z,b-a,y1-y0,T,true);}
 function wallZ(id,a,b,y0,y1,x,m='wall'){p(id,m,x,(y0+y1)/2,(a+b)/2,T,y1-y0,b-a,true);}
 if(s.foundationDepth){
  const h=s.foundationDepth;
  p('anchored-plinth','plinth',0,-h/2,0,s.w,h,s.d,true);
 }
 p('finish-floor','floor',0,.008,0,s.w-.025,.016,s.d-.025);
 for(const side of [-1,1]){
  const u=side*(W-T/2);
  wallZ('side-'+side,-D,D,0,ceiling,u);
  p('side-plinth-'+side,'plinth',u+side*.117,.185,0,.062,.36,s.d-.012);
  p('corner-'+side,'frame',u,1.42,0,.10,2.77,.16);
  p('roof-coping-'+side,'metal',side*(W-.047),ceiling+.24,0,.21,.23,s.d+.29,true);
 }
 const front=D-T/2,back=-D+T/2,sill=1.28,head=1.90,window=W*.58;
 if(s.through){
  wallX('rear-west',-W+T,-O,0,ceiling,back);
  wallX('rear-east',O,W-T,0,ceiling,back);
  wallX('rear-lintel',-O,O,H,ceiling,back);
  for(const side of [-1,1])p('rear-jamb-'+side,'metal',side*(O+.035),H*.5,-D+.128,.07,H,.195);
  p('rear-door-track','dark',0,H+.020,-D-.067,s.w-.50,.11,.14);
  const leaf=Math.min(W-O-T-.13,.94);
  p('rear-open-door-leaf','metal',-O-.10-leaf/2,1.12,-D-.026,leaf,2.18,.114,true);
  p('rear-threshold','metal',0,.012,-D+.025,opening-.03,.024,.30);
 }else{
  wallX('rear-sill',-W+T,W-T,0,sill,back);
  wallX('rear-beam',-W+T,W-T,head,ceiling,back);
  wallX('rear-west',-W+T,-window,sill,head,back);
  wallX('rear-east',window,W-T,sill,head,back);
  p('rear-window','glass',0,(sill+head)/2,back,window*2,head-sill,.09,true);
  for(const v of [-window,0,window])p('window-mullion','frame',v,(sill+head)/2,back,.074,head-sill,.125);
  for(const y of [sill,head])p('window-rail','frame',0,y,back,2*window+.12,.068,.15);
 }
 wallX('facade-left',-W+T,-O,0,ceiling,front);
 wallX('facade-right',O,W-T,0,ceiling,front);
 wallX('facade-lintel',-O,O,H,ceiling,front);
 p('roof-slab','roof',0,ceiling+.096,0,s.w+.27,.192,s.d+.30,true);
 p('front-cornice','metal',0,ceiling+.155,D+.12,s.w+.23,.135,.25,true);
 p('service-roof-bay','metal',s.profile==='medical'?-.72:.46,ceiling+.278,-D*.44,1.30,.26,.95,true);
 p('service-roof-cap','roof',s.profile==='medical'?-.72:.46,ceiling+.422,-D*.44,1.44,.076,1.08,true);
 for(const side of [-1,1]){
  p('jamb-'+side,'metal',side*(O+.035),H*.5,D-.128,.07,H,.195);
  p('facade-rib-'+side,'frame',side*(W-.15),1.37,D-.04,.075,2.65,.12);
 }
 p('overhead-door-track','dark',.22,H+.022,D+.073,s.w-.52,.11,.14);
 const leafW=Math.min(W-O-T-.13,.94),leafX=O+.10+leafW/2;
 p('open-door-leaf','metal',leafX,1.12,D+.026,leafW,2.18,.114,true);
 p('door-handle','frame',leafX-leafW*.29,1.03,D+.103,.058,.24,.046);
 p('flush-threshold','metal',0,.012,D-.025,opening-.03,.024,.30);
 p('sign-panel','dark',-.18,H+.23,D+.044,2.16,.306,.102);
 p('task-light-case','dark',0,ceiling-.10,D*.55,.56,.11,.14);
 p('task-light','lamp',0,ceiling-.158,D*.55,.45,.014,.078);
 p('canopy','metal',0,H+.071,D+.22,opening+.26,.080,.41);
 for(const x of [-W+.45,W-.45])p('kick-plate','plinth',x,.13,D+.02,.46,.246,.05);
 // Back-loaded equipment; walking line and entry opening remain clear.
 const medical=s.profile==='medical',sleep=s.profile==='sleep';
 if(medical||sleep){
  const n=medical?[-1,1]:[-1];
  for(const side of n){
   const u=side*(W-.71),v=-D*.36,bw=.70,bd=sleep?1.56:1.88;
   p('cot-base-'+side,'metal',u,.40,v,bw,.78,bd,true);
   p('cot-mattress-'+side,'linen',u,.64,v,bw+.02,.13,bd-.045);
   p('cot-headrest-'+side,'linen',u,.744,v-bd*.33,bw-.125,.068,.33);
   p('equipment-rail-'+side,'edge',u-side*.278,.668,v,.055,.079,bd-.13);
  }
  if(medical){
   p('medical-oxygen','metal',W-.43,.56,-D+.39,.25,1.10,.28,true);
   p('valve-cap','edge',W-.43,1.15,-D+.39,.14,.12,.16);
   p('monitor-base','dark',W-.54,.81,-D+.77,.45,.09,.28);
   p('monitor-screen','lamp',W-.54,1.00,-D+.70,.37,.24,.04);
  }else{
   p('locker','metal',W-.58,.85,-D+.42,.62,1.70,.41,true);
   p('locker-seam','dark',W-.58,.85,-D+.64,.019,1.5,.018);
  }
 }else if(s.through){
  // The civil rescue stockroom remains a two-door walk-through.
  for(const side of [-1,1]){
   const u=side*(W-.53),rear=-.28;
   p('supply-counter-'+side,'plinth',u,.46,rear,.54,.92,1.81,true);
   p('counter-top-'+side,'floor',u,.94,rear,.62,.067,1.91);
   for(const v of [-.82,-.26,.31]){
    p('rescue-pack','linen',u,1.075,v,.30,.21,.36);
    p('pack-fastener','dark',u+side*.158,1.14,v,.036,.055,.06);
   }
  }
 }else if(s.profile==='logistics'){
  const rear=-D+.43;
  p('rack-body','dark',0,.92,rear,s.w-.98,1.84,.52,true);
  for(const yy of [.27,.94,1.60])p('rack-shelf','metal',0,yy,rear,s.w-.90,.074,.60);
  for(const u of [-W+.52,W-.52])p('rack-stanchion','frame',u,.94,rear+.25,.075,1.86,.075);
  for(const [u,yy] of [[-.73,.46],[.28,.47],[.84,1.13],[-.44,1.15]]) {
   p('supply-case','edge',u,yy,rear,.48,.29,.45);
   p('case-recess','dark',u,yy+.018,rear+.229,.15,.058,.018);
  }
  p('service-cabinet','metal',W-.41,.75,-D+1.3,.51,1.50,.65,true);
  p('cabinet-indicator','lamp',W-.68,1.26,-D+1.3,.024,.08,.105);
 }else{
  const rear=-D+.47;
  p('counter','plinth',0,.46,rear,s.w-.93,.92,.59,true);
  p('counter-top','floor',0,.942,rear,s.w-.80,.073,.68);
  for(const side of [-1,1]){
   const u=side*(W-.60);
   p('cabinet-'+side,'metal',u,1.24,rear,.48,.51,.43);
   p('cabinet-grip-'+side,'frame',u,1.25,rear+.224,.16,.03,.034);
  }
  p('intake-screen','dark',-.56,1.17,rear,.52,.33,.13);
  p('intake-indicator','lamp',-.56,1.17,rear+.072,.42,.242,.012);
 }
 return{site:s,ceiling,parts,sign:{u:-.18,y:H+.23,v:D+.106,yaw:(s.heading??0)*Math.PI/2}};
}
export function civilPartBox(site,part){
 const [x,y,z]=civilLocalToWorld(site,part.u,part.y,part.v);
 const quarter=(site.heading??0)%2!==0;
 return{x,y,z,w:quarter?part.d:part.w,h:part.h,d:quarter?part.w:part.d};
}
export function civilBuildingColliders(sites,{extension=false}={}){
 return sites.flatMap(site=>civilBuildingParts(site).parts.filter(p=>p.solid).map(part=>{
  const b=civilPartBox(site,part);
  const surface=part.m==='glass'?'glass':part.m==='wall'||part.m==='plinth'?'concrete':'metal';
  return{id:'civil-'+site.id+'/'+part.id,kind:part.id==='roof-slab'?'roof':part.m==='glass'?'glass':'civil-building',
   x:b.x,y:b.y-b.h/2,z:b.z,hx:b.w/2,hz:b.d/2,height:b.h,surface,extension,civilBuilding:site.id};
 }));
}
export function drawCivilBuilding(site,render){
 const plan=civilBuildingParts(site);
 for(const part of plan.parts)render.box(civilPartBox(site,part),part.m,part.id);
 const s=plan.sign;render.sign?.(site.title,site.sub,civilLocalToWorld(site,s.u,s.y,s.v),s.yaw);
 return {id:site.id,parts:plan.parts.length,ceiling:plan.ceiling,clearWidth:site.clearWidth??CIVIL_PORTAL.width,clearHeight:CIVIL_PORTAL.height};
}
