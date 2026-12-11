import {attachArchiveReading} from './m15-archive-reading.js';

const rooms=[
 {id:'s20-sector-1-0',yaw:Math.PI/2,units:[
  ['cellules',-1.32,-3.03,2.90,.82,2.44,'steel'],['diagnostic',1.70,-3.01,1.62,.80,1.805,'dark'],
 ]},
 {id:'s20-sector-1-1',yaw:Math.PI,units:[
  ['etabli',-1.48,-2.62,2.15,.88,1.31,'wood'],['essai',1.54,-2.67,1.24,.78,1.41,'steel'],
 ]},
 {id:'s20-sector-2-0',yaw:Math.PI/2,care:true,units:[
  ['brancard',-.88,-2.25,2.24,.98,1.24,'ceramic'],['monitor',1.26,-2.83,.66,.68,1.73,'steel'],
 ]},
 {id:'s20-sector-2-1',yaw:-Math.PI/2,care:true,units:[
  ['stock',-1.55,-2.98,2.15,.68,1.87,'steel'],['preparation',1.32,-2.72,1.76,.84,1.24,'steel'],
 ]},
 {id:'s20-sector-3-0',yaw:0,pink:true,units:[
  ['double-console',-.80,-1.76,2.13,.77,1.60,'steel'],
  ['refuge-chaise',-.79,-.87,.49,.50,.95,'dark'],
  ['telemetrie',1.38,-1.79,.86,.73,2.13,'steel'],
 ]},
 {id:'s20-sector-3-1',yaw:Math.PI,pink:true,units:[
  ['coupleurs',-1.18,-1.67,1.90,.81,1.155,'steel'],
  ['conditionnement',1.13,-1.63,1.40,1.08,1.91,'steel'],
 ]},
 {id:'s20-sector-4-0',yaw:Math.PI/2,memory:true,units:[
  ['rayonnage',-1.54,-2.94,2.19,.686,2.04,'steel'],
  ['rayonnage',1.45,-2.94,2.19,.686,2.04,'steel'],
  ['conditionnement',-1.76,-1.59,1.74,.788,1.43,'steel'],
 ]},
 {id:'s20-sector-4-1',yaw:-Math.PI/2,memory:true,units:[
  ['consultation',-.92,-2.55,2.026,.814,1.60,'wood'],
  ['refuge-chaise',-.91,-1.63,.49,.50,.95,'dark'],
  ['index',1.61,-2.79,.98,.832,1.84,'steel'],
 ]},
 {id:'s20-sector-5-0',yaw:Math.PI/2,late:'watch',units:[
  ['veille-ecoute',-.79,-2.62,2.10,.80,1.58,'wood'],['refuge-chaise',-.79,-1.69,.49,.50,.95,'dark'],
  ['pink-telemetrie',1.64,-2.92,.86,.73,2.13,'steel'],
 ]},
 {id:'s20-sector-5-1',yaw:-Math.PI/2,late:'watch',units:[
  ['veille-liaisons',-.93,-2.65,1.92,.80,1.30,'steel'],['relais-stock',1.53,-2.98,2.15,.68,1.87,'steel'],
 ]},
 {id:'s20-sector-6-0',yaw:Math.PI/2,late:'line',units:[
  ['ligne-banc',-.92,-2.14,1.48,.58,.80,'wood'],['ligne-secours',1.04,-2.18,1.30,.794,1.22,'steel'],
 ]},
 {id:'s20-sector-7-0',yaw:Math.PI,late:'separation',units:[
  ['separation-telemetrie',-.91,-1.73,1.95,.82,1.63,'steel'],['refuge-chaise',-.91,-.80,.49,.50,.95,'dark'],
  ['galerie-essai',1.33,-1.82,1.24,.78,1.41,'steel'],
 ]},
];
function local(room,yaw,u,v,n){
 const sx=Math.round(Math.sin(yaw)),cz=Math.round(Math.cos(yaw));
 return [room.x+u*cz+n*sx,room.y+v,room.z-u*sx+n*cz];
}
function planM20Workrooms(spaces){
 return rooms.flatMap(spec=>{
  const room=(spec.late==='line'?spaces.shelters:spaces.rooms).find(s=>s.id===spec.id);
  if(!room)return [];
  const rotated=Math.abs(spec.yaw)===Math.PI/2;
  const furniture=spec.units.map(([name,u,n,w,d,h,material],i)=>{
   const [x,y,z]=local(room,spec.yaw,u,0,n);
   return {id:room.id+'-'+name+(spec.memory&&name==='rayonnage'?'-'+i:''),name,u,n,x,y,z,w:rotated?d:w,d:rotated?w:d,localW:w,localD:d,h,material,yaw:spec.yaw};
  });
  return [{room,yaw:spec.yaw,care:!!spec.care,pink:!!spec.pink,memory:!!spec.memory,late:spec.late,replaces:room.id+'-furn',width:rotated?room.d:room.w,depth:rotated?room.w:room.d,furniture}];
 });
}
export const planM20Gallery=spaces=>planM20Workrooms(spaces).filter(p=>!p.care&&!p.pink&&!p.memory&&!p.late);
export const planM20RelayCare=spaces=>planM20Workrooms(spaces).filter(p=>p.care);
export const planM20PinkAnnex=spaces=>planM20Workrooms(spaces).filter(p=>p.pink);
export const planM20MemoryRooms=spaces=>planM20Workrooms(spaces).filter(p=>p.memory);
export const planM20LateAnnexes=spaces=>planM20Workrooms(spaces).filter(p=>p.late);
export function gallerySpacePlan(spaces){
 const replaced=new Set(planM20Workrooms(spaces).map(p=>p.replaces));
 return {...spaces,furniture:spaces.furniture.filter(p=>!replaced.has(p.id))};
}
export function galleryCollisions(spaces){
 return planM20Workrooms(spaces).flatMap(s=>s.furniture.map(p=>({
  id:p.id,kind:s.late?s.late+'-annex-furniture':s.memory?'memory-room-furniture':s.pink?'pink-annex-furniture':s.care?'relay-care-furniture':'gallery-furniture',x:p.x,y:p.y,z:p.z,hx:p.w/2,hz:p.d/2,height:p.h,navPad:.08,
 })));
}
export function attachM20Gallery(T,root,spaces,{box,beam,light,mesh,geo,mats,steelSurface}){
 const plans=planM20Workrooms(spaces);
 for(const p of plans){
  const control=p.room.id.endsWith('-0'),half=p.width/2,back=p.depth/2;
  const P=(u,v,n)=>local(p.room,p.yaw,u,v,n),rotated=Math.abs(p.yaw)===Math.PI/2;
  const B=(u,v,n,w,h,d,m)=>box(...P(u,v,n),rotated?d:w,h,rotated?w:d,m);
  const wire=(a,b,r=.042,m='cable')=>beam(P(...a),P(...b),r,m,'cyl');
  if(p.late){
   const kind=p.late,low=kind==='line',quiet=kind==='separation',short=low?3.4:4.4;
   const rear=-back+.19,skin=kind==='watch'&&control?'wood':quiet?'bunker':'aegis';
   const cap=quiet?'dark':'steel';
   for(const side of [-1,1]){
    B(side*(half-.158),.84,0,.063,1.34,p.depth-.49,skin);
    B(side*(half-.193),1.52,0,.086,.093,p.depth-.42,cap);
    for(const n of [-1.77,-.61,.62,1.78])B(side*(half-.198),.83,n,.023,1.28,.040,'dark');
   }
   B(0,.84,rear,p.width-.32,1.34,.073,skin);
   B(0,1.52,rear+.038,p.width-.35,.092,.087,cap);
   B(0,.068,-.47,Math.min(p.width-.86,3.8),.014,1.44,control&&!low?'rubber':'grate');
   B(0,short-.24,rear+.26,p.width-.40,.142,.25,'steel');
   for(const u of [-half+.53,0,half-.53])B(u,short-.105,rear+.26,.073,.15,.31,'steel');
   B(0,short-.14,-1.03,1.79,.168,.34,'steel');
   B(0,short-.24,-1.03,1.58,.024,.219,quiet?'ivory':kind==='watch'&&!control?'blue':'warm');
   if(!quiet)light(...P(0,short-.39,-1.03),control?0xffe6c1:0xc2dcff,9.0,6.2);
   const screen=kind==='watch'&&control,notes=low;
   if(!quiet){
   B(-.91,2.36,rear,1.54,.59,.092,'steel');
   B(-.91,2.36,rear+.056,1.41,.47,.026,'polymer');
   if(notes){
    for(let j=0;j<3;j++){
     const u=-1.38+j*.45;
     B(u,2.38,rear+.077,.246,.346,.016,'paper');
     B(u,2.436,rear+.09,.192,.019,.010,'dark');
     B(u,2.38,rear+.09,.180,.013,.010,'dark');
    }
   }else if(screen){
    for(let i=0;i<8;i++)B(-1.51+i*.171,2.36+(i%3)*.039,rear+.083,.135,.019,.015,i<4?'pink':'blue');
   }else{
    for(let i=0;i<5;i++){
     B(-1.48+i*.28,2.36,rear+.084,.068,.19,.04,i%2?'ivory':'dark');
     B(-1.48+i*.28,2.43,rear+.098,.115,.045,.054,'steel');
    }
   }
   }
   const right=p.furniture.at(-1),center=low?1.05:right.u,z0=low?rear:right.n-.08;
   const end=low?2.36:Math.min(right.h,2.13);
   if(low){
    B(center,2.185,rear,.72,.44,.092,'steel');
    for(let i=0;i<5;i++)B(center,2.042+i*.067,rear+.052,.58,.019,.028,'dark');
   }
   if(quiet){
    const u=half-.47;
    wire([u,short-.24,rear+.26],[u,short-.24,rear]);
    wire([u,short-.24,rear],[u,1.08,rear],.052,'dark');
    wire([u,1.08,rear],[center+.26,1.08,z0]);
   }else{
    wire([center,short-.24,rear+.26],[center,short-.24,z0]);
    wire([center,short-.24,z0],[center,end,z0],.052,'dark');
   }
   if(!low){
    wire([-1.83,short-.24,rear+.26],[-1.83,short-.24,rear]);
    wire([-1.83,short-.24,rear],[-1.83,.77,rear]);
    wire([-1.83,.77,rear],[-1.46,.86,p.furniture[0].n-.37]);
   }
   continue;
  }
  if(p.memory){
   const cold=control;
   const metal=cold?'steel':'ivory',paint=cold?'bluePanel':'wood';
   for(const side of [-1,1]){
    B(side*(half-.158),1.08,0,.063,1.61,p.depth-.43,paint);
    B(side*(half-.192),1.89,0,.079,.092,p.depth-.43,metal);
    for(const n of [-2.4,-1.2,0,1.2,2.4])B(side*(half-.205),1.08,n,.020,1.55,.040,metal);
   }
   B(0,.997,-back+.171,p.width-.34,1.78,.089,cold?'bluePanel':'wood');
   B(0,1.88,-back+.229,p.width-.34,.075,.075,metal);
   B(.04,.067,-.67,p.width-.88,.021,1.20,cold?'grate':'rubber');
   for(const side of [-1,1])B(side*(half-.51),.068,-.67,.054,.022,1.20,metal);
   for(const u of [-1.57,1.57]){
    B(u,4.14,-.94,1.86,.24,.14,metal);
    B(u,3.994,-.94,1.62,.052,.23,'dark');
    B(u,3.960,-.94,1.41,.016,.155,cold?'blue':'warm');
    light(...P(u,3.79,-.94),cold?0xcbe5ff:0xffe6c6,8.0,6.6);
   }
   if(cold){
    B(0,3.77,-back+.42,p.width-.46,.18,.43,'steel');
    for(const u of [-2.20,0,2.20])B(u,4.065,-back+.43,.073,.51,.51,'dark');
    B(0,2.86,-back+.17,1.29,.49,.096,'dark');
    for(let i=0;i<8;i++)B(0,2.68+i*.046,-back+.226,1.15,.016,.026,'steel');
    wire([0,3.77,-back+.36],[0,2.90,-back+.21],.046,'steel');
   }else{
    B(0,3.80,-back+.24,p.width-.48,.126,.22,'steel');
    wire([-2.14,3.80,-back+.24],[-2.14,.68,-back+.17]);
    wire([-2.14,.68,-back+.17],[-1.61,.68,-back+.17]);
    wire([-1.61,.68,-back+.17],[-1.61,.74,-2.89]);
    B(-.91,2.51,-back+.176,2.21,.712,.091,'steel');
    B(-.91,2.51,-back+.237,2.09,.612,.046,'polymer');
    for(let i=0;i<4;i++){
     B(-1.64+i*.48,2.52,-back+.268,.34,.34,.018,i%2?'paint':'paper');
     B(-1.64+i*.48,2.35,-back+.285,.31,.033,.011,'dark');
    }
   }
   continue;
  }
  if(p.pink){
   const tint=control?'pinkPanel':'bluePanel';
   // Clean cladding and a central metal floor insert complement the lab's load-bearing walls.
   for(const side of [-1,1]){
    B(side*(half-.150),1.05,0,.059,1.52,p.depth-.43,'ceramic');
    B(side*(half-.184),1.79,0,.077,.14,p.depth-.43,tint);
    for(const n of [-1.46,-.51,.46,1.41])B(side*(half-.195),1.07,n,.020,1.49,.034,'steel');
   }
   B(0,1.05,-back+.151,p.width-.29,1.51,.060,'ceramic');
   B(0,1.79,-back+.186,p.width-.28,.14,.091,tint);
   B(.02,.061,-.57,p.width-.94,.015,1.28,control?'rubber':'grate');
   for(const side of [-1,1])B(side*(half-.49),.063,-.57,.047,.019,1.27,'steel');
   for(const n of [-.95,.83]){
    B(0,4.17,n,p.width-.47,.26,.125,'dark');
    B(0,4.015,n,2.18,.082,.264,'steel');
    B(0,3.966,n,1.98,.018,.172,control?'pink':'blue');
    light(...P(0,3.83,n),control?0xffe8f0:0xcdeaff,8.2,6.3);
   }
   B(0,3.60,-back+.44,p.width-.37,.131,.36,'steel');
   for(const u of [-2.09,0,2.09])B(u,4.00,-back+.46,.054,.68,.44,'dark');
   if(control){
    wire([1.38,2.118,-1.894],[1.38,3.59,-1.894],.071,'dark');
    wire([-1.99,3.59,-back+.33],[-1.99,3.59,-back+.19]);
    wire([-1.99,3.59,-back+.19],[-1.99,.72,-back+.19]);
    wire([-1.99,.72,-back+.19],[-.78,.72,-back+.19]);
    wire([-.78,.72,-back+.19],[-.78,.83,-2.086]);
    B(-.79,2.48,-back+.176,2.12,.66,.103,'steel');
    B(-.79,2.48,-back+.241,2.00,.54,.037,'polymer');
    for(const k of [-1,1]){
     B(-.79+k*.51,2.57,-back+.265,.79,.024,.018,k<0?'pink':'blue');
     for(let i=0;i<6;i++)B(-.79+k*.51+.125*(i-2.5),2.41+(i%2)*.048,-back+.265,.104,.013,.014,k<0?'pink':'blue');
    }
   }else{
    for(const u of [.83,1.43]){
     wire([u,1.83,-2.065],[u,3.55,-2.065],.054,'steel');
     B(u,3.56,-2.065,.15,.14,.16,'dark');
    }
    B(-1.19,2.08,-back+.17,1.78,.64,.099,'steel');
    B(-1.19,2.08,-back+.229,1.67,.53,.034,'dark');
    for(let i=0;i<6;i++){
     B(-1.84+i*.26,2.12,-back+.277,.105,.20-(i%2)*.058,.090,i%3?'ivory':'bluePanel');
     B(-1.84+i*.26,2.21,-back+.307,.06,.048,.039,'steel');
    }
   }
   continue;
  }
  if(p.care){
   // Hygienic panel lining below and a light strip around the splash/impact zone.
   for(const side of [-1,1]){
    B(side*(half-.158),1.13,0,.063,1.95,p.depth-.44,'paint');
    B(side*(half-.200),1.22,0,.048,.105,p.depth-.47,'steel');
    for(const n of [-2.4,-1.2,0,1.2,2.4])B(side*(half-.197),1.14,n,.016,1.86,.036,'ivory');
   }
   B(0,1.10,-back+.148,p.width-.29,1.94,.065,'ceramic');
   B(0,1.93,-back+.188,p.width-.35,.080,.066,control?'bluePanel':'aegis');
   B(0,.065,-1.47,p.width-.81,.018,1.18,control?'bluePanel':'grate');
   for(const side of [-1,1])B(side*(half-.52),.069,-1.47,.054,.017,1.18,'steel');
   B(0,4.16,-back+.62,p.width-.48,.13,.23,'steel');
   for(const u of [-2,0,2])B(u,4.31,-back+.62,.064,.171,.30,'dark');
   for(const u of [-1.55,1.43]){
    B(u,4.09,-1.33,1.81,.145,.30,'ivory');
    B(u,4.009,-1.33,1.59,.018,.22,control?'blue':'warm');
    light(...P(u,3.86,-1.33),control?0xd5edff:0xffe8c5,8.3,7.0);
   }
   if(control){
    // Parked folded privacy curtain entirely past the stretcher's far edge.
    B(-.88,3.05,-2.79,2.83,.076,.065,'steel');
    for(const side of [-1,1])B(-.88+side*1.32,3.59,-2.79,.047,1.08,.050,'steel');
    for(let i=0;i<7;i++){
     const n=-2.80+(i%2)*.044;
     B(-2.17+i*.058,2.24+(i%3)*.012,n,.077,1.51,.063,'blanket');
    }
    B(1.27,2.44,-back+.163,.86,.51,.086,'steel');
    B(1.27,2.44,-back+.217,.75,.412,.029,'polymer');
    for(let i=0;i<5;i++)B(1.03+i*.108,2.44+(i%3)*.034,-back+.237,.084,.017,.012,'blue');
   }else{
    B(1.26,2.28,-back+.16,1.68,.72,.096,'steel');
    B(1.26,2.28,-back+.221,1.55,.61,.040,'polymer');
    for(let i=0;i<3;i++){
     B(.78+i*.47,2.28,-back+.25,.31,.454,.021,'paper');
     for(let j=0;j<4;j++)B(.78+i*.47,2.40-j*.070,-back+.267,.23-j*.016,.012,.009,'dark');
    }
   }
   continue;
  }
  // Separate floor treatments; no step and no new floor colliders.
  if(control){
   B(0,.064,-1.70,p.width-.72,.017,1.15,'rubber');
   for(const side of [-1,1]){
    B(side*(half-.44),.065,-1.70,.065,.021,1.19,'yellowPaint');
   }
   B(0,.065,-1.124,p.width-.83,.021,.053,'yellowPaint');
  }else{
   B(-1.48,.064,-1.54,2.67,.017,1.05,'rubber');
   B(-1.48,.065,-1.02,2.67,.021,.055,'steel');
  }
  for(const side of [-1,1]){
   B(side*(half-.153),.77,0,.08,1.12,p.depth-.49,control?'bluePanel':'paint');
   B(side*(half-.105),1.35,0,.10,.10,p.depth-.43,'steel');
   for(let i=-2;i<=2;i++)B(side*(half-.199),.77,i*1.04,.014,1.12,.036,'dark');
  }
  B(0,1.35,-back+.153,p.width-.40,.10,.08,'steel');
  B(0,3.96,-back+.55,p.width-.52,.105,.34,'steel');
  for(const u of [-half+.5,0,half-.50])B(u,4.19,-back+.55,.075,.36,.42,'dark');
  // Tray route ends at mock cabinet glands or the rear of the workbench.
  if(control){
   for(const u of [-2.26,-1.32,-.38])wire([u,2.43,-3.147],[u,3.92,-3.147],.078,'dark');
   wire([1.97,3.96,-back+.55],[1.97,3.96,-back+.17]);
   wire([1.97,3.96,-back+.17],[1.97,1.12,-back+.17]);
   wire([1.97,1.12,-back+.17],[1.97,1.12,-3.33]);
   B(1.62,2.64,-back+.169,1.62,.74,.091,'dark');
   B(1.62,2.64,-back+.107+.127,1.47,.62,.054,'bluePanel');
   for(let i=0;i<3;i++)B(1.41+i*.23,2.65-i*.081,-back+.268,.75-i*.17,.020,.013,'blue');
  }else{
   for(const u of [-1.95,1.83]){
    wire([u,3.93,-back+.55],[u,3.93,-back+.16]);
    wire([u,3.93,-back+.16],[u,1.18,-back+.16]);
    wire([u,1.18,-back+.16],[u,1.18,-2.97]);
   }
   B(-1.48,2.09,-back+.17,2.21,.91,.095,'steel');
   B(-1.48,2.09,-back+.108+.125,2.09,.79,.050,'dark');
   for(let i=0;i<5;i++){
    const u=-2.33+i*.29,v=2.24-(i%3)*.07;
    B(u,v,-back+.275,.055,.34-(i%3)*.05,.04,'ivory');
    B(u,v-.16,-back+.282,.097,.125,.045,i%2?'yellowPaint':'paint');
    if(i<3){
     B(u-.044,v+.19-(i%3)*.025,-back+.278,.033,.066,.038,'ivory');
     B(u+.044,v+.19-(i%3)*.025,-back+.278,.033,.066,.038,'ivory');
    }
   }
   for(const i of [0,1,2])B(-.75,2.17-i*.145,-back+.280,.151-i*.031,.081,.04,'paint');
   B(-1.48,1.73,-back+.35,2.12,.058,.40,'steel');
   B(-1.48,1.685,-back+.49,1.43,.039,.12,'warm');
   light(...P(-1.48,1.56,-back+.48),0xffdeb5,2.4,2.75);
  }
  // Return-air grille set into the lateral wall over the clearance line.
  const ventSide=control?-1:1;
  B(ventSide*(half-.16),2.64,.76,.092,.49,1.17,'dark');
  for(let i=0;i<6;i++)B(ventSide*(half-.214),2.48+i*.063,.76,.024,.019,1.01,'steel');
  for(const n of [-1.60,1.25]){
   B(0,4.12,n,p.width-.78,.21,.12,'dark');
   B(-.77,3.986,n,1.42,.078,.228,'steel');
   B(-.77,3.938,n,1.22,.020,.145,control?'blue':'warm');
   light(...P(-.77,3.78,n),control?0xc7e4ff:0xffe3b5,10.0,7.5);
  }
 }
 const units=plans.flatMap(p=>p.furniture);
 const catalog=Object.fromEntries(units.map(p=>{
  const prefix=plans.some(v=>v.late&&v.furniture.includes(p))||p.name==='refuge-chaise'?'':p.id.includes('sector-4')?'memoires-':p.id.includes('sector-3')?'pink-':p.id.includes('sector-2')?'relais-':'galerie-';
  return [p.id,{asset:new URL('./assets/m20/'+prefix+p.name+'.pwm.gz',import.meta.url),yaw:p.yaw}];
 }));
 const fallback=([p])=>{
  const out=[];
  const b=(u,v,n,w,h,d,m)=>{
   const o=mesh(geo.box,mats[m],...local(p,p.yaw,u,v,n));o.scale.set(w,h,d);o.rotation.y=p.yaw;out.push(o);
  };
  if(p.name==='ligne-banc'){
   b(0,.47,0,1.47,.10,.55,'steel');b(0,.74,-.235,1.45,.113,.065,'wood');
   for(const u of [-.63,.63])for(const n of [-.22,.22])b(u,.23,n,.062,.46,.062,'steel');
  }else if(p.name==='ligne-secours'){
   b(0,.10,0,1.27,.19,.72,'steel');b(0,.62,0,1.20,.94,.65,'dark');
   b(0,1.09,0,1.24,.15,.69,'steel');b(-.21,.69,.34,.34,.18,.015,'paper');
  }else if(p.name==='veille-ecoute'||p.name==='veille-liaisons'||p.name==='separation-telemetrie'){
   b(0,.873,0,p.localW,.095,.78,p.name==='veille-ecoute'?'wood':'steel');
   for(const u of [-1,1])for(const n of [-.29,.29])b(u*(p.localW/2-.10),.44,n,.072,.85,.063,'steel');
   b(-.56,1.10,-.18,.53,.31,.40,'dark');
   b(.24,1.28,-.19,.67,.34,.12,'dark');b(.24,1.28,-.11,.61,.27,.013,p.name.startsWith('separation')?'steel':'blue');
  }else if(p.name==='rayonnage'){
   for(const h of [.14,.58,1.02,1.46,1.96])b(0,h,0,2.16,.061,.635,'steel');
   for(const x of [-1.06,0,1.06])for(const z of [-.275,.275])b(x,1.02,z,.057,2.025,.062,'steel');
   for(const h of [.30,.75,1.21,1.67])for(const x of [-.71,0,.71])b(x,h,0,.49,.27,.54,'paper');
  }else if(p.name==='index'){
   b(0,.91,0,.91,1.77,.67,'steel');
   for(let i=0;i<6;i++)b(0,.32+i*.252,.36,.83,.22,.077,'dark');
  }else if(p.name==='consultation'||(p.name==='conditionnement'&&p.id.includes('sector-4'))){
   b(0,.88,0,p.localW,.09,p.localD,p.name==='consultation'?'wood':'steel');
   for(const x of [-1,1])for(const z of [-.28,.28])b(x*(p.localW/2-.066),.44,z,.073,.86,.071,'steel');
   b(-.42,1.20,-.17,.71,.44,.28,'dark');
   b(-.42,1.22,-.019,.52,.19,.014,p.name==='consultation'?'blue':'paper');
  }else if(p.name==='refuge-chaise'){
   b(0,.46,0,.45,.08,.45,'dark'); b(0,.78,.19,.43,.23,.067,'steel');
   for(const u of [-.19,.19])for(const n of [-.19,.19])b(u,.22,n,.047,.44,.047,'steel');
  }else if(p.name==='double-console'){
   b(0,.85,0,2.12,.10,.76,'steel');
   for(const u of [-.98,.98])for(const n of [-.28,.28])b(u,.44,n,.07,.86,.07,'steel');
   for(const u of [-.51,.51]){
    b(u,1.1,-.24,.115,.49,.15,'steel'); b(u,1.36,-.17,.85,.43,.105,'dark');
    b(u,1.36,-.11,.775,.38,.02,'blue');
   }
  }else if((p.name==='telemetrie'||p.name==='pink-telemetrie')){
   b(0,1.045,-.05,.85,2.09,.62,'steel');
   for(let i=0;i<7;i++){b(0,.34+i*.217,.26,.70,.17,.19,'dark');b(.2,.36+i*.217,.361,.15,.033,.009,'blue');}
  }else if(p.name==='conditionnement'){
   b(0,.094,0,1.38,.18,1.06,'dark');
   for(const u of [-.355,.355]){
    const o=mesh(geo.cyl,mats.steel,...local(p,p.yaw,u,.93,.06));o.scale.set(.236,1.35,.236);out.push(o);
    b(u,1.60,.06,.43,.12,.43,'dark');
   }
   b(0,1.83,-.439,1.13,.11,.15,'steel');
  }else if(p.name==='cellules'){
   b(0,.09,0,2.86,.18,.80,'dark');
   for(const a of [-.94,0,.94]){
    b(a,1.16,-.04,.89,2.22,.66,'steel');
    b(a,1.95,.30,.65,.31,.08,'dark'); b(a,1.98,.35,.38,.086,.014,'white');
   }
  }else if(p.name==='brancard'){
   b(0,.82,0,2.22,.14,.91,'steel');b(0,.94,0,2.13,.14,.82,'blanket');
   b(-.71,1.02,0,.46,.09,.65,'paper');
   for(const a of [-1,1])for(const z of [-1,1]){
    b(a*.77,.40,z*.34,.07,.72,.07,'steel');b(a*.77,.10,z*.34,.16,.17,.08,'rubber');
   }
  }else if(p.name==='monitor'){
   b(0,.16,0,.64,.096,.65,'steel'); b(0,.47,0,.10,.64,.19,'steel');
   b(0,.74,0,.64,.08,.65,'steel');b(0,1.20,-.14,.09,.70,.16,'steel');
   b(0,1.53,0,.58,.34,.11,'dark');b(0,1.53,.064,.51,.27,.012,'blue');
  }else if((p.name==='stock'||p.name==='relais-stock')){
   for(const h of [.15,.63,1.13,1.81])b(0,h,0,2.13,.070,.60,'steel');
   for(const u of [-1.036,0,1.036])for(const n of [-.26,.26])b(u,.92,n,.052,1.84,.055,'steel');
   for(const h of [.30,.80,1.31])for(const u of [-.6,.2,.71])b(u,h,0,.38,.25,.47,'paper');
  }else if((p.name==='essai'||p.name==='galerie-essai')){
   b(0,.51,0,1.17,1.02,.73,'steel'); b(0,1.20,0,1.01,.34,.57,'dark');
   b(-.23,1.25,.29,.37,.13,.014,'blue');
  }else{
   b(0,.94,0,p.localW,.095,p.localD,p.name==='etabli'?'wood':'steel');
   for(const a of [-1,1])for(const z of [-1,1])b(a*(p.localW/2-.10),.46,z*.29,.070,.91,.072,'steel');
   b(0,1.10,-.12,.65,.23,.40,'dark');
   if(p.name==='diagnostic')b(.34,1.57,-.25,.62,.36,.065,'blue');
   else if(p.name==='coupleurs'){for(const u of [-.54,-.16,.27,.63])b(u,1.063,.11,.195,.137,.195,'steel');}
   else if(p.name==='preparation')b(-.42,1.08,.01,.65,.226,.52,'dark');
   else b(.62,.50,0,.69,.73,.68,'dark');
  }
  return {dispose(){for(const m of out)m.removeFromParent();}};
 };
 return attachArchiveReading(T,root,units,fallback,{catalog,steelSurface,fetchTimeout:12000});
}
